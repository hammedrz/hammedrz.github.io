/* hamed's desktop: window manager, dock, overview and apps. Plain JS, no build. */
(() => {
  "use strict";

  /* ---------------- data ---------------- */
  const ME = {
    name: "Hamed Rezaie",
    login: "hammedrz",
    avatar: "https://avatars.githubusercontent.com/u/290367243?v=4",
    email: "hamedrez04@gmail.com",
    github: "https://github.com/hammedrz",
    site: "https://hamedrz.ir",
    medalak: "https://medalak.ir",
    bot: "https://t.me/medalak_bot",
    source: "https://github.com/hammedrz/hammedrz.github.io",
  };

  const RAW = (repo, path) => `https://raw.githubusercontent.com/hammedrz/${repo}/HEAD/${path}`;
  const PROJECTS = [
    {
      name: "v-touchpad", lang: "Python",
      short: "On-screen touchpad for Linux",
      desc: "A floating touchpad for Linux touchscreens and 2-in-1s, for when the keyboard cover is off and a precise pointer beats a fingertip. Your fingers go to a virtual uinput touchpad, so the desktop treats it like real hardware: acceleration, tap to click, two-finger scroll, pinch and three-finger swipes.",
      stack: ["Python", "PySide6", "uinput", "GNOME", "Wayland"],
      shot: { dark: RAW("v-touchpad", "docs/screenshot-dark.png"), light: RAW("v-touchpad", "docs/screenshot-light.png") },
    },
    {
      name: "inferssd-studio", lang: "Python",
      short: "Run big MoE models from SSD",
      desc: "A small GNOME app for InferSSD: load a mixture-of-experts model whose experts stay on your SSD, chat with it, and serve it to other apps over an OpenAI-compatible API. Unofficial, built for my own machine first.",
      stack: ["Python", "GTK4", "libadwaita", "llama.cpp", "LLMs"],
      shot: { dark: RAW("inferssd-studio", "docs/chat.png") },
    },
    {
      name: "url2tg", lang: "Python",
      short: "Any URL straight to Telegram",
      desc: "A CLI that downloads files and videos from links and delivers them to Telegram: Bot API for small files, an MTProto userbot for single intact uploads up to 2 GB, with polite anti-flood pacing.",
      stack: ["Python", "Telethon", "Bot API", "CLI"],
    },
    {
      name: "quicklaunch-ai", lang: "Python",
      short: "Spotlight-style AI launcher",
      desc: "A floating, keyboard-first AI launcher for Windows. Gemini or any OpenAI-compatible provider (including local Ollama and LM Studio), an agent mode with tool calls, and a system-tray provider switcher.",
      stack: ["Python", "PySide6", "Gemini", "OpenAI API", "Agents"],
      shot: { dark: RAW("quicklaunch-ai", "assets/screenshot.png") },
    },
    {
      name: "ournotes-server", lang: "TypeScript",
      short: "Self-hosted notes sync",
      desc: "A lightweight sync server for the ournotes Android app: one Docker container, SQLite in WAL mode, last-write-wins merging with tombstones, and Quick-Pair QR codes so two phones pair in a single scan.",
      stack: ["Docker", "SQLite", "Node.js", "Self-hosting"],
    },
  ];

  const CONTAINERS = [
    ["notes", "affine", "notes and whiteboards"],
    ["chat", "element-web", "Matrix chat"],
    ["meet", "element-call", "voice and video calls"],
    ["share", "file-share", "end-to-end encrypted file sharing"],
    ["links", "shortener", "link shortener"],
    ["drop", "local-drop", "AirDrop-style local sharing"],
    ["git", "git-forge", "my own git remote"],
    ["tools", "web-tools", "handy web tools"],
    ["status", "status-page", "uptime page"],
  ];

  /* ---------------- helpers ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isMobile = () => matchMedia("(max-width: 720px)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} },
  };
  const session = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
  };
  function el(tag, attrs = {}, html = "") {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    if (html) n.innerHTML = html;
    return n;
  }
  const ext = (href) => `href="${esc(href)}" target="_blank" rel="noopener"`;

  /* ---------------- icons ---------------- */
  const S = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    close: S('<path d="M18 6 6 18M6 6l12 12"/>'),
    min: S('<path d="M6 17h12"/>'),
    max: S('<rect x="5" y="5" width="14" height="14" rx="2"/>'),
    restore: S('<rect x="4" y="8" width="12" height="12" rx="2"/><path d="M8 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2"/>'),
    back: S('<path d="m15 18-6-6 6-6"/>'),
    chev: S('<path d="m9 18 6-6-6-6"/>'),
    ext: S('<path d="M14 4h6v6M10 14 20 4M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>'),
    mail: S('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    globe: S('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    send: S('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'),
    star: S('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>'),
    clock: S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    code: S('<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>'),
    folder: S('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    pulse: S('<path d="M3 12h4l2-5 4 10 2-5h6"/>'),
    user: S('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    copy: S('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'),
    lock: S('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    wifi: S('<path d="M2 8.8a15 15 0 0 1 20 0M5 12.4a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><path d="M12 19.5h.01"/>'),
    vol: S('<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
    battery: S('<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2"/><rect x="4.5" y="9.5" width="10" height="5" rx="1" fill="currentColor" stroke="none"/>'),
    power: S('<path d="M12 3v9M18.4 6.6a9 9 0 1 1-12.8 0"/>'),
    moon: S('<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>'),
    image: S('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'),
    refresh: S('<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5"/>'),
    term: S('<path d="m4 17 6-6-6-6M12 19h8"/>'),
    box: S('<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>'),
    sliders: S('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'),
    gh: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>',
  };

  // colourful app icons (64×64)
  const A = (body, id) => `<svg viewBox="0 0 64 64" aria-hidden="true"><defs>${body.defs || ""}</defs>${body.svg}</svg>`;
  const APP_ICON = {
    about: A({
      defs: '<linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9db1"/><stop offset="1" stop-color="#c8234d"/></linearGradient>',
      svg: '<rect x="4" y="4" width="56" height="56" rx="16" fill="url(#ga)"/><circle cx="32" cy="25" r="10" fill="#fff"/><path d="M14 52c2-10 9-15 18-15s16 5 18 15" fill="#fff"/><rect x="4" y="4" width="56" height="56" rx="16" fill="none" stroke="rgba(0,0,0,.12)"/>',
    }),
    files: A({
      svg: '<path d="M6 16a5 5 0 0 1 5-5h13l5 5h24a5 5 0 0 1 5 5v27a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z" fill="#1c71d8"/><path d="M6 23a5 5 0 0 1 5-5h42a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z" fill="#62a0ea"/><path d="M6 46h52v2a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z" fill="#3584e4"/>',
    }),
    medalak: A({
      defs: '<linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ff0d2"/><stop offset="1" stop-color="#0b7d5f"/></linearGradient>',
      svg: '<rect x="4" y="4" width="56" height="56" rx="16" fill="url(#gm)"/><circle cx="28" cy="28" r="13" fill="#fff"/><path d="M28 21v14M21 28h14" stroke="#c8234d" stroke-width="4.5" stroke-linecap="round"/><path d="m38 38 10 10" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
    }),
    terminal: A({
      svg: '<rect x="4" y="6" width="56" height="52" rx="12" fill="#241f31"/><rect x="4" y="6" width="56" height="12" rx="12" fill="#3d3846"/><rect x="4" y="12" width="56" height="6" fill="#3d3846"/><path d="m15 30 8 6-8 6" fill="none" stroke="#7ee0c3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 43h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
    }),
    contact: A({
      defs: '<linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9e05e"/><stop offset="1" stop-color="#e5a50a"/></linearGradient>',
      svg: '<rect x="4" y="4" width="56" height="56" rx="16" fill="url(#gc)"/><rect x="14" y="20" width="36" height="25" rx="4" fill="#fff"/><path d="m15 22 17 13 17-13" fill="none" stroke="#e5a50a" stroke-width="3" stroke-linejoin="round"/>',
    }),
    settings: A({
      defs: '<linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c0bfbc"/><stop offset="1" stop-color="#5e5c64"/></linearGradient>',
      svg: '<rect x="4" y="4" width="56" height="56" rx="16" fill="url(#gs)"/><circle cx="32" cy="32" r="13" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="5.1 5.1"/><circle cx="32" cy="32" r="11" fill="#fff"/><circle cx="32" cy="32" r="5" fill="#77767b"/>',
    }),
    grid: A({
      svg: '<rect x="4" y="4" width="56" height="56" rx="16" fill="rgba(255,255,255,.14)"/>' +
        [18, 32, 46].flatMap((y) => [18, 32, 46].map((x) => `<circle cx="${x}" cy="${y}" r="4.5" fill="currentColor"/>`)).join(""),
    }),
  };

  /* ---------------- theme + wallpaper ---------------- */
  const root = document.documentElement;
  const darkMQ = matchMedia("(prefers-color-scheme: dark)");
  const themeMode = () => store.get("theme") || "system";
  const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : darkMQ.matches);
  function setTheme(mode) {
    if (mode === "light" || mode === "dark") { root.dataset.theme = mode; store.set("theme", mode); }
    else { delete root.dataset.theme; store.set("theme", null); }
    bus.emit("theme");
  }
  const WALLS = { scrubs: "Scrubs", night: "Night shift", paper: "Paper" };
  function setWall(w) {
    if (!WALLS[w]) return;
    document.body.dataset.wall = w;
    store.set("wall", w);
    bus.emit("wall");
  }
  const bus = {
    m: {},
    on(e, f) { (this.m[e] ||= []).push(f); },
    emit(e) { (this.m[e] || []).forEach((f) => f()); },
  };
  darkMQ.addEventListener?.("change", () => bus.emit("theme"));
  setWall(store.get("wall") || "scrubs");

  /* ---------------- notifications ---------------- */
  function notify(title, body, { icon = "about", onClick, timeout = 6500 } = {}) {
    const t = el("div", { class: "toast", role: "status" }, `${APP_ICON[icon]}<div><b>${esc(title)}</b><span>${body}</span></div>`);
    const kill = () => { t.classList.add("out"); setTimeout(() => t.remove(), 220); };
    t.addEventListener("click", () => { kill(); onClick && onClick(); });
    $("#toasts").append(t);
    setTimeout(kill, timeout);
  }

  /* ---------------- window manager ---------------- */
  const area = () => $("#windows").getBoundingClientRect();
  const WM = {
    wins: {}, z: 100, focused: null, cascade: 0,

    open(id, arg) {
      const app = APPS[id];
      if (!app) return null;
      let w = this.wins[id];
      if (w) {
        w.el.classList.remove("minimized");
        this.focus(id);
        if (arg !== undefined && w.onArg) w.onArg(arg);
        return w;
      }
      const a = area();
      const W = Math.min(app.w, a.width - 24);
      const H = Math.min(app.h, a.height - 100);
      const off = this.cascade * 26;
      this.cascade = (this.cascade + 1) % 5;
      const x = clamp((a.width - W) / 2 + off - 52, 8, a.width - W - 8);
      const y = clamp((a.height - 84 - H) / 2 + off - 26, 8, Math.max(8, a.height - H - 90));

      const win = el("section", { class: "win", role: "dialog", "aria-label": app.title, style: `left:${x}px;top:${y}px;width:${W}px;height:${H}px` });
      const hb = el("header", { class: "hb" });
      const start = el("div", { class: "hb-start" });
      const back = el("button", { class: "hb-btn", "aria-label": "Back", hidden: true }, I.back);
      start.append(back);
      const title = el("div", { class: "hb-title" }, esc(app.title));
      const end = el("div", { class: "hb-end" });
      const bMin = el("button", { class: "wbtn", "aria-label": "Minimize" }, I.min);
      const bMax = el("button", { class: "wbtn max-btn", "aria-label": "Maximize" }, I.max);
      const bClose = el("button", { class: "wbtn", "aria-label": "Close" }, I.close);
      end.append(bMin, bMax, bClose);
      hb.append(start, title, end);
      const body = el("div", { class: "win-body" });
      const rz = el("div", { class: "resize", "aria-hidden": "true" });
      win.append(hb, body, rz);
      $("#windows").append(win);

      w = {
        id, el: win, body, hb, start, end, titleEl: title, onArg: null, onClose: null, onFocus: null,
        setTitle(t, sub) { title.innerHTML = esc(t) + (sub ? `<small>${esc(sub)}</small>` : ""); },
        setBack(fn) { back.hidden = !fn; back.onclick = fn || null; },
      };
      this.wins[id] = w;

      bMin.onclick = () => this.minimize(id);
      bMax.onclick = () => this.toggleMax(id);
      bClose.onclick = () => this.close(id);
      hb.addEventListener("dblclick", (e) => { if (!e.target.closest("button,a,input")) this.toggleMax(id); });
      win.addEventListener("pointerdown", () => this.focus(id), true);
      dragger(hb, (ox, oy, r) => (ev) => {
        const A2 = area();
        win.style.left = clamp(ev.clientX - A2.left - ox, -r.width + 90, A2.width - 90) + "px";
        win.style.top = clamp(ev.clientY - A2.top - oy, 0, A2.height - 48) + "px";
      }, win);
      dragger(rz, (ox, oy, r) => (ev) => {
        const A2 = area();
        win.style.width = clamp(ev.clientX - r.left, 300, A2.right - r.left - 4) + "px";
        win.style.height = clamp(ev.clientY - r.top, 200, A2.bottom - r.top - 4) + "px";
      }, win);

      app.render(body, w, arg);
      this.focus(id);
      if (!isMobile()) setTimeout(() => (body.querySelector("[autofocus]") || body).focus?.({ preventScroll: true }), 30);
      return w;
    },

    focus(id) {
      const w = this.wins[id];
      if (!w) return;
      if (this.focused !== id) w.el.style.zIndex = ++this.z;
      this.focused = id;
      for (const [k, v] of Object.entries(this.wins)) v.el.classList.toggle("focused", k === id);
      w.onFocus && w.onFocus();
      updateDock();
    },

    topmost(except) {
      return Object.values(this.wins)
        .filter((w) => w.id !== except && !w.el.classList.contains("minimized"))
        .sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
    },

    close(id) {
      const w = this.wins[id];
      if (!w) return;
      w.onClose && w.onClose();
      w.el.classList.add("closing");
      delete this.wins[id];
      setTimeout(() => w.el.remove(), 180);
      if (this.focused === id) { this.focused = null; const n = this.topmost(); n && this.focus(n.id); }
      updateDock();
    },

    minimize(id) {
      const w = this.wins[id];
      if (!w) return;
      w.el.classList.add("minimized");
      w.el.classList.remove("focused");
      if (this.focused === id) { this.focused = null; const n = this.topmost(id); n && this.focus(n.id); }
      updateDock();
    },

    toggleMax(id) {
      const w = this.wins[id];
      if (!w) return;
      const on = w.el.classList.toggle("max");
      const b = $(".max-btn", w.el);
      b.innerHTML = on ? I.restore : I.max;
      b.setAttribute("aria-label", on ? "Restore" : "Maximize");
    },

    // dock click: open, focus, or minimize
    toggle(id) {
      const w = this.wins[id];
      if (!w) return this.open(id);
      if (this.focused === id && !w.el.classList.contains("minimized")) return this.minimize(id);
      w.el.classList.remove("minimized");
      this.focus(id);
    },
  };

  function dragger(handle, makeMove, win) {
    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || isMobile() || win.classList.contains("max")) return;
      if (handle.classList.contains("hb") && e.target.closest("button,a,input")) return;
      const r = win.getBoundingClientRect();
      const move = makeMove(e.clientX - r.left, e.clientY - r.top, r);
      handle.setPointerCapture(e.pointerId);
      document.body.style.cursor = getComputedStyle(handle).cursor;
      const up = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
        document.body.style.cursor = "";
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
      e.preventDefault();
    });
  }

  // keep windows reachable after the viewport shrinks
  addEventListener("resize", () => {
    const a = area();
    for (const w of Object.values(WM.wins)) {
      const r = w.el.getBoundingClientRect();
      if (r.left - a.left > a.width - 90) w.el.style.left = Math.max(8, a.width - r.width - 8) + "px";
      if (r.top - a.top > a.height - 60) w.el.style.top = Math.max(8, a.height - r.height - 90) + "px";
    }
  });

  /* ---------------- apps ---------------- */
  const APPS = {
    about:    { title: "About Me", dock: "About Me", w: 580, h: 640, render: renderAbout },
    files:    { title: "Projects", dock: "Projects", w: 840, h: 580, render: renderFiles },
    medalak:  { title: "Medalak", dock: "Medalak", w: 720, h: 640, render: renderMedalak },
    terminal: { title: "hamed@github: ~", dock: "Terminal", w: 760, h: 480, render: renderTerminal },
    contact:  { title: "Contact", dock: "Contact", w: 460, h: 520, render: renderContact },
    settings: { title: "Settings", dock: "Settings", w: 580, h: 600, render: renderSettings },
  };
  const ALIASES = { projects: "files", nautilus: "files", term: "terminal", shell: "terminal", mail: "contact", me: "about" };

  function rowLink({ href, onClick, icon, title, sub, chev = true, external = true }) {
    const tag = href ? "a" : "button";
    const attrs = href ? (external && !href.startsWith("mailto:") ? ext(href) : `href="${esc(href)}"`) : 'type="button"';
    return `<${tag} class="row" ${attrs} ${onClick ? `data-act="${onClick}"` : ""}>
      <span class="ri">${icon}</span><span class="rt"><b>${title}</b>${sub ? `<span>${sub}</span>` : ""}</span>
      ${chev ? `<span class="chev">${href && external && !href.startsWith("mailto:") ? I.ext : I.chev}</span>` : ""}
    </${tag}>`;
  }
  function wireActs(root) {
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      e.preventDefault();
      const [cmd, arg] = b.dataset.act.split(":");
      if (cmd === "open") WM.open(arg);
      else if (cmd === "project") WM.open("files", arg);
      else if (cmd === "copy") copyEmail();
      else if (cmd === "theme") setTheme(arg);
      else if (cmd === "wall") setWall(arg);
    });
  }
  function copyEmail() {
    const ok = () => notify("Copied", `${esc(ME.email)} is on your clipboard.`, { icon: "contact", timeout: 3500 });
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(ME.email).then(ok, () => (location.href = "mailto:" + ME.email));
    else location.href = "mailto:" + ME.email;
  }

  function renderAbout(body) {
    body.innerHTML = `
      <div class="pad">
        <div class="about-head">
          <img class="avatar" src="${ME.avatar}" alt="Hamed's GitHub avatar" width="112" height="112" loading="lazy">
          <h1>${ME.name}</h1>
          <div class="muted">Medical student who codes · Tehran, Iran</div>
          <div class="chips" style="justify-content:center;margin-top:10px">
            <span class="chip accent">Linux</span><span class="chip accent">AI</span><span class="chip accent">Medical AI</span>
            <span class="chip">Docker</span><span class="chip">Self-hosting</span><span class="chip">Python</span>
          </div>
        </div>
        <p class="about-bio">I live where medicine meets software. Between classes and wards I build medical-AI and LLM tools,
          plus a pile of small Linux utilities I make for myself first and share when they turn out useful.
          Nearly everything I run lives in a Docker container on a server I manage myself.</p>
        <div class="group-title">Right now</div>
        <div class="boxed">
          ${rowLink({ onClick: "open:medalak", icon: I.pulse, title: "Building Medalak", sub: "AI fact-checking for health claims, in Persian" })}
          ${rowLink({ onClick: "open:files", icon: I.code, title: "Hacking on", sub: "Linux tools, GNOME apps and local LLMs" })}
          ${rowLink({ onClick: "open:terminal", icon: I.term, title: "Stack", sub: "Python · Django · PySide6 · PyTorch · TensorFlow · Hugging Face · LangChain · vLLM" })}
          ${rowLink({ icon: I.box, title: "Runs on", sub: "<code>docker compose up -d</code>, for everything", chev: false })}
        </div>
        <div class="btns" style="justify-content:center;margin-top:20px">
          <a class="btn suggested" ${ext(ME.github)}>${I.gh} GitHub</a>
          <button class="btn" data-act="open:contact">${I.mail} Contact</button>
          <button class="btn" data-act="open:terminal">${I.term} Terminal</button>
        </div>
      </div>`;
    wireActs(body);
  }

  /* ---- files / projects ---- */
  let repoInfo = null;
  async function loadRepos() {
    if (repoInfo) return repoInfo;
    try {
      const cached = session.get("repos");
      if (cached) return (repoInfo = JSON.parse(cached));
      const r = await fetch(`https://api.github.com/users/${ME.login}/repos?per_page=100&sort=updated`);
      if (!r.ok) throw 0;
      const list = await r.json();
      repoInfo = Object.fromEntries(list.map((x) => [x.name, { stars: x.stargazers_count, updated: x.pushed_at, topics: x.topics || [], url: x.html_url }]));
      session.set("repos", JSON.stringify(repoInfo));
    } catch (e) { repoInfo = {}; }
    return repoInfo;
  }
  const ago = (iso) => {
    const d = (Date.now() - new Date(iso)) / 86400000;
    if (d < 1) return "today";
    if (d < 2) return "yesterday";
    if (d < 30) return `${Math.floor(d)} days ago`;
    if (d < 365) return `${Math.floor(d / 30)} mo ago`;
    return `${Math.floor(d / 365)} y ago`;
  };
  const FOLDER = APP_ICON.files;

  function renderFiles(body, w, arg) {
    let section = "projects";
    body.innerHTML = `
      <div class="files">
        <nav class="files-side" aria-label="Places">
          <button data-sec="projects" class="active">${I.folder} Projects</button>
          <button data-sec="startup">${I.pulse} Startup</button>
          <button data-act="open:about">${I.user} About Me</button>
          <button data-act="open:terminal">${I.term} Terminal</button>
        </nav>
        <div class="files-main" tabindex="-1"></div>
      </div>`;
    const main = $(".files-main", body);
    wireActs(body);
    $$("[data-sec]", body).forEach((b) => (b.onclick = () => { section = b.dataset.sec; showGrid(); }));

    function showGrid() {
      $$("[data-sec]", body).forEach((b) => b.classList.toggle("active", b.dataset.sec === section));
      w.setTitle(section === "projects" ? "Projects" : "Startup");
      w.setBack(null);
      if (section === "startup") {
        main.innerHTML = `<div class="grid"><button class="tile" data-act="open:medalak">${APP_ICON.medalak}<b>medalak</b><small>medalak.ir</small></button></div>`;
        return;
      }
      main.innerHTML = `<div class="grid">${PROJECTS.map((p) => `
        <button class="tile" data-p="${p.name}" title="${esc(p.short)}">${FOLDER}<b>${p.name}</b><small>${p.lang}</small></button>`).join("")}
        <a class="tile" ${ext(ME.github + "?tab=repositories")}>${FOLDER}<b>more…</b><small>on GitHub</small></a>
      </div>`;
      $$("[data-p]", main).forEach((b) => (b.onclick = () => showDetail(b.dataset.p)));
      main.scrollTop = 0;
    }

    async function showDetail(name) {
      const p = PROJECTS.find((x) => x.name === name);
      if (!p) return showGrid();
      section = "projects";
      w.setTitle("Projects", p.name);
      w.setBack(showGrid);
      const shot = p.shot && (isDark() ? p.shot.dark : p.shot.light || p.shot.dark);
      main.innerHTML = `
        <article class="detail">
          ${shot ? `<img class="detail-shot" src="${shot}" alt="Screenshot of ${p.name}" loading="lazy">` : ""}
          <h2>${p.name}</h2>
          <div class="meta" id="meta"><span>${I.code} ${p.lang}</span></div>
          <p>${esc(p.desc)}</p>
          <div class="chips">${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
          <div class="btns" style="margin-top:20px">
            <a class="btn suggested" ${ext(`${ME.github}/${p.name}`)}>${I.gh} Open on GitHub</a>
            <button class="btn" data-back>${I.back} All projects</button>
          </div>
        </article>`;
      $("[data-back]", main).onclick = showGrid;
      main.scrollTop = 0;
      const info = (await loadRepos())[p.name];
      const meta = $("#meta", main);
      if (info && meta && meta.isConnected) {
        meta.insertAdjacentHTML("beforeend", `<span>${I.star} ${info.stars}</span><span>${I.clock} updated ${ago(info.updated)}</span>`);
      }
    }

    w.onArg = (name) => (name ? showDetail(name) : showGrid());
    arg ? showDetail(arg) : showGrid();
  }

  function renderMedalak(body, w) {
    w.titleEl.innerHTML = `<a class="url-pill" ${ext(ME.medalak)} title="Open medalak.ir">${I.lock}<span>medalak.ir</span></a>`;
    w.titleEl.style.display = "flex";
    w.titleEl.style.justifyContent = "center";
    body.innerHTML = `
      <div class="ml-hero">
        <div class="fa" lang="fa" dir="rtl">مداَلَک</div>
        <div style="font-weight:700;margin-top:4px">Medalak · <span lang="fa" dir="rtl">راستی‌آزمایی هوشمند پزشکی</span></div>
        <p>Health rumours spread fast in Persian group chats. Medalak checks them: send a claim as text, an image, a video or a voice note,
          and get a verdict backed by PubMed research, usually in under a minute.</p>
        <div class="btns">
          <a class="btn suggested" ${ext(ME.medalak)}>${I.globe} Open medalak.ir</a>
          <a class="btn" ${ext(ME.bot)}>${I.send} @medalak_bot on Telegram</a>
        </div>
      </div>
      <div class="pad">
        <div class="group-title" style="margin-top:0">From a suspicious message to a sourced answer</div>
        <ol class="steps">
          <li><div><b>Receive the claim</b><span>Text, image, video or voice. Medalak finds the medical claim inside it.</span></div></li>
          <li><div><b>Extract the key terms</b><span>The claim becomes standard scientific search terms.</span></div></li>
          <li><div><b>Search PubMed</b><span>Relevant studies are pulled from millions of indexed papers.</span></div></li>
          <li><div><b>Weigh the evidence</b><span>AI lines up the findings and judges how strong the evidence is.</span></div></li>
          <li><div><b>Verdict with sources</b><span>A clear answer with a short scientific explanation and references.</span></div></li>
        </ol>
        <p class="muted" style="margin:18px 4px 0;font-size:14px">My small startup: medicine on one side, LLMs and a Django backend on the other.</p>
      </div>`;
  }

  function renderContact(body) {
    body.innerHTML = `
      <div class="pad">
        <div class="about-head" style="padding-top:0">
          ${APP_ICON.contact.replace("<svg", '<svg width="72" height="72"')}
          <h1 style="font-size:22px;margin-top:6px">Say hi</h1>
          <div class="muted">Email is the best way to reach me.</div>
        </div>
        <div class="boxed" style="margin-top:20px">
          ${rowLink({ href: "mailto:" + ME.email, icon: I.mail, title: "Email", sub: esc(ME.email), external: false })}
          ${rowLink({ onClick: "copy", icon: I.copy, title: "Copy email address", chev: false })}
        </div>
        <div class="boxed" style="margin-top:14px">
          ${rowLink({ href: ME.github, icon: I.gh, title: "GitHub", sub: "@" + ME.login })}
          ${rowLink({ href: ME.medalak, icon: I.pulse, title: "Medalak", sub: "medalak.ir" })}
          ${rowLink({ href: ME.bot, icon: I.send, title: "Medalak bot", sub: "@medalak_bot on Telegram" })}
          ${rowLink({ href: ME.site, icon: I.globe, title: "hamedrz.ir", sub: "my self-hosted corner" })}
        </div>
      </div>`;
    wireActs(body);
  }

  function renderSettings(body) {
    const draw = () => {
      const m = themeMode(), wall = document.body.dataset.wall;
      body.innerHTML = `
        <div class="pad">
          <div class="group-title" style="margin-top:0">Style</div>
          <div class="theme-tiles">
            ${[["system", "Default", "linear-gradient(90deg,#fafafb 50%,#242424 50%)"], ["light", "Light", "#fafafb"], ["dark", "Dark", "#242424"]]
              .map(([k, label, bg]) => `<button class="theme-tile" data-act="theme:${k}" aria-pressed="${m === k}">
                <div class="prev" style="background:${k === "dark" ? "#1e1e1e" : k === "light" ? "#ebebed" : "linear-gradient(90deg,#ebebed 50%,#1e1e1e 50%)"}"><i style="background:${bg};box-shadow:0 2px 6px rgba(0,0,0,.25)"></i></div>${label}</button>`).join("")}
          </div>
          <div class="group-title">Background</div>
          <div class="theme-tiles">
            ${Object.entries(WALLS).map(([k, label]) => `<button class="theme-tile" data-act="wall:${k}" aria-pressed="${wall === k}">
              <div class="prev wall-thumb" data-w="${k}"></div>${label}</button>`).join("")}
          </div>
          <div class="group-title">About this desktop</div>
          <div class="boxed">
            ${rowLink({ icon: I.code, title: "Hand-written HTML, CSS and JavaScript", sub: "No frameworks, no build step, no trackers.", chev: false })}
            ${rowLink({ href: ME.source, icon: I.gh, title: "Source code", sub: "hammedrz/hammedrz.github.io" })}
          </div>
        </div>`;
    };
    draw();
    wireActs(body);
    bus.on("theme", () => body.isConnected && draw());
    bus.on("wall", () => body.isConnected && draw());
  }

  /* ---- terminal ---- */
  const INFO = [
    ["OS", "Med student who codes"],
    ["Host", "Tehran, Iran"],
    ["Kernel", "Linux · GNOME on Wayland"],
    ["Startup", '<span class="t-acc">Medalak</span> · AI fact-checks for health claims'],
    ["Focus", "Linux · AI · Medical AI · tools for me"],
    ["Lang", '<span class="t-acc">Python</span> <span class="t-dim">(a lot of it)</span>'],
    ["Frameworks", "Django · PySide6 / Qt"],
    ["AI / ML", "PyTorch · TensorFlow · Hugging Face"],
    ["LLMs", "LangChain · vLLM · local models · APIs"],
    ["Runtime", '<span class="t-acc">docker compose up -d</span> <span class="t-dim"># for everything</span>'],
    ["Infra", "Linux servers · PostgreSQL · SQLite · CI"],
    ["Shell", "zsh"],
  ];

  function neofetchHTML() {
    const art = (window.NEOFETCH_ART || [])
      .map((row) => row.map(([t, c]) => (c ? `<span class="${c}">${esc(t)}</span>` : esc(t))).join(""))
      .join("\n");
    const info = [
      '<span class="t-user">hamed</span>@<span class="t-user">github</span>',
      '<span class="t-dim">------------</span>',
      ...INFO.map(([k, v]) => `<span class="t-key">${k}</span><span class="t-dim">:</span> ${v}`),
      "",
      ["#484f58", "#ff7b72", "#7ee787", "#e3b341", "#79c0ff", "#d2a8ff", "#56d4dd", "#c9d1d9"]
        .map((c) => `<span style="background:${c}">   </span>`).join(""),
    ].join("\n");
    return `<div class="nf">${art ? `<pre class="art">${art}</pre>` : ""}<pre>${info}</pre></div>`;
  }

  function renderTerminal(body, w) {
    body.innerHTML = `<div class="term" role="log" aria-label="Terminal"><div class="out"></div>
      <div class="line"><span><span class="t-user">hamed@github</span><span class="t-dim">:~$</span>&nbsp;</span>
      <input aria-label="Terminal input" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus></div></div>`;
    const term = $(".term", body), out = $(".out", body), input = $("input", body);
    const hist = [];
    let hi = 0;
    const print = (html = "") => { out.insertAdjacentHTML("beforeend", `<pre>${html}</pre>`); term.scrollTop = term.scrollHeight; };
    const promptEcho = (cmd) => print(`<span class="t-user">hamed@github</span><span class="t-dim">:~$</span> ${esc(cmd)}`);
    const openApp = (name) => {
      const id = ALIASES[name] || name;
      if (!APPS[id]) return print(`<span class="t-err">open: no app called '${esc(name)}'.</span> Try: ${Object.keys(APPS).join(", ")}`);
      WM.open(id);
      print(`<span class="t-dim">opening ${APPS[id].dock}…</span>`);
    };

    const C = {
      help: [() => print(
        "Things you can type:\n" +
        [["neofetch", "who I am, terminal style"], ["whoami", "the short version"], ["about", "the longer version"],
          ["projects", "list my projects (or: open projects)"], ["medalak", "my startup"], ["docker ps", "what's running on my servers"],
          ["contact", "how to reach me"], ["open <app>", "about, projects, medalak, contact, settings"],
          ["theme <light|dark|system>", "switch the style"], ["wallpaper <scrubs|night|paper>", "change the background"],
          ["clear", "clean the screen"], ["exit", "close the terminal"]]
          .map(([c, d]) => `  <span class="t-acc">${esc(c.padEnd(30))}</span>${d}`).join("\n")
      ), "show this help"],
      neofetch: [() => print(neofetchHTML())],
      whoami: [() => print("hamed: a medical student in Tehran who codes. Linux, AI, medical AI, and Medalak.")],
      about: [() => print(
        "I live where medicine meets software. Between classes and wards I build medical-AI and\n" +
        "LLM tools, plus small Linux utilities I make for myself first and share when they turn\n" +
        "out useful. Nearly everything I run lives in a Docker container on a server I manage.")],
      projects: [() => {
        print(PROJECTS.map((p) => `  <span class="t-acc">${p.name.padEnd(17)}</span>${esc(p.short)}`).join("\n") +
          `\n  <span class="t-dim">more: </span><a ${ext(ME.github)}>github.com/${ME.login}</a>`);
      }],
      medalak: [() => print(
        `<span class="t-key">Medalak</span> (مداَلَک): AI fact-checking for health claims, in Persian.\n` +
        `Send a claim to the site or the Telegram bot; it searches PubMed, weighs the evidence\n` +
        `and answers with a verdict and sources. <a ${ext(ME.medalak)}>medalak.ir</a> · <a ${ext(ME.bot)}>@medalak_bot</a>\n` +
        `<span class="t-dim">tip: </span>open medalak`)],
      contact: [() => print(
        `email     <a href="mailto:${ME.email}">${ME.email}</a>\n` +
        `github    <a ${ext(ME.github)}>@${ME.login}</a>\n` +
        `startup   <a ${ext(ME.medalak)}>medalak.ir</a>\n` +
        `website   <a ${ext(ME.site)}>hamedrz.ir</a>`)],
      ls: [(a) => {
        if (/^projects\/?$/.test(a[0] || "")) return C.projects[0]();
        print('<span class="t-acc">projects/</span>  about.txt  medalak.txt  contact.txt');
      }],
      cat: [(a) => {
        const f = (a[0] || "").replace(/\.txt$/, "");
        if (["about", "medalak", "contact"].includes(f)) return C[f][0]();
        print(`<span class="t-err">cat: ${esc(a[0] || "")}: No such file or directory</span>`);
      }],
      cd: [(a) => {
        if (/^projects\/?$/.test(a[0] || "")) return openApp("files");
        if (!a[0] || a[0] === "~") return;
        print(`<span class="t-err">cd: no such file or directory: ${esc(a[0])}</span>`);
      }],
      open: [(a) => (a[0] ? openApp(a[0].toLowerCase()) : print("usage: open <app>"))],
      docker: [(a) => {
        const sub = a.join(" ");
        if (sub === "ps" || sub === "ps -a" || sub === "container ls") {
          const hx = (s, seed) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, seed).toString(16).padStart(8, "0");
          const id = (s) => (hx(s, 0x811c9dc5) + hx(s, 0x1b873593)).slice(0, 12);
          print(
            `<span class="t-dim">${"CONTAINER ID".padEnd(15)}${"IMAGE".padEnd(15)}${"STATUS".padEnd(18)}NAMES</span>\n` +
            CONTAINERS.map(([n, img]) => `${id(n).padEnd(15)}${img.padEnd(15)}<span class="t-acc">${"Up (healthy)".padEnd(18)}</span>${n}`).join("\n") +
            `\n<span class="t-dim"># self-hosted at hamedrz.ir, mostly private</span>`);
        } else if (/^compose up/.test(sub)) {
          print(`<span class="t-acc">[+] Running ${CONTAINERS.length}/${CONTAINERS.length}</span>\n` +
            CONTAINERS.map(([n]) => ` <span class="t-acc">✔</span> Container ${n.padEnd(8)} <span class="t-dim">Running</span>`).join("\n"));
        } else print("usage: docker ps | docker compose up -d");
      }],
      theme: [(a) => {
        if (!["light", "dark", "system"].includes(a[0])) return print("usage: theme light | dark | system");
        setTheme(a[0]); print(`style set to ${a[0]}`);
      }],
      wallpaper: [(a) => {
        if (!WALLS[a[0]]) return print(`usage: wallpaper ${Object.keys(WALLS).join(" | ")}`);
        setWall(a[0]); print(`background set to ${WALLS[a[0]]}`);
      }],
      date: [() => print(new Date().toString())],
      pwd: [() => print("/home/hamed")],
      uname: [() => print("Linux hamed-desktop 7.x #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux")],
      echo: [(a) => print(esc(a.join(" ")))],
      history: [() => print(hist.map((c, i) => `${String(i + 1).padStart(4)}  ${esc(c)}`).join("\n"))],
      clear: [() => (out.innerHTML = "")],
      exit: [() => WM.close(w.id)],
      sudo: [() => print("hamed is not in the sudoers file. This incident will be reported to the dean's office.")],
      rm: [(a) => print(a.join(" ").includes("-rf") ? "nice try. this desktop is read-only (and backed up twice)." : "rm: missing operand")],
      python: [() => print("Python is my main language, but this little shell only speaks shell. Try <span class=\"t-acc\">neofetch</span>.")],
      vim: [() => print("this terminal is too small for an editor war.")],
    };
    C.python3 = C.python; C.nano = C.vim; C.emacs = C.vim; C.man = C.help; C.ll = C.ls; C.files = C.projects;

    function run(line) {
      const raw = line.trim();
      promptEcho(raw);
      if (!raw) return;
      hist.push(raw); hi = hist.length;
      const [cmd, ...args] = raw.split(/\s+/);
      const c = C[cmd.toLowerCase()];
      if (c) c[0](args);
      else print(`<span class="t-err">zsh: command not found: ${esc(cmd)}</span>  <span class="t-dim">(try help)</span>`);
    }

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { run(input.value); input.value = ""; }
      else if (e.key === "ArrowUp") { if (hi > 0) input.value = hist[--hi]; e.preventDefault(); }
      else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
      else if (e.key === "Tab") {
        e.preventDefault();
        const parts = input.value.split(" ");
        const pool = parts.length === 1 ? Object.keys(C)
          : parts[0] === "open" ? [...Object.keys(APPS), "projects"]
          : parts[0] === "theme" ? ["light", "dark", "system"]
          : parts[0] === "wallpaper" ? Object.keys(WALLS)
          : parts[0] === "cat" ? ["about.txt", "medalak.txt", "contact.txt"]
          : parts[0] === "docker" ? ["ps", "compose up -d"] : [];
        const last = parts[parts.length - 1];
        const hits = pool.filter((p) => p.startsWith(last));
        if (hits.length === 1) { parts[parts.length - 1] = hits[0]; input.value = parts.join(" ") + (parts.length === 1 ? " " : ""); }
        else if (hits.length > 1) { promptEcho(input.value); print(hits.join("  ")); }
      } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
    });
    term.addEventListener("click", (e) => {
      if (e.target.closest("a,button") || getSelection().toString()) return;
      input.focus({ preventScroll: true });
    });
    w.onFocus = () => !isMobile() && setTimeout(() => input.focus({ preventScroll: true }), 0);

    print(`<span class="t-dim">hamed's desktop · GNU/Linux · tty1</span>\nWelcome! Type <span class="t-acc">help</span> to see what I can do, or tap one:`);
    out.insertAdjacentHTML("beforeend", `<div class="term-suggest">${["neofetch", "projects", "docker ps", "medalak", "contact", "help"]
      .map((c) => `<button type="button">${c}</button>`).join("")}</div>`);
    $$(".term-suggest button", out).forEach((b) => (b.onclick = () => { run(b.textContent); if (!isMobile()) input.focus(); }));
  }

  /* ---------------- dock ---------------- */
  const DOCK = ["about", "files", "medalak", "terminal", "contact", "settings"];
  const tip = $("#tip");
  function showTip(btn, text) {
    tip.textContent = text;
    const r = btn.getBoundingClientRect();
    tip.classList.add("show");
    const tw = tip.offsetWidth;
    tip.style.left = clamp(r.left + r.width / 2 - tw / 2, 6, innerWidth - tw - 6) + "px";
    tip.style.top = r.top - 36 + "px";
  }
  const hideTip = () => tip.classList.remove("show");
  function buildDock() {
    const dock = $("#dock");
    DOCK.forEach((id) => {
      const b = el("button", { class: "dock-app", "data-app": id, "aria-label": APPS[id].dock }, APP_ICON[id]);
      b.onclick = () => { hideTip(); WM.toggle(id); };
      b.onmouseenter = b.onfocus = () => showTip(b, APPS[id].dock);
      b.onmouseleave = b.onblur = hideTip;
      dock.append(b);
    });
    dock.append(el("span", { class: "dock-sep", "aria-hidden": "true" }));
    const g = el("button", { class: "dock-app", "aria-label": "Show apps", style: "color:var(--fg)" }, APP_ICON.grid);
    g.onclick = () => { hideTip(); overview(true); };
    g.onmouseenter = g.onfocus = () => showTip(g, "Show Apps");
    g.onmouseleave = g.onblur = hideTip;
    dock.append(g);
  }
  function updateDock() {
    $$(".dock-app[data-app]").forEach((b) => {
      const w = WM.wins[b.dataset.app];
      b.classList.toggle("running", !!w);
      b.classList.toggle("focused", !!w && WM.focused === b.dataset.app);
    });
  }

  /* ---------------- overview ---------------- */
  const ov = $("#overview"), search = $("#search"), grid = $("#app-grid");
  function overview(open) {
    const on = open ?? !ov.classList.contains("open");
    ov.classList.toggle("open", on);
    ov.setAttribute("aria-hidden", String(!on));
    $("#activities").setAttribute("aria-expanded", String(on));
    if (on) { closePopovers(); search.value = ""; drawGrid(); setTimeout(() => search.focus(), 30); }
  }
  function drawGrid() {
    const q = search.value.trim().toLowerCase();
    const ids = Object.keys(APPS).filter((id) => !q || (APPS[id].dock + " " + id).toLowerCase().includes(q));
    grid.innerHTML = ids.map((id, i) => `<button data-open="${id}" class="${i === 0 && q ? "first" : ""}">${APP_ICON[id]}${APPS[id].dock}</button>`).join("");
  }
  search.addEventListener("input", drawGrid);
  search.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const f = $("[data-open]", grid); if (f) { overview(false); WM.open(f.dataset.open); } }
  });
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]");
    if (b) { overview(false); WM.open(b.dataset.open); }
  });
  ov.addEventListener("click", (e) => { if (e.target === ov) overview(false); });
  $("#activities").onclick = () => overview();

  /* ---------------- top bar: clock + quick settings ---------------- */
  const fmt = (tz) => {
    const d = new Date();
    const o = { hour: "2-digit", minute: "2-digit", hour12: false, ...(tz ? { timeZone: tz } : {}) };
    return d.toLocaleTimeString([], o);
  };
  function tick() {
    const d = new Date();
    const day = d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }).replace(",", "");
    $("#clock").textContent = `${day}  ${fmt()}`;
    const t = $("#tehran-time");
    if (t) t.textContent = fmt("Asia/Tehran");
  }
  tick();
  setInterval(tick, 10000);

  $("#tray").innerHTML = `${I.wifi}${I.vol}${I.battery}`;
  const quick = $("#quick"), ctx = $("#ctx");
  function drawQuick() {
    const dark = isDark();
    quick.innerHTML = `
      <div class="qs-row spread">
        <div class="tehran">${I.clock.replace("<svg", '<svg width="14" height="14" style="vertical-align:-2px"')} In Tehran it's <b id="tehran-time">${fmt("Asia/Tehran")}</b></div>
        <div class="qs-row" style="margin:0">
          <button class="round-btn" id="qs-reload" aria-label="Restart">${I.refresh}</button>
          <button class="round-btn" id="qs-power" aria-label="Power off">${I.power}</button>
        </div>
      </div>
      <div class="qs-row">
        <button class="pill ${dark ? "on" : ""}" id="qs-dark" aria-pressed="${dark}">${I.moon}<span>Dark Style<small>${dark ? "On" : "Off"}</small></span></button>
        <button class="pill" id="qs-wall">${I.image}<span>Background<small>${WALLS[document.body.dataset.wall]}</small></span></button>
      </div>
      <div class="qs-row">
        <button class="pill" id="qs-settings">${I.sliders}<span>Settings<small>Style and background</small></span></button>
        <button class="pill" id="qs-term">${I.term}<span>Terminal<small>Try neofetch</small></span></button>
      </div>`;
    $("#qs-dark").onclick = () => setTheme(isDark() ? "light" : "dark");
    $("#qs-wall").onclick = () => { const k = Object.keys(WALLS); setWall(k[(k.indexOf(document.body.dataset.wall) + 1) % k.length]); };
    $("#qs-settings").onclick = () => { closePopovers(); WM.open("settings"); };
    $("#qs-term").onclick = () => { closePopovers(); WM.open("terminal"); };
    $("#qs-reload").onclick = () => { session.set("booted", ""); location.reload(); };
    $("#qs-power").onclick = powerOff;
  }
  bus.on("theme", () => quick.classList.contains("open") && drawQuick());
  bus.on("wall", () => quick.classList.contains("open") && drawQuick());
  function closePopovers() {
    quick.classList.remove("open"); ctx.classList.remove("open");
    $("#tray").setAttribute("aria-expanded", "false");
  }
  $("#tray").onclick = (e) => {
    e.stopPropagation();
    const open = !quick.classList.contains("open");
    closePopovers();
    if (open) { overview(false); drawQuick(); quick.classList.add("open"); $("#tray").setAttribute("aria-expanded", "true"); $("button", quick).focus(); }
  };
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".popover, #tray")) closePopovers(); });

  // right-click on the wallpaper
  function openCtx(x, y) {
    ctx.innerHTML = `
      <button class="menu-item" data-c="terminal" role="menuitem">Open Terminal</button>
      <button class="menu-item" data-c="settings" role="menuitem">Change Background…</button>
      <button class="menu-item" data-c="about" role="menuitem">About Me</button>
      <div class="menu-sep"></div>
      <a class="menu-item" ${ext(ME.source)} role="menuitem">View Source</a>`;
    ctx.classList.add("open");
    const r = ctx.getBoundingClientRect();
    ctx.style.left = clamp(x, 6, innerWidth - r.width - 6) + "px";
    ctx.style.top = clamp(y, 40, innerHeight - r.height - 6) + "px";
    $(".menu-item", ctx).focus();
  }
  ctx.addEventListener("click", (e) => {
    const b = e.target.closest("[data-c]");
    closePopovers();
    if (b) WM.open(b.dataset.c);
  });
  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest(".win, #dock, #panel, .popover, #overview")) return;
    e.preventDefault();
    closePopovers();
    openCtx(e.clientX, e.clientY);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (ov.classList.contains("open")) overview(false);
      else closePopovers();
    } else if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !e.target.closest("input,textarea"))) {
      e.preventDefault(); overview(true);
    }
  });

  /* ---------------- boot / power ---------------- */
  const boot = $("#boot");
  function finishBoot() {
    boot.classList.add("hide");
    session.set("booted", "1");
  }
  function powerOff() {
    closePopovers();
    boot.innerHTML = `<div class="logo"><span>Powered off. Well, almost: it's a website.</span><button id="poweron">Click to boot again</button></div>`;
    boot.classList.remove("hide");
    $("#poweron").onclick = () => {
      boot.innerHTML = `<div class="logo"><span>hamed's desktop</span><div class="spin"></div></div>`;
      setTimeout(finishBoot, 700);
    };
    $("#poweron").focus();
  }

  /* ---------------- start ---------------- */
  buildDock();
  const hash = location.hash.slice(1).toLowerCase();
  const startApp = ALIASES[hash] || (APPS[hash] ? hash : "about");
  const firstVisit = !session.get("booted");
  setTimeout(() => {
    finishBoot();
    WM.open(startApp);
    if (firstVisit) setTimeout(() => notify("Welcome to my desktop", "Drag windows around, or open the Terminal and type <b>neofetch</b>.", {
      icon: "terminal", onClick: () => WM.open("terminal"),
    }), 900);
  }, firstVisit ? 750 : 60);
  addEventListener("hashchange", () => {
    const h = location.hash.slice(1).toLowerCase();
    const id = ALIASES[h] || h;
    if (APPS[id]) WM.open(id);
  });
})();
