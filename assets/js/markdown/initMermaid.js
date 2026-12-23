let mermaidReady = null;
let themeObserverAttached = false;
let modalEl = null;

function isLightTheme() {
  return document.documentElement.getAttribute("data-theme") === "light";
}

function getMermaidConfig() {
  if (isLightTheme()) {
    return {
      startOnLoad: false,
      theme: "neutral",
      securityLevel: "strict",
      fontFamily: "Inter, system-ui, sans-serif",
      themeVariables: {
        fontSize: "15px"
      }
    };
  }

  return {
    startOnLoad: false,
    theme: "base",
    securityLevel: "strict",
    fontFamily: "Inter, system-ui, sans-serif",
    themeVariables: {
      darkMode: true,
      fontSize: "15px",
      background: "#0c182c",
      primaryColor: "#11213a",
      primaryTextColor: "#f1f5f9",
      primaryBorderColor: "#34b7a7",
      lineColor: "#5eead4",
      secondaryColor: "#162946",
      tertiaryColor: "#0f1e36",
      textColor: "#e2e8f0",
      nodeTextColor: "#f1f5f9",
      edgeLabelBackground: "#0c182c",
      clusterBkg: "#0b1526",
      clusterBorder: "#34b7a7"
    }
  };
}

function loadMermaid() {
  if (window.mermaid) {
    return Promise.resolve(window.mermaid);
  }

  if (!mermaidReady) {
    mermaidReady = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL("../../vendor/mermaid/mermaid.min.js", import.meta.url).href;
      script.onload = () => {
        if (!window.mermaid) {
          reject(new Error("Mermaid did not initialize."));
          return;
        }
        resolve(window.mermaid);
      };
      script.onerror = () => reject(new Error("Could not load Mermaid."));
      document.head.appendChild(script);
    });
  }

  return mermaidReady;
}

function openDiagramModal(svgEl) {
  if (!svgEl) return;

  if (!modalEl) {
    modalEl = document.createElement("div");
    modalEl.className = "pf-mermaid-modal";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.setAttribute("aria-label", "Expanded diagram");
    modalEl.innerHTML = `
      <div class="pf-mermaid-modal-inner">
        <button type="button" class="pf-mermaid-modal-close" aria-label="Close expanded diagram">
          <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
        <div class="pf-mermaid-modal-body"></div>
      </div>`;
    modalEl.addEventListener("click", (event) => {
      if (event.target === modalEl || event.target.closest(".pf-mermaid-modal-close")) {
        modalEl.classList.remove("is-open");
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modalEl?.classList.contains("is-open")) {
        modalEl.classList.remove("is-open");
      }
    });
    document.body.appendChild(modalEl);
  }

  const body = modalEl.querySelector(".pf-mermaid-modal-body");
  const clone = svgEl.cloneNode(true);
  clone.removeAttribute("style");
  clone.style.width = "100%";
  clone.style.height = "auto";
  clone.style.maxWidth = "100%";
  body.innerHTML = "";
  body.appendChild(clone);
  modalEl.classList.add("is-open");
}

function enhanceMermaidWrappers(nodes) {
  nodes.forEach((node) => {
    const wrap = node.closest(".portfolio-article-mermaid-wrap");
    if (!wrap || wrap.querySelector(".pf-mermaid-expand")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pf-mermaid-expand";
    btn.innerHTML = '<i class="bi bi-arrows-fullscreen" aria-hidden="true"></i>';
    btn.setAttribute("aria-label", "Expand diagram");
    btn.title = "Expand diagram";
    btn.addEventListener("click", () => {
      openDiagramModal(node.querySelector("svg"));
    });
    wrap.appendChild(btn);
  });
}

function renderMermaidNodes(nodes) {
  if (!nodes.length) return;

  nodes.forEach((node) => {
    if (!node.dataset.mermaidSource) {
      node.dataset.mermaidSource = node.textContent ?? "";
    }
    node.removeAttribute("data-processed");
    node.textContent = node.dataset.mermaidSource;
  });

  loadMermaid()
    .then((mermaid) => {
      mermaid.initialize(getMermaidConfig());
      return mermaid.run({ nodes });
    })
    .then(() => {
      enhanceMermaidWrappers(nodes);
    })
    .catch((error) => {
      console.error("Mermaid render failed:", error);
    });
}

function attachThemeObserver() {
  if (themeObserverAttached) return;
  themeObserverAttached = true;

  const observer = new MutationObserver(() => {
    const allNodes = [...document.querySelectorAll(".mermaid[data-mermaid-source]")];
    if (allNodes.length) {
      renderMermaidNodes(allNodes);
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });
}

export function initMermaid(root = document) {
  const nodes = [...root.querySelectorAll(".mermaid:not([data-processed])")];
  if (!nodes.length) {
    return;
  }

  attachThemeObserver();
  renderMermaidNodes(nodes);
}
