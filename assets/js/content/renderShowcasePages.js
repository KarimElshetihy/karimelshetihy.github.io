/**
 * Page-level renderers for the Capabilities and Engineering Lab pages.
 * Card markup lives in showcaseCards.js; data comes from the homepage showcase
 * (enriched in enrichShowcasePages.js) so content is maintained in one place.
 */

import { escapeHtml, renderCapabilityCards, renderLabCards, renderSectionHeader } from "./showcaseCards.js";

const LAB_GROUPS = [
  { key: "Completed", title: "Completed", matches: (status) => /completed/i.test(status) },
  { key: "Prototype", title: "Prototypes", matches: (status) => /prototype/i.test(status) },
  { key: "In Development", title: "In Development", matches: () => true }
];

function resolveLabGroup(status) {
  return LAB_GROUPS.find((group) => group.matches(String(status ?? ""))) ?? LAB_GROUPS[LAB_GROUPS.length - 1];
}

function groupLabItems(items) {
  return LAB_GROUPS.map((group) => ({
    ...group,
    items: (items ?? []).filter((item) => resolveLabGroup(item.status).key === group.key)
  })).filter((group) => group.items.length > 0);
}

function renderPageIntro(data) {
  return `
    <section class="pf-section pf-section--alt pf-page-intro">
      <div class="container">
        <a href="index.html" class="pf-back-link small"><i class="bi bi-arrow-left" aria-hidden="true"></i> Back to home</a>
        <h1 class="pf-hero-title mt-3 mb-2">${escapeHtml(data.title)}</h1>
        <p class="pf-section-subtitle">${escapeHtml(data.subtitle ?? "")}</p>
      </div>
    </section>`;
}

export function renderCapabilitiesPage(data) {
  return `
    ${renderPageIntro(data)}
    <section class="pf-section">
      <div class="container">
        <div class="row g-4">${renderCapabilityCards(data.capabilities)}</div>
      </div>
    </section>`;
}

function renderLabGroup(group) {
  return `
    <div class="mb-5">
      <span class="pf-eyebrow">${escapeHtml(group.title)}</span>
      <div class="row g-4 mt-1">${renderLabCards(group.items)}</div>
    </div>`;
}

export function renderLabPage(data) {
  const groups = groupLabItems(data.items);
  return `
    ${renderPageIntro(data)}
    <section class="pf-section">
      <div class="container">
        ${renderSectionHeader({
          eyebrow: "Maturity",
          title: "Projects by status",
          subtitle: "Completed builds, working prototypes, and projects still in development are shown separately."
        })}
        ${groups.map(renderLabGroup).join("")}
      </div>
    </section>`;
}
