/**
 * Fills the Capabilities and Engineering Lab pages with the same showcase data
 * used by the homepage, so each item is maintained once in config/pages/index.json.
 */

import { getPage } from "./configStore.js";

const SHOWCASE_PAGE_SOURCES = {
  capabilities: (showcase) => ({ capabilities: showcase.capabilities ?? [] })
};

function getHomepageShowcase() {
  const aboutSection = getPage("index").sections.find((section) => section.type === "aboutData");
  return aboutSection?.data?.showcase ?? {};
}

export function enrichShowcasePage(pageKey, pageData) {
  const resolveData = SHOWCASE_PAGE_SOURCES[pageKey];
  const section = pageData?.sections?.[0];
  if (!resolveData || !section) {
    return pageData;
  }

  section.data = { ...section.data, ...resolveData(getHomepageShowcase()) };
  return pageData;
}
