// theme-customizer.js
// Full-Page Live Hex Color & Text Style (Bold / Underline / Italic) Customizer
// for the yfinance 10-Page Cheat Sheet

(function () {
  const THEME_CONFIG = [
    { varName: "--bg-body",        label: "Page Background",             defaultHex: "#141416", selector: null },
    { varName: "--bg-page",        label: "Card / Sheet Background",     defaultHex: "#1e1e1e", selector: null },
    { varName: "--bg-card",        label: "TOC / Header Bar BG",         defaultHex: "#252526", selector: null },
    { varName: "--bg-code",        label: "Code Block Background",       defaultHex: "#18181b", selector: null },
    { varName: "--bg-output",      label: "Output Block Background",     defaultHex: "#121215", selector: null },
    { varName: "--bg-inline-code", label: "Inline Code Background",      defaultHex: "#2b2b31", selector: null },
    { varName: "--border",         label: "Borders & Dividers",          defaultHex: "#333338", selector: null },
    { varName: "--heading-color",  label: "Headings Text",               defaultHex: "#ffffff", selector: "header.doc-header h1, section.page h2", defaultBold: true },
    { varName: "--text-main",      label: "Body Text",                   defaultHex: "#d4d4d4", selector: "body" },
    { varName: "--text-muted",     label: "Muted / Subtitle Text",       defaultHex: "#9da5b4", selector: "header.doc-header p, nav.toc h2, .editor-bar" },
    { varName: "--text-output",    label: "Output Text",                 defaultHex: "#b8c0cc", selector: "pre.output" },
    { varName: "--syn-pink",       label: "Keywords (import, as...)",    defaultHex: "#ff79c6", selector: ".kw", defaultBold: true },
    { varName: "--syn-purple",     label: "Functions & Classes",         defaultHex: "#bd93f9", selector: ".fn, section.page h3" },
    { varName: "--syn-red",        label: "Strings & Literals",          defaultHex: "#ff5555", selector: ".str" },
    { varName: "--syn-blue",       label: "Variables & Attributes",      defaultHex: "#61afef", selector: ".var, code.inline" },
    { varName: "--syn-comment",    label: "Comments (# ...)",            defaultHex: "#6a9955", selector: ".cm", defaultItalic: true },
    { varName: "--syn-num",        label: "Numbers",                     defaultHex: "#e5c07b", selector: ".num" }
  ];

  const STORAGE_KEY = "yfinance_cheatsheet_theme_v4";
  const HEX_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

  function applyVar(varName, hex) {
    document.documentElement.style.setProperty(varName, hex);
  }

  function applyStyle(selector, styleState) {
    if (!selector) return;
    const styleId = "dyn-style-" + selector.replace(/[^a-zA-Z0-9]/g, "_");
    let el = document.getElementById(styleId);
    if (!el) {
      el = document.createElement("style");
      el.id = styleId;
      document.head.appendChild(el);
    }
    const rules = [];
    if (styleState.bold) rules.push("font-weight: 700 !important;");
    else rules.push("font-weight: 400 !important;");

    if (styleState.italic) rules.push("font-style: italic !important;");
    else rules.push("font-style: normal !important;");

    if (styleState.underline) rules.push("text-decoration: underline !important;");
    else rules.push("text-decoration: none !important;");

    el.textContent = `${selector} { ${rules.join(" ")} }`;
  }

  function loadSavedTheme() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function saveTheme(themeObj) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(themeObj));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function buildPanel() {
    const saved = loadSavedTheme();

    const style = document.createElement("style");
    style.textContent = `
      #theme-toggle-btn {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 10000;
        background: var(--bg-card, #252526);
        color: var(--heading-color, #ffffff);
        border: 1px solid var(--border, #44444c);
        border-radius: 999px;
        padding: 10px 18px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
        transition: transform 0.15s ease, border-color 0.15s ease;
      }
      #theme-toggle-btn:hover {
        transform: translateY(-2px);
        border-color: var(--syn-pink, #ff79c6);
      }
      #theme-panel {
        position: fixed;
        bottom: 68px;
        right: 20px;
        z-index: 10000;
        width: 420px;
        max-width: calc(100vw - 40px);
        max-height: 78vh;
        overflow-y: auto;
        background: var(--bg-page, #1e1e22);
        border: 1px solid var(--border, #3c3c44);
        border-radius: 12px;
        padding: 18px;
        color: var(--text-main, #e4e4e7);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
        display: none;
      }
      #theme-panel.open {
        display: block;
      }
      #theme-panel h3 {
        margin: 0 0 14px;
        font-size: 1rem;
        color: var(--heading-color, #ffffff);
        border-bottom: 1px solid var(--border, #333338);
        padding-bottom: 8px;
      }
      .theme-row {
        display: flex;
        flex-direction: column;
        gap: 5px;
        margin-bottom: 12px;
      }
      .theme-row label {
        font-size: 0.78rem;
        color: var(--text-muted, #a1a1aa);
      }
      .theme-input-group {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .style-toggles {
        display: flex;
        gap: 4px;
        flex-shrink: 0;
      }
      .style-toggle-btn {
        width: 26px;
        height: 26px;
        padding: 0;
        border-radius: 5px;
        border: 1px solid var(--border, #3f3f46);
        background: var(--bg-body, #141416);
        color: var(--text-muted, #9da5b4);
        font-size: 0.8rem;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: all 0.12s ease;
      }
      .style-toggle-btn:hover {
        border-color: var(--syn-blue, #61afef);
        color: var(--heading-color, #ffffff);
      }
      .style-toggle-btn.active {
        background: var(--syn-blue, #61afef);
        color: #141416;
        border-color: var(--syn-blue, #61afef);
        font-weight: 700;
      }
      .style-toggle-btn:disabled {
        opacity: 0.25;
        cursor: not-allowed;
      }
      .style-toggle-btn.btn-b { font-weight: 700; }
      .style-toggle-btn.btn-i { font-style: italic; font-family: Georgia, serif; }
      .style-toggle-btn.btn-u { text-decoration: underline; }
      .theme-swatch {
        width: 26px;
        height: 26px;
        border-radius: 6px;
        border: 1px solid var(--border, #555);
        flex-shrink: 0;
      }
      .theme-hex-input {
        flex: 1;
        min-width: 0;
        background: var(--bg-body, #141416);
        border: 1px solid var(--border, #3f3f46);
        border-radius: 6px;
        padding: 5px 8px;
        color: var(--heading-color, #ffffff);
        font-family: "Cascadia Code", "Fira Code", Consolas, monospace;
        font-size: 0.85rem;
      }
      .theme-hex-input:focus {
        outline: none;
        border-color: var(--syn-blue, #61afef);
      }
      .theme-hex-input.invalid {
        border-color: #ef4444;
      }
      .theme-actions {
        display: flex;
        gap: 8px;
        margin-top: 14px;
      }
      .theme-actions button {
        flex: 1;
        padding: 8px 10px;
        border-radius: 6px;
        border: 1px solid var(--border, #3f3f46);
        background: var(--bg-card, #27272a);
        color: var(--heading-color, #ffffff);
        font-size: 0.82rem;
        cursor: pointer;
      }
      .theme-actions button:hover {
        opacity: 0.9;
      }
      @media print {
        #theme-toggle-btn, #theme-panel { display: none !important; }
      }
    `;
    document.head.appendChild(style);

    const toggleBtn = document.createElement("button");
    toggleBtn.id = "theme-toggle-btn";
    toggleBtn.textContent = "Customize Theme";

    const panel = document.createElement("div");
    panel.id = "theme-panel";
    panel.innerHTML = `<h3>Full-Page Color &amp; Style Customizer</h3>`;

    const currentTheme = {
      colors: {},
      styles: {}
    };
    const controls = [];

    THEME_CONFIG.forEach((cfg) => {
      const { varName, label, defaultHex, selector, defaultBold = false, defaultItalic = false, defaultUnderline = false } = cfg;
      const initialHex = (saved.colors && saved.colors[varName]) || defaultHex;
      const initialStyle = (saved.styles && saved.styles[varName]) || {
        bold: defaultBold,
        italic: defaultItalic,
        underline: defaultUnderline
      };

      currentTheme.colors[varName] = initialHex;
      applyVar(varName, initialHex);

      if (selector) {
        currentTheme.styles[varName] = { ...initialStyle };
        applyStyle(selector, initialStyle);
      }

      const row = document.createElement("div");
      row.className = "theme-row";

      const lbl = document.createElement("label");
      lbl.textContent = label;

      const group = document.createElement("div");
      group.className = "theme-input-group";

      // B / U / I toggles placed to the left of each color swatch
      const togglesWrap = document.createElement("div");
      togglesWrap.className = "style-toggles";

      const makeToggle = (text, key, titleText, extraClass) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `style-toggle-btn ${extraClass}`;
        btn.textContent = text;
        btn.title = selector ? titleText : "Not applicable to backgrounds/borders";
        if (!selector) {
          btn.disabled = true;
        } else {
          if (initialStyle[key]) btn.classList.add("active");
          btn.addEventListener("click", () => {
            const st = currentTheme.styles[varName];
            st[key] = !st[key];
            btn.classList.toggle("active", st[key]);
            applyStyle(selector, st);
            saveTheme(currentTheme);
          });
        }
        return btn;
      };

      const btnB = makeToggle("B", "bold", "Toggle Bold", "btn-b");
      const btnU = makeToggle("U", "underline", "Toggle Underline", "btn-u");
      const btnI = makeToggle("I", "italic", "Toggle Italic", "btn-i");

      togglesWrap.appendChild(btnB);
      togglesWrap.appendChild(btnU);
      togglesWrap.appendChild(btnI);

      const swatch = document.createElement("div");
      swatch.className = "theme-swatch";
      swatch.style.backgroundColor = initialHex;

      const input = document.createElement("input");
      input.type = "text";
      input.className = "theme-hex-input";
      input.value = initialHex;
      input.placeholder = defaultHex;
      input.setAttribute("aria-label", label);

      input.addEventListener("input", () => {
        const val = input.value.trim();
        if (HEX_REGEX.test(val)) {
          input.classList.remove("invalid");
          swatch.style.backgroundColor = val;
          applyVar(varName, val);
          currentTheme.colors[varName] = val;
          saveTheme(currentTheme);
        } else {
          input.classList.add("invalid");
        }
      });

      group.appendChild(togglesWrap);
      group.appendChild(swatch);
      group.appendChild(input);
      row.appendChild(lbl);
      row.appendChild(group);
      panel.appendChild(row);

      controls.push({
        cfg,
        input,
        swatch,
        btnB,
        btnU,
        btnI
      });
    });

    const actions = document.createElement("div");
    actions.className = "theme-actions";

    const resetBtn = document.createElement("button");
    resetBtn.textContent = "Reset Defaults";
    resetBtn.addEventListener("click", () => {
      controls.forEach(({ cfg, input, swatch, btnB, btnU, btnI }) => {
        input.value = cfg.defaultHex;
        input.classList.remove("invalid");
        swatch.style.backgroundColor = cfg.defaultHex;
        applyVar(cfg.varName, cfg.defaultHex);
        currentTheme.colors[cfg.varName] = cfg.defaultHex;

        if (cfg.selector) {
          const defStyle = {
            bold: !!cfg.defaultBold,
            underline: !!cfg.defaultUnderline,
            italic: !!cfg.defaultItalic
          };
          currentTheme.styles[cfg.varName] = defStyle;
          btnB.classList.toggle("active", defStyle.bold);
          btnU.classList.toggle("active", defStyle.underline);
          btnI.classList.toggle("active", defStyle.italic);
          applyStyle(cfg.selector, defStyle);
        }
      });
      saveTheme(currentTheme);
    });

    const closeBtn = document.createElement("button");
    closeBtn.textContent = "Close";
    closeBtn.addEventListener("click", () => panel.classList.remove("open"));

    actions.appendChild(resetBtn);
    actions.appendChild(closeBtn);
    panel.appendChild(actions);

    toggleBtn.addEventListener("click", () => {
      panel.classList.toggle("open");
    });

    document.body.appendChild(toggleBtn);
    document.body.appendChild(panel);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildPanel);
  } else {
    buildPanel();
  }
})();
