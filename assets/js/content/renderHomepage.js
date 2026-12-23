/**
 * Modular capability-driven homepage renderer (Phase 2).
 * Reuses existing config data (resumeData, aboutData, portfolio, services, certifications, explore).
 */

import { buildExploreDetailsUrl } from "../knowledge-hub/knowledgeHubTopicUrl.js";
import { getPage } from "./configStore.js";
import {
  escapeAttr,
  escapeHtml,
  renderCapabilityCards,
  renderLabCards,
  renderPills,
  renderSectionHeader
} from "./showcaseCards.js";

function getSectionData(pageKey, sectionType) {
  const page = getPage(pageKey);
  return (page?.sections ?? []).find((section) => section.type === sectionType)?.data ?? {};
}

function renderHero(heroData, showcase) {
  const intro = heroData?.intro ?? {};
  const hero = showcase?.hero ?? {};
  const statusVisible = intro?.statusBadge?.visible !== false;
  const statusLabel = hero.statusLabel || intro?.statusBadge?.label || "Available for Work";
  const proofChips = hero.proofChips ?? [];
  const metaRows = hero.profileMeta ?? [];

  return `
    <section id="hero" class="pf-hero">
      <div class="container">
        <div class="row align-items-center g-4 g-lg-5">
          <div class="col-lg-8">
            ${
              statusVisible
                ? `<div class="pf-status-pill"><span class="pf-status-dot" aria-hidden="true"></span>${escapeHtml(statusLabel)}</div>`
                : ""
            }
            <h1 class="pf-hero-title">
              ${escapeHtml(hero.titleStart ?? "Designing")} <span>${escapeHtml(hero.titleHighlight ?? "governed data platforms")}</span>${escapeHtml(hero.titleEnd ?? ", enterprise analytics & applied AI systems.")}
            </h1>
            <p class="pf-hero-lead">${escapeHtml(hero.lead ?? intro.bio ?? "")}</p>
            ${
              proofChips.length
                ? `<div class="pf-proof-strip">${proofChips.map((chip) => `<span class="pf-proof-chip">${escapeHtml(chip)}</span>`).join("")}</div>`
                : ""
            }
            <div class="d-flex flex-wrap gap-2">
              <a href="${escapeAttr(heroData?.contacts?.primaryCta?.href ?? "contact.html")}" class="pf-btn-teal">
                <i class="bi bi-calendar-event-fill" aria-hidden="true"></i> Contact / Book a Call
              </a>
              <a href="#case-studies" class="pf-btn-outline">
                <i class="bi bi-layers" aria-hidden="true"></i> Enterprise Case Studies
              </a>
            </div>
          </div>
          <div class="col-lg-4">
            <div class="pf-profile-card">
              <div class="mb-3">
                <h2 class="h5 mb-1">${escapeHtml(hero.name ?? "Karim ELShetihy")}</h2>
                <p class="small mb-0" style="color:var(--pf-accent-bright);">${escapeHtml(hero.role ?? "Senior Data Management Engineer")}</p>
                <p class="small mb-0" style="color:var(--pf-text-muted);">${escapeHtml(hero.affiliation ?? "E-Finance · MBA Candidate")}</p>
              </div>
              ${metaRows
                .map(
                  (row) => `
                <div class="pf-meta-row">
                  <span>${escapeHtml(row.label)}</span>
                  <span>${escapeHtml(row.value)}</span>
                </div>`
                )
                .join("")}
              <div class="d-flex gap-2 mt-3 pt-2 pf-divider-top">
                <a href="https://www.linkedin.com/in/karimelshetihy" target="_blank" rel="noopener" class="pf-btn-outline flex-fill justify-content-center py-2" style="font-size:0.82rem;"><i class="bi bi-linkedin" aria-hidden="true"></i> LinkedIn</a>
                <a href="https://github.com/karimelshetihy" target="_blank" rel="noopener" class="pf-btn-outline flex-fill justify-content-center py-2" style="font-size:0.82rem;"><i class="bi bi-github" aria-hidden="true"></i> GitHub</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

function renderBusinessImpact(aboutData, showcase) {
  const header = showcase?.sections?.impact ?? {};
  const metrics = showcase?.impactMetrics ?? [];
  const awards = aboutData?.career?.awards ?? [];

  return `
    <section id="impact" class="pf-section pf-section--alt">
      <div class="container">
        ${renderSectionHeader(header)}
        <div class="row g-3 mb-4">
          ${metrics
            .map(
              (metric) => `
            <div class="col-sm-6 col-lg-3">
              <div class="pf-card">
                <div class="pf-metric-value">${escapeHtml(metric.value)}</div>
                <div class="pf-metric-label">${escapeHtml(metric.label)}</div>
                <p class="pf-metric-detail">${escapeHtml(metric.detail)}</p>
              </div>
            </div>`
            )
            .join("")}
        </div>
        ${
          awards.length
            ? `<div class="row g-3">
                ${awards
                  .map(
                    (award) => `
                  <div class="col-md-6 col-lg-3">
                    <div class="pf-card py-3">
                      <div class="d-flex align-items-center gap-2 mb-1">
                        <i class="bi ${escapeAttr(award.icon ?? "bi-award")}" style="color:var(--pf-accent-bright);" aria-hidden="true"></i>
                        <strong class="small" style="color:var(--pf-text-primary);">${escapeHtml(award.title)}</strong>
                      </div>
                      <p class="pf-metric-detail">${escapeHtml(award.description)}</p>
                    </div>
                  </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    </section>`;
}

function renderCapabilities(showcase) {
  const header = showcase?.sections?.capabilities ?? {};
  return `
    <section id="capabilities" class="pf-section">
      <div class="container">
        ${renderSectionHeader(header)}
        <div class="row g-4">${renderCapabilityCards(showcase?.capabilities)}</div>
      </div>
    </section>`;
}

function renderEnterpriseCaseStudies(showcase) {
  const header = showcase?.sections?.caseStudies ?? {};
  const portfolioData = getSectionData("case-studies", "portfolioDynamic");
  const studies = (portfolioData.projects ?? []).filter(
    (study) => study.view_at_home === 1 || study.view_at_home === true
  );
  return `
    <section id="case-studies" class="pf-section pf-section--alt">
      <div class="container">
        ${renderSectionHeader(header)}
        <div class="row g-4">
          ${studies
            .map(
              (study) => `
            <div class="col-lg-4">
              <article class="pf-card d-flex flex-column">
                <div class="pf-project-thumb">
                  <img src="${escapeAttr(study.image)}" alt="${escapeAttr(study.title)}" loading="lazy">
                </div>
                <div class="d-flex flex-wrap gap-2 mb-2">
                  <span class="pf-badge pf-badge--prod">${escapeHtml(study.status ?? "Production")}</span>
                  <span class="pf-badge pf-badge--conf"><i class="bi bi-shield-lock" aria-hidden="true"></i> ${escapeHtml(study.categoryBadge ?? "Enterprise · Confidential")}</span>
                </div>
                <h3 class="h5 mb-2">${escapeHtml(study.title)}</h3>
                <p class="pf-project-kv"><strong>Problem:</strong> ${escapeHtml(study.problem)}</p>
                <p class="pf-project-kv"><strong>Solution:</strong> ${escapeHtml(study.solution)}</p>
                <p class="pf-project-kv"><strong>Outcome:</strong> ${escapeHtml(study.outcome)}</p>
                <div class="my-2">${renderPills(study.technologies ?? study.tools)}</div>
                <div class="mt-auto pt-3 pf-divider-top">
                  <a href="case-study-details.html?project=${encodeURIComponent(study.id)}" class="small fw-semibold">
                    Read full case study <i class="bi bi-arrow-right" aria-hidden="true"></i>
                  </a>
                </div>
              </article>
            </div>`
            )
            .join("")}
        </div>
      </div>
    </section>`;
}

function renderEngineeringLab(showcase) {
  const header = showcase?.sections?.engineeringLab ?? {};
  const labData = getSectionData("engineering-lab", "labPage");
  const homeLabItems = (labData.items ?? []).filter(
    (item) => item.view_at_home === 1 || item.view_at_home === true
  );
  return `
    <section id="engineering-lab" class="pf-section">
      <div class="container">
        ${renderSectionHeader(header)}
        <div class="row g-4">${renderLabCards(homeLabItems)}</div>
      </div>
    </section>`;
}

function renderTechnicalValidation(showcase) {
  const header = showcase?.sections?.validation ?? {};
  const validation = showcase?.technicalValidation ?? {};
  const cicdSteps = validation.cicdSteps ?? [];
  const archSteps = validation.architectureSteps ?? [];

  return `
    <section id="validation" class="pf-section pf-section--alt">
      <div class="container">
        ${renderSectionHeader(header)}
        <div class="row g-4">
          <div class="col-lg-6">
            <div class="pf-card">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="pf-cap-num">PRODUCTION BENCHMARK</span>
                <span class="pf-badge pf-badge--prod">-37% RAM · -24% Cost</span>
              </div>
              <h3 class="h5 mb-2">SSAS Semantic Layer Memory Optimization</h3>
              <p class="small mb-3" style="color:var(--pf-text-muted);">Targeted model optimization and machine-level monitoring reduced memory footprint without sacrificing analytical query coverage.</p>
              <div class="mb-3">
                <div class="d-flex justify-content-between small">
                  <span>Before Optimization</span>
                  <strong style="font-family:var(--pf-font-mono); color:var(--pf-text-primary);">780 GB</strong>
                </div>
                <div class="pf-bench-track"><div class="pf-bench-fill--before"></div></div>
              </div>
              <div class="mb-3">
                <div class="d-flex justify-content-between small">
                  <span>After Optimization</span>
                  <strong style="font-family:var(--pf-font-mono); color:var(--pf-accent-bright);">490 GB (-290 GB)</strong>
                </div>
                <div class="pf-bench-track"><div class="pf-bench-fill--after"></div></div>
              </div>
              <p class="small mb-0" style="color:var(--pf-text-muted);">
                <i class="bi bi-check2-circle me-1" style="color:var(--pf-accent);" aria-hidden="true"></i>
                Outcome: <strong>24% reduction</strong> in supporting infrastructure costs.
              </p>
            </div>
          </div>

          <div class="col-lg-6">
            <div class="pf-card">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="pf-cap-num">DATAOPS DELIVERY FLOW</span>
                <span class="pf-badge pf-badge--conf">Zero Manual Deploys</span>
              </div>
              <h3 class="h5 mb-2">Version-Controlled SSAS Release Pipeline</h3>
              <p class="small mb-2" style="color:var(--pf-text-muted);">Replaced ad-hoc Visual Studio publishing with Git-backed automated promotion across environments.</p>
              <div class="pf-flow-steps">
                ${cicdSteps
                  .map(
                    (step) => `
                  <div class="pf-flow-step">
                    <span class="pf-flow-step-num">${escapeHtml(step.step)}</span>
                    <strong>${escapeHtml(step.title)}</strong>
                    <span style="color:var(--pf-text-muted);">${escapeHtml(step.detail)}</span>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>

          <div class="col-12">
            <div class="pf-card">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <span class="pf-cap-num">ENTERPRISE REFERENCE ARCHITECTURE</span>
                  <h3 class="h5 mb-0 mt-1">Governed End-to-End Analytics &amp; Security Pattern</h3>
                </div>
                <span class="pf-badge pf-badge--conf">Mermaid diagrams supported on full case studies</span>
              </div>
              <div class="pf-flow-steps">
                ${archSteps
                  .map(
                    (step) => `
                  <div class="pf-flow-step">
                    <span class="pf-flow-step-num">${escapeHtml(step.layer)}</span>
                    <strong>${escapeHtml(step.title)}</strong>
                    <span style="color:var(--pf-text-muted);">${escapeHtml(step.detail)}</span>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

function renderExperience(showcase) {
  const header = showcase?.sections?.experience ?? {};
  const resumeData = getSectionData("experience", "resumeData");
  const experience = resumeData.experience ?? [];
  return `
    <section id="experience" class="pf-section">
      <div class="container">
        ${renderSectionHeader(header)}
        <div class="row">
          <div class="col-lg-10">
            ${experience
              .map((role) => {
                const bullets = (role.highlights ?? []).slice(0, 2);
                return `
                  <div class="pf-timeline-item">
                    <span class="pf-date">${escapeHtml(role.dates)}</span>
                    <h3 class="h5 mb-0 mt-1">${escapeHtml(role.title)}</h3>
                    <p class="small mb-2" style="color:var(--pf-text-muted);">${escapeHtml(role.subtitle)}</p>
                    <ul class="pf-exp-list">
                      ${bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
                    </ul>
                  </div>`;
              })
              .join("")}
          </div>
        </div>
      </div>
    </section>`;
}

function renderKnowledgeHub(aboutData, showcase) {
  const header = showcase?.sections?.knowledgeHub ?? {};
  const guides = (aboutData?.latestGuides?.guides ?? []).slice(0, 4);
  return `
    <section id="knowledge-hub" class="pf-section pf-section--alt">
      <div class="container">
        ${renderSectionHeader({
          ...header,
          subtitle: header.subtitle ?? aboutData?.latestGuides?.subtitle
        })}
        <div class="row g-3">
          ${guides
            .map(
              (guide) => `
            <div class="col-md-6 col-lg-3">
              <a href="${escapeAttr(buildExploreDetailsUrl(guide.id))}" class="pf-card d-block">
                <span class="pf-badge pf-badge--prod mb-2">${escapeHtml(guide.group ?? guide.categoryId ?? "Guide")}</span>
                <h3 class="h6 mb-2">${escapeHtml(guide.title)}</h3>
                <p class="pf-metric-detail">${escapeHtml(guide.description ?? guide.summary ?? "")}</p>
              </a>
            </div>`
            )
            .join("")}
        </div>
      </div>
    </section>`;
}

function renderServicesSummary(showcase) {
  const header = showcase?.sections?.services ?? {};
  const servicesData = getSectionData("services", "servicesData");
  const services = (servicesData.items ?? []).filter(
    (item) => item.view_at_home === 1 || item.view_at_home === true
  );
  return `
    <section id="services" class="pf-section">
      <div class="container">
        ${renderSectionHeader(header)}
        <div class="row g-3">
          ${services
            .map(
              (svc) => `
            <div class="col-md-6 col-lg-3">
              <div class="pf-card">
                <i class="bi ${escapeAttr(svc.icon ?? "bi-diagram-3")} fs-4 mb-2 d-block" style="color:var(--pf-accent-bright);" aria-hidden="true"></i>
                <h3 class="h6">${escapeHtml(svc.title)}</h3>
                <p class="pf-metric-detail">${escapeHtml(svc.description)}</p>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    </section>`;
}

function getInitials(fullName) {
  const nameParts = String(fullName ?? "").split(/[\s.]+/).filter(Boolean);
  const firstInitial = nameParts[0]?.[0] ?? "";
  const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : "";
  return (firstInitial + lastInitial).toUpperCase();
}

function renderTestimonialsAndContact(aboutData, showcase) {
  const endorsementsHeader = showcase?.sections?.endorsements ?? {};
  const contactHeader = showcase?.sections?.contact ?? {};
  const testimonials = aboutData?.testimonials?.items ?? [];
  const hire = aboutData?.hireMe ?? {};
  const swiperConfig = {
    loop: testimonials.length > 3,
    speed: 600,
    autoplay: { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true },
    slidesPerView: 1,
    spaceBetween: 20,
    breakpoints: {
      768: { slidesPerView: 2 },
      992: { slidesPerView: 3 }
    },
    pagination: { el: ".swiper-pagination", type: "bullets", clickable: true }
  };

  return `
    <section id="contact" class="pf-section pf-section--alt">
      <div class="container">
        ${
          testimonials.length
            ? `<div class="mb-5">
                ${endorsementsHeader.eyebrow ? `<span class="pf-eyebrow">${escapeHtml(endorsementsHeader.eyebrow)}</span>` : ""}
                <h2 class="pf-section-title">${escapeHtml(endorsementsHeader.title)}</h2>
                ${endorsementsHeader.subtitle ? `<p class="pf-section-subtitle">${escapeHtml(endorsementsHeader.subtitle)}</p>` : ""}
                <div class="swiper init-swiper pf-testimonials-swiper mt-4">
                  <script type="application/json" class="swiper-config">${JSON.stringify(swiperConfig)}</script>
                  <div class="swiper-wrapper">
                    ${testimonials
                      .map(
                        (item) => `
                      <div class="swiper-slide h-auto">
                        <figure class="pf-card pf-testimonial">
                          <i class="bi bi-quote pf-testimonial-mark" aria-hidden="true"></i>
                          <blockquote class="pf-testimonial-quote">${escapeHtml(item.quote)}</blockquote>
                          <figcaption class="pf-testimonial-author">
                            <span class="pf-testimonial-avatar" aria-hidden="true">${escapeHtml(getInitials(item.name))}</span>
                            <span>
                              <strong class="pf-testimonial-name">${escapeHtml(item.name)}</strong>
                              ${item.role ? `<span class="pf-testimonial-role">${escapeHtml(item.role)}</span>` : ""}
                            </span>
                          </figcaption>
                        </figure>
                      </div>`
                      )
                      .join("")}
                  </div>
                  <div class="swiper-pagination"></div>
                </div>
              </div>`
            : ""
        }

        <div class="pf-card pf-cta-band p-4 p-lg-5">
          <div class="row align-items-center g-4">
            <div class="col-lg-8">
              ${contactHeader.eyebrow ? `<span class="pf-eyebrow">${escapeHtml(contactHeader.eyebrow)}</span>` : ""}
              <h2 class="pf-section-title mb-2">${escapeHtml(contactHeader.title)}</h2>
              <p class="pf-section-subtitle">${escapeHtml(contactHeader.subtitle ?? hire.subtitle)}</p>
            </div>
            <div class="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <a href="contact.html" class="pf-btn-teal"><i class="bi bi-send-fill" aria-hidden="true"></i> Send a Message</a>
              <a href="${escapeAttr(hire.buttonHref ?? "mailto:karim.elshetihy@gmail.com")}" class="pf-btn-outline"><i class="bi bi-envelope" aria-hidden="true"></i> Email Directly</a>
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

export function renderHomepageShowcase(heroData, aboutData) {
  const showcase = aboutData?.showcase ?? {};
  return [
    renderHero(heroData, showcase),
    renderBusinessImpact(aboutData, showcase),
    renderCapabilities(showcase),
    renderEnterpriseCaseStudies(showcase),
    renderEngineeringLab(showcase),
    renderTechnicalValidation(showcase),
    renderExperience(showcase),
    renderKnowledgeHub(aboutData, showcase),
    renderServicesSummary(showcase),
    renderTestimonialsAndContact(aboutData, showcase)
  ].join("\n");
}
