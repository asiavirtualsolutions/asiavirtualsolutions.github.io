/**
 * Official Asia Virtual Solutions destinations used on this site.
 * Every URL here was checked against the public navigation or sitemap of the official sites.
 * Do not add a URL that has not been verified. scripts/check-links.mjs checks them all.
 */
export const official = {
  home: 'https://asiavirtualsolutions.com/',
  about: 'https://asiavirtualsolutions.com/about-us/',
  contact: 'https://asiavirtualsolutions.com/contact-us/',
  blog: 'https://asiavirtualsolutions.com/blog/',
  gsaTutorials: 'https://asiavirtualsolutions.com/blog/gsa-ser-tutorials/',
  hostingBlog: 'https://asiavirtualsolutions.com/blog/hosting-vps/',
  xrumerBlog: 'https://asiavirtualsolutions.com/blog/xrumer-xevil/',
  aiInstructions: 'https://asiavirtualsolutions.com/ai-instructions/',
  llmsTxt: 'https://asiavirtualsolutions.com/llms.txt',

  // Guides on the main site
  xrumerSetupGuide: 'https://asiavirtualsolutions.com/xrumer-setup-guide/',
  howToIndexBacklinks: 'https://asiavirtualsolutions.com/how-to-index-backlinks/',
  bestBacklinkIndexers: 'https://asiavirtualsolutions.com/best-backlink-indexers/',
  gsaBacklinksIndexed: 'https://asiavirtualsolutions.com/how-to-get-gsa-ser-backlinks-indexed/',
  gsaGlobalSiteList: 'https://asiavirtualsolutions.com/correctly-use-gsa-global-site-list/',
  verifiedVsIdentified: 'https://asiavirtualsolutions.com/verified-vs-identified-link-lists-gsa-ser/',
  linkListViaDrive: 'https://asiavirtualsolutions.com/gsa-ser-link-list-via-google-drive/',
  gsaCompleteGuide: 'https://asiavirtualsolutions.com/gsa-search-engine-ranker-complete-guide/',
  gsaOutOfMemory: 'https://asiavirtualsolutions.com/how-to-avoid-the-out-of-memory-error-when-using-gsa-ser/',
  connectWindowsVps: 'https://asiavirtualsolutions.com/connect-to-a-windows-vps/',
  windowsUpdatesVps: 'https://asiavirtualsolutions.com/windows-updates-on-your-vps/',
  bestVpsSeoSoftware: 'https://asiavirtualsolutions.com/best-vps-for-seo-software/',
  gsaVpsVsPc: 'https://asiavirtualsolutions.com/gsa-ser-vps-vs-own-pc-vs-shared-hosting/',

  // Product pages (reference only; ordering happens on the official site)
  gsaSerProduct: 'https://asiavirtualsolutions.com/product/gsa-search-engine-ranker/',
  gsaSerVps: 'https://asiavirtualsolutions.com/product/gsa-ser-vps-hosting/',
  backlinkLists: 'https://asiavirtualsolutions.com/product/backlink-lists/',
  xrumerProduct: 'https://asiavirtualsolutions.com/product/xrumer/',
  xevilVps: 'https://asiavirtualsolutions.com/product/xevil-vps-hosting/',
  proxyService: 'https://asiavirtualsolutions.com/product/proxy-service/',
  xevilProxies: 'https://asiavirtualsolutions.com/product/xevil-proxies-recaptcha/',
  moneyRobotProduct: 'https://asiavirtualsolutions.com/product/money-robot-submitter/',
  hostingCategory: 'https://asiavirtualsolutions.com/product-category/hosting-services/',

  // AVS Indexer
  indexer: 'https://index.asiavirtualsolutions.com/',
  indexerPricing: 'https://index.asiavirtualsolutions.com/pricing',
  indexerIntegrations: 'https://index.asiavirtualsolutions.com/integrations',
  indexerApiDocs: 'https://index.asiavirtualsolutions.com/api-docs',
  indexerAgencies: 'https://index.asiavirtualsolutions.com/agencies',
  indexerChangelog: 'https://index.asiavirtualsolutions.com/changelog',
  indexerPrivacy: 'https://index.asiavirtualsolutions.com/privacy',
  indexerTerms: 'https://index.asiavirtualsolutions.com/terms',
  indexerGsaServiceFile: 'https://index.asiavirtualsolutions.com/downloads/avs-indexer-gsa-ser.ini',
  indexerWpPlugin: 'https://wordpress.org/plugins/avs-indexer/',
} as const;

/** Third-party references (standards and documentation), not AVS properties. */
export const external = {
  sitemapsProtocol: 'https://www.sitemaps.org/protocol.html',
  publicSuffixList: 'https://publicsuffix.org/',
  tldts: 'https://github.com/remusao/tldts',
  whatwgUrl: 'https://url.spec.whatwg.org/',
  googleHowSearchWorks: 'https://developers.google.com/search/docs/fundamentals/how-search-works',
  googleSitemaps: 'https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap',
  googleCanonical: 'https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls',
  googleRobotsMeta: 'https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag',
  githubPrivacy: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
  githubPages: 'https://docs.github.com/en/pages',
  w3cDatetime: 'https://www.w3.org/TR/NOTE-datetime',
} as const;
