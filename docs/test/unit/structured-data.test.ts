import { describe, expect, it } from "vitest";
import { nodeEngine } from "../../src/lib/site.mts";
import {
  absoluteUrl,
  breadcrumbList,
  ORGANIZATION_ID,
  runtimeOf,
  siteGraph,
  SOFTWARE_ID,
  SOURCE_CODE_ID,
  techArticle,
  WEBSITE_ID,
} from "../../src/lib/structured-data.ts";

const BASE = "/wiremock-testcontainers-nodejs/";
const HOME = `https://hellalabs.dev${BASE}`;

describe("siteGraph()", () => {
  it("describes the software, its source and the website as one graph", () => {
    const graph = siteGraph({ name: "WireMock Testcontainers for Node.js", description: "Mocks.", version: "1.2.3", engine: ">=22.22" })["@graph"] as Record<string, unknown>[];
    expect(graph.map((node) => node["@type"])).toEqual(["SoftwareApplication", "SoftwareSourceCode", "WebSite"]);
    const [software, source, site] = graph;
    expect(software).toMatchObject({
      "@id": SOFTWARE_ID,
      softwareVersion: "1.2.3",
      operatingSystem: "Node.js >= 22.22",
      license: "https://spdx.org/licenses/MIT.html",
      downloadUrl: "https://www.npmjs.com/package/@hellaweb3/wiremock-testcontainers-nodejs",
      author: { "@id": ORGANIZATION_ID },
    });
    expect(ORGANIZATION_ID).toBe("https://hellalabs.dev/#organization");
    expect(source).toMatchObject({
      "@id": SOURCE_CODE_ID,
      version: "1.2.3",
      runtimePlatform: "Node.js >= 22.22",
      codeRepository: "https://github.com/hella-labs/wiremock-testcontainers-nodejs",
      targetProduct: { "@id": SOFTWARE_ID },
    });
    expect(site).toMatchObject({ "@id": WEBSITE_ID, url: HOME, about: { "@id": SOFTWARE_ID } });
  });

  it("leaves the version out rather than guessing it", () => {
    const [software, source] = siteGraph({ name: "n", description: "d" })["@graph"] as Record<string, unknown>[];
    expect(software).not.toHaveProperty("softwareVersion");
    expect(source).not.toHaveProperty("version");
    expect(software?.operatingSystem).toBe("Node.js");
  });
});

describe("runtimeOf()", () => {
  it.each<[string | undefined, string]>([
    [">=22.22", "Node.js >= 22.22"],
    ["^22.22.0  ||  >=24", "Node.js ^22.22.0 || >=24"],
    ["22", "Node.js 22"],
    ["", "Node.js"],
    [undefined, "Node.js"],
  ])("spells %s as %s", (engine, runtime) => {
    expect(runtimeOf(engine)).toBe(runtime);
  });

  it("matches the library's engines.node", () => {
    expect(nodeEngine()).toMatch(/^>=\d+/u);
    expect(runtimeOf(nodeEngine())).toBe(`Node.js >= ${nodeEngine()?.slice(2)}`);
  });
});

describe("techArticle()", () => {
  it("makes every docs page a TechArticle about the software", () => {
    const article = techArticle({ title: "Quick start", description: "Start WireMock.", permalink: `${BASE}docs/getting-started/quick-start` });
    expect(article).toMatchObject({
      "@type": "TechArticle",
      headline: "Quick start",
      description: "Start WireMock.",
      url: `${HOME}docs/getting-started/quick-start`,
      about: { "@id": SOFTWARE_ID },
      isPartOf: { "@id": WEBSITE_ID },
    });
    expect(techArticle({ title: "t", permalink: "/" })).not.toHaveProperty("description");
  });

  it.each([
    ["Class: WiremockContainer", "WiremockContainer"],
    ["Type Alias: ExtensionConstructor", "ExtensionConstructor"],
    ["Function: detectCI()", "detectCI()"],
    ["Test isolation", "Test isolation"],
  ])("headlines API page %s by its symbol: %s", (title, headline) => {
    expect(techArticle({ title, permalink: "/" }).headline).toBe(headline);
  });
});

describe("breadcrumbList()", () => {
  it("builds the trail from the landing page, skipping categories without a page", () => {
    const list = breadcrumbList([
      { label: "WireMock Testcontainers for Node.js", href: BASE },
      { label: "Docs", href: `${BASE}docs/` },
      { label: "Getting started" },
      { label: "Quick start", href: `${BASE}docs/getting-started/quick-start` },
    ]);
    expect(list.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "WireMock Testcontainers for Node.js", item: HOME },
      { "@type": "ListItem", position: 2, name: "Docs", item: `${HOME}docs` },
      { "@type": "ListItem", position: 3, name: "Quick start", item: `${HOME}docs/getting-started/quick-start` },
    ]);
  });

  it("collapses a sidebar root and its own page into one crumb, keeping the page's label", () => {
    const list = breadcrumbList([
      { label: "Home", href: BASE },
      { label: "API", href: `${BASE}docs/api` },
      { label: "Overview", href: `${BASE}docs/api` },
    ]);
    expect((list.itemListElement as { name: string }[]).map(({ name }) => name)).toEqual(["Home", "Overview"]);
  });
});

describe("absoluteUrl()", () => {
  it("spells URLs like the canonical links: no trailing slash but on the landing page", () => {
    expect(absoluteUrl(BASE)).toBe(HOME);
    expect(absoluteUrl(`${BASE}docs/`)).toBe(`${HOME}docs`);
    expect(absoluteUrl(`${BASE}docs/api`)).toBe(`${HOME}docs/api`);
  });
});
