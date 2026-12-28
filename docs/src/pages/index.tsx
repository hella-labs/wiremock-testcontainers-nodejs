import Head from "@docusaurus/Head";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import CodeBlock from "@theme/CodeBlock";
import Heading from "@theme/Heading";
import TabItem from "@theme/TabItem";
import Tabs from "@theme/Tabs";
import Layout from "@theme/Layout";
import MDXContent from "@theme/MDXContent";
import type { ReactNode } from "react";
import QuickStart from "@site/docs/_partials/quick-start.mdx";
import { siteGraph } from "../lib/structured-data.ts";
import styles from "./index.module.css";

const DESCRIPTION = "WireMock in Testcontainers for Node.js: mock HTTP APIs in integration tests with a fluent, fully typed TypeScript API.";

interface Feature {
  readonly title: string;
  readonly description: ReactNode;
  readonly to: string;
}

const FEATURES: readonly Feature[] = [
  {
    title: "A fluent, typed builder",
    description: "Stubs from recorded directories, files, npm packages or inline objects – validated as you register them, long before Docker starts.",
    to: "/docs/guides/registering-stubs",
  },
  {
    title: "Verify real HTTP",
    description: "Assert on what your code actually sent with countRequests() and findRequests() – WireMock's request matching, fully typed.",
    to: "/docs/guides/verifying-requests",
  },
  {
    title: "Fast isolation",
    description: "One container per suite; reset() restores stubs, scenarios and the journal between tests in milliseconds – no restarts.",
    to: "/docs/guides/test-isolation",
  },
  {
    title: "WireMock extensions",
    description: "Load compiled extension JARs and wrap them in TypeScript extensions with typed stub helpers – no JDK needed.",
    to: "/docs/extensions/java-extensions",
  },
  {
    title: "No Docker? Develop anyway",
    description: "For local development, serve every container from a local WireMock JVM – refused in CI/CD, so Docker stays the source of truth.",
    to: "/docs/guides/running-without-docker",
  },
  {
    title: "Examples that cannot drift",
    description: "Every snippet on this site is embedded from an examples project that is type-checked, linted and tested against WireMock.",
    to: "/docs/contributing/documentation",
  },
];

function Hero(): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  return (
    <header className={`hero ${styles.hero}`}>
      <div className="container">
        <Heading as="h1" className={styles.title}>
          <span className="text-gradient">{siteConfig.title}</span>
        </Heading>
        <p className={styles.tagline}>{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link className="button button--primary button--lg" to="/docs/getting-started/quick-start">
            Get started
          </Link>
          <Link className="button button--light button--lg" to="/docs/api">
            API reference
          </Link>
        </div>
        <p className={styles.badges}>
          <a href="https://codecov.io/gh/hella-labs/wiremock-testcontainers-nodejs">
            <img src="https://codecov.io/gh/hella-labs/wiremock-testcontainers-nodejs/graph/badge.svg?token=Z8O1KEH03J" alt="Test coverage on Codecov" />
          </a>
        </p>
        <div className={styles.install}>
          <Tabs groupId="package-manager">
            <TabItem value="npm" label="npm" default>
              <CodeBlock language="bash">npm install --save-dev @hellaweb3/wiremock-testcontainers-nodejs</CodeBlock>
            </TabItem>
            <TabItem value="pnpm" label="pnpm">
              <CodeBlock language="bash">pnpm add --save-dev @hellaweb3/wiremock-testcontainers-nodejs</CodeBlock>
            </TabItem>
            <TabItem value="yarn" label="yarn">
              <CodeBlock language="bash">yarn add --dev @hellaweb3/wiremock-testcontainers-nodejs</CodeBlock>
            </TabItem>
          </Tabs>
        </div>
      </div>
    </header>
  );
}

export default function Home(): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  const { libraryVersion, nodeEngine } = siteConfig.customFields as { libraryVersion?: string; nodeEngine?: string };
  return (
    <Layout description={DESCRIPTION}>
      <Head>
        <script type="application/ld+json">
          {JSON.stringify(siteGraph({ name: siteConfig.title, description: DESCRIPTION, version: libraryVersion, engine: nodeEngine }))}
        </script>
      </Head>
      <Hero />
      <main className="container margin-vert--xl">
        <section className={styles.features}>
          {FEATURES.map(({ title, description, to }) => (
            <div key={title} className={styles.feature}>
              <Heading as="h3">
                <Link to={to}>{title}</Link>
              </Heading>
              <p>{description}</p>
            </div>
          ))}
        </section>
        <section className={styles.example}>
          <Heading as="h2">A complete test suite</Heading>
          <MDXContent>
            <QuickStart />
          </MDXContent>
        </section>
      </main>
    </Layout>
  );
}
