/* ==========================================================
   StayType — NYC Room Type Predictor (frontend logic)
   ========================================================== */
(() => {
  "use strict";

  /* ---------------------------------------------------------
     Data (neighbourhoods extracted from the trained pipeline)
     --------------------------------------------------------- */
  const NEIGHBOURHOODS = {
  "Bronx": [
    "Allerton",
    "Baychester",
    "Belmont",
    "Bronxdale",
    "Castle Hill",
    "City Island",
    "Claremont Village",
    "Clason Point",
    "Co-op City",
    "Concourse",
    "Concourse Village",
    "East Morrisania",
    "Eastchester",
    "Edenwald",
    "Fieldston",
    "Fordham",
    "Highbridge",
    "Hunts Point",
    "Kingsbridge",
    "Longwood",
    "Melrose",
    "Morris Heights",
    "Morris Park",
    "Morrisania",
    "Mott Haven",
    "Mount Eden",
    "Mount Hope",
    "North Riverdale",
    "Norwood",
    "Olinville",
    "Parkchester",
    "Pelham Bay",
    "Pelham Gardens",
    "Port Morris",
    "Riverdale",
    "Schuylerville",
    "Soundview",
    "Spuyten Duyvil",
    "Throgs Neck",
    "Tremont",
    "Unionport",
    "University Heights",
    "Van Nest",
    "Wakefield",
    "West Farms",
    "Westchester Square",
    "Williamsbridge",
    "Woodlawn"
  ],
  "Brooklyn": [
    "Bath Beach",
    "Bay Ridge",
    "Bedford-Stuyvesant",
    "Bensonhurst",
    "Bergen Beach",
    "Boerum Hill",
    "Borough Park",
    "Brighton Beach",
    "Brooklyn Heights",
    "Brownsville",
    "Bushwick",
    "Canarsie",
    "Carroll Gardens",
    "Clinton Hill",
    "Cobble Hill",
    "Columbia St",
    "Coney Island",
    "Crown Heights",
    "Cypress Hills",
    "DUMBO",
    "Downtown Brooklyn",
    "Dyker Heights",
    "East Flatbush",
    "East New York",
    "Flatbush",
    "Flatlands",
    "Fort Greene",
    "Fort Hamilton",
    "Gowanus",
    "Gravesend",
    "Greenpoint",
    "Kensington",
    "Manhattan Beach",
    "Midwood",
    "Mill Basin",
    "Navy Yard",
    "Park Slope",
    "Prospect Heights",
    "Prospect-Lefferts Gardens",
    "Red Hook",
    "Sea Gate",
    "Sheepshead Bay",
    "South Slope",
    "Sunset Park",
    "Vinegar Hill",
    "Williamsburg",
    "Windsor Terrace"
  ],
  "Manhattan": [
    "Battery Park City",
    "Chelsea",
    "Chinatown",
    "Civic Center",
    "East Harlem",
    "East Village",
    "Financial District",
    "Flatiron District",
    "Gramercy",
    "Greenwich Village",
    "Harlem",
    "Hell's Kitchen",
    "Inwood",
    "Kips Bay",
    "Little Italy",
    "Lower East Side",
    "Marble Hill",
    "Midtown",
    "Morningside Heights",
    "Murray Hill",
    "NoHo",
    "Nolita",
    "Roosevelt Island",
    "SoHo",
    "Stuyvesant Town",
    "Theater District",
    "Tribeca",
    "Two Bridges",
    "Upper East Side",
    "Upper West Side",
    "Washington Heights",
    "West Village"
  ],
  "Queens": [
    "Arverne",
    "Astoria",
    "Bay Terrace",
    "Bayside",
    "Bayswater",
    "Belle Harbor",
    "Bellerose",
    "Breezy Point",
    "Briarwood",
    "Cambria Heights",
    "College Point",
    "Corona",
    "Ditmars Steinway",
    "Douglaston",
    "East Elmhurst",
    "Edgemere",
    "Elmhurst",
    "Far Rockaway",
    "Flushing",
    "Forest Hills",
    "Fresh Meadows",
    "Glendale",
    "Hollis",
    "Holliswood",
    "Howard Beach",
    "Jackson Heights",
    "Jamaica",
    "Jamaica Estates",
    "Jamaica Hills",
    "Kew Gardens",
    "Kew Gardens Hills",
    "Laurelton",
    "Little Neck",
    "Long Island City",
    "Maspeth",
    "Middle Village",
    "Neponsit",
    "Ozone Park",
    "Queens Village",
    "Rego Park",
    "Richmond Hill",
    "Ridgewood",
    "Rockaway Beach",
    "Rosedale",
    "South Ozone Park",
    "Springfield Gardens",
    "St. Albans",
    "Sunnyside",
    "Whitestone",
    "Woodhaven",
    "Woodside"
  ],
  "Staten Island": [
    "Arden Heights",
    "Arrochar",
    "Bay Terrace, Staten Island",
    "Bull's Head",
    "Castleton Corners",
    "Clifton",
    "Concord",
    "Dongan Hills",
    "Eltingville",
    "Emerson Hill",
    "Graniteville",
    "Grant City",
    "Great Kills",
    "Grymes Hill",
    "Howland Hook",
    "Huguenot",
    "Mariners Harbor",
    "Midland Beach",
    "New Brighton",
    "New Dorp",
    "New Dorp Beach",
    "New Springville",
    "Oakwood",
    "Port Richmond",
    "Prince's Bay",
    "Randall Manor",
    "Rosebank",
    "Rossville",
    "Shore Acres",
    "Silver Lake",
    "South Beach",
    "St. George",
    "Stapleton",
    "Todt Hill",
    "Tompkinsville",
    "Tottenville",
    "West Brighton",
    "Westerleigh",
    "Willowbrook"
  ]
};

  // Order matches model.classes_ (alphabetical) → predict_proba order
  const CLASSES = ["Entire home/apt", "Private room", "Shared room"];

  const META = {
    "Entire home/apt": {
      icon: "🏠", c1: "#8b6cff", c2: "#22d3ee",
      note: "Guests would book the whole place for themselves — fully private and self-contained.",
    },
    "Private room": {
      icon: "🚪", c1: "#ff5ca8", c2: "#ff9a62",
      note: "A private bedroom inside a home that guests or the host may share with others.",
    },
    "Shared room": {
      icon: "🛏️", c1: "#fbbf24", c2: "#f97316",
      note: "A shared sleeping space — typically the budget end of the market.",
    },
  };
  const FALLBACK_META = { icon: "🏘️", c1: "#8b6cff", c2: "#22d3ee", note: "Predicted by the model." };

  // Rough geographic centres, used to pre-fill coordinates when a borough is picked
  const CENTERS = {
    "Manhattan": [40.7831, -73.9712],
    "Brooklyn": [40.6782, -73.9442],
    "Queens": [40.7282, -73.7949],
    "Bronx": [40.8448, -73.8648],
    "Staten Island": [40.5795, -74.1502],
  };

  // Mirrors the Pydantic constraints in the FastAPI app
  const SPEC = {
    latitude:  { label: "Latitude",  type: "float", min: -90,  max: 90 },
    longitude: { label: "Longitude", type: "float", min: -180, max: 180 },
    price:     { label: "Price",     type: "float", gt: 0 },
    minimum_nights: { label: "Minimum nights", type: "int", min: 1, max: 365 },
    number_of_reviews: { label: "Total reviews", type: "int", min: 0 },
    reviews_per_month: { label: "Reviews per month", type: "float", min: 0 },
    calculated_host_listings_count: { label: "Host's listings", type: "int", min: 0 },
    availability_365: { label: "Availability", type: "int", min: 0, max: 365 },
    neighbourhood_group: { label: "Borough", type: "str" },
    neighbourhood: { label: "Neighbourhood", type: "str" },
  };

  const PRESETS = {
    studio: { neighbourhood_group: "Manhattan", neighbourhood: "Chelsea", latitude: 40.7465, longitude: -73.9972, price: 220, minimum_nights: 3, number_of_reviews: 45, reviews_per_month: 1.8, calculated_host_listings_count: 2, availability_365: 180 },
    room:   { neighbourhood_group: "Brooklyn", neighbourhood: "Bushwick", latitude: 40.7062, longitude: -73.9227, price: 65, minimum_nights: 2, number_of_reviews: 22, reviews_per_month: 1.1, calculated_host_listings_count: 1, availability_365: 320 },
    budget: { neighbourhood_group: "Queens", neighbourhood: "Jamaica", latitude: 40.7027, longitude: -73.789, price: 32, minimum_nights: 1, number_of_reviews: 6, reviews_per_month: 0.4, calculated_host_listings_count: 3, availability_365: 350 },
    loft:   { neighbourhood_group: "Manhattan", neighbourhood: "SoHo", latitude: 40.7233, longitude: -74.003, price: 480, minimum_nights: 5, number_of_reviews: 12, reviews_per_month: 0.6, calculated_host_listings_count: 8, availability_365: 120 },
  };

  /* ---------------------------------------------------------
     Helpers
     --------------------------------------------------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };

  const form = $("#form");
  const inputs = Object.fromEntries(Object.keys(SPEC).map((k) => [k, $("#" + k)]));
  const ranges = $$(".range");
  const resultCard = $("#resultCard");
  const submitBtn = $("#submitBtn");

  let lastPayload = null;
  let lastResponse = null;

  /* ---------------------------------------------------------
     Theme (dark / light) with circular reveal transition
     --------------------------------------------------------- */
  const root = document.documentElement;
  const themeMeta = $('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    store.set("staytype-theme", theme);
    if (themeMeta) themeMeta.content = theme === "dark" ? "#07090f" : "#f3f5fc";
    bgField.refreshColors();
  }

  $("#themeToggle").addEventListener("click", (e) => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    if (!document.startViewTransition || reduceMotion) { applyTheme(next); return; }

    const x = e.clientX || innerWidth - 40, y = e.clientY || 30;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(() => applyTheme(next));
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(.5,0,.2,1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
  });

  // Follow the OS theme live — but only until the user picks one manually
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
    if (!store.get("staytype-theme", null)) applyTheme(e.matches ? "light" : "dark");
  });

  /* ---------------------------------------------------------
     Animated particle background (reacts to the pointer)
     --------------------------------------------------------- */
  const bgField = (() => {
    const canvas = $("#bg"); const ctx = canvas.getContext("2d");
    let w, h, dpr, pts = [], rgb = "139,108,255";
    const mouse = { x: -999, y: -999 };

    function refreshColors() {
      rgb = getComputedStyle(root).getPropertyValue("--particle").trim() || rgb;
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr; h = canvas.height = innerHeight * dpr;
      const n = Math.round(clamp((innerWidth * innerHeight) / 17000, 24, 90));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: rand(-.25, .25) * dpr, vy: rand(-.25, .25) * dpr, r: rand(1, 2.2) * dpr }));
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      const link = 130 * dpr;
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x * dpr, dy = p.y - mouse.y * dpr, d = Math.hypot(dx, dy);
        if (d < 140 * dpr) { p.x += (dx / d) * 1.6; p.y += (dy / d) * 1.6; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fillStyle = `rgba(${rgb},.55)`; ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < link) {
            ctx.strokeStyle = `rgba(${rgb},${(1 - d / link) * .22})`; ctx.lineWidth = dpr * .8;
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
          }
        }
      }
      if (!document.hidden) requestAnimationFrame(frame);
    }
    refreshColors(); resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) requestAnimationFrame(frame); });
    if (!reduceMotion) requestAnimationFrame(frame);
    return { refreshColors };
  })();

  /* ---------------------------------------------------------
     Confetti burst (for confident predictions)
     --------------------------------------------------------- */
  function confetti(colors) {
    if (reduceMotion) return;
    const canvas = $("#fx"); const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    const rc = resultCard.getBoundingClientRect();
    const ox = (rc.left + rc.width / 2) * dpr, oy = (rc.top + 90) * dpr;
    const bits = Array.from({ length: 90 }, () => {
      const a = rand(0, Math.PI * 2), s = rand(4, 12) * dpr;
      return { x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5 * dpr, g: .22 * dpr, size: rand(5, 10) * dpr, rot: rand(0, 6), vr: rand(-.3, .3), life: 1, color: colors[(Math.random() * colors.length) | 0] };
    });
    (function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const b of bits) {
        b.vy += b.g; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.rot += b.vr; b.life -= .011;
        if (b.life <= 0) continue;
        alive++;
        ctx.save(); ctx.globalAlpha = clamp(b.life * 1.4, 0, 1); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.fillStyle = b.color; ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2); ctx.restore();
      }
      if (alive) requestAnimationFrame(tick); else ctx.clearRect(0, 0, canvas.width, canvas.height);
    })();
  }

  /* ---------------------------------------------------------
     Reveal on scroll, cursor spotlight, ripple, word rotator
     --------------------------------------------------------- */
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
  }, { threshold: 0.08 });
  $$(".reveal").forEach((el) => io.observe(el));

  $$(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  document.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn || reduceMotion) return;
    const r = btn.getBoundingClientRect(), size = Math.max(r.width, r.height);
    const s = document.createElement("span");
    s.className = "ripple";
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.appendChild(s); setTimeout(() => s.remove(), 700);
  });

  (function rotator() {
    const el = $("#rotator"); let i = 0;
    if (reduceMotion) return;
    setInterval(() => {
      el.classList.add("out");
      setTimeout(() => {
        i = (i + 1) % CLASSES.length;
        el.textContent = CLASSES[i].replace("/apt", "");
        el.classList.remove("out"); el.classList.add("in");
        void el.offsetWidth; el.classList.remove("in");
      }, 450);
    }, 2600);
  })();

  /* ---------------------------------------------------------
     Toasts
     --------------------------------------------------------- */
  function toast(msg, type = "info", ms = 4200) {
    const t = document.createElement("div");
    t.className = "toast " + type; t.textContent = msg;
    $("#toasts").appendChild(t);
    setTimeout(() => { t.classList.add("leave"); setTimeout(() => t.remove(), 350); }, ms);
  }

  /* ---------------------------------------------------------
     Form: selects and sliders
     --------------------------------------------------------- */
  const groupSel = inputs.neighbourhood_group, nbSel = inputs.neighbourhood;
  Object.keys(NEIGHBOURHOODS).sort().forEach((g) => groupSel.add(new Option(g, g)));

  function fillNeighbourhoods(group, selected = "") {
    nbSel.innerHTML = "";
    if (!group) { nbSel.add(new Option("Pick a borough first", "")); nbSel.disabled = true; return; }
    nbSel.add(new Option(`Choose neighbourhood (${NEIGHBOURHOODS[group].length})…`, ""));
    NEIGHBOURHOODS[group].forEach((n) => nbSel.add(new Option(n, n)));
    nbSel.disabled = false; nbSel.value = selected;
  }

  let coordsTouched = false;
  groupSel.addEventListener("change", () => {
    fillNeighbourhoods(groupSel.value);
    const c = CENTERS[groupSel.value];
    if (c && !coordsTouched) { inputs.latitude.value = c[0]; inputs.longitude.value = c[1]; }
  });
  ["latitude", "longitude"].forEach((k) => inputs[k].addEventListener("input", () => { coordsTouched = true; }));

  function updateRangeFill(r) {
    const min = +r.min, max = +r.max, v = clamp(+r.value, min, max);
    r.style.setProperty("--p", ((v - min) / (max - min)) * 100 + "%");
  }
  ranges.forEach((r) => {
    const num = inputs[r.dataset.sync];
    updateRangeFill(r);
    r.addEventListener("input", () => { num.value = r.value; clearFieldError(num); });
    num.addEventListener("input", () => { if (num.value !== "") r.value = clamp(+num.value, +r.min, +r.max); updateRangeFill(r); });
  });

  /* ---------------------------------------------------------
     Validation (same rules as Pydantic)
     --------------------------------------------------------- */
  const fieldEl = (name) => $(`.field[data-field="${name}"]`);
  function setFieldError(name, msg) {
    const f = fieldEl(name); if (!f) return;
    f.classList.add("invalid"); $(".error", f).textContent = msg;
    f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake");
  }
  function clearFieldError(input) {
    const f = input.closest(".field"); if (f) f.classList.remove("invalid", "shake");
  }
  function clearAllErrors() { $$(".field.invalid").forEach((f) => f.classList.remove("invalid", "shake")); }
  $$(".field input, .field select").forEach((el) => {
    el.addEventListener("input", () => clearFieldError(el));
    el.addEventListener("change", () => clearFieldError(el));
  });

  function collect() {
    const payload = {}, errors = {};
    for (const [name, s] of Object.entries(SPEC)) {
      const raw = inputs[name].value.trim();
      if (raw === "") { errors[name] = `${s.label} is required`; continue; }
      if (s.type === "str") { payload[name] = raw; continue; }
      const n = Number(raw);
      if (!Number.isFinite(n)) { errors[name] = "Enter a valid number"; continue; }
      if (s.type === "int" && !Number.isInteger(n)) { errors[name] = "Must be a whole number"; continue; }
      if (s.gt !== undefined && !(n > s.gt)) { errors[name] = `Must be greater than ${s.gt}`; continue; }
      if (s.min !== undefined && n < s.min) { errors[name] = `Must be at least ${s.min}`; continue; }
      if (s.max !== undefined && n > s.max) { errors[name] = `Must be at most ${s.max}`; continue; }
      payload[name] = n;
    }
    return { payload, errors };
  }

  /* ---------------------------------------------------------
     Presets / reset / restore
     --------------------------------------------------------- */
  function setValues(v) {
    groupSel.value = v.neighbourhood_group || "";
    fillNeighbourhoods(groupSel.value, v.neighbourhood || "");
    for (const k of Object.keys(SPEC)) {
      if (k === "neighbourhood_group" || k === "neighbourhood") continue;
      inputs[k].value = v[k] ?? "";
    }
    ranges.forEach((r) => { const n = inputs[r.dataset.sync]; if (n.value !== "") r.value = clamp(+n.value, +r.min, +r.max); updateRangeFill(r); });
    coordsTouched = true; clearAllErrors();
  }

  function randomListing() {
    const g = Object.keys(NEIGHBOURHOODS)[(Math.random() * 5) | 0];
    const nb = NEIGHBOURHOODS[g][(Math.random() * NEIGHBOURHOODS[g].length) | 0];
    const [lat, lng] = CENTERS[g];
    return {
      neighbourhood_group: g, neighbourhood: nb,
      latitude: +(lat + rand(-.03, .03)).toFixed(4), longitude: +(lng + rand(-.03, .03)).toFixed(4),
      price: Math.round(Math.exp(rand(Math.log(25), Math.log(600)))), minimum_nights: (Math.random() * 7 + 1) | 0,
      number_of_reviews: (Math.random() * 150) | 0, reviews_per_month: +rand(0, 4).toFixed(2),
      calculated_host_listings_count: (Math.random() * 6 + 1) | 0, availability_365: (Math.random() * 366) | 0,
    };
  }

  $$("[data-preset]").forEach((b) => b.addEventListener("click", () => {
    const key = b.dataset.preset;
    setValues(key === "random" ? randomListing() : PRESETS[key]);
    form.requestSubmit();
  }));

  $("#resetBtn").addEventListener("click", () => {
    form.reset(); fillNeighbourhoods(""); coordsTouched = false;
    ranges.forEach((r) => { r.value = r.min; updateRangeFill(r); });
    clearAllErrors(); setState("idle");
  });

  /* ---------------------------------------------------------
     API
     --------------------------------------------------------- */
  const DEFAULT_API = "https://nyc-listings-live-predictions.onrender.com";
  let apiBase = store.get("staytype-api", DEFAULT_API).replace(/\/+$/, "");

  async function fetchWithTimeout(url, opts = {}, ms = 15000) {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), ms);
    try { return await fetch(url, { ...opts, signal: ctrl.signal }); } finally { clearTimeout(t); }
  }

  const statusBtn = $("#apiStatus");
  async function checkHealth() {
    statusBtn.dataset.state = "checking"; $(".status-text", statusBtn).textContent = "Connecting…";
    try {
      const res = await fetchWithTimeout(apiBase + "/", {}, 4000);
      if (!res.ok) throw new Error(res.status);
      statusBtn.dataset.state = "online"; $(".status-text", statusBtn).textContent = "API online";
      return true;
    } catch {
      statusBtn.dataset.state = "offline"; $(".status-text", statusBtn).textContent = "API offline";
      return false;
    }
  }

  const dlg = $("#settings"), apiInput = $("#apiUrl");
  function openSettings() { apiInput.value = apiBase; dlg.showModal(); }
  statusBtn.addEventListener("click", openSettings);
  $("#footerSettings").addEventListener("click", openSettings);
  $("#openSettings").addEventListener("click", openSettings);
  dlg.addEventListener("close", async () => {
    if (dlg.returnValue !== "save") return;
    const v = apiInput.value.trim().replace(/\/+$/, "");
    if (!v) return;
    apiBase = v; store.set("staytype-api", apiBase);
    const ok = await checkHealth();
    toast(ok ? "Connected to the API ✓" : "Saved, but the API didn't respond at " + apiBase, ok ? "ok" : "error");
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close("cancel"); });

  setInterval(() => { if (!document.hidden) checkHealth(); }, 20000);
  checkHealth();

  /* ---------------------------------------------------------
     Result rendering
     --------------------------------------------------------- */
  function setState(state) { resultCard.dataset.state = state; }

  function countUp(el, to, ms = 1300) {
    if (reduceMotion) { el.textContent = Math.round(to); return; }
    const t0 = performance.now();
    (function step(t) {
      const p = clamp((t - t0) / ms, 0, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  function render(data, payload, ms) {
    const probs = Array.isArray(data.probability) ? data.probability : [];
    const labels = probs.length === CLASSES.length ? CLASSES : probs.map((_, i) => `Class ${i + 1}`);
    const label = data.prediction_room_type;
    let idx = labels.indexOf(label);
    if (idx < 0) idx = probs.indexOf(Math.max(...probs));
    const conf = probs.length ? probs[idx] : 0;
    const meta = META[label] || FALLBACK_META;

    resultCard.style.setProperty("--rc1", meta.c1); resultCard.style.setProperty("--rc2", meta.c2);
    $("#resultIcon").textContent = meta.icon;
    $("#resultLabel").textContent = label;
    $("#resultNote").textContent = meta.note;

    const badge = $("#confBadge");
    const level = conf >= .8 ? ["high", "High confidence"] : conf >= .55 ? ["mid", "Moderate"] : ["low", "Close call"];
    badge.className = "badge " + level[0]; badge.textContent = level[1];

    // probability bars
    const ul = $("#bars"); ul.innerHTML = "";
    labels.forEach((name, i) => {
      const m = META[name] || FALLBACK_META;
      const li = document.createElement("li");
      li.style.setProperty("--i", i); li.style.setProperty("--c1", m.c1); li.style.setProperty("--c2", m.c2);
      if (i === idx) li.className = "top";
      li.innerHTML = `<div class="bar-top"><span>${m.icon} ${name}</span><span class="pct">0.0%</span></div><div class="track"><div class="fill"></div></div>`;
      ul.appendChild(li);
      const pct = (probs[i] || 0) * 100;
      const fill = $(".fill", li), pctEl = $(".pct", li);
      requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = pct + "%"; }));
      const t0 = performance.now() + 350 + i * 120;
      (function tick(t) {
        const p = clamp((t - t0) / 1200, 0, 1);
        pctEl.textContent = (pct * (1 - Math.pow(1 - p, 3))).toFixed(1) + "%";
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
    });

    // ring
    const ring = $("#ringFg"); ring.style.transition = "none"; ring.style.strokeDashoffset = 326.73;
    void ring.getBoundingClientRect(); ring.style.transition = "";
    setState("done");
    requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.strokeDashoffset = 326.73 * (1 - conf); }));
    countUp($("#resultConf"), conf * 100);

    $("#rawJson").textContent = JSON.stringify({ request: payload, response: data }, null, 2);
    $("#latency").textContent = `${Math.round(ms)} ms round-trip`;

    if (conf >= .6) setTimeout(() => confetti([meta.c1, meta.c2, "#ffffff"]), 350);
    if (window.innerWidth <= 980) resultCard.scrollIntoView({ behavior: "smooth", block: "start" });

    addHistory({ t: Date.now(), payload, label, conf, icon: meta.icon });
  }

  /* ---------------------------------------------------------
     History (localStorage)
     --------------------------------------------------------- */
  const HIST_KEY = "staytype-history";
  const loadHistory = () => { try { return JSON.parse(store.get(HIST_KEY, "[]")); } catch { return []; } };
  function addHistory(item) {
    const list = [item, ...loadHistory()].slice(0, 6);
    store.set(HIST_KEY, JSON.stringify(list)); renderHistory();
  }
  function renderHistory() {
    const list = loadHistory(), ul = $("#history");
    ul.innerHTML = ""; $("#historyEmpty").hidden = list.length > 0;
    list.forEach((it, i) => {
      const li = document.createElement("li"); li.style.animationDelay = i * 60 + "ms";
      const b = document.createElement("button"); b.type = "button";
      const p = it.payload;
      b.innerHTML = `<span class="h-icon"></span><span class="h-main"><b></b><span></span></span><span class="h-conf"></span>`;
      $(".h-icon", b).textContent = it.icon || "🏘️";
      $("b", b).textContent = it.label;
      $(".h-main > span", b).textContent = `${p.neighbourhood}, ${p.neighbourhood_group} · $${p.price}`;
      $(".h-conf", b).textContent = Math.round(it.conf * 100) + "%";
      b.addEventListener("click", () => { setValues(p); toast("Listing restored — tweak it and predict again"); window.scrollTo({ top: 0, behavior: "smooth" }); });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  $("#clearHistory").addEventListener("click", () => { store.set(HIST_KEY, "[]"); renderHistory(); });
  renderHistory();

  /* ---------------------------------------------------------
     Submit
     --------------------------------------------------------- */
  async function predict() {
    clearAllErrors();
    const { payload, errors } = collect();
    const names = Object.keys(errors);
    if (names.length) {
      names.forEach((n) => setFieldError(n, errors[n]));
      inputs[names[0]].focus({ preventScroll: false });
      fieldEl(names[0]).scrollIntoView({ behavior: "smooth", block: "center" });
      toast(`Please fix ${names.length} field${names.length > 1 ? "s" : ""} first`, "error");
      return;
    }

    lastPayload = payload;
    setState("loading"); submitBtn.disabled = true; submitBtn.classList.add("is-loading");
    $(".btn-label", submitBtn).textContent = "Predicting…";
    const t0 = performance.now();

    try {
      const res = await fetchWithTimeout(apiBase + "/predict", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => null);

      if (res.status === 422 && body && Array.isArray(body.detail)) {
        setState("idle");
        body.detail.forEach((d) => { const f = d.loc && d.loc[d.loc.length - 1]; if (SPEC[f]) setFieldError(f, d.msg); });
        toast("The server rejected some values — check the highlighted fields", "error");
        return;
      }
      if (!res.ok) throw new Error(`Server responded with ${res.status}${body && body.detail ? ": " + JSON.stringify(body.detail) : ""}`);

      // keep the loading state visible just long enough to feel smooth
      const elapsed = performance.now() - t0;
      if (elapsed < 700) await new Promise((r) => setTimeout(r, 700 - elapsed));

      lastResponse = body;
      render(body, payload, performance.now() - t0);
      statusBtn.dataset.state = "online"; $(".status-text", statusBtn).textContent = "API online";
    } catch (err) {
      const offline = err.name === "AbortError" || err instanceof TypeError;
      $("#errorMsg").textContent = offline
        ? `Can't reach the API at ${apiBase}. Make sure uvicorn is running and the URL is correct.`
        : err.message;
      setState("error");
      if (offline) { statusBtn.dataset.state = "offline"; $(".status-text", statusBtn).textContent = "API offline"; }
    } finally {
      submitBtn.disabled = false; submitBtn.classList.remove("is-loading");
      $(".btn-label", submitBtn).textContent = "Predict room type";
    }
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); predict(); });
  form.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit(); } });
  $("#retryBtn").addEventListener("click", () => { checkHealth(); form.requestSubmit(); });

  $("#copyBtn").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#rawJson").textContent); toast("JSON copied to clipboard", "ok", 2200); }
    catch { toast("Couldn't copy — select the text manually", "error"); }
  });

  // Start with the Manhattan example from the API docs for a quick first try
  setValues({ neighbourhood_group: "Manhattan", neighbourhood: "Chelsea", latitude: 40.7128, longitude: -74.006, price: 150, minimum_nights: 2, number_of_reviews: 10, reviews_per_month: 1.5, calculated_host_listings_count: 1, availability_365: 200 });
  coordsTouched = false;
})();