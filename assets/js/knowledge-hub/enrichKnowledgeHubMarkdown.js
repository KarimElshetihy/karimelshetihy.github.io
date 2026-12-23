import { enrichDetailsMarkdown } from "../content/enrichDetailsMarkdown.js";
import { findTopicById, getRequestedTopicId } from "../knowledge-hub/knowledgeHubTopicUrl.js";

export async function enrichExploreMarkdown(pageData) {
  return enrichDetailsMarkdown(pageData, {
    sectionType: "exploreDetailsData",
    itemsKey: "topics",
    getRequestedId: getRequestedTopicId,
    findById: findTopicById,
    logLabel: "enrichExploreMarkdown"
  });
}
