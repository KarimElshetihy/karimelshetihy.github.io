import {
  collectCategoryFilters,
  getProjectCategories
} from "./case-studies/categories.js";
import {
  hasCustomDetailsUrl,
  isLinkableProject
} from "./content/contentAvailability.js";
import {
  buildProjectId,
  getFeaturedFlag,
  isProjectVisible,
  sortProjectsForDisplay
} from "./case-studies/projectUtils.js";
import { buildPortfolioDetailsUrl } from "./case-studies/projectIdFromUrl.js";
import { getPage, getPortfolioPage } from "./content/configStore.js";
import {
  escapeAttr,
  escapeHtml,
  renderPills,
  resolveLabBadgeClass
} from "./content/showcaseCards.js";

document.addEventListener(
  "site:ready",
  () => {
    startPortfolio();
  },
  { once: false }
);

function startPortfolio() {
  const projectsContainer = document.getElementById("portfolio-container");
  const filtersContainer = document.getElementById("portfolio-filters");
  const countEl = document.getElementById("portfolio-count");

  if (!projectsContainer || !filtersContainer) return;

  try {
    const pageData = getPortfolioPage();
    const portfolioSection = (pageData.sections || []).find(
      (section) => section.type === "portfolioDynamic"
    );
    const allProjects = portfolioSection?.data?.projects || [];
    const projects = allProjects.filter(isProjectVisible);

    if (!Array.isArray(allProjects) || allProjects.length === 0) {
      throw new Error("No projects found in portfolio page data.");
    }

    if (projects.length === 0) {
      throw new Error("No visible projects in portfolio page data.");
    }

    const sortedProjects = sortProjectsForDisplay(projects);
    renderFilterButtons(filtersContainer, collectCategoryFilters(sortedProjects));
    projectsContainer.innerHTML = sortedProjects
      .map((project) => renderCaseStudyCard(project, project))
      .join("");

    bindCategoryFilters(filtersContainer, projectsContainer, countEl);
  } catch (error) {
    projectsContainer.innerHTML = `<p class="text-center text-danger">${escapeHtml(error.message)}</p>`;
  }
}

function renderFilterButtons(filtersContainer, categories) {
  categories.forEach((label, categoryId) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pf-filter-btn";
    button.setAttribute("data-filter", categoryId);
    button.setAttribute("aria-pressed", "false");
    button.textContent = label;
    filtersContainer.appendChild(button);
  });
}

function resolveStatusBadge(project, showcaseMeta) {
  if (showcaseMeta?.status) {
    return { label: showcaseMeta.status, cls: "pf-badge--prod" };
  }
  if (project.status) {
    return { label: project.status, cls: resolveLabBadgeClass(project.status) };
  }
  if (isLinkableProject(project)) {
    return { label: "Production", cls: "pf-badge--prod" };
  }
  return { label: "In Development", cls: "pf-badge--dev" };
}

