/**
 * Interactive behaviors and 5-language rendering engine for kianahaghighat.cv.
 * Supported languages: English (en), Italian (it), German (de), French (fr), Persian (fa - RTL).
 * Zero external runtime dependencies — clean Vanilla JS.
 */
(function () {
  "use strict";

  const data = window.SITE_DATA;
  const i18n = window.SITE_I18N;
  if (!data || !i18n) return;

  const SUPPORTED_CODES = i18n.supported.map((l) => l.code);

  const appState = {
    lang: "en",
    pubTab: "all",
    pubStatus: "all",
    pubQuery: "",
    expTrack: "all",
    skillDomain: "all"
  };

  let toastTimer = null;

  // =========================================================================
  // Utilities, Citations & Toast Feedback
  // =========================================================================

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getLocale() {
    return i18n.translations[appState.lang] || i18n.translations.en;
  }

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function tStatus(raw) {
    const loc = getLocale();
    return (loc.ui.statuses && loc.ui.statuses[raw]) || raw;
  }

  function arrowChar() {
    return appState.lang === "fa" ? "↖" : "↗";
  }

  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el || !message) return;
    el.textContent = message;
    el.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, 2400);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  function buildJournalApa(item) {
    const statusNote = item.status === "Under Revision" ? " [Under Revision]" : "";
    const urlPart = item.url ? ` ${item.url}` : "";
    return `Haghighatnejad Chobari, K., et al. (${item.year}). ${item.title}. ${item.journal}.${statusNote}${urlPart}`;
  }

  function buildJournalBibtex(item) {
    const lines = [
      `@article{${item.bibtexKey},`,
      `  author  = {Haghighatnejad Chobari, Kiana and others},`,
      `  title   = {{${item.title}}},`,
      `  journal = {${item.journal}},`,
      `  year    = {${item.year}}${item.doi || item.status === "Under Revision" ? "," : ""}`
    ];
    if (item.doi) {
      lines.push(`  doi     = {${item.doi}}`);
    } else if (item.status === "Under Revision") {
      lines.push(`  note    = {Under Revision}`);
    }
    lines.push("}");
    return lines.join("\n");
  }

  function buildConfApa(item) {
    const yr = /^\d{4}$/.test(String(item.year)) ? item.year : "n.d.";
    return `Haghighatnejad Chobari, K., et al. (${yr}). ${item.title}. In ${item.venue}. ${item.url}`;
  }

  function buildConfBibtex(item) {
    const yr = /^\d{4}$/.test(String(item.year)) ? item.year : "2019";
    return [
      `@inproceedings{${item.bibtexKey},`,
      `  author    = {Haghighatnejad Chobari, Kiana and others},`,
      `  title     = {{${item.title}}},`,
      `  booktitle = {${item.venue}},`,
      `  year      = {${yr}},`,
      `  url       = {${item.url}}`,
      "}"
    ].join("\n");
  }

  function buildBookApa(item) {
    const role = item.role === "Author" ? "" : " (Trans.)";
    return `Haghighatnejad Chobari, K.${role}. ${item.title}. National Library of Iran Catalog: ${item.url}`;
  }

  // =========================================================================
  // Language Management & Switcher
  // =========================================================================

  function resolveInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get("lang") || "").toLowerCase();
      if (SUPPORTED_CODES.includes(urlLang)) return urlLang;
      const saved = (localStorage.getItem("kh-lang") || "").toLowerCase();
      if (SUPPORTED_CODES.includes(saved)) return saved;
    } catch (_) {}
    const docLang = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    return SUPPORTED_CODES.includes(docLang) ? docLang : "en";
  }

  function setLanguage(code, options) {
    const opts = options || {};
    const next = SUPPORTED_CODES.includes(code) ? code : "en";
    appState.lang = next;

    const meta = i18n.supported.find((l) => l.code === next) || i18n.supported[0];
    document.documentElement.setAttribute("lang", meta.code);
    document.documentElement.setAttribute("dir", meta.dir);

    if (opts.persist !== false) {
      try {
        localStorage.setItem("kh-lang", next);
      } catch (_) {}
    }

    if (opts.updateUrl) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("lang", next);
        window.history.replaceState({}, "", url.toString());
      } catch (_) {}
    }

    const loc = getLocale();
    document.title = loc.meta.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute("content", loc.meta.description);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getByPath(loc, el.getAttribute("data-i18n"));
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    const leadEl = document.getElementById("hero-lead");
    if (leadEl && loc.hero.leadHtml) {
      leadEl.innerHTML = loc.hero.leadHtml;
    }

    const searchInput = document.getElementById("pub-search");
    if (searchInput) {
      searchInput.setAttribute("placeholder", loc.ui.searchPlaceholder);
    }

    const langCurrentCode = document.getElementById("lang-current-code");
    if (langCurrentCode) langCurrentCode.textContent = meta.short;

    const langToggle = document.getElementById("lang-toggle");
    if (langToggle) langToggle.setAttribute("aria-label", loc.ui.langMenuLabel);

    const menuToggle = document.getElementById("menu-toggle");
    if (menuToggle) menuToggle.setAttribute("aria-label", loc.ui.openMenu);

    syncThemeButtonLabel();
    renderLanguageControls();
    renderAllSections();
  }

  function renderLanguageControls() {
    const menuEl = document.getElementById("lang-menu");
    const mobileBarEl = document.getElementById("mobile-lang-bar");

    if (menuEl) {
      menuEl.innerHTML = i18n.supported
        .map(
          (l) => `
          <button
            type="button"
            role="menuitemradio"
            id="lang-opt-${l.code}"
            class="lang-option ${appState.lang === l.code ? "is-active" : ""}"
            aria-checked="${appState.lang === l.code}"
            data-lang="${l.code}"
            dir="${l.dir}"
          >
            <span>${escapeHtml(l.native)}</span>
            <span class="lang-option-code">${escapeHtml(l.short)}</span>
          </button>`
        )
        .join("");

      menuEl.querySelectorAll(".lang-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          setLanguage(btn.dataset.lang, { updateUrl: true });
          closeLangMenu();
        });
      });
    }

    if (mobileBarEl) {
      mobileBarEl.innerHTML = i18n.supported
        .map(
          (l) => `
          <button
            type="button"
            class="mobile-lang-btn ${appState.lang === l.code ? "is-active" : ""}"
            data-lang="${l.code}"
            aria-pressed="${appState.lang === l.code}"
          >${escapeHtml(l.native)}</button>`
        )
        .join("");

      mobileBarEl.querySelectorAll(".mobile-lang-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          setLanguage(btn.dataset.lang, { updateUrl: true });
        });
      });
    }
  }

  function closeLangMenu() {
    const switcher = document.getElementById("lang-switcher");
    const toggle = document.getElementById("lang-toggle");
    if (switcher) switcher.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  function initLanguageSwitcher() {
    const switcher = document.getElementById("lang-switcher");
    const toggle = document.getElementById("lang-toggle");
    if (!switcher || !toggle) return;

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = switcher.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", (e) => {
      if (!switcher.contains(e.target)) closeLangMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLangMenu();
    });
  }

  // =========================================================================
  // Theme Toggle (Light / Dark)
  // =========================================================================

  function syncThemeButtonLabel() {
    const toggleBtn = document.getElementById("theme-toggle");
    if (!toggleBtn) return;
    const loc = getLocale();
    const isDark = (document.documentElement.getAttribute("data-theme") || "light") === "dark";
    const label = isDark ? loc.ui.switchToLight : loc.ui.switchToDark;
    toggleBtn.setAttribute("aria-pressed", String(isDark));
    toggleBtn.setAttribute("aria-label", label);
    toggleBtn.setAttribute("title", label);
  }

  function initTheme() {
    const toggleBtn = document.getElementById("theme-toggle");
    if (!toggleBtn) return;

    const getTheme = () => document.documentElement.getAttribute("data-theme") || "light";
    syncThemeButtonLabel();

    toggleBtn.addEventListener("click", () => {
      const next = getTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("kh-theme", next);
      } catch (_) {}
      syncThemeButtonLabel();
    });

    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
        try {
          if (!localStorage.getItem("kh-theme")) {
            document.documentElement.setAttribute("data-theme", e.matches ? "dark" : "light");
            syncThemeButtonLabel();
          }
        } catch (_) {}
      });
    }
  }

  // =========================================================================
  // Mobile Navigation & Scroll Indicators
  // =========================================================================

  function initNavigation() {
    const menuToggle = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    const progressBar = document.getElementById("scroll-progress");
    const navLinks = Array.from(document.querySelectorAll(".nav-desktop .nav-link"));

    if (menuToggle && mobileNav) {
      const closeMenu = () => {
        mobileNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      };

      menuToggle.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
      });

      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeMenu();
      });
    }

    function updateScrollProgress() {
      if (!progressBar) return;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();

    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute("href")?.slice(1);
        const el = id ? document.getElementById(id) : null;
        return el ? { link, el } : null;
      })
      .filter(Boolean);

    function updateActiveNav() {
      if (!sections.length) return;
      const offset = 140;
      const scrollY = window.scrollY + offset;
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      let current = sections[0];
      if (nearBottom) {
        current = sections[sections.length - 1];
      } else {
        for (const item of sections) {
          if (item.el.offsetTop <= scrollY) {
            current = item;
          }
        }
      }
      navLinks.forEach((l) => l.classList.toggle("is-active", l === current.link));
    }

    window.addEventListener("scroll", updateActiveNav, { passive: true });
    updateActiveNav();

    document.querySelectorAll('a[href="#top"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        try {
          if (window.location.hash) {
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
          }
        } catch (_) {}
      });
    });
  }

  // =========================================================================
  // Render Hero & Research / Projects
  // =========================================================================

  function renderHero() {
    const loc = getLocale();
    const summaryEl = document.getElementById("hero-summary");
    const secondaryEl = document.getElementById("hero-secondary-summary");
    const metricsEl = document.getElementById("metrics-ledger");

    if (summaryEl) summaryEl.textContent = loc.hero.summary;
    if (secondaryEl) secondaryEl.textContent = loc.hero.secondarySummary;

    if (metricsEl) {
      metricsEl.innerHTML = loc.hero.stats
        .map(
          (stat) => `
          <div class="metric-item">
            <span class="metric-value ltr-isolate">${escapeHtml(stat.value)}</span>
            <span class="metric-label">${escapeHtml(stat.label)}</span>
          </div>`
        )
        .join("");
    }

    document.querySelectorAll('.hero-quick-links a[target="_blank"] .arrow').forEach((el) => {
      el.textContent = arrowChar();
    });
  }

  function renderResearchAndProjects() {
    const loc = getLocale();
    const themesEl = document.getElementById("research-themes");
    const projectsEl = document.getElementById("projects-grid");
    const arr = arrowChar();

    if (themesEl) {
      themesEl.innerHTML = loc.researchThemes
        .map(
          (theme) => `
          <article class="theme-item">
            <span class="theme-index ltr-isolate">${escapeHtml(theme.index)}</span>
            <h4 class="theme-title">${escapeHtml(theme.title)}</h4>
            <p class="theme-detail">${escapeHtml(theme.detail)}</p>
          </article>`
        )
        .join("");
    }

    if (projectsEl) {
      projectsEl.innerHTML = loc.projects
        .map((proj, idx) => {
          const baseProj = data.projects[idx] || { links: [] };
          const linksHtml = (baseProj.links || [])
            .map((link, lIdx) => {
              const label = (proj.linkLabels && proj.linkLabels[lIdx]) || link.label;
              return `
                <a class="text-link" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">
                  ${escapeHtml(label)} <span class="arrow" aria-hidden="true">${arr}</span>
                </a>`;
            })
            .join("");

          return `
            <article class="project-card">
              <div class="project-meta">
                <span class="project-category">${escapeHtml(proj.category)}</span>
                <span class="project-year">${escapeHtml(proj.year)}</span>
              </div>
              <h4 class="project-title">${escapeHtml(proj.title)}</h4>
              <p class="project-desc">${escapeHtml(proj.description)}</p>
              <div class="project-tags">
                ${proj.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
              </div>
              <div class="project-links">${linksHtml}</div>
            </article>`;
        })
        .join("");
    }
  }

  // =========================================================================
  // Publications Interactive Explorer (with APA + BibTeX Citations)
  // =========================================================================

  function renderJournalRow(item, loc, arr) {
    const apa = buildJournalApa(item);
    const bibtex = buildJournalBibtex(item);
    const isRevision = item.status === "Under Revision";
    const statusBadgeClass = isRevision ? "tier-badge--revision" : "tier-badge--q1";
    const statusLabel = isRevision ? tStatus("Under Revision") : tStatus("Q1");

    return `
      <article class="pub-row">
        <div class="pub-year-col">
          <span class="pub-year ltr-isolate">${escapeHtml(item.year)}</span>
          <span class="tier-badge ${statusBadgeClass}">${escapeHtml(statusLabel)}</span>
        </div>
        <div class="pub-body">
          <h3 class="pub-title pub-title--latin">
            ${
              item.url
                ? `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>`
                : escapeHtml(item.title)
            }
          </h3>
          <p class="pub-authors pub-venue--latin">${escapeHtml(item.authors)}</p>
          <p class="pub-venue pub-venue--latin"><em>${escapeHtml(item.journal)}</em>${isRevision ? ` · ${escapeHtml(tStatus("Q1"))}` : ""}</p>
          <div class="pub-topics">
            ${(item.topics || []).map((t) => `<span class="pub-topic">${escapeHtml(t)}</span>`).join("")}
          </div>
        </div>
        <div class="pub-actions">
          ${
            item.url
              ? `<a class="pub-action-btn" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(loc.ui.doi)} ${arr}</a>`
              : ""
          }
          <button
            type="button"
            class="pub-action-btn cite-apa-btn"
            data-citation="${escapeHtml(apa)}"
            aria-label="${escapeHtml(loc.ui.apaCite)}"
          >${escapeHtml(loc.ui.apaCite)}</button>
          <button
            type="button"
            class="pub-action-btn cite-bib-btn"
            data-citation="${escapeHtml(bibtex)}"
            aria-label="${escapeHtml(loc.ui.bibtexCite)}"
          >${escapeHtml(loc.ui.bibtexCite)}</button>
        </div>
      </article>`;
  }

  function renderConferenceRow(item, loc, arr) {
    const apa = buildConfApa(item);
    const bibtex = buildConfBibtex(item);
    return `
      <article class="pub-row">
        <div class="pub-year-col">
          <span class="pub-year">${escapeHtml(tStatus(item.year))}</span>
          <span class="tier-badge tier-badge--sage">${escapeHtml(tStatus("Conference"))}</span>
        </div>
        <div class="pub-body">
          <h3 class="pub-title pub-title--latin">
            <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>
          </h3>
          <p class="pub-authors pub-venue--latin">${escapeHtml(item.authors)}</p>
          <p class="pub-venue pub-venue--latin"><em>${escapeHtml(item.venue)}</em></p>
          <div class="pub-topics">
            ${(item.topics || []).map((t) => `<span class="pub-topic">${escapeHtml(t)}</span>`).join("")}
          </div>
        </div>
        <div class="pub-actions">
          <a class="pub-action-btn" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
            ${escapeHtml(loc.ui.link)} ${arr}
          </a>
          <button type="button" class="pub-action-btn cite-apa-btn" data-citation="${escapeHtml(apa)}">${escapeHtml(loc.ui.apaCite)}</button>
          <button type="button" class="pub-action-btn cite-bib-btn" data-citation="${escapeHtml(bibtex)}">${escapeHtml(loc.ui.bibtexCite)}</button>
        </div>
      </article>`;
  }

  function renderBookRow(item, loc, arr) {
    const apa = buildBookApa(item);
    const isAuthor = item.role === "Author";
    return `
      <article class="pub-row">
        <div class="pub-year-col">
          <span class="tier-badge ${isAuthor ? "tier-badge--sage" : "tier-badge--other"}">
            ${escapeHtml(tStatus(isAuthor ? "Author" : "Translator"))}
          </span>
        </div>
        <div class="pub-body">
          <h3 class="pub-title pub-title--latin">
            <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>
          </h3>
          <p class="pub-venue">${escapeHtml(tStatus(item.role))} · ${escapeHtml(loc.ui.nlaiCatalog)}</p>
        </div>
        <div class="pub-actions">
          <a class="pub-action-btn" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
            ${escapeHtml(loc.ui.catalog)} ${arr}
          </a>
          <button type="button" class="pub-action-btn cite-apa-btn" data-citation="${escapeHtml(apa)}">${escapeHtml(loc.ui.apaCite)}</button>
        </div>
      </article>`;
  }

  function renderPublications() {
    const tabsEl = document.getElementById("pub-tabs");
    const filtersEl = document.getElementById("pub-status-filters");
    const panelEl = document.getElementById("pub-panel");
    if (!tabsEl || !panelEl) return;

    const loc = getLocale();
    const pubs = data.publications;
    const arr = arrowChar();

    const totalCount = pubs.journals.length + pubs.conferences.length + pubs.books.length;
    const tabs = [
      { id: "all", label: loc.ui.tabs.all, count: totalCount },
      { id: "journals", label: loc.ui.tabs.journals, count: pubs.journals.length },
      { id: "conferences", label: loc.ui.tabs.conferences, count: pubs.conferences.length },
      { id: "books", label: loc.ui.tabs.books, count: pubs.books.length }
    ];

    tabsEl.innerHTML = tabs
      .map(
        (tab) => `
        <button
          type="button"
          role="tab"
          id="pub-tab-${tab.id}"
          class="pub-tab ${appState.pubTab === tab.id ? "is-active" : ""}"
          aria-selected="${appState.pubTab === tab.id}"
          data-tab="${tab.id}"
        >
          ${escapeHtml(tab.label)}
          <span class="pub-tab-count ltr-isolate">${tab.count}</span>
        </button>`
      )
      .join("");

    tabsEl.querySelectorAll(".pub-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.pubTab = btn.dataset.tab;
        renderPublications();
      });
    });

    if (filtersEl) {
      if (appState.pubTab !== "journals") {
        filtersEl.innerHTML = "";
      } else {
        const pubCount = pubs.journals.filter((j) => j.status === "Published").length;
        const revCount = pubs.journals.filter((j) => j.status === "Under Revision").length;
        const filters = [
          { id: "all", label: `${loc.ui.statusFilters.all} (${pubs.journals.length})` },
          { id: "published", label: `${loc.ui.statusFilters.published} (${pubCount})` },
          { id: "revision", label: `${loc.ui.statusFilters.revision} (${revCount})` }
        ];

        filtersEl.innerHTML = filters
          .map(
            (f) => `
            <button
              type="button"
              id="pub-status-${f.id}"
              class="filter-btn ${appState.pubStatus === f.id ? "is-active" : ""}"
              aria-pressed="${appState.pubStatus === f.id}"
              data-status="${f.id}"
            >${escapeHtml(f.label)}</button>`
          )
          .join("");

        filtersEl.querySelectorAll(".filter-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            appState.pubStatus = btn.dataset.status;
            renderPublications();
          });
        });
      }
    }

    function matchesQuery(textParts) {
      const q = appState.pubQuery.trim().toLowerCase();
      if (!q) return true;
      return textParts.join(" ").toLowerCase().includes(q);
    }

    let rowsHtml = "";

    if (appState.pubTab === "all" || appState.pubTab === "journals") {
      const journals = pubs.journals.filter((item) => {
        const statusOk =
          appState.pubTab === "all" ||
          appState.pubStatus === "all" ||
          (appState.pubStatus === "published" && item.status === "Published") ||
          (appState.pubStatus === "revision" && item.status === "Under Revision");
        const queryOk = matchesQuery([item.title, item.journal, item.status, item.tier, item.year, ...(item.topics || [])]);
        return statusOk && queryOk;
      });
      rowsHtml += journals.map((item) => renderJournalRow(item, loc, arr)).join("");
    }

    if (appState.pubTab === "all" || appState.pubTab === "conferences") {
      const confs = pubs.conferences.filter((item) =>
        matchesQuery([item.title, item.venue, item.year, ...(item.topics || [])])
      );
      rowsHtml += confs.map((item) => renderConferenceRow(item, loc, arr)).join("");
    }

    if (appState.pubTab === "all" || appState.pubTab === "books") {
      const books = pubs.books.filter((item) => matchesQuery([item.title, item.role]));
      rowsHtml += books.map((item) => renderBookRow(item, loc, arr)).join("");
    }

    if (!rowsHtml) {
      panelEl.innerHTML = `<div class="pub-empty">${escapeHtml(loc.ui.noMatchesPubs)}</div>`;
      return;
    }

    panelEl.innerHTML = `<div class="pub-list">${rowsHtml}</div>`;

    panelEl.querySelectorAll(".cite-apa-btn, .cite-bib-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.getAttribute("data-citation");
        if (!text) return;
        const isBib = btn.classList.contains("cite-bib-btn");
        const defaultLabel = isBib ? getLocale().ui.bibtexCite : getLocale().ui.apaCite;
        try {
          await copyToClipboard(text);
          btn.textContent = getLocale().ui.copied;
          btn.classList.add("is-copied");
          showToast(isBib ? getLocale().ui.toastBibtexCopied : getLocale().ui.toastApaCopied);
          setTimeout(() => {
            btn.textContent = defaultLabel;
            btn.classList.remove("is-copied");
          }, 1800);
        } catch (_) {}
      });
    });
  }

  function initPublicationsSearch() {
    const searchInput = document.getElementById("pub-search");
    if (!searchInput) return;
    searchInput.addEventListener("input", (e) => {
      appState.pubQuery = e.target.value;
      renderPublications();
    });
  }

  // =========================================================================
  // Background (Education, Track-Filtered Experience, Awards, Certificates)
  // =========================================================================

  function renderBackground() {
    const loc = getLocale();
    const arr = arrowChar();

    const eduEl = document.getElementById("education-timeline");
    const expFiltersEl = document.getElementById("exp-track-filters");
    const expEl = document.getElementById("experience-timeline");
    const awardsEl = document.getElementById("awards-grid");
    const certEl = document.getElementById("certificates-list");

    if (eduEl) {
      eduEl.innerHTML = loc.education
        .map((ed, idx) => {
          const thesisUrl = data.educationLinks[idx];
          return `
            <article class="timeline-item">
              <div class="timeline-top">
                <span class="timeline-period">${escapeHtml(ed.period)}</span>
              </div>
              <h4 class="timeline-title">${escapeHtml(ed.degree)}</h4>
              <p class="timeline-org">${escapeHtml(ed.institution)} · ${escapeHtml(ed.location)}</p>
              <p class="timeline-detail">${escapeHtml(ed.detail)}</p>
              ${
                thesisUrl
                  ? `<a class="timeline-link" href="${escapeHtml(thesisUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(loc.ui.viewThesis)} ${arr}</a>`
                  : ""
              }
            </article>`;
        })
        .join("");
    }

    if (expFiltersEl) {
      const tracks = ["all", "practice", "research", "teaching"];
      expFiltersEl.innerHTML = tracks
        .map(
          (tr) => `
          <button
            type="button"
            id="exp-track-${tr}"
            class="track-btn ${appState.expTrack === tr ? "is-active" : ""}"
            aria-pressed="${appState.expTrack === tr}"
            data-track="${tr}"
          >${escapeHtml(loc.ui.expTracks[tr])}</button>`
        )
        .join("");

      expFiltersEl.querySelectorAll(".track-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          appState.expTrack = btn.dataset.track;
          renderBackground();
        });
      });
    }

    if (expEl) {
      const filtered = loc.experience
        .map((ex, idx) => ({ ex, track: data.experienceTracks[idx] || "practice" }))
        .filter((item) => appState.expTrack === "all" || item.track === appState.expTrack);

      expEl.innerHTML = filtered
        .map(
          ({ ex, track }) => `
          <article class="timeline-item">
            <div class="timeline-top">
              <span class="timeline-period">${escapeHtml(ex.period)}</span>
              <span class="track-chip track-chip--${escapeHtml(track)}">${escapeHtml(loc.ui.expTracks[track])}</span>
            </div>
            <h4 class="timeline-title">${escapeHtml(ex.role)}</h4>
            <p class="timeline-org">${escapeHtml(ex.org)} · ${escapeHtml(ex.location)}</p>
            <p class="timeline-detail">${escapeHtml(ex.detail)}</p>
          </article>`
        )
        .join("");
    }

    if (awardsEl) {
      awardsEl.innerHTML = loc.awards
        .map(
          (a) => `
          <article class="award-card">
            <span class="award-year">${escapeHtml(a.year)}</span>
            <h4 class="award-title">${escapeHtml(a.title)}</h4>
            <span class="award-org">${escapeHtml(a.org)}</span>
            <p class="award-detail">${escapeHtml(a.detail)}</p>
          </article>`
        )
        .join("");
    }

    if (certEl) {
      certEl.innerHTML = data.certificates
        .map(
          (c) => `
          <div class="cert-item">
            <div class="cert-top">
              <div class="cert-title pub-title--latin">
                ${
                  c.url
                    ? `<a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.title)} ${arr}</a>`
                    : escapeHtml(c.title)
                }
              </div>
            </div>
            <div class="cert-desc pub-venue--latin">${escapeHtml(c.detail)}</div>
            <div class="cert-meta pub-venue--latin">
              <span>${escapeHtml(c.issuer)} · ${escapeHtml(c.year)}</span>
              ${c.verified ? `<span class="cert-verified">· ${escapeHtml(loc.ui.verifiedCredential)} ✓</span>` : ""}
            </div>
          </div>`
        )
        .join("");
    }
  }

  // =========================================================================
  // Skills (Domain Filterable) & Visual Languages Proficiency
  // =========================================================================

  function renderSkills() {
    const loc = getLocale();
    const filterEl = document.getElementById("skills-filter-bar");
    const skillsEl = document.getElementById("skills-grid");
    const langEl = document.getElementById("languages-list");

    if (filterEl) {
      const domains = ["all", "bim", "simulation", "lca", "optimization", "human"];
      filterEl.innerHTML = domains
        .map(
          (d) => `
          <button
            type="button"
            id="skill-filter-${d}"
            class="filter-btn ${appState.skillDomain === d ? "is-active" : ""}"
            aria-pressed="${appState.skillDomain === d}"
            data-domain="${d}"
          >${escapeHtml(loc.ui.skillFilters[d])}</button>`
        )
        .join("");

      filterEl.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          appState.skillDomain = btn.dataset.domain;
          renderSkills();
        });
      });
    }

    if (skillsEl) {
      const visible = data.skills
        .map((cat, idx) => ({ cat, idx }))
        .filter(({ cat }) => appState.skillDomain === "all" || cat.domain === appState.skillDomain);

      skillsEl.innerHTML = visible
        .map(({ cat, idx }) => {
          const tCat = loc.skills[idx] || { category: cat.category, sublabels: [] };
          return `
            <article class="skill-column">
              <h3 class="skill-cat-title">${escapeHtml(tCat.category)}</h3>
              ${cat.groups
                .map((g, gIdx) => {
                  const sublabel = (tCat.sublabels && tCat.sublabels[gIdx]) || g.label;
                  return `
                    <div class="skill-subgroup">
                      <p class="skill-sublabel">${escapeHtml(sublabel)}</p>
                      <div class="skill-items">
                        ${g.items.map((item) => `<span class="skill-pill ltr-isolate">${escapeHtml(item)}</span>`).join("")}
                      </div>
                    </div>`;
                })
                .join("")}
            </article>`;
        })
        .join("");
    }

    if (langEl) {
      langEl.innerHTML = loc.languages
        .map((l, idx) => {
          const pct = data.languageLevels[idx] || 85;
          return `
            <div class="lang-card">
              <div class="lang-card-top">
                <span class="lang-name">${escapeHtml(l.name)}</span>
                <span class="lang-level">${escapeHtml(l.level)} (<span class="ltr-isolate">${escapeHtml(l.code)}</span>)</span>
              </div>
              <div class="lang-meter" aria-hidden="true">
                <div class="lang-meter-fill" style="width: ${pct}%;"></div>
              </div>
            </div>`;
        })
        .join("");
    }
  }

  // =========================================================================
  // Contact Profiles, Copy Buttons & Print
  // =========================================================================

  function renderContact() {
    const loc = getLocale();
    const listEl = document.getElementById("profile-links-list");
    const links = data.profile.links;
    const subs = loc.profilesSub;
    const arr = arrowChar();

    const profiles = [
      {
        name: "Google Scholar",
        sub: subs.googleScholar,
        url: links.googleScholar,
        icon: '<path d="M12 3 2 9l10 6 10-6-10-6Z"/><path d="M6 12v5c0 1.8 2.7 3 6 3s6-1.2 6-3v-5"/>'
      },
      {
        name: "ORCID",
        sub: subs.orcid,
        url: links.orcid,
        ltrSub: true,
        icon: '<circle cx="12" cy="12" r="9"/><path d="M9 9.5v5.5M9 7.5h.01M12 9.5h2a2.75 2.75 0 0 1 0 5.5h-2v-5.5Z"/>'
      },
      {
        name: "LinkedIn",
        sub: subs.linkedin,
        url: links.linkedin,
        ltrSub: true,
        icon: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>'
      },
      {
        name: "Politecnico di Torino Webthesis",
        sub: subs.politoThesis,
        url: links.politoThesis,
        icon: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>'
      },
      {
        name: "One Click LCA Academy",
        sub: subs.oneClickLca,
        url: links.lcaCertSummer,
        icon: '<circle cx="12" cy="8" r="5"/><path d="m8.21 13.89-1.21 7.11 5-3 5 3-1.21-7.12"/>'
      },
      {
        name: "National Library of Iran (NLAI)",
        sub: subs.nlaiBooks,
        url: links.bookPassive,
        icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'
      }
    ];

    if (listEl) {
      listEl.innerHTML = profiles
        .map(
          (p, i) => `
          <a class="profile-link-row" id="profile-link-${i}" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">
            <div class="profile-link-left">
              <svg viewBox="0 0 24 24" aria-hidden="true">${p.icon}</svg>
              <div>
                <div class="profile-link-name">${escapeHtml(p.name)}</div>
                <div class="profile-link-sub ${p.ltrSub ? "ltr-isolate" : ""}">${escapeHtml(p.sub)}</div>
              </div>
            </div>
            <span class="profile-link-arrow" aria-hidden="true">${arr}</span>
          </a>`
        )
        .join("");
    }

    syncContactShieldLabels();
  }

  // =========================================================================
  // Anti-Bot Contact Shield (XOR Vault + Trusted Reveal + Honeypot Trap)
  // =========================================================================

  const contactShield = {
    emailRevealed: false,
    phoneRevealed: false,
    botTripped: false,
    bootedAt: performance.now()
  };

  function decodeVault(bytes, seed) {
    if (!Array.isArray(bytes)) return "";
    let out = "";
    for (let i = 0; i < bytes.length; i += 1) {
      out += String.fromCharCode(bytes[i] ^ ((seed + i * 17) & 0xff));
    }
    return out;
  }

  function isHumanEvent(evt) {
    if (!evt || evt.isTrusted !== true) return false;
    if (contactShield.botTripped) return false;
    return performance.now() - contactShield.bootedAt > 120;
  }

  function getDecodedEmail() {
    const v = data.profile.contactVault;
    return v ? decodeVault(v.e, v.eSeed) : "";
  }

  function getDecodedPhone() {
    const v = data.profile.contactVault;
    return v ? decodeVault(v.p, v.pSeed) : "";
  }

  function getDecodedPhoneHref() {
    const v = data.profile.contactVault;
    return v ? decodeVault(v.ph, v.phSeed) : "";
  }

  function syncContactShieldLabels() {
    const loc = getLocale();
    const emailBtn = document.getElementById("contact-email-btn");
    const phoneBtn = document.getElementById("contact-phone-btn");

    if (emailBtn && !emailBtn.classList.contains("is-copied")) {
      const revealed = contactShield.emailRevealed;
      emailBtn.textContent = revealed ? loc.ui.copy : loc.ui.reveal;
      emailBtn.setAttribute("data-state", revealed ? "revealed" : "masked");
      emailBtn.setAttribute("aria-label", revealed ? loc.ui.copy : loc.ui.revealEmailAria);
    }

    if (phoneBtn && !phoneBtn.classList.contains("is-copied")) {
      const revealed = contactShield.phoneRevealed;
      phoneBtn.textContent = revealed ? loc.ui.copy : loc.ui.reveal;
      phoneBtn.setAttribute("data-state", revealed ? "revealed" : "masked");
      phoneBtn.setAttribute("aria-label", revealed ? loc.ui.copy : loc.ui.revealPhoneAria);
    }
  }

  function revealEmail(silent) {
    if (contactShield.emailRevealed) return getDecodedEmail();
    const email = getDecodedEmail();
    if (!email) return "";

    const slot = document.getElementById("contact-email-slot");
    if (slot) {
      const a = document.createElement("a");
      a.className = "contact-value ltr-isolate";
      a.id = "contact-email-link";
      a.href = `mailto:${email}`;
      a.textContent = email;
      slot.replaceWith(a);
    }

    contactShield.emailRevealed = true;
    syncContactShieldLabels();
    if (!silent) showToast(getLocale().ui.toastEmailRevealed);
    return email;
  }

  function revealPhone(silent) {
    if (contactShield.phoneRevealed) return getDecodedPhone();
    const phone = getDecodedPhone();
    const phoneHref = getDecodedPhoneHref();
    if (!phone) return "";

    const slot = document.getElementById("contact-phone-slot");
    if (slot) {
      const a = document.createElement("a");
      a.className = "contact-value ltr-isolate";
      a.id = "contact-phone-link";
      a.href = `tel:${phoneHref}`;
      a.textContent = phone;
      slot.replaceWith(a);
    }

    contactShield.phoneRevealed = true;
    syncContactShieldLabels();
    if (!silent) showToast(getLocale().ui.toastPhoneRevealed);
    return phone;
  }

  function initUtilityActions() {
    const hp = document.getElementById("contact-hp");
    if (hp) {
      const tripTrap = (e) => {
        e.preventDefault();
        contactShield.botTripped = true;
      };
      hp.addEventListener("click", tripTrap);
      hp.addEventListener("focus", tripTrap);
    }

    const emailSlot = document.getElementById("contact-email-slot");
    const emailBtn = document.getElementById("contact-email-btn");
    if (emailSlot) {
      emailSlot.addEventListener("click", (e) => {
        if (!isHumanEvent(e)) return;
        revealEmail(false);
      });
    }
    if (emailBtn) {
      emailBtn.addEventListener("click", async (e) => {
        if (!isHumanEvent(e)) return;
        if (!contactShield.emailRevealed) {
          revealEmail(false);
          return;
        }
        try {
          await copyToClipboard(getDecodedEmail());
          emailBtn.textContent = getLocale().ui.copied;
          emailBtn.classList.add("is-copied");
          showToast(getLocale().ui.toastEmailCopied);
          setTimeout(() => {
            emailBtn.classList.remove("is-copied");
            syncContactShieldLabels();
          }, 1800);
        } catch (_) {}
      });
    }

    const phoneSlot = document.getElementById("contact-phone-slot");
    const phoneBtn = document.getElementById("contact-phone-btn");
    if (phoneSlot) {
      phoneSlot.addEventListener("click", (e) => {
        if (!isHumanEvent(e)) return;
        revealPhone(false);
      });
    }
    if (phoneBtn) {
      phoneBtn.addEventListener("click", async (e) => {
        if (!isHumanEvent(e)) return;
        if (!contactShield.phoneRevealed) {
          revealPhone(false);
          return;
        }
        try {
          await copyToClipboard(getDecodedPhone());
          phoneBtn.textContent = getLocale().ui.copied;
          phoneBtn.classList.add("is-copied");
          showToast(getLocale().ui.toastPhoneCopied);
          setTimeout(() => {
            phoneBtn.classList.remove("is-copied");
            syncContactShieldLabels();
          }, 1800);
        } catch (_) {}
      });
    }

    const sendEmailBtn = document.getElementById("contact-send-email");
    if (sendEmailBtn) {
      sendEmailBtn.addEventListener("click", (e) => {
        if (!isHumanEvent(e)) return;
        const email = revealEmail(true);
        if (email) {
          window.location.href = `mailto:${email}?subject=${encodeURIComponent("Inquiry — kianahaghighat.cv")}`;
        }
      });
    }

    const printBtn = document.getElementById("print-cv-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        window.print();
      });
    }
  }

  function renderAllSections() {
    renderHero();
    renderResearchAndProjects();
    renderPublications();
    renderBackground();
    renderSkills();
    renderContact();
  }

  // =========================================================================
  // Subtle Scroll Reveal
  // =========================================================================

  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    els.forEach((el) => observer.observe(el));
  }

  // =========================================================================
  // Boot
  // =========================================================================

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    initLanguageSwitcher();
    initPublicationsSearch();
    initUtilityActions();
    setLanguage(resolveInitialLang(), { persist: false, updateUrl: false });
    initReveal();

    const yearEl = document.getElementById("footer-year");
    if (yearEl) {
      yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
    }
  });
})();
