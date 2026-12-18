/**
 * Chaos testing against a real Ethereum node: viem talks to WireMock, which proxies to Foundry
 * Anvil and injects dropped connections, latency and rate limits for single JSON-RPC methods.
 *
 * @see https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/chaos-testing-ethereum-rpc
 */
import { AnvilContainer, type StartedAnvilContainer } from "@hellaweb3/foundryanvil-testcontainers-nodejs";
import type { StartedWiremockContainer } from "@hellaweb3/wiremock-testcontainers-nodejs";
import { Network, type StartedNetwork } from "testcontainers";
import { createPublicClient, http, HttpRequestError, TimeoutError, zeroAddress } from "viem";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { ANVIL_ALIAS, ANVIL_RPC_URL, anvilProxy, injectRpcFault, rpcMethod } from "./anvil-faults";

describe("chaos testing an Ethereum RPC node", () => {
  // #region setup
  let network: StartedNetwork;
  let anvil: StartedAnvilContainer;
  let wiremock: StartedWiremockContainer;

  beforeAll(async () => {
    network = await new Network().start();
    anvil = await new AnvilContainer().withNetwork(network).withNetworkAliases(ANVIL_ALIAS).start();
    wiremock = await anvilProxy().withNetwork(network).start();
    await wiremock.waitUntilReady();
  }, 180_000); // two first-time image pulls

  afterEach(async () => {
    await wiremock.reset(); // drops the faults injected at runtime, keeps the proxy
  });

  afterAll(async () => {
    await wiremock?.stop();
    await anvil?.stop();
    await network?.stop();
  });

  /** viem pointed at WireMock; retryCount: 0 lets faults reach the code under test. */
  const client = (options: { retryCount?: number; timeout?: number } = {}) =>
    createPublicClient({ chain: anvil.chain, transport: http(wiremock.getUrl(), { retryCount: 0, ...options }) });
  // #endregion setup

  // #region passthrough
  it("proxies healthy traffic to Anvil", async () => {
    expect(await client().getChainId()).toBe(anvil.chainId);
    expect(await client().getBlockNumber()).toBe(await anvil.testClient.getBlockNumber());
  });
  // #endregion passthrough

  // #region dropped-connection
  it("drops the connection for one method only", async () => {
    await injectRpcFault(wiremock, "eth_blockNumber", { fault: "CONNECTION_RESET_BY_PEER" });

    await expect(client().getBlockNumber()).rejects.toThrow(HttpRequestError);
    expect(await client().getChainId()).toBe(anvil.chainId); // every other method still reaches Anvil
  });
  // #endregion dropped-connection

  // #region latency
  it("times out on a slow node", async () => {
    await injectRpcFault(wiremock, "eth_getBalance", { proxyBaseUrl: ANVIL_RPC_URL, fixedDelayMilliseconds: 3_000 });

    await expect(client({ timeout: 500 }).getBalance({ address: zeroAddress })).rejects.toThrow(TimeoutError);
  });
  // #endregion latency

  // #region rate-limit
  it("retries a rate-limited call – and the journal counts every attempt", async () => {
    await injectRpcFault(wiremock, "eth_gasPrice", { status: 429 });

    await expect(client({ retryCount: 2 }).getGasPrice()).rejects.toThrow(HttpRequestError);
    expect(await wiremock.countRequests({ method: "POST", bodyPatterns: [rpcMethod("eth_gasPrice")] })).toBe(3);
  });
  // #endregion rate-limit
});
