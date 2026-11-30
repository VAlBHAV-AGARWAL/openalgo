/* =============================================================================
   OpenAlgo Design 2.0 - shared app shell
   Injects: icon sprite + sidebar + topbar. Wires theme, toasts, dropdown menus
   (single- and multi-select) and segmented controls.
   Page contract:  <body data-page="orderbook" data-crumb="Order Book">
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
  const navData = [
    ["section", "Main"],
    ["link", "dashboard", "Dashboard", "layout-dashboard", "index.html"],
    ["link", "orderbook", "Order Book", "list-ordered", "orderbook.html"],
    ["link", "positions", "Positions", "briefcase", "positions.html"],
    ["link", "holdings", "Holdings", "wallet", "#"],
    ["link", "tradebook", "Trade Book", "receipt-text", "#"],
    ["section", "Analysis"],
    ["link", "optionchain", "Option Chain", "layout-grid", "optionchain.html"],
    ["link", "pnl", "P&L Tracker", "chart-line", "#"],
    ["link", "latency", "Latency", "zap", "#"],
    ["link", "logs", "Live Logs", "file-text", "logs.html"],
    ["section", "Design"],
    ["link", "styleguide", "Style Guide", "book-open", "styleguide.html"],
    ["link", "flow", "Flow", "git-branch", "#"],
    ["link", "python", "Python", "code-2", "#"],
  ];

  let navHtml = "";
  for (const it of navData) {
    if (it[0] === "section") {
      navHtml += `<div class="nav-section">${it[1]}</div>`;
    } else {
      const [, id, label, icon, href] = it;
      const active = id === page ? " active" : "";
      navHtml += `<a class="nav-item${active}" href="${href}"><span class="tile">${I(icon)}</span>${label}</a>`;
    }
  }

  // --- sidebar (nav scrolls; settings pinned at the bottom) ----------------
  const sidebar = document.getElementById("oa-sidebar");
  if (sidebar) {
    sidebar.innerHTML = `
      <a class="brand" href="index.html" style="text-decoration:none;color:var(--fg)">
        <span class="logo-tile"><svg viewBox="0 0 24 24" fill="none" style="width:var(--size-icon);height:var(--size-icon);stroke:currentColor;stroke-width:var(--icon-stroke-logo)"><path d="M4 18 L10 8 L14 14 L20 6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        <span class="display" style="font-size:var(--text-lg);font-weight:var(--fw-semibold)">OpenAlgo</span>
        <span class="num muted" style="font-size:var(--text-2xs)">v2.0</span>
        <span class="badge badge-sm" style="margin-left:auto">D2.0</span>
      </a>
      <nav class="nav">${navHtml}</nav>
      <div class="nav-foot">
        <a class="nav-item" href="settings.html"><span class="tile">${I("settings")}</span>Settings</a>
      </div>`;
  }

  // --- topbar (profile moved to the far right) -----------------------------
  const topbar = document.getElementById("oa-topbar");
  const crumb = document.body.dataset.crumb || document.title || "OpenAlgo";
  if (topbar) {
    topbar.innerHTML = `
      <button class="btn btn-ghost btn-icon menu-btn" id="oa-nav" aria-label="Open navigation" aria-expanded="false" aria-controls="oa-sidebar">${I("menu")}</button>
      <div class="crumbs"><span>Home</span>${I("chevron-right")}<span style="color:var(--fg)">${crumb}</span></div>
      <div class="topbar-right">
        <button class="badge modebtn" id="oa-mode" type="button" aria-pressed="false" aria-label="Switch to Analyze mode" title="Switch to Analyze mode"><span class="dot"></span><span class="modebtn-label" aria-hidden="true"></span></button>
        <button class="btn btn-ghost btn-icon tip tip-bottom" id="oa-theme" data-tip="Toggle theme" aria-label="Toggle theme">${I("sun")}</button>
        <button class="btn" id="oa-neworder">${I("plus")}<span class="btn-text">New order</span></button>
        <div class="dropdown">
          <button class="avatar tip tip-bottom" data-menu="#oa-profile" aria-haspopup="menu" aria-expanded="false" aria-label="Account" data-tip="Account">M</button>
          <div class="menu menu-right" id="oa-profile" role="menu" hidden>
            <div style="padding:var(--space-2);border-bottom:var(--bw-hairline) solid var(--line)">
              <div style="font-size:var(--text-sm);font-weight:var(--fw-semibold)">mahiru</div>
              <div class="muted" style="font-size:var(--text-2xs)">Live account</div>
            </div>
            <a class="menu-item" role="menuitem" href="#">Profile</a>
            <a class="menu-item" role="menuitem" href="settings.html">Settings</a>
            <div class="menu-sep"></div>
            <a class="menu-item" role="menuitem" href="#" style="color:var(--neg)">Sign out</a>
          </div>
        </div>
      </div>`;
  }

  // --- navigation drawer (the sidebar below lg) ----------------------------
  const scrim = document.createElement("div");
  scrim.className = "scrim";
  // Inside .app: .app establishes a stacking context, so a scrim on <body>
  // would paint over the drawer it is meant to sit behind.
  (document.querySelector(".app") || document.body).appendChild(scrim);
  const navBtn = document.getElementById("oa-nav");
  const setNav = (open) => {
    document.documentElement.classList.toggle("nav-open", open);
    if (navBtn) navBtn.setAttribute("aria-expanded", String(open));
  };
  if (navBtn) navBtn.addEventListener("click", () => setNav(!document.documentElement.classList.contains("nav-open")));
  scrim.addEventListener("click", () => setNav(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });
  if (sidebar) sidebar.querySelectorAll("a.nav-item").forEach((a) => a.addEventListener("click", () => setNav(false)));
  const wide = window.matchMedia("(min-width: 1024px)");
  const onWide = (e) => { if (e.matches) setNav(false); };
  wide.addEventListener ? wide.addEventListener("change", onWide) : wide.addListener(onWide);

  // --- theme ---------------------------------------------------------------
  const root = document.documentElement;
  const stored = localStorage.getItem("oa-d2-theme");
  root.classList.toggle("dark", (stored || "dark") === "dark");
  const themeBtn = document.getElementById("oa-theme");
  const syncTheme = () => {
    const u = document.querySelector("#oa-theme use");
    if (u) u.setAttribute("href", root.classList.contains("dark") ? "#i-sun" : "#i-moon");
  };
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      root.classList.toggle("dark");
      localStorage.setItem("oa-d2-theme", root.classList.contains("dark") ? "dark" : "light");
      syncTheme();
    });
  }
  syncTheme();

  // --- mode: Live / Analyze --------------------------------------------------
  // Analyze is a token swap, not a second stylesheet: --accent turns violet and
  // the surface ramp is re-tinted at the same luminance steps. Both themes keep
  // working, so there are four looks and each is just a different set of tokens.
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
  if (modeBtn) {
    modeBtn.addEventListener("click", () => {
      root.classList.toggle("analyzer");
      localStorage.setItem("oa-d2-mode", root.classList.contains("analyzer") ? "analyzer" : "live");
      syncMode();
    });
  }
  syncMode();

  // --- toasts --------------------------------------------------------------
  const toastHost = () => {
    let h = document.getElementById("oa-toasts");
    if (!h) { h = document.createElement("div"); h.id = "oa-toasts"; h.className = "toast-host"; document.body.appendChild(h); }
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
  const newOrderBtn = document.getElementById("oa-neworder");
  if (newOrderBtn) newOrderBtn.addEventListener("click", () => window.oaToast({ type: "info", title: "Order ticket opened", desc: "Design-lab demo. Every order previews before sending." }));

  // --- dropdowns (single + multi-select) -----------------------------------
  const closeMenus = () => {
    document.querySelectorAll(".menu").forEach((m) => m.setAttribute("hidden", ""));
    document.querySelectorAll("[data-menu][aria-expanded='true']").forEach((t) => t.setAttribute("aria-expanded", "false"));
  };
  const updateMulti = (menu) => {
    const n = menu.querySelectorAll('[role="menuitemcheckbox"][aria-checked="true"]').length;
    const trig = document.querySelector('[data-menu="#' + menu.id + '"]');
    if (trig) {
      const sel = trig.querySelector("[data-sel]");
      if (sel) sel.textContent = n ? " · " + n : "";
      const base = trig.getAttribute("data-label");
      if (base) {
        const label = trig.querySelector("[data-label]");
        if (label) label.textContent = base;
      }
    }
  };
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-menu]");
    if (trigger) {
      const menu = document.querySelector(trigger.getAttribute("data-menu"));
      if (!menu) return;
      const willOpen = menu.hasAttribute("hidden");
      closeMenus();
      if (willOpen) { menu.removeAttribute("hidden"); trigger.setAttribute("aria-expanded", "true"); }
      e.preventDefault();
      return;
    }
    const item = e.target.closest(".menu .menu-item");
    if (item) {
      const menu = item.closest(".menu");
      if (item.hasAttribute("data-multi-all")) {
        menu.querySelectorAll('[role="menuitemcheckbox"]').forEach((x) => x.setAttribute("aria-checked", "true"));
        updateMulti(menu); e.preventDefault(); return;
      }
      if (item.hasAttribute("data-multi-clear")) {
        menu.querySelectorAll('[role="menuitemcheckbox"]').forEach((x) => x.setAttribute("aria-checked", "false"));
        updateMulti(menu); e.preventDefault(); return;
      }
      if (menu.hasAttribute("data-multi") && item.getAttribute("role") === "menuitemcheckbox") {
        const on = item.getAttribute("aria-checked") === "true";
        item.setAttribute("aria-checked", on ? "false" : "true");
        updateMulti(menu); e.preventDefault(); return;
      }
      if (item.hasAttribute("data-check")) {
        menu.querySelectorAll(".menu-item.is-selected").forEach((x) => x.classList.remove("is-selected"));
        item.classList.add("is-selected");
      }
      closeMenus();
      return;
    }
    if (!e.target.closest(".menu")) closeMenus();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenus(); });
  document.querySelectorAll(".menu[data-multi]").forEach((m) => updateMulti(m));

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
        const prevCur = document.body.style.cursor;
        document.body.style.userSelect = "none";
        document.body.style.cursor = "grabbing";
        try { item.setPointerCapture(e.pointerId); } catch (_) {}

        const onMove = (ev) => {
          place(ev.clientX, ev.clientY);
          const el = document.elementFromPoint(ev.clientX, ev.clientY);
          const target = el && el.closest("[data-drag]");
          if (target && target !== item && target.parentNode === container) {
            const r = target.getBoundingClientRect();
            const before = ev.clientY < r.top + r.height / 2;
            container.insertBefore(item, before ? target : target.nextSibling);
          }
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          ghost.remove();
          item.classList.remove("is-dragging");
          document.body.style.userSelect = prevSel;
          document.body.style.cursor = prevCur;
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

  // --- segmented controls toggle ------------------------------------------
  document.querySelectorAll(".segmented").forEach((group) => {
    group.addEventListener("click", (e) => {
      const b = e.target.closest(".seg");
      if (!b) return;
      group.querySelectorAll(".seg").forEach((s) => s.classList.remove("is-on"));
      b.classList.add("is-on");
    });
  });
})();
