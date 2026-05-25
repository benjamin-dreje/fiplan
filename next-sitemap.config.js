/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: "https://finplan.live",
  generateRobotsTxt: true,
  generateIndexSitemap: true,
  exclude: ["/qweasd", "/qweasd/*"],
  robotsTxtOptions: {
    policies: [
      { userAgent: "*", allow: "/" },
      { userAgent: "*", disallow: ["/qweasd", "/qweasd/*"] },
    ],
    additionalSitemaps: ["https://finplan.live/sitemap.xml"],
  },
  transform: async (config, path) => {
    if (path === "/qweasd" || path.startsWith("/qweasd/")) return null;

    return {
      loc: path,
      changefreq: "weekly",
      priority: path === "/" ? 1.0 : 0.7,
      lastmod: new Date().toISOString(),
      alternateRefs: config.alternateRefs ?? [],
    };
  },
};
