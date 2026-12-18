# WireMock Testcontainers for Node.js

[![Build](https://github.com/hella-labs/wiremock-testcontainers-nodejs/actions/workflows/main.yml/badge.svg)](https://github.com/hella-labs/wiremock-testcontainers-nodejs/actions/workflows/main.yml)
[![Docs](https://github.com/hella-labs/wiremock-testcontainers-nodejs/actions/workflows/docs.yml/badge.svg)](https://hellalabs.dev/wiremock-testcontainers-nodejs/)
[![npm](https://img.shields.io/npm/v/%40hellaweb3%2Fwiremock-testcontainers-nodejs)](https://www.npmjs.com/package/@hellaweb3/wiremock-testcontainers-nodejs)
[![downloads](https://img.shields.io/npm/dm/%40hellaweb3%2Fwiremock-testcontainers-nodejs)](https://www.npmjs.com/package/@hellaweb3/wiremock-testcontainers-nodejs)
[![codecov](https://codecov.io/gh/hella-labs/wiremock-testcontainers-nodejs/graph/badge.svg?token=Z8O1KEH03J)](https://codecov.io/gh/hella-labs/wiremock-testcontainers-nodejs)

Run [WireMock](https://wiremock.org/) in [Testcontainers](https://node.testcontainers.org/) with a
fluent TypeScript API modelled on the official
[Java module](https://github.com/wiremock/wiremock-testcontainers-java): load stubs from
directories, files, npm packages or inline JSON; reset state between tests without restarting;
verify calls through WireMock's request journal.

**[Documentation](https://hellalabs.dev/wiremock-testcontainers-nodejs/)** ·
[Quick start](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/getting-started/quick-start) ·
[Guides](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/registering-stubs) ·
[API reference](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/api) ·
[Examples](./examples)

## Install

```bash
npm i -D @hellaweb3/wiremock-testcontainers-nodejs
```

Node.js >= 22.22 and a [container runtime](https://node.testcontainers.org/supported-container-runtimes/).
ESM and CJS, fully typed, `testcontainers` is the only dependency. pnpm >= 10 may report
`Ignored build scripts: ssh2, …` – optional native bindings of `testcontainers`, safe to ignore.

## Quick start

<!-- snippet: getting-started/quick-start.e2e.test.ts#quick-start -->
```typescript
import { afterAll, afterEach, beforeAll, expect, it } from "vitest"; // or Jest
import { type StartedWiremockContainer, WiremockContainer } from "@hellaweb3/wiremock-testcontainers-nodejs";
import { PaymentsClient } from "../app/payments-client"; // the code under test

let wiremock: StartedWiremockContainer;

beforeAll(async () => {
  wiremock = await new WiremockContainer()
    .withMappings("./__mocks__/wiremock") // mappings/ + __files/
    .start();
  await wiremock.waitUntilReady();
}, 120_000); // the first image pull can be slow

afterEach(() => wiremock.reset()); // pristine stubs, empty journal – no restart
afterAll(() => wiremock?.stop());

it("lists the recorded payments", async () => {
  const page = await new PaymentsClient(wiremock.getUrl()).list();

  expect(page.meta.totalItems).toBe(2);
  expect(await wiremock.countRequests({ method: "GET", url: "/payments" })).toBe(1);
});
```

`PaymentsClient` stands for your code under test – any HTTP client pointed at `wiremock.getUrl()`.
The [quick start](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/getting-started/quick-start)
walks through it.

## What you can do

| Task | API | Guide |
|------|-----|-------|
| Serve stubs from directories, files, packages or inline JSON | `withMappings()`, `withMapping()`, `withFiles()` | [Registering stubs](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/registering-stubs), [file sources](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/file-sources) |
| Pin the image, pass WireMock options | `new WiremockContainer(image)`, `withCommand()` | [Configuring the container](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/configuring-the-container) |
| Start, wait, build URLs, stop | `start()`, `waitUntilReady()`, `getUrl()`, `await using` | [Container lifecycle](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/container-lifecycle) |
| Isolate tests without restarts | `reset()`, `resetRequests()` | [Test isolation](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/test-isolation) |
| Verify what your code sent | `countRequests()`, `findRequests()` | [Verifying requests](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/verifying-requests) |
| Load WireMock extensions from JARs – no JDK | `withExtensionJar()`, `withExtension()` | [Java extensions](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/extensions/java-extensions), [TypeScript extensions](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/extensions/typescript-extensions) |
| Develop without Docker | `installNoDockerRuntime()` | [Running without Docker](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/running-without-docker) |

Registrations are validated before any image is pulled: sources must exist, mappings must be
WireMock stubs, and nothing may overwrite another registration or reuse a stub `id`. Every export
is listed in the [API overview](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/reference/api-overview);
errors are explained in [troubleshooting](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/reference/troubleshooting).

## Without Docker (local development only)

No container runtime? With Java 11+ and the optional `wiremock` peer dependency,
`@hellaweb3/wiremock-testcontainers-nodejs/no-docker` serves every `WiremockContainer` from a
local WireMock JVM – tests unchanged. It is never the default, warns on every start and refuses to
run in CI/CD. See [running without Docker](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/running-without-docker).

## Chaos testing an Ethereum RPC node with Foundry Anvil

[`@hellaweb3/foundryanvil-testcontainers-nodejs`](https://www.npmjs.com/package/@hellaweb3/foundryanvil-testcontainers-nodejs)
runs a [Foundry Anvil](https://getfoundry.sh/anvil/overview) node in Testcontainers and is an
official [ethereum.org developer tool](https://ethereum.org/developers/tools/foundry-anvil-testcontainers/).
Put WireMock in front of it on a shared Docker network. WireMock then sends JSON-RPC traffic on to
a real chain and adds failures on the wire for the methods you pick. Your dapp, indexer or wallet
code runs against a node that drops connections, stalls, rate-limits or returns errors, while
every other call still reaches Anvil.

```bash
npm i -D @hellaweb3/wiremock-testcontainers-nodejs @hellaweb3/foundryanvil-testcontainers-nodejs viem
```

A low-priority catch-all proxies to Anvil; a fault for one JSON-RPC method outranks it until the
next `reset()`:

<!-- snippet: ethereum/anvil-faults.ts#proxy -->
```typescript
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
```

<!-- snippet: ethereum/anvil-faults.ts#inject-fault -->
```typescript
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
```

Both containers on one network, viem pointed at WireMock:

<!-- snippet: ethereum/anvil-faults.e2e.test.ts#setup -->
```typescript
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
```

<!-- snippet: ethereum/anvil-faults.e2e.test.ts#dropped-connection -->
```typescript
it("drops the connection for one method only", async () => {
  await injectRpcFault(wiremock, "eth_blockNumber", { fault: "CONNECTION_RESET_BY_PEER" });

  await expect(client().getBlockNumber()).rejects.toThrow(HttpRequestError);
  expect(await client().getChainId()).toBe(anvil.chainId); // every other method still reaches Anvil
});
```

Latency, rate limits, corrupted payloads, JSON-RPC errors and more:
[chaos testing an Ethereum RPC node](https://hellalabs.dev/wiremock-testcontainers-nodejs/docs/guides/chaos-testing-ethereum-rpc).

## Running the docs locally

The site lives in [`docs/`](./docs), an npm project of its own. From the repository root,
`pnpm docs:<script>` runs its script of that name – installing `docs/` when needed; from `docs/`,
`npm run <script>` does the same:

```bash
pnpm install        # once
pnpm docs:start     # live preview – in docs/: npm run start
pnpm docs:check     # typecheck, lint, test, build – in docs/: npm run check
```

Every task: [`docs/README.md`](./docs/README.md#running-the-docs).

## More

- [`examples/`](./examples) – runnable, tested examples for every API, consuming the package via
  `npm link`. Every code snippet in the documentation is embedded from them.
- [CONTRIBUTING.md](.github/CONTRIBUTING.md) – scripts, CI, tests and the definition of done.
- [Code of Conduct](./CODE_OF_CONDUCT.md) – standards for a welcoming community.
- [Security policy](./SECURITY.md) – how to report vulnerabilities privately.
- [release.md](./release.md) – releasing, and how the docs follow major versions.

----

Maintained by [Hella Labs](https://hellalabs.dev/). [MIT](./LICENSE) licensed.
