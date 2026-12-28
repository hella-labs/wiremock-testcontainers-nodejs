/**
 * Where things are: the site's URLs, the repository, and the directories the docs read from. The
 * single source for the docs config, the remark plugins, the scripts and the tests.
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export * from "./urls.ts";
import { DEFAULT_BRANCH, REPOSITORY_URL } from "./urls.ts";

/** The repository root, the docs project, the examples project and the docs content. */
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const DOCS_ROOT = join(REPO_ROOT, "docs");
export const EXAMPLES_DIR = join(REPO_ROOT, "examples");
export const CONTENT_DIR = join(DOCS_ROOT, "docs");
export const VERSIONED_DIR = join(DOCS_ROOT, "versioned_docs");

/** A file of the repository on GitHub, at `ref`, optionally highlighting lines. */
export function sourceUrl(path: string, ref: string = DEFAULT_BRANCH, lines?: readonly [number, number]): string {
  const anchor = lines ? `#L${lines[0]}-L${lines[1]}` : "";
  return `${REPOSITORY_URL}/blob/${ref}/${path}${anchor}`;
}

/** The library's version, from the repository's `package.json`. */
export function libraryVersion(root: string = REPO_ROOT): string {
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string };
  return version;
}

/** The Node.js versions the library supports, from `engines.node` in the repository's `package.json`. */
export function nodeEngine(root: string = REPO_ROOT): string | undefined {
  const { engines } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { engines?: { node?: string } };
  return engines?.node;
}

/** The docs version label of a library version: one per major, e.g. `"0.x"` for `0.4.1`. */
export const versionLabel = (version: string): string => `${version.split(".")[0]}.x`;
