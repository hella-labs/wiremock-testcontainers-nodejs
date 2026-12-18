/**
 * Chaos testing an Ethereum JSON-RPC node: WireMock in front of a Foundry Anvil node on a shared
 * Docker network proxies every call to the real chain and injects faults on the wire for the
 * JSON-RPC methods a test picks.
 *
 * @see https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/chaos-testing-ethereum-rpc
 */
import {
  type StartedWiremockContainer,
  WiremockContainer,
  type WiremockStubMapping,
} from "@hellaweb3/wiremock-testcontainers-nodejs";
import { addStub } from "../isolation/isolation";

// #region proxy
/** Anvil's network alias, and its JSON-RPC URL as WireMock sees it on the shared network. */
export const ANVIL_ALIAS = "anvil";
export const ANVIL_RPC_URL = `http://${ANVIL_ALIAS}:8545`;

/** Low-priority catch-all: every call no fault matches is proxied to the real node. */
export const PROXY_TO_ANVIL = {
  priority: 10,
  request: { method: "ANY" },
  response: { proxyBaseUrl: ANVIL_RPC_URL },
} satisfies WiremockStubMapping;

/** A WireMock that proxies to Anvil – join it to Anvil's network before `start()`. */
export function anvilProxy(): WiremockContainer {
  return new WiremockContainer().withMapping("proxy-to-anvil", { json: PROXY_TO_ANVIL });
}
// #endregion proxy

// #region inject-fault
/** Matches a single JSON-RPC request by its `method`, e.g. `"eth_blockNumber"`. */
export const rpcMethod = (method: string): object => ({
  matchesJsonPath: { expression: "$.method", equalTo: method },
});

/** Answers every call of one JSON-RPC method with `response` until the next `reset()`. */
export function injectRpcFault(
  wiremock: Pick<StartedWiremockContainer, "getMappingUrl">,
  method: string,
  response: WiremockStubMapping["response"],
): Promise<void> {
  return addStub(wiremock, {
    priority: 1, // wins over the proxy
    request: { method: "POST", bodyPatterns: [rpcMethod(method)] },
    response,
  });
}
// #endregion inject-fault
