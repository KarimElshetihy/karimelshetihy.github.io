/**
 * Shared card and layout helpers for the Phase 2/3 showcase sections
 * (homepage, Capabilities page, Engineering Lab page).
 */

export function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function escapeAttr(text) {
  return escapeHtml(text).replace(/`/g, "&#96;");
}

export function renderSectionHeader({ eyebrow, title, subtitle, ctaLabel, ctaHref }) {
  const ctaHtml =
    ctaLabel && ctaHref
      ? `<a href="${escapeAttr(ctaHref)}" class="pf-btn-outline">${escapeHtml(ctaLabel)} <i class="bi bi-arrow-right" aria-hidden="true"></i></a>`
      : "";

  return `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        ${eyebrow ? `<span class="pf-eyebrow">${escapeHtml(eyebrow)}</span>` : ""}
        <h2 class="pf-section-title">${escapeHtml(title)}</h2>
        ${subtitle ? `<p class="pf-section-subtitle">${escapeHtml(subtitle)}</p>` : ""}
      </div>
      ${ctaHtml}
    </div>`;
}

export function renderPills(items) {
  if (!Array.isArray(items) || !items.length) return "";
  return `
    <div class="pf-pills">
      ${items.map((item) => `<span class="pf-pill">${escapeHtml(item)}</span>`).join("")}
    </div>`;
}

function renderCapabilityCard(capability, index) {
  return `
    <div class="col-md-6 col-lg-4">
      <div class="pf-card d-flex flex-column">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="pf-cap-num">CAPABILITY ${String(index + 1).padStart(2, "0")}</span>
          <i class="bi ${escapeAttr(capability.icon ?? "bi-cpu")}" style="color:var(--pf-accent);" aria-hidden="true"></i>
        </div>
        <h3 class="h5 mb-2">${escapeHtml(capability.title)}</h3>
        <p class="small mb-2" style="color:var(--pf-text-muted);">${escapeHtml(capability.problemSolved)}</p>
        <ul class="pf-cap-list">
          ${(capability.deliverables ?? []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          ${capability.evidence ? `<li><strong>Evidence:</strong> ${escapeHtml(capability.evidence)}</li>` : ""}
        </ul>
        <div class="mt-auto mb-3">${renderPills(capability.technologies)}</div>
        <a href="${escapeAttr(capability.href ?? "#case-studies")}" class="small fw-semibold">
          ${escapeHtml(capability.linkLabel ?? "Explore capability")} <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </a>
      </div>
    </div>`;
}

export function renderCapabilityCards(capabilities) {
  return (capabilities ?? []).map(renderCapabilityCard).join("");
}

export function resolveLabBadgeClass(status) {
  const lower = String(status ?? "").toLowerCase();
  if (lower.includes("completed")) return "pf-badge--prod";
  if (lower.includes("prototype")) return "pf-badge--proto";
  return "pf-badge--dev";
}

function renderLabCard(item) {
  const footer = item.href
    ? `<a href="${escapeAttr(item.href)}" target="_blank" rel="noopener" class="fw-semibold">${escapeHtml(item.linkLabel ?? "Explore GitHub")} <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i></a>`
    : escapeHtml(item.footerNote ?? "In active development");

  return `
    <div class="col-md-6 col-lg-4">
      <article class="pf-card d-flex flex-column">
        <div class="d-flex flex-wrap gap-2 mb-2">
          <span class="pf-badge ${resolveLabBadgeClass(item.status)}">${escapeHtml(item.status)}</span>
          <span class="pf-badge pf-badge--conf">${escapeHtml(item.category)}</span>
        </div>
        <h3 class="h5 mb-2">${escapeHtml(item.title)}</h3>
        <p class="pf-project-kv"><strong>Problem:</strong> ${escapeHtml(item.problem)}</p>
        <p class="pf-project-kv"><strong>Approach:</strong> ${escapeHtml(item.approach)}</p>
        <div class="my-2">${renderPills(item.technologies)}</div>
        <div class="mt-auto pt-3 pf-divider-top small" style="color:var(--pf-text-muted);">${footer}</div>
      </article>
    </div>`;
}

export function renderLabCards(items) {
  return (items ?? []).map(renderLabCard).join("");
}
