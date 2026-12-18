/**
 * Unit tests of the Anvil chaos helpers: the proxy stub and `injectRpcFault()` against a stubbed
 * `fetch` – no container.
 *
 * @see https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/chaos-testing-ethereum-rpc
 */
import { WiremockContainer } from "@hellaweb3/wiremock-testcontainers-nodejs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ANVIL_RPC_URL, anvilProxy, injectRpcFault, PROXY_TO_ANVIL, rpcMethod } from "./anvil-faults";

const wiremock = { getMappingUrl: () => "http://localhost:8080/__admin/mappings" };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Anvil chaos helpers", () => {
  it("anvilProxy() registers a low-priority catch-all proxying to Anvil's network alias", () => {
    expect(anvilProxy()).toBeInstanceOf(WiremockContainer);
    expect(ANVIL_RPC_URL).toBe("http://anvil:8545");
    expect(PROXY_TO_ANVIL).toEqual({ priority: 10, request: { method: "ANY" }, response: { proxyBaseUrl: ANVIL_RPC_URL } });
  });

  it("rpcMethod() matches the JSON-RPC method of a request body", () => {
    expect(rpcMethod("eth_call")).toEqual({ matchesJsonPath: { expression: "$.method", equalTo: "eth_call" } });
  });

  it("injectRpcFault() POSTs a stub that outranks the proxy", async () => {
    const mock = vi.fn<typeof fetch>(async () => new Response("{}", { status: 201 }));
    vi.stubGlobal("fetch", mock);
    await injectRpcFault(wiremock, "eth_blockNumber", { fault: "EMPTY_RESPONSE" });
    const [url, init] = mock.mock.calls[0] ?? [];
    expect(url).toBe(wiremock.getMappingUrl());
    expect(JSON.parse(String(init?.body))).toEqual({
      priority: 1,
      request: { method: "POST", bodyPatterns: [rpcMethod("eth_blockNumber")] },
      response: { fault: "EMPTY_RESPONSE" },
    });
  });
});
