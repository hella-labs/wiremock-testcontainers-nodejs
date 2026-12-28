/**
 * The site's URLs and the repository's coordinates – no Node.js APIs, so the browser bundle (the
 * theme's JSON-LD, src/lib/structured-data.ts) can import them too. site.mts re-exports them.
 */
export const ORGANIZATION = "hella-labs";
export const PROJECT = "wiremock-testcontainers-nodejs";
export const PACKAGE_NAME = "@hellaweb3/wiremock-testcontainers-nodejs";
/** GitHub Pages: `https://<organization>.github.io/<project>/`. */
// Github pages URL
//export const SITE_URL = `https://${ORGANIZATION}.github.io`;

// Cloudflare docs reverse proxy path served docs
export const SITE_URL = `https://hellalabs.dev`;

// Github pages URL
//export const BASE_URL = `/${PROJECT}/`;

// Cloudflare docs reverse proxy path served docs
export const BASE_URL = `/${PROJECT}/`;
/** The absolute URL of the landing page. */
export const HOME_URL = `${SITE_URL}${BASE_URL}`;
/** The absolute URL of the docs, as source code and READMEs link to them. */
export const DOCS_URL = `${SITE_URL}${BASE_URL}docs/`;

export const REPOSITORY_URL = `https://github.com/${ORGANIZATION}/${PROJECT}`;
export const NPM_URL = `https://www.npmjs.com/package/${PACKAGE_NAME}`;
/** The branch the current docs are built from. */
export const DEFAULT_BRANCH = "main";
