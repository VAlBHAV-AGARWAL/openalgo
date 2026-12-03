/* =============================================================================
   OpenAlgo Design 2.0 / IDEA 2 - shared shell
   -----------------------------------------------------------------------------
   Builds the two pieces of chrome the whole product uses:

     1. the top bar - brand, the menubar (every screen and every setting lives
        here as a dropdown), and the account cluster on the right
     2. the right icon rail - icon-only quick destinations, the primary action,
        and status at the bottom

   Page contract:  <body data-page="orderbook" data-crumb="Order Book">
   No other markup is required: <div class="shell"><header id="oa-topbar">,
   <main class="viewport">, <nav id="oa-rail">.
   ============================================================================= */
(function () {
  // --- icon sprite ---------------------------------------------------------
  if (window.OA_SPRITE && !document.getElementById("oa-sprite")) {
    const holder = document.createElement("div");
    holder.id = "oa-sprite";
    holder.innerHTML = window.OA_SPRITE;
    document.body.insertBefore(holder, document.body.firstChild);
  }
  const I = (n) => `<svg class="oi" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const page = document.body.dataset.page || "";

  // --- navigation model ----------------------------------------------------
  // Every entry below is a real screen of the platform. Items with href "#"
  // are placeholders in this lab and say so when clicked.
  const MENUS = [
    {
      id: "workspace",
      label: "Workspace",
      groups: [
        {
          title: "Trading",
          items: [
            { id: "dashboard", label: "Dashboard", icon: "layout-dashboard", href: "index.html", kbd: "G D" },
            { id: "orderbook", label: "Order Book", icon: "list-ordered", href: "orderbook.html", kbd: "G O" },
            { id: "positions", label: "Positions", icon: "briefcase", href: "positions.html", kbd: "G P" },
            { id: "holdings", label: "Holdings", icon: "wallet", href: "#" },
            { id: "tradebook", label: "Trade Book", icon: "receipt-text", href: "#" },
          ],
        },
        {
          title: "Build",
          items: [
            { id: "flow", label: "Flow", desc: "No-code strategy graph", icon: "git-branch", href: "#" },
            { id: "python", label: "Python", desc: "Scheduled scripts and logs", icon: "code-2", href: "#" },
            { id: "strategy", label: "Strategy and RMS", desc: "Multi-leg with risk rules", icon: "target", href: "#" },
            { id: "styleguide", label: "Style Guide", desc: "The system in one page", icon: "book-open", href: "styleguide.html" },
          ],
        },
      ],
    },
    {
      id: "markets",
      label: "Markets",
      groups: [
        {
          title: "Watch",
          items: [
            { id: "optionchain", label: "Option Chain", icon: "layout-grid", href: "optionchain.html", kbd: "G C" },
            { id: "depth", label: "Market Depth", desc: "Five levels, live", icon: "layers", href: "#" },
            { id: "symbols", label: "Symbol Search", desc: "Universal symbology", icon: "search", href: "#" },
            { id: "calendar", label: "Holidays and Expiries", icon: "clock", href: "#" },
          ],
        },
        {
          title: "Analysis",
          items: [
            { id: "pnl", label: "P&L Tracker", icon: "chart-line", href: "#" },
            { id: "latency", label: "Latency", desc: "Order and API timing", icon: "activity", href: "#" },
            { id: "logs", label: "Live Logs", icon: "file-text", href: "logs.html" },
            { id: "tools", label: "Tools", desc: "Greeks, OI, GEX, backtests", icon: "layout-grid", href: "#" },
          ],
        },
      ],
    },
    {
      id: "trade",
      label: "Trade",
      groups: [
        {
          title: "Order",
          items: [
            { id: "neworder", label: "New Order", desc: "Preview before sending", icon: "plus", href: "#", kbd: "N" },
            { id: "basket", label: "Basket Order", desc: "Many legs, one commit", icon: "box", href: "#" },
            { id: "squareoff", label: "Square Off All", desc: "Close every open leg", icon: "square", href: "#" },
          ],
        },
        {
          title: "Automation",
          items: [
            { id: "strategy2", label: "Strategy Module", icon: "target", href: "#" },
            { id: "scalping", label: "Scalping Terminal", icon: "zap", href: "#" },
            { id: "alerts", label: "Alerts and Webhooks", desc: "TradingView and Chartink", icon: "bell", href: "#" },
          ],
        },
      ],
    },
    {
      id: "settings",
      label: "Settings",
      mega: true,
      groups: [
        {
          title: "Account",
          items: [
            { id: "profile", label: "Profile", icon: "user", href: "settings.html" },
            { id: "broker", label: "Broker and keys", icon: "key-round", href: "settings.html" },
            { id: "sessions", label: "Devices and sessions", icon: "shield", href: "settings.html" },
            { id: "signout", label: "Sign out", icon: "log-out", href: "#", danger: true },
          ],
        },
        {
          title: "Trading",
          items: [
            { id: "orderdefaults", label: "Order defaults", icon: "sliders", href: "settings.html" },
            { id: "risk", label: "Risk limits", icon: "target", href: "settings.html" },
            { id: "charges", label: "Charges and brokerage", icon: "receipt-text", href: "settings.html" },
            { id: "sandbox", label: "Sandbox", icon: "box", href: "settings.html" },
          ],
        },
        {
          title: "System",
          items: [
            { id: "appearance", label: "Appearance", icon: "settings", href: "settings.html" },
            { id: "notifications", label: "Notifications", icon: "send", href: "settings.html" },
            { id: "apikeys", label: "API keys", icon: "key-round", href: "settings.html" },
            { id: "data", label: "Data and logs", icon: "database", href: "settings.html" },
            { id: "env", label: "Environment", icon: "git-branch", href: "settings.html" },
          ],
        },
      ],
    },
  ];

  const RAIL = [
    { id: "dashboard", label: "Dashboard", icon: "layout-dashboard", href: "index.html" },
    { id: "optionchain", label: "Option Chain", icon: "layout-grid", href: "optionchain.html" },
    { id: "positions", label: "Positions", icon: "briefcase", href: "positions.html" },
    { id: "orderbook", label: "Order Book", icon: "list-ordered", href: "orderbook.html" },
    { id: "logs", label: "Live Logs", icon: "file-text", href: "logs.html" },
  ];

  const link = (it, extra) => {
    const cur = it.id === page ? ' aria-current="page"' : "";
    const cls = "ml" + (it.desc ? " ml--stack" : "") + (it.danger ? " is-danger" : "") + (extra ? " " + extra : "");
    const kbd = it.kbd ? `<span class="ml-kbd">${it.kbd}</span>` : "";
    return `<a class="${cls}" href="${it.href}" role="menuitem"${cur} data-id="${it.id}">${I(it.icon)}<span class="ml-label">${it.label}${it.desc ? `<span class="ml-desc">${it.desc}</span>` : ""}</span>${kbd}</a>`;
  };

  // --- top bar -------------------------------------------------------------
  const topbar = document.getElementById("oa-topbar");
  if (topbar) {
    let menusHtml = "";
    for (const m of MENUS) {
      const groups = m.groups
        .map((g) => `<div class="menu-group"><div class="menu-group-title">${g.title}</div>${g.items.map((it) => link(it)).join("")}</div>`)
        .join("");
      const foot = m.mega
        ? `<div class="menu-foot" style="grid-column:1/-1">
             <label class="ml-set" style="width:auto">
               <span class="ml-set-label">Dark theme</span>
               <span class="switch"><input type="checkbox" id="oa-switch-theme" aria-label="Dark theme" /><span class="track"></span><span class="knob"></span></span>
             </label>
             <label class="ml-set" style="width:auto">
               <span class="ml-set-label">Compact rows</span>
               <span class="switch"><input type="checkbox" id="oa-switch-density" aria-label="Compact rows" /><span class="track"></span><span class="knob"></span></span>
             </label>
             <a class="btn btn-sm" href="settings.html">All settings</a>
           </div>`
        : "";
      menusHtml += `
        <div class="mb">
          <button class="mb-btn" data-menu="#oa-m-${m.id}" aria-haspopup="menu" aria-expanded="false">${m.label}${I("chevron-down")}</button>
          <div class="menu-panel${m.mega ? " mega" : ""}" id="oa-m-${m.id}" role="menu" aria-label="${m.label}" hidden>${groups}${foot}</div>
        </div>`;
    }

    const logo = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18 L10 8 L14 14 L20 6" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor"/></svg>`;

    topbar.innerHTML = `
      <button class="btn btn-ghost btn-icon nav-toggle" id="oa-nav" aria-label="Open navigation" aria-expanded="false" aria-controls="oa-drawer">${I("menu")}</button>
      <a class="brand" href="index.html" aria-label="OpenAlgo home">
        <span class="brand-mark">${logo}</span>
        <span class="brand-name">OpenAlgo</span>
        <span class="brand-ver">2.0</span>
      </a>
      <nav class="menubar" aria-label="Main">${menusHtml}</nav>
      <div class="topbar-right">
        <button class="searchbtn" id="oa-search" aria-label="Search pages and settings">
          ${I("search")}<span class="searchbtn-text">Search</span><kbd>Ctrl K</kbd>
        </button>
        <div class="dropdown">
          <button class="session" data-menu="#oa-session" aria-haspopup="menu" aria-expanded="false">
            <span class="dot pos"></span>Zerodha<span class="muted">· live</span>${I("chevron-down")}
          </button>
          <div class="menu menu-right" id="oa-session" role="menu" hidden style="min-width:236px">
            <div class="panel-body tight" style="border-bottom:var(--bw-hairline) solid var(--line)">
              <div class="row" style="gap:var(--space-2)"><span class="dot pos"></span><span style="font-weight:var(--fw-semibold)">Zerodha</span><span class="badge badge-sm" style="margin-left:auto">Connected</span></div>
              <div class="muted" style="font-size:var(--text-xs);margin-top:var(--space-1)">Token valid until 03:00 IST · 1 device</div>
            </div>
            <a class="menu-item" role="menuitem" href="settings.html">Broker settings</a>
            <a class="menu-item" role="menuitem" href="#" id="oa-reconnect">Reconnect session</a>
            <div class="menu-sep"></div>
            <a class="menu-item" role="menuitem" href="#" style="color:var(--neg)">Sign out</a>
          </div>
        </div>
        <button class="modebtn" id="oa-mode" type="button" aria-pressed="false" aria-label="Switch to Analyze mode" title="Switch to Analyze mode"><span class="dot"></span><span class="modebtn-label" aria-hidden="true"></span></button>
        <button class="btn btn-ghost btn-icon tip tip-bottom" id="oa-theme" data-tip="Theme" aria-label="Toggle theme">${I("sun")}</button>
        <div class="dropdown">
          <button class="avatar" data-menu="#oa-profile" aria-haspopup="menu" aria-expanded="false" aria-label="Account">M</button>
          <div class="menu menu-right" id="oa-profile" role="menu" hidden style="min-width:220px">
            <div class="panel-body tight" style="border-bottom:var(--bw-hairline) solid var(--line)">
              <div style="font-size:var(--text-base);font-weight:var(--fw-semibold)">mahiru</div>
              <div class="muted" style="font-size:var(--text-2xs)">Single user · admin</div>
            </div>
            <a class="menu-item" role="menuitem" href="settings.html">${I("user")}<span class="grow">Profile</span></a>
            <a class="menu-item" role="menuitem" href="settings.html">${I("settings")}<span class="grow">Settings</span></a>
            <a class="menu-item" role="menuitem" href="#">${I("keyboard")}<span class="grow">Keyboard shortcuts</span><span class="ml-kbd">?</span></a>
            <div class="menu-sep"></div>
            <a class="menu-item" role="menuitem" href="#" style="color:var(--neg)">${I("log-out")}<span class="grow">Sign out</span></a>
          </div>
        </div>
      </div>`;
  }

  // --- right rail ----------------------------------------------------------
  const rail = document.getElementById("oa-rail");
  if (rail) {
    const items = RAIL.map(
      (r) =>
        `<a class="rail-btn tip tip-left${r.id === page ? " active" : ""}" href="${r.href}" data-tip="${r.label}" aria-label="${r.label}"${r.id === page ? ' aria-current="page"' : ""}>${I(r.icon)}</a>`
    ).join("");
    rail.innerHTML = `
      ${items}
      <div class="rail-sep"></div>
      <button class="rail-btn accent tip tip-left" id="oa-neworder" data-tip="New order (N)" aria-label="New order">${I("plus")}</button>
      <div class="rail-spacer"></div>
      <button class="rail-btn tip tip-left" id="oa-bell" data-tip="Notifications" aria-label="Notifications">${I("bell")}<span class="rail-badge"></span></button>
      <a class="rail-btn tip tip-left" href="#" data-tip="Help" aria-label="Help">${I("help")}</a>
      <button class="rail-btn tip tip-left" id="oa-keys" data-tip="Keyboard shortcuts" aria-label="Keyboard shortcuts">${I("keyboard")}</button>`;
  }

  // --- drawer (below 1100px) ----------------------------------------------
  const drawer = document.createElement("div");
  drawer.className = "drawer";
  drawer.id = "oa-drawer";
  let drawerBody = "";
  for (const m of MENUS) {
    for (const g of m.groups) {
      drawerBody += `<div class="drawer-group">${g.title}</div>`;
      for (const it of g.items) {
        if (it.href === "#") continue;
        drawerBody += `<a class="ml" href="${it.href}"${it.id === page ? ' aria-current="page"' : ""}>${I(it.icon)}<span class="ml-label">${it.label}</span></a>`;
      }
    }
  }
  drawer.innerHTML = `
    <div class="drawer-scrim" data-close></div>
    <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Navigation">
      <div class="drawer-head">
        <span class="brand-mark" style="width:var(--size-brand);height:var(--size-brand)">${I("zap")}</span>
        <span class="brand-name">OpenAlgo</span>
        <button class="btn btn-ghost btn-icon push" data-close aria-label="Close navigation">${I("x")}</button>
      </div>
      <div class="drawer-body">${drawerBody}</div>
    </div>`;
  document.body.appendChild(drawer);
  const setDrawer = (open) => {
    drawer.classList.toggle("is-open", open);
    const b = document.getElementById("oa-nav");
    if (b) b.setAttribute("aria-expanded", String(open));
  };
  document.getElementById("oa-nav")?.addEventListener("click", () => setDrawer(!drawer.classList.contains("is-open")));
  drawer.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]") || e.target.closest("a")) setDrawer(false);
  });

  // --- theme / mode / density ---------------------------------------------
  const root = document.documentElement;
  const stored = localStorage.getItem("oa-d2-theme");
  root.classList.toggle("dark", (stored || "dark") === "dark");
  root.classList.toggle("compact", localStorage.getItem("oa-d2-density") === "compact");

  const themeBtn = document.getElementById("oa-theme");
  const switchTheme = document.getElementById("oa-switch-theme");
  const switchDensity = document.getElementById("oa-switch-density");
  const syncTheme = () => {
    const dark = root.classList.contains("dark");
    const u = themeBtn?.querySelector("use");
    if (u) u.setAttribute("href", dark ? "#i-sun" : "#i-moon");
    if (switchTheme) switchTheme.checked = dark;
  };
  const setTheme = (dark) => {
    root.classList.toggle("dark", dark);
    localStorage.setItem("oa-d2-theme", dark ? "dark" : "light");
    syncTheme();
  };
  themeBtn?.addEventListener("click", () => setTheme(!root.classList.contains("dark")));
  switchTheme?.addEventListener("change", (e) => setTheme(e.target.checked));
  syncTheme();

  const syncDensity = () => {
    if (switchDensity) switchDensity.checked = root.classList.contains("compact");
  };
  const setDensity = (on) => {
    root.classList.toggle("compact", on);
    localStorage.setItem("oa-d2-density", on ? "compact" : "roomy");
    syncDensity();
  };
  switchDensity?.addEventListener("change", (e) => setDensity(e.target.checked));
  syncDensity();

  const storedMode = localStorage.getItem("oa-d2-mode");
  root.classList.toggle("analyzer", storedMode === "analyzer");
  const modeBtn = document.getElementById("oa-mode");
  const syncMode = () => {
    const on = root.classList.contains("analyzer");
    if (modeBtn) {
      modeBtn.setAttribute("aria-pressed", String(on));
      modeBtn.title = on ? "Switch to Live mode" : "Switch to Analyze mode";
      modeBtn.setAttribute("aria-label", modeBtn.title);
    }
  };
  modeBtn?.addEventListener("click", () => {
    root.classList.toggle("analyzer");
    localStorage.setItem("oa-d2-mode", root.classList.contains("analyzer") ? "analyzer" : "live");
    syncMode();
  });
  syncMode();

  // --- toasts --------------------------------------------------------------
  const toastHost = () => {
    let h = document.getElementById("oa-toasts");
    if (!h) {
      h = document.createElement("div");
      h.id = "oa-toasts";
      h.className = "toast-host";
      document.body.appendChild(h);
    }
    return h;
  };
  const TOAST_ICON = { success: "check", error: "x", warning: "triangle-alert", info: "info" };
  const toastDuration = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue("--dur-toast"), 10) || 4000;
  window.oaToast = function (opts) {
    opts = opts || {};
    const type = opts.type || "info";
    const host = toastHost();
    const el = document.createElement("div");
    el.className = "toast toast-" + type;
    el.setAttribute("role", "status");
    el.innerHTML =
      '<span class="toast-icon">' + I(TOAST_ICON[type] || "info") + "</span>" +
      '<div class="toast-body"><div class="toast-title">' + (opts.title || "") + "</div>" +
      (opts.desc ? '<div class="toast-desc">' + opts.desc + "</div>" : "") +
      "</div>" +
      '<button class="btn btn-ghost btn-icon toast-close" aria-label="Dismiss">' + I("x") + "</button>";
    host.appendChild(el);
    let timer;
    const close = () => {
      clearTimeout(timer);
      el.classList.add("is-leaving");
      el.addEventListener("animationend", () => el.remove(), { once: true });
      setTimeout(() => el.remove(), 400);
    };
    timer = setTimeout(close, opts.duration || toastDuration());
    el.querySelector(".toast-close").addEventListener("click", close);
    el.addEventListener("mouseenter", () => clearTimeout(timer));
    el.addEventListener("mouseleave", () => { timer = setTimeout(close, 2000); });
    return el;
  };
  const orderToast = () => window.oaToast({ type: "info", title: "Order ticket", desc: "Design lab. Every order previews before it is sent." });
  document.getElementById("oa-neworder")?.addEventListener("click", orderToast);
  document.getElementById("oa-bell")?.addEventListener("click", () =>
    window.oaToast({ type: "success", title: "Two orders filled", desc: "NIFTY 24500 CE and BANKNIFTY 52000 PE." })
  );
  document.getElementById("oa-reconnect")?.addEventListener("click", () =>
    window.oaToast({ type: "warning", title: "Reconnect not needed", desc: "This broker session is valid until 03:00 IST." })
  );
  document.querySelectorAll('[data-id="neworder"]').forEach((el) => el.addEventListener("click", (e) => { if (el.getAttribute("href") === "#") { e.preventDefault(); orderToast(); } }));

  // --- dropdowns (single + multi-select) -----------------------------------
  // Menubar menus also open on hover once one is open, the way a desktop menu
  // bar behaves.
  let openTrigger = null;
  const closeMenus = () => {
    document.querySelectorAll(".menu, .menu-panel").forEach((m) => m.setAttribute("hidden", ""));
    document.querySelectorAll("[data-menu][aria-expanded='true']").forEach((t) => t.setAttribute("aria-expanded", "false"));
    openTrigger = null;
  };
  const openMenu = (trigger) => {
    const menu = document.querySelector(trigger.getAttribute("data-menu"));
    if (!menu) return;
    closeMenus();
    menu.removeAttribute("hidden");
    trigger.setAttribute("aria-expanded", "true");
    openTrigger = trigger;
  };
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-menu]");
    if (trigger) {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      if (expanded) closeMenus(); else openMenu(trigger);
      e.preventDefault();
      return;
    }
    const item = e.target.closest(".menu .menu-item, .menu-panel .ml");
    if (item) {
      const menu = item.closest(".menu, .menu-panel");
      if (item.hasAttribute("data-multi-all")) {
        menu.querySelectorAll('[role="menuitemcheckbox"]').forEach((x) => x.setAttribute("aria-checked", "true"));
        e.preventDefault();
        return;
      }
      if (item.hasAttribute("data-multi-clear")) {
        menu.querySelectorAll('[role="menuitemcheckbox"]').forEach((x) => x.setAttribute("aria-checked", "false"));
        e.preventDefault();
        return;
      }
      if (menu.hasAttribute("data-multi") && item.getAttribute("role") === "menuitemcheckbox") {
        item.setAttribute("aria-checked", item.getAttribute("aria-checked") === "true" ? "false" : "true");
        e.preventDefault();
        return;
      }
      if (item.hasAttribute("data-check")) {
        menu.querySelectorAll(".menu-item.is-selected").forEach((x) => x.classList.remove("is-selected"));
        item.classList.add("is-selected");
      }
      if (item.getAttribute("href") === "#") e.preventDefault();
      closeMenus();
      return;
    }
    if (!e.target.closest(".menu, .menu-panel, .switch")) closeMenus();
  });
  document.querySelectorAll(".mb").forEach((mb) => {
    mb.addEventListener("mouseenter", () => {
      if (!openTrigger) return;
      openMenu(mb.querySelector("[data-menu]"));
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeMenus(); setDrawer(false); }
  });
  document.querySelectorAll(".mb-btn").forEach((b) =>
    b.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        openMenu(b);
        b.parentElement.querySelector(".ml")?.focus();
      }
    })
  );

  // --- command palette (everything the header offers, in one field) -------
  const palette = document.createElement("div");
  palette.className = "palette";
  palette.id = "oa-palette";
  palette.hidden = true;
  const entries = [];
  for (const m of MENUS) for (const g of m.groups) for (const it of g.items) entries.push({ ...it, group: g.title });
  palette.innerHTML = `
    <div class="palette-scrim" data-close></div>
    <div class="palette-box" role="dialog" aria-modal="true" aria-label="Search OpenAlgo">
      <div class="palette-head">
        ${I("search")}
        <input id="oa-palette-input" type="text" placeholder="Search pages, settings, symbols" aria-label="Search" autocomplete="off" />
        <kbd>Esc</kbd>
      </div>
      <div class="palette-list" id="oa-palette-list"></div>
    </div>`;
  document.body.appendChild(palette);
  const pInput = palette.querySelector("#oa-palette-input");
  const pList = palette.querySelector("#oa-palette-list");
  const renderPalette = (q) => {
    const needle = (q || "").trim().toLowerCase();
    const rows = entries.filter((e) => !needle || (e.label + " " + (e.desc || "") + " " + e.group).toLowerCase().includes(needle));
    pList.innerHTML = rows.length
      ? rows.map((e, i) => `<a class="palette-row${i === 0 ? " is-first" : ""}" href="${e.href}" data-id="${e.id}">${I(e.icon)}<span class="grow">${e.label}${e.desc ? `<small>${e.desc}</small>` : ""}</span><span class="palette-group">${e.group}</span></a>`).join("")
      : `<div class="empty">Nothing matches that.</div>`;
  };
  const setPalette = (open) => {
    palette.hidden = !open;
    if (open) { renderPalette(""); pInput.value = ""; setTimeout(() => pInput.focus(), 0); }
  };
  document.getElementById("oa-search")?.addEventListener("click", () => setPalette(true));
  palette.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) setPalette(false);
    const row = e.target.closest(".palette-row");
    if (row && row.getAttribute("href") === "#") { e.preventDefault(); window.oaToast({ type: "info", title: "Not in this lab", desc: "This screen exists in the full platform." }); }
  });
  pInput.addEventListener("input", () => renderPalette(pInput.value));
  pInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const first = pList.querySelector(".palette-row");
      if (first) { if (first.getAttribute("href") === "#") { window.oaToast({ type: "info", title: "Not in this lab", desc: "This screen exists in the full platform." }); } else { window.location.href = first.getAttribute("href"); } }
    }
  });
  document.addEventListener("keydown", (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement?.tagName || "");
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); setPalette(true); return; }
    if (e.key === "/" && !typing) { e.preventDefault(); setPalette(true); return; }
    if (e.key === "Escape" && !palette.hidden) setPalette(false);
  });
  document.getElementById("oa-keys")?.addEventListener("click", () => {
    setPalette(true);
  });

  // --- sortable (pointer drag & drop, lifted ghost) -----------------------
  const initSortable = (container) => {
    container.querySelectorAll("[data-drag]").forEach((item) => {
      item.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target.closest("button, a, input, textarea, select")) return;
        const rect = item.getBoundingClientRect();
        const offsetX = e.clientX - rect.left;
        const offsetY = e.clientY - rect.top;
        const ghost = item.cloneNode(true);
        ghost.classList.add("dnd-ghost");
        ghost.classList.remove("is-dragging");
        ghost.removeAttribute("data-drag");
        ghost.style.width = rect.width + "px";
        ghost.style.height = rect.height + "px";
        const place = (x, y) => { ghost.style.transform = "translate(" + (x - offsetX) + "px," + (y - offsetY) + "px) rotate(2deg) scale(1.02)"; };
        place(e.clientX, e.clientY);
        document.body.appendChild(ghost);
        item.classList.add("is-dragging");
        const prevSel = document.body.style.userSelect;
        document.body.style.userSelect = "none";
        try { item.setPointerCapture(e.pointerId); } catch (_) {}
        const onMove = (ev) => {
          place(ev.clientX, ev.clientY);
          const el = document.elementFromPoint(ev.clientX, ev.clientY);
          const target = el && el.closest("[data-drag]");
          if (target && target !== item && target.parentNode === container) {
            const r = target.getBoundingClientRect();
            container.insertBefore(item, ev.clientY < r.top + r.height / 2 ? target : target.nextSibling);
          }
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          ghost.remove();
          item.classList.remove("is-dragging");
          document.body.style.userSelect = prevSel;
          try { item.releasePointerCapture(e.pointerId); } catch (_) {}
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
        e.preventDefault();
      });
    });
  };
  document.querySelectorAll("[data-sortable]").forEach(initSortable);

  // --- segmented controls --------------------------------------------------
  document.querySelectorAll(".segmented").forEach((group) => {
    group.addEventListener("click", (e) => {
      const b = e.target.closest(".seg");
      if (!b) return;
      group.querySelectorAll(".seg").forEach((s) => s.classList.remove("is-on"));
      b.classList.add("is-on");
    });
  });
})();
