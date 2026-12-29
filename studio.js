/* ==========================================================================
   BABEL // Studio, Navigation, Theme & Template Engine
   Linear + Swiss International Edition
   ========================================================================== */
(function () {
  "use strict";

  const THEME_KEY = "babel_theme";
  const CUSTOM_TEMPLATES_KEY = "babel_custom_templates_v1";
  const FAVORITES_KEY = "babel_template_favorites_v1";
  const ACTIVE_TEMPLATE_KEY = "babel_active_template_v1";

  const CATEGORIES = [
    "All",
    "Professional",
    "Conversational",
    "Creative",
    "Technical",
    "Localization",
    "Academic",
    "Specialized",
    "Experimental",
  ];

  const FEATURED_TEMPLATES = [
    {
      id: "babel-neural",
      name: "Babel Neural",
      category: "Technical",
      description: "High-precision neural translation optimized for clarity, structural fidelity, and zero hallucination.",
      tone: "Neutral",
      formality: "Auto",
      contextAwareness: true,
      localization: false,
      terminologyPreservation: true,
      outputFormat: "Plain Text",
      constraints: "Preserve technical identifiers, numbers, and code tokens verbatim.",
      featured: true,
    },
    {
      id: "babel-humanizer",
      name: "Babel Humanizer",
      category: "Conversational",
      description: "Transforms stiff machine output into natural, idiomatic phrasing that reads like a native speaker.",
      tone: "Casual",
      formality: "Informal",
      contextAwareness: true,
      localization: true,
      terminologyPreservation: false,
      outputFormat: "Plain Text",
      constraints: "Prioritize natural cadence and everyday idioms over literal word-for-word mapping.",
      featured: true,
    },
    {
      id: "babel-native-voice",
      name: "Babel Native Voice",
      category: "Localization",
      description: "Adapts cultural references, units, and register for regional audiences without losing intent.",
      tone: "Editorial",
      formality: "Auto",
      contextAwareness: true,
      localization: true,
      terminologyPreservation: true,
      outputFormat: "Plain Text",
      constraints: "Localize idioms, date formats, and cultural nuances to target locale.",
      featured: true,
    },
    {
      id: "babel-legal-precision",
      name: "Babel Legal Precision",
      category: "Professional",
      description: "Strict contractual and regulatory translation with deterministic terminology locking.",
      tone: "Formal",
      formality: "Legal/Strict",
      contextAwareness: true,
      localization: false,
      terminologyPreservation: true,
      outputFormat: "Plain Text",
      constraints: "Maintain exact clause numbering, defined terms, and modal verbs (shall/must/may).",
      featured: true,
    },
    {
      id: "babel-deep-context",
      name: "Babel Deep Context",
      category: "Academic",
      description: "Scholarly and research-grade translation preserving citations, methodology, and nuance.",
      tone: "Formal",
      formality: "Formal",
      contextAwareness: true,
      localization: false,
      terminologyPreservation: true,
      outputFormat: "Markdown",
      constraints: "Preserve academic register, Latin/Greek terms, and inline citation markers.",
      featured: true,
    },
    {
      id: "babel-zero-loss",
      name: "Babel Zero Loss",
      category: "Technical",
      description: "Lossless documentation and API spec translation with strict markup and placeholder safety.",
      tone: "Technical",
      formality: "Formal",
      contextAwareness: true,
      localization: false,
      terminologyPreservation: true,
      outputFormat: "Markdown",
      constraints: "Never alter Markdown syntax, JSON keys, CLI flags, or URLs.",
      featured: true,
    },
    {
      id: "babel-ghostwriter",
      name: "Babel Ghostwriter",
      category: "Creative",
      description: "Editorial and literary adaptation preserving voice, rhythm, and rhetorical impact.",
      tone: "Editorial",
      formality: "Auto",
      contextAwareness: true,
      localization: true,
      terminologyPreservation: false,
      outputFormat: "Plain Text",
      constraints: "Preserve metaphors, pacing, and emotional register.",
      featured: true,
    },
    {
      id: "babel-polyglot",
      name: "Babel Polyglot",
      category: "Specialized",
      description: "Multi-script aware translation tuned for CJK, Indic (Telugu/Hindi), and RTL (Arabic) scripts.",
      tone: "Neutral",
      formality: "Auto",
      contextAwareness: true,
      localization: true,
      terminologyPreservation: true,
      outputFormat: "Plain Text",
      constraints: "Respect script-specific punctuation, honorifics, and bidirectional text boundaries.",
      featured: true,
    },
    {
      id: "babel-mirror",
      name: "Babel Mirror",
      category: "Experimental",
      description: "Structural mirror mode for side-by-side syntactic comparison and linguistic analysis.",
      tone: "Neutral",
      formality: "Auto",
      contextAwareness: false,
      localization: false,
      terminologyPreservation: true,
      outputFormat: "Plain Text",
      constraints: "Maintain close structural alignment with source sentence boundaries.",
      featured: true,
    },
    {
      id: "babel-subtitle-engineer",
      name: "Babel Subtitle Engineer",
      category: "Localization",
      description: "Timestamp-preserving SRT/VTT subtitle translation with reading-speed awareness.",
      tone: "Casual",
      formality: "Auto",
      contextAwareness: true,
      localization: true,
      terminologyPreservation: true,
      outputFormat: "SRT/VTT Subtitles",
      constraints: "Preserve all cue IDs, timestamps, and line-break structure.",
      featured: true,
    },
  ];

  // State
  let customTemplates = loadJSON(CUSTOM_TEMPLATES_KEY, []);
  let favorites = new Set(loadJSON(FAVORITES_KEY, ["babel-neural", "babel-subtitle-engineer"]));
  let activeTemplateId = localStorage.getItem(ACTIVE_TEMPLATE_KEY) || "babel-neural";
  let activeCategory = "All";
  let searchQuery = "";
  let editingTemplateId = null;
  let configuringTemplateId = null;

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore storage quota errors
    }
  }

  function getAllTemplates() {
    return [...FEATURED_TEMPLATES, ...customTemplates];
  }

  function getTemplateById(id) {
    return getAllTemplates().find((t) => t.id === id) || FEATURED_TEMPLATES[0];
  }

  // Toast Notification
  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "status");
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("toast-exit");
      setTimeout(() => toast.remove(), 200);
    }, 2600);
  }

  // Theme Management
  function applyTheme(theme) {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
    const label = document.getElementById("theme-toggle-label");
    if (label) label.textContent = theme === "light" ? "Dark Mode" : "Light Mode";
    const select = document.getElementById("settings-theme-select");
    if (select) select.value = theme;
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "dark";
    applyTheme(saved);
  }

  // Navigation
  function switchView(viewName) {
    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
      const active = btn.getAttribute("data-view") === viewName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-current", active ? "page" : "false");
    });

    document.querySelectorAll(".app-view[data-view-panel]").forEach((panel) => {
      const active = panel.getAttribute("data-view-panel") === viewName;
      panel.classList.toggle("hidden", !active);
    });

    if (viewName === "studio") renderStudioGrid();
    if (viewName === "favorites") renderFavoritesGrid();
    if (viewName === "history") renderHistoryView();

    // Close mobile sidebar if open
    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (sidebar) sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.add("hidden");
  }

  // Active Template Pill
  function updateActiveTemplateUI() {
    const tpl = getTemplateById(activeTemplateId);
    const pillName = document.getElementById("active-template-name");
    const pillCat = document.getElementById("active-template-cat");
    if (pillName) pillName.textContent = tpl.name;
    if (pillCat) pillCat.textContent = tpl.category;
  }

  // Render Template Card
  function createTemplateCard(tpl) {
    const isFav = favorites.has(tpl.id);
    const isActive = activeTemplateId === tpl.id;
    const card = document.createElement("article");
    card.className = `template-card${isActive ? " is-active" : ""}`;
    card.innerHTML = `
      <div class="template-card-top">
        <span class="template-category">${escapeHTML(tpl.category)}</span>
        <button type="button" class="btn-icon-sm fav-btn${isFav ? " is-fav" : ""}" data-action="fav" data-id="${escapeHTML(tpl.id)}" aria-label="${isFav ? "Remove from favorites" : "Add to favorites"}" title="${isFav ? "Remove from favorites" : "Add to favorites"}">
          ${isFav ? "★" : "☆"}
        </button>
      </div>
      <h3 class="template-name">${escapeHTML(tpl.name)}</h3>
      <p class="template-desc">${escapeHTML(tpl.description)}</p>
      <div class="template-meta">
        <span class="meta-chip">${escapeHTML(tpl.tone)}</span>
        <span class="meta-chip">${escapeHTML(tpl.outputFormat)}</span>
      </div>
      <div class="template-actions">
        <button type="button" class="btn-secondary btn-sm" data-action="configure" data-id="${escapeHTML(tpl.id)}">Configure</button>
        <button type="button" class="btn-primary btn-sm" data-action="use" data-id="${escapeHTML(tpl.id)}">${isActive ? "Active" : "Use Template"}</button>
        ${!tpl.featured ? `<button type="button" class="btn-ghost btn-sm" data-action="edit" data-id="${escapeHTML(tpl.id)}">Edit</button>` : ""}
      </div>
    `;
    return card;
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCategoryTabs() {
    const container = document.getElementById("studio-category-tabs");
    if (!container) return;
    container.innerHTML = "";
    CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tab-btn${activeCategory === cat ? " active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategoryTabs();
        renderStudioGrid();
      });
      container.appendChild(btn);
    });
  }

  function renderStudioGrid() {
    const grid = document.getElementById("studio-grid");
    if (!grid) return;
    const q = searchQuery.trim().toLowerCase();
    const list = getAllTemplates().filter((t) => {
      const catMatch = activeCategory === "All" || t.category === activeCategory;
      const qMatch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });

    grid.innerHTML = "";
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state"><p>No templates match "${escapeHTML(searchQuery)}".</p></div>`;
      return;
    }
    list.forEach((tpl) => grid.appendChild(createTemplateCard(tpl)));
  }

  function renderFavoritesGrid() {
    const grid = document.getElementById("favorites-grid");
    if (!grid) return;
    const list = getAllTemplates().filter((t) => favorites.has(t.id));
    grid.innerHTML = "";
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state"><p>No favorite templates yet. Star any template in Template Studio.</p></div>`;
      return;
    }
    list.forEach((tpl) => grid.appendChild(createTemplateCard(tpl)));
  }

  function renderHistoryView() {
    const listEl = document.getElementById("studio-history-list");
    if (!listEl) return;
    let items = [];
    try {
      const raw = localStorage.getItem("babel_translation_history");
      items = raw ? JSON.parse(raw) : [];
    } catch {
      items = [];
    }
    if (!Array.isArray(items) || items.length === 0) {
      listEl.innerHTML = `<div class="empty-state"><p>No translation history recorded yet.</p></div>`;
      return;
    }
    listEl.innerHTML = "";
    items.slice(0, 50).forEach((item) => {
      const row = document.createElement("div");
      row.className = "history-row";
      row.innerHTML = `
        <div class="history-row-meta">
          <span class="meta-chip">${escapeHTML((item.sourceLang || "auto").toUpperCase())} → ${escapeHTML((item.targetLang || "en").toUpperCase())}</span>
          <span class="history-time">${item.timestamp ? new Date(item.timestamp).toLocaleString() : ""}</span>
        </div>
        <div class="history-row-text">
          <div class="history-src">${escapeHTML(item.sourceText || "")}</div>
          <div class="history-tgt">${escapeHTML(item.translatedText || "")}</div>
        </div>
      `;
      row.addEventListener("click", () => {
        const srcEl = document.getElementById("source-text");
        const tgtEl = document.getElementById("target-text");
        if (srcEl) srcEl.value = item.sourceText || "";
        if (tgtEl) tgtEl.value = item.translatedText || "";
        switchView("translate");
        showToast("Loaded translation from history");
      });
      listEl.appendChild(row);
    });
  }

  // Template Configuration Modal
  function openConfigModal(id) {
    const tpl = getTemplateById(id);
    configuringTemplateId = tpl.id;
    const modal = document.getElementById("config-modal");
    if (!modal) return;
    document.getElementById("config-modal-title").textContent = `Configure: ${tpl.name}`;
    document.getElementById("cfg-source-lang").value = document.getElementById("source-lang")?.value || "auto";
    document.getElementById("cfg-target-lang").value = document.getElementById("target-lang")?.value || "es";
    document.getElementById("cfg-tone").value = tpl.tone || "Neutral";
    document.getElementById("cfg-formality").value = tpl.formality || "Auto";
    document.getElementById("cfg-context").checked = Boolean(tpl.contextAwareness);
    document.getElementById("cfg-localization").checked = Boolean(tpl.localization);
    document.getElementById("cfg-terminology").checked = Boolean(tpl.terminologyPreservation);
    document.getElementById("cfg-output-format").value = tpl.outputFormat || "Plain Text";
    document.getElementById("cfg-constraints").value = tpl.constraints || "";
    modal.classList.remove("hidden");
  }

  function closeConfigModal() {
    const modal = document.getElementById("config-modal");
    if (modal) modal.classList.add("hidden");
  }

  // Custom Template Builder Modal
  function openBuilderModal(id = null) {
    editingTemplateId = id;
    const modal = document.getElementById("builder-modal");
    if (!modal) return;
    const tpl = id ? getTemplateById(id) : null;
    document.getElementById("builder-modal-title").textContent = tpl ? `Edit: ${tpl.name}` : "New Custom Template";
    document.getElementById("bld-name").value = tpl ? tpl.name : "";
    document.getElementById("bld-category").value = tpl ? tpl.category : "Professional";
    document.getElementById("bld-desc").value = tpl ? tpl.description : "";
    document.getElementById("bld-tone").value = tpl ? tpl.tone : "Neutral";
    document.getElementById("bld-format").value = tpl ? tpl.outputFormat : "Plain Text";
    document.getElementById("bld-constraints").value = tpl ? tpl.constraints : "";

    const dupBtn = document.getElementById("bld-duplicate-btn");
    const delBtn = document.getElementById("bld-delete-btn");
    if (dupBtn) dupBtn.classList.toggle("hidden", !tpl);
    if (delBtn) delBtn.classList.toggle("hidden", !tpl || tpl.featured);

    modal.classList.remove("hidden");
  }

  function closeBuilderModal() {
    const modal = document.getElementById("builder-modal");
    if (modal) modal.classList.add("hidden");
    editingTemplateId = null;
  }

  // Event Delegation for Template Cards
  function handleCardAction(e) {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const id = btn.getAttribute("data-id");

    if (action === "fav") {
      if (favorites.has(id)) {
        favorites.delete(id);
        showToast("Removed from favorites");
      } else {
        favorites.add(id);
        showToast("Added to favorites");
      }
      saveJSON(FAVORITES_KEY, Array.from(favorites));
      renderStudioGrid();
      renderFavoritesGrid();
    } else if (action === "use") {
      activeTemplateId = id;
      localStorage.setItem(ACTIVE_TEMPLATE_KEY, id);
      updateActiveTemplateUI();
      switchView("translate");
      showToast(`Active template: ${getTemplateById(id).name}`, "success");
    } else if (action === "configure") {
      openConfigModal(id);
    } else if (action === "edit") {
      openBuilderModal(id);
    }
  }

  // Download Translation
  function downloadTranslation() {
    const text = document.getElementById("target-text")?.value || "";
    if (!text.trim()) {
      showToast("Nothing to download yet", "warn");
      return;
    }
    const lang = document.getElementById("target-lang")?.value || "translated";
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `babel-${lang}-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Downloaded translation", "success");
  }

  // Initialize
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    updateActiveTemplateUI();
    renderCategoryTabs();
    renderStudioGrid();

    // Sidebar nav
    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.getAttribute("data-view")));
    });

    // Mobile sidebar toggle
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (mobileMenuBtn && sidebar) {
      mobileMenuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        if (backdrop) backdrop.classList.toggle("hidden", !sidebar.classList.contains("open"));
      });
    }
    if (backdrop && sidebar) {
      backdrop.addEventListener("click", () => {
        sidebar.classList.remove("open");
        backdrop.classList.add("hidden");
      });
    }

    // Theme toggle
    const themeToggleBtn = document.getElementById("theme-toggle-btn");
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "dark";
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }
    const settingsThemeSelect = document.getElementById("settings-theme-select");
    if (settingsThemeSelect) {
      settingsThemeSelect.addEventListener("change", (e) => applyTheme(e.target.value));
    }

    // Studio search
    const studioSearch = document.getElementById("studio-search");
    if (studioSearch) {
      studioSearch.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderStudioGrid();
      });
    }

    // Card actions
    document.getElementById("studio-grid")?.addEventListener("click", handleCardAction);
    document.getElementById("favorites-grid")?.addEventListener("click", handleCardAction);

    // Active template pill -> open config
    document.getElementById("active-template-pill")?.addEventListener("click", () => {
      openConfigModal(activeTemplateId);
    });

    // Config modal
    document.getElementById("config-modal-close")?.addEventListener("click", closeConfigModal);
    document.getElementById("config-apply-btn")?.addEventListener("click", () => {
      if (configuringTemplateId) {
        activeTemplateId = configuringTemplateId;
        localStorage.setItem(ACTIVE_TEMPLATE_KEY, activeTemplateId);
        updateActiveTemplateUI();
      }
      const srcSel = document.getElementById("source-lang");
      const tgtSel = document.getElementById("target-lang");
      if (srcSel) srcSel.value = document.getElementById("cfg-source-lang").value;
      if (tgtSel) tgtSel.value = document.getElementById("cfg-target-lang").value;
      closeConfigModal();
      switchView("translate");
      showToast("Template configuration applied", "success");
    });

    // Builder modal
    document.getElementById("new-template-btn")?.addEventListener("click", () => openBuilderModal(null));
    document.getElementById("builder-modal-close")?.addEventListener("click", closeBuilderModal);
    document.getElementById("bld-save-btn")?.addEventListener("click", () => {
      const name = document.getElementById("bld-name").value.trim();
      if (!name) {
        showToast("Template name is required", "warn");
        return;
      }
      const data = {
        id: editingTemplateId || `custom-${Date.now()}`,
        name,
        category: document.getElementById("bld-category").value,
        description: document.getElementById("bld-desc").value.trim() || "Custom translation template.",
        tone: document.getElementById("bld-tone").value,
        formality: "Auto",
        contextAwareness: true,
        localization: false,
        terminologyPreservation: true,
        outputFormat: document.getElementById("bld-format").value,
        constraints: document.getElementById("bld-constraints").value.trim(),
        featured: false,
      };
      if (editingTemplateId) {
        const idx = customTemplates.findIndex((t) => t.id === editingTemplateId);
        if (idx >= 0) customTemplates[idx] = data;
      } else {
        customTemplates.unshift(data);
      }
      saveJSON(CUSTOM_TEMPLATES_KEY, customTemplates);
      closeBuilderModal();
      renderStudioGrid();
      showToast(`Saved "${data.name}"`, "success");
    });

    document.getElementById("bld-duplicate-btn")?.addEventListener("click", () => {
      const name = document.getElementById("bld-name").value.trim() || "Template";
      const copy = {
        id: `custom-${Date.now()}`,
        name: `${name} (Copy)`,
        category: document.getElementById("bld-category").value,
        description: document.getElementById("bld-desc").value.trim(),
        tone: document.getElementById("bld-tone").value,
        formality: "Auto",
        contextAwareness: true,
        localization: false,
        terminologyPreservation: true,
        outputFormat: document.getElementById("bld-format").value,
        constraints: document.getElementById("bld-constraints").value.trim(),
        featured: false,
      };
      customTemplates.unshift(copy);
      saveJSON(CUSTOM_TEMPLATES_KEY, customTemplates);
      closeBuilderModal();
      renderStudioGrid();
      showToast(`Duplicated as "${copy.name}"`, "success");
    });

    document.getElementById("bld-delete-btn")?.addEventListener("click", () => {
      if (!editingTemplateId) return;
      customTemplates = customTemplates.filter((t) => t.id !== editingTemplateId);
      saveJSON(CUSTOM_TEMPLATES_KEY, customTemplates);
      closeBuilderModal();
      renderStudioGrid();
      showToast("Template deleted");
    });

    // Export / Import templates
    document.getElementById("export-templates-btn")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(customTemplates, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "babel-custom-templates.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Exported custom templates", "success");
    });

    const importInput = document.getElementById("import-templates-input");
    document.getElementById("import-templates-btn")?.addEventListener("click", () => importInput?.click());
    importInput?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "[]"));
          if (!Array.isArray(parsed)) throw new Error("Invalid format");
          const valid = parsed.filter((t) => t && typeof t.name === "string").map((t) => ({
            ...t,
            id: t.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            featured: false,
          }));
          customTemplates = [...valid, ...customTemplates];
          saveJSON(CUSTOM_TEMPLATES_KEY, customTemplates);
          renderStudioGrid();
          showToast(`Imported ${valid.length} template(s)`, "success");
        } catch {
          showToast("Invalid template JSON file", "warn");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    // Download translation
    document.getElementById("download-btn")?.addEventListener("click", downloadTranslation);

    // Settings account button
    document.getElementById("settings-account-btn")?.addEventListener("click", () => {
      document.getElementById("account-modal")?.classList.remove("hidden");
    });
  });
})();