function renderCaseStudyCard(project, showcaseMeta) {
  const projectId = buildProjectId(project);
  const categories = getProjectCategories(project);
  const categorySlugs = categories.map((cat) => cat.id).filter(Boolean).join(" ");
  const isFeatured = getFeaturedFlag(project) === 1;
  const linkable = isLinkableProject(project);
  const detailsUrl = hasCustomDetailsUrl(project)
    ? project.details.trim()
    : buildPortfolioDetailsUrl(projectId);

  const statusBadge = resolveStatusBadge(project, showcaseMeta);
  const confLabel = showcaseMeta?.categoryBadge
    ? showcaseMeta.categoryBadge
    : project.isConfidential
      ? "Enterprise · Confidential"
      : categories[0]?.label ?? "Project";
  const confIcon = project.isConfidential || showcaseMeta?.categoryBadge
    ? '<i class="bi bi-shield-lock" aria-hidden="true"></i> '
    : "";
  const featuredBadge = isFeatured
    ? '<span class="pf-badge pf-badge--proto"><i class="bi bi-star-fill" aria-hidden="true"></i> Featured</span>'
    : "";

  const summaryHtml = showcaseMeta
    ? `
        <p class="pf-project-kv"><strong>Problem:</strong> ${escapeHtml(showcaseMeta.problem)}</p>
        <p class="pf-project-kv"><strong>Solution:</strong> ${escapeHtml(showcaseMeta.solution)}</p>
        <p class="pf-project-kv"><strong>Outcome:</strong> ${escapeHtml(showcaseMeta.outcome)}</p>`
    : `<p class="pf-project-kv">${escapeHtml(project.subtitle || project.description || "Case study documentation in progress.")}</p>`;

  const tools = showcaseMeta?.technologies?.length
    ? showcaseMeta.technologies
    : Array.isArray(project.tools)
      ? project.tools
      : [];

  const actionLinks = [];
  if (linkable) {
    actionLinks.push(
      `<a href="${escapeAttr(detailsUrl)}" class="small fw-semibold">Read full case study <i class="bi bi-arrow-right" aria-hidden="true"></i></a>`
    );
  }
  if (project.github) {
    actionLinks.push(
      `<a href="${escapeAttr(project.github)}" target="_blank" rel="noopener" class="small fw-semibold"><i class="bi bi-github" aria-hidden="true"></i> GitHub</a>`
    );
  }
  if (project.demo) {
    actionLinks.push(
      `<a href="${escapeAttr(project.demo)}" target="_blank" rel="noopener" class="small fw-semibold"><i class="bi bi-box-arrow-up-right" aria-hidden="true"></i> Demo</a>`
    );
  }

  const footerHtml = actionLinks.length
    ? `<div class="d-flex flex-wrap align-items-center justify-content-between gap-2">${actionLinks.join("")}</div>`
    : `<span class="small" style="color:var(--pf-text-muted);">Case study write-up coming soon</span>`;

  const imageSrc = showcaseMeta?.image || project.image || "";
  const thumbHtml = imageSrc
    ? `<div class="pf-project-thumb"><img src="${escapeAttr(imageSrc)}" alt="${escapeAttr(project.title)}" loading="lazy"></div>`
    : "";

  return `
    <div class="col-md-6 col-lg-4 pf-case-col" data-categories="${escapeAttr(categorySlugs)}">
      <article class="pf-card d-flex flex-column h-100">
        ${thumbHtml}
        <div class="d-flex flex-wrap gap-2 mb-2">
          <span class="pf-badge ${statusBadge.cls}">${escapeHtml(statusBadge.label)}</span>
          <span class="pf-badge pf-badge--conf">${confIcon}${escapeHtml(confLabel)}</span>
          ${featuredBadge}
        </div>
        <h3 class="h5 mb-2">${escapeHtml(project.title)}</h3>
        ${summaryHtml}
        <div class="my-2">${renderPills(tools)}</div>
        <div class="mt-auto pt-3 pf-divider-top">${footerHtml}</div>
      </article>
    </div>`;
}

function bindCategoryFilters(filtersContainer, projectsContainer, countEl) {
  const cards = Array.from(projectsContainer.querySelectorAll(".pf-case-col"));

  const updateCount = (visible) => {
    if (!countEl) return;
    countEl.textContent = `${visible} ${visible === 1 ? "case study" : "case studies"}`;
  };

  updateCount(cards.length);

  filtersContainer.addEventListener("click", (event) => {
    const button = event.target.closest(".pf-filter-btn");
    if (!button) return;

    const filter = button.getAttribute("data-filter") || "all";

    filtersContainer.querySelectorAll(".pf-filter-btn").forEach((btn) => {
      const active = btn === button;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    let visibleCount = 0;
    cards.forEach((card) => {
      const slugs = (card.getAttribute("data-categories") || "").split(/\s+/).filter(Boolean);
      const show = filter === "all" || slugs.includes(filter);
      card.classList.toggle("d-none", !show);
      if (show) visibleCount += 1;
    });

    updateCount(visibleCount);
  });
}
