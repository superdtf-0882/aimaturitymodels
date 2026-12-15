const { siteModified } = require("./lib/site-modified");

// Search copy, phase one: a page's Markdown copy (lib/mapRoutes.js) names its
// HTML page as canonical in a Link header, so a search engine reads the two as
// one page and lists the HTML one. The Markdown copies stay in the sitemap
// (OKF-TOGAF#159's reach: every page and map file). /ai/full-context.md is the
// digest itself, no page's copy, and gets no header.
const ORIGIN = "https://aimaturitymodels.com";
const MD_CANONICAL = [
  ["/models/:model/whole-model-view.md", "/models/:model/whole-model-view/"],
  ["/models/:model/deep-dive/:dim.md", "/models/:model/deep-dive/:dim/"],
  ["/models/prioritization/strategic-value-matrix.md", "/models/prioritization/strategic-value-matrix/"],
  ["/strata.md", "/strata/"],
  ["/eaokf.md", "/eaokf/"],
  ["/functionmodels/:fm.md", "/functionmodels/:fm/"],
].map(([source, page]) => ({ source, headers: [{ key: "Link", value: `<${ORIGIN}${page}>; rel="canonical"` }] }));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  // Search copy, phase one: the day of the commit the site is built from, for
  // the long pages' Article dateModified (lib/seo.js). The sitemap's lastmod
  // reads the same function, so the two agree.
  env: { SITE_MODIFIED: siteModified() },
  // WP-D6-06 (OKF-TOGAF#160): lint reports and refuses nothing. The code gate
  // in prebuild prints its counts; Next would otherwise lint again and refuse
  // the build on an error.
  eslint: { ignoreDuringBuilds: true },
  // OKF-TOGAF#205: lib/model-parser.js, the family parser vendored byte for byte, requires
  // "fs" for its command-line use only. lib/models.js reaches the browser bundle through the
  // deep-dive pages' dimension-order constants, so there "fs" resolves to nothing; the parser
  // runs only at build time, in getStaticProps, where Node provides it.
  webpack(config, { isServer }) {
    if (!isServer) config.resolve.fallback = { ...(config.resolve.fallback || {}), fs: false };
    return config;
  },
  // Issue #13: /models/** pages are static (getStaticProps) but their
  // content is fetched at build time from a separate repo and changes
  // with every deploy -- Vercel's default edge cache for prerendered
  // pages can outlive a deploy on some edges (observed: sfo1 tracked
  // this correctly, but a user reported stale content across two
  // machines/browsers with local cache flushed, which client-side
  // cache-busting can't fix). Short s-maxage + stale-while-revalidate
  // means any edge is at most ~30s behind instead of holding a page
  // indefinitely between deploys.
  async headers() {
    return [
      {
        source: "/models/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, s-maxage=30, stale-while-revalidate=59" },
        ],
      },
      ...MD_CANONICAL,
    ];
  },
};

module.exports = nextConfig;
