/**
 * Smooth in-page scrolling for hash links (e.g. index.html#experience).
 * Avoids full reload when the target is already on the current page.
 */

const HEADER_GAP = 5;

function normalizePageFile(pathname) {
  const file = String(pathname ?? "").split("/").pop() || "";
  if (!file || file === "index.html") {
    return "index.html";
  }
  return file;
}

function isSamePage(url) {
  return normalizePageFile(url.pathname) === normalizePageFile(window.location.pathname);
}

function resolveHashTarget(hash) {
  if (!hash || hash === "#") {
    return null;
  }

  try {
    return document.querySelector(decodeURIComponent(hash));
  } catch (_error) {
    return null;
  }
}

function getStickyHeaderOffset() {
  const header = document.querySelector("#header");
  if (!header) {
    return 0;
  }

  const styles = window.getComputedStyle(header);
  const position = styles.position;
  if (position !== "fixed" && position !== "sticky") {
    return 0;
  }

  return Math.ceil(header.getBoundingClientRect().height) + HEADER_GAP;
}

export function scrollToHash(hash, options = {}) {
  const { updateHistory = true } = options;
  const target = resolveHashTarget(hash);
  if (!target) {
    return false;
  }

  const top = Math.max(
    0,
    window.scrollY + target.getBoundingClientRect().top - getStickyHeaderOffset()
  );

  window.scrollTo({ top, behavior: "smooth" });

  if (updateHistory) {
    const nextUrl = `${window.location.pathname}${window.location.search}${hash}`;
    history.pushState(null, "", nextUrl);
  }

  return true;
}

function closeMobileNavIfOpen() {
  if (!document.body.classList.contains("mobile-nav-active")) {
    return;
  }

  const toggle = document.querySelector(".mobile-nav-toggle");
  if (toggle) {
    toggle.click();
  }
}

/**
 * Intercept same-page hash clicks and smooth-scroll instead of reloading.
 */
export function initSmoothHashNav(root = document) {
  root.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) {
      return;
    }

    const href = link.getAttribute("href");
    if (!href || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return;
    }

    let url;
    try {
      url = new URL(href, window.location.href);
    } catch (_error) {
      return;
    }

    if (url.origin !== window.location.origin || !url.hash) {
      return;
    }

    if (!isSamePage(url)) {
      return;
    }

    event.preventDefault();
    closeMobileNavIfOpen();
    setActiveNavHash(url.hash);
    scrollToHash(url.hash);
  });
}

function setActiveNavHash(hash) {
  const navLinks = Array.from(document.querySelectorAll("#navmenu a[href]"));
  if (!navLinks.length) {
    return;
  }

  let matched = false;
  navLinks.forEach((link) => {
    let linkHash = "";
    try {
      linkHash = new URL(link.getAttribute("href"), window.location.href).hash;
    } catch (_error) {
      return;
    }

    const isMatch = Boolean(hash) && linkHash === hash;
    if (isMatch) {
      matched = true;
    }
    link.classList.toggle("active", isMatch);
  });

  if (!matched && navLinks[0]) {
    navLinks[0].classList.add("active");
  }
}

/**
 * Keeps the navbar `.active` link in sync with the currently visible section on scroll.
 */
export function initNavScrollSpy(root = document) {
  const navLinks = Array.from(root.querySelectorAll("#navmenu a[href]"));
  const entries = navLinks
    .map((link) => {
      let url;
      try {
        url = new URL(link.getAttribute("href"), window.location.href);
      } catch (_error) {
        return null;
      }
      if (!url.hash || !isSamePage(url)) {
        return null;
      }
      const section = resolveHashTarget(url.hash);
      return section ? { hash: url.hash, section } : null;
    })
    .filter(Boolean);

  if (!entries.length) {
    return;
  }

  let ticking = false;
  const update = () => {
    ticking = false;
    const scrollPos = window.scrollY + getStickyHeaderOffset() + 80;
    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    if (nearBottom) {
      setActiveNavHash(entries[entries.length - 1].hash);
      return;
    }

    let currentHash = entries[0].hash;
    for (const entry of entries) {
      const sectionTop = window.scrollY + entry.section.getBoundingClientRect().top;
      if (scrollPos >= sectionTop) {
        currentHash = entry.hash;
      }
    }
    setActiveNavHash(currentHash);
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("hashchange", () => setActiveNavHash(window.location.hash));
  update();
}

/**
 * After dynamic content renders, scroll to the URL hash if present.
 */
export function scrollToHashOnReady() {
  const { hash } = window.location;
  if (!hash) {
    return;
  }

  requestAnimationFrame(() => {
    setActiveNavHash(hash);
    scrollToHash(hash, { updateHistory: false });
  });
}
