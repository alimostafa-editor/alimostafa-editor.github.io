// Ali Mostafa portfolio. No build step: edit and refresh.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const WINNER = { id: "wdH-2O0QQV0", title: "Ben Azelart Editing Competition — 1st Place Entry", channel: "VFX and motion graphics", thumb: "assets/thumbs/ben.webp" };

/* ---------- Films: the work grid is the single list everything else reads ---------- */
const films = $$(".film");
const info = el => ({ id: el.dataset.play, title: el.dataset.title, channel: el.dataset.channel, thumb: $("img", el)?.getAttribute("src") });
const list = [WINNER, ...films.map(info)];
const ringList = [WINNER, ...films.filter(f => "ring" in f.dataset).map(info)]; // keep this near 15 clips
const filters = $$(".filters button"), more = $("#all");
const FIRST = 12; // how many videos show before "Show all"
let open = false;
function layout() {
  // Large pairs first, then rows of three, so the last row never leaves a hole.
  const f = $(".filters [aria-pressed=true]").dataset.f, match = films.filter(x => f === "all" || x.dataset.cat === f);
  const cut = !open && match.length > FIRST;
  films.forEach(x => x.hidden = !match.includes(x) || (cut && match.indexOf(x) >= FIRST));
  more.hidden = !cut; more.textContent = `Show all ${match.length} videos`;
  const on = films.filter(x => !x.hidden), n = on.length;
  let big = 2; while (big <= n && (n - big) % 3) big += 2;
  if (big > n) big = n % 3 ? n : 0;
  on.forEach((f, i) => f.classList.toggle("wide", i < big));
}
filters.forEach(b => b.addEventListener("click", () => {
  filters.forEach(x => x.setAttribute("aria-pressed", x === b));
  open = false; layout();
}));
more.addEventListener("click", () => { open = true; layout(); films.filter(f => !f.hidden)[FIRST]?.focus({ preventScroll: true }); });
layout();

// These preview real footage on hover.
const previews = { "SDUIlAYpLrY": "assets/video/kavin-s.mp4", "NbVm2XpxLmk": "assets/video/techscout.mp4" };
if (matchMedia("(hover:hover)").matches && !calm) films.forEach(f => {
  const src = previews[f.dataset.play]; if (!src) return;
  let v;
  f.addEventListener("pointerenter", () => {
    v = Object.assign(document.createElement("video"), { src, muted: true, loop: true, playsInline: true });
    $(".film-img", f).append(v); v.play().catch(() => {});
  });
  f.addEventListener("pointerleave", () => v?.remove());
});

/* ---------- Video player ---------- */
const player = $("#player"), frame = $("#p-frame");
let at = 0;
function show(i) {
  at = (i + list.length) % list.length;
  const f = list[at];
  $("#p-title").textContent = f.title; $("#p-title").dir = "auto";
  $("#p-channel").textContent = f.channel;
  $("#p-yt").href = "https://www.youtube.com/watch?v=" + f.id;
  frame.style.backgroundImage = f.thumb ? `url("${f.thumb}")` : "";
  const fr = document.createElement("iframe");
  fr.src = `https://www.youtube-nocookie.com/embed/${f.id}?autoplay=1&rel=0&playsinline=1`;
  fr.title = f.title; fr.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; fr.allowFullscreen = true;
  fr.referrerPolicy = "strict-origin-when-cross-origin";
  frame.replaceChildren(fr);
}
function openFilm(id) {
  const i = list.findIndex(f => f.id === id); if (i < 0) return;
  show(i); if (!player.open) player.showModal();
  document.documentElement.style.overflow = "hidden";
}
player.addEventListener("close", () => { frame.replaceChildren(); document.documentElement.style.overflow = ""; });
player.addEventListener("click", e => { if (e.target === player) player.close(); });
$("#p-close").onclick = () => player.close();
$("#p-prev").onclick = () => show(at - 1);
$("#p-next").onclick = () => show(at + 1);
$("#p-book").onclick = () => player.close();
document.addEventListener("click", e => { const b = e.target.closest("[data-play]"); if (b) openFilm(b.dataset.play); });
// If something blocks YouTube, offer the link instead of an empty box.
document.addEventListener("securitypolicyviolation", e => {
  if (!/youtube/.test(e.blockedURI) || !player.open) return;
  const a = Object.assign(document.createElement("a"), { className: "btn btn-blue", href: $("#p-yt").href, target: "_blank", rel: "noopener", textContent: "Watch on YouTube" });
  frame.replaceChildren(a);
});

/* ---------- Before and after: one video holds both versions stacked ---------- */
{
  const box = $("#compare"), v = $("#cmp-video"), c = $("#cmp-canvas"), g = c.getContext("2d"), r = $("#cmp-range");
  let x = .5, seen = false, touched = false, t0 = 0;
  const set = n => { x = n; box.style.setProperty("--x", n * 100 + "%"); };
  r.addEventListener("input", () => { touched = true; set(r.value / 100); if (!seen || v.paused) draw(); });
  function draw() {
    if (v.readyState < 2) return;
    const w = v.videoWidth, h = v.videoHeight / 2, cut = Math.round(c.width * x);
    g.drawImage(v, 0, h, w, h, 0, 0, c.width, c.height);
    if (cut > 0) g.drawImage(v, 0, 0, w * cut / c.width, h, 0, 0, cut, c.height);
    box.classList.add("live");
  }
  function loop(t) {
    if (!seen) return;
    if (!touched && !calm) { t0 ||= t; set(.42 + Math.cos((t - t0) / 1500) * .2); r.value = x * 100; }
    draw(); requestAnimationFrame(loop);
  }
  v.addEventListener("loadeddata", draw);
  new IntersectionObserver(([e]) => {
    const was = seen; seen = e.isIntersecting;
    if (seen && !was) { v.preload = "auto"; v.play().catch(() => {}); requestAnimationFrame(loop); }
    if (!seen) v.pause();
  }, { rootMargin: "150px" }).observe(box);
}

/* ---------- Clients: a still of the work follows the pointer ---------- */
if (matchMedia("(hover:hover)").matches) {
  const peek = $("#peek");
  $$(".client[data-thumb]").forEach(b => {
    b.addEventListener("pointerenter", () => { peek.src = b.dataset.thumb; peek.classList.add("on"); });
    b.addEventListener("pointermove", e => { peek.style.transform = `translate(${Math.min(e.clientX + 28, innerWidth - 340)}px,${clamp(e.clientY - 90, 80, innerHeight - 190)}px)`; });
    b.addEventListener("pointerleave", () => peek.classList.remove("on"));
  });
}

/* ---------- Booking calendar (Cal.com), loaded only when it is close ---------- */
{
  const box = $(".cal");
  const load = () => {
    (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
    Cal("init", "edits", { origin: "https://app.cal.com" });
    Cal.ns.edits("inline", { elementOrSelector: "#cal-inline", config: { layout: "month_view", theme: "dark" }, calLink: "ali-mostafa/edits" });
    Cal.ns.edits("ui", { theme: "dark", cssVarsPerTheme: { dark: { "cal-brand": "#1f48d1" } }, hideEventTypeDetails: false, layout: "month_view" });
    Cal.ns.edits("on", { action: "linkReady", callback: () => box.classList.add("ok") });
  };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "900px" });
  io.observe(box);
}
$("#copy").onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText("alii.videoeditor@gmail.com"); b.textContent = "Copied"; } catch { b.textContent = "Select and copy it"; }
  setTimeout(() => b.textContent = "Copy email", 2000);
};

/* ---------- Header timeline, mobile booking button, hero progress ---------- */
const bar = $("#bar"), stage = $("#stage"), hero = $("#top"), dock = $("#dock"), head = $(".playhead"), clips = $$(".track a");
const stops = clips.map(a => ({ a, s: $(a.hash) }));
let p = 0;
function onScroll() {
  const y = scrollY, vh = innerHeight;
  p = clamp((y - hero.offsetTop) / (hero.offsetHeight - vh));
  stage.style.setProperty("--p", p.toFixed(4));
  stage.classList.toggle("away", p > .3);
  bar.classList.toggle("on", p > .16);
  const book = $("#book"), nearBook = book.getBoundingClientRect().top < vh * .8;
  dock.classList.toggle("on", y > hero.offsetTop + hero.offsetHeight - vh * .5 && !nearBook);
  const mid = y + vh * .4;
  let i = -1; stops.forEach((q, n) => { if (q.s.offsetTop <= mid) i = n; });
  clips.forEach((a, n) => a.classList.toggle("now", n === i && !nearBook));
  if (i >= 0) {
    const { a, s } = stops[i], f = nearBook ? 1 : clamp((mid - s.offsetTop) / s.offsetHeight);
    head.style.transform = `translateX(${a.offsetLeft + a.offsetWidth * f}px)`;
  } else head.style.transform = "none";
}
addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();

/* ---------- The 3D hero: a ring of clips around Ali that unrolls into a timeline ---------- */
startScene().catch(err => { console.warn("3D scene unavailable, showing the still version.", err); flatHero(); });

function flatHero() { // No WebGL: keep the photo and skip the long scroll.
  document.documentElement.classList.remove("gl"); hero.style.height = "100svh";
  removeEventListener("scroll", onScroll); stage.classList.remove("away"); bar.classList.add("on");
  addEventListener("scroll", () => { p = 0; onScroll(); stage.style.setProperty("--p", 0); stage.classList.remove("away"); }, { passive: true });
}

async function startScene() {
  const canvas = $("#scene");
  const probe = document.createElement("canvas").getContext("webgl2"); if (!probe) throw new Error("no webgl2");
  const T = await import("./vendor/three.min.js");
  const small = innerWidth < 900;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const loader = new T.TextureLoader();
  const tex = src => loader.loadAsync(src).then(t => { t.colorSpace = T.NoColorSpace; t.anisotropy = 8; return t; });

  const W = 1.95, H = W * 9 / 16, GAP = .13, STEP = W + GAP, N = ringList.length, L = STEP * N, R = L / (2 * Math.PI);
  const pivot = new T.Group(), ring = new T.Group(); pivot.add(ring); scene.add(pivot);
  ring.position.z = R;

  const vert = `uniform float k,s0; varying vec2 vUv; varying float vZ;
    void main(){ vUv=uv; float a=s0+position.x; vec3 q=vec3(a,position.y,0.);
      if(abs(k)>1e-4){ q.x=sin(k*a)/k; q.z=(cos(k*a)-1.)/k; }
      vZ=q.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`;
  const frag = `uniform sampler2D map; uniform float fog,depth,lit; varying vec2 vUv; varying float vZ;
    void main(){ vec2 uv=vUv; if(!gl_FrontFacing) uv.x=1.-uv.x;
      vec2 d=abs(vUv-.5)*vec2(16.,9.)-vec2(8.,4.5)+.34; float e=length(max(d,0.))-.34; float a=1.-smoothstep(-fwidth(e),fwidth(e),e);
      if(a<.01) discard;
      vec3 c=texture2D(map,uv).rgb; float b=clamp(-vZ/depth,0.,1.)*fog;
      c=mix(c,vec3(.012,.06,.27),smoothstep(.1,1.,b)*.72); c*=lit; gl_FragColor=vec4(c,a); }`;
  const geo = new T.PlaneGeometry(W, H, 28, 1);
  const cards = await Promise.all(ringList.map(async (f, i) => {
    const m = new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, side: T.DoubleSide, transparent: true, depthWrite: false,
      uniforms: { map: { value: await tex(f.thumb) }, k: { value: 1 / R }, s0: { value: 0 }, fog: { value: 1 }, depth: { value: 2 * R }, lit: { value: 1 } } });
    const mesh = new T.Mesh(geo, m); mesh.frustumCulled = false; ring.add(mesh);
    return { f, m, mesh, i, s: 0, still: m.uniforms.map.value };
  }));

  // Two of the screens play real footage.
  const vids = [];
  if (!calm && !navigator.connection?.saveData) for (const [id, src] of [[WINNER.id, "ben"], ["SDUIlAYpLrY", "kavin"]]) {
    const v = Object.assign(document.createElement("video"), { src: `assets/video/${src}${small ? "-s" : ""}.mp4`, muted: true, loop: true, playsInline: true });
    v.addEventListener("playing", () => { if (!vids.includes(v)) return; const t = new T.VideoTexture(v); t.colorSpace = T.NoColorSpace; cards.find(c => c.f.id === id).m.uniforms.map.value = t; }, { once: true });
    v.play().catch(() => {}); vids.push(v);
  }

  // Ali, standing in the middle of the ring.
  const PH = 5.5, face = new T.Mesh(new T.PlaneGeometry(PH * 900 / 910, PH), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { map: { value: await tex("images/portrait.webp") }, o: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float o; varying vec2 vUv;
      void main(){ vec4 t=texture2D(map,vUv); float a=smoothstep(.62,1.,t.a); vec3 c=t.rgb;
        c=mix(vec3(.005,.015,.07),vec3(1.04),smoothstep(.0,.92,c.r*1.12));           // blue-black shadows
        float rim=1.-smoothstep(.55,1.,min(texture2D(map,vUv+vec2(.012,.004)).a,texture2D(map,vUv+vec2(-.012,.004)).a));
        c+=vec3(.10,.24,.75)*rim*.45*smoothstep(.25,.7,t.r);                        // light from the studio wall
        c*=mix(vec3(.09,.12,.26),vec3(1.),smoothstep(-.04,.36,vUv.y));
        gl_FragColor=vec4(c,a*o); }` }));
  scene.add(face);

  let w = 0, h = 0, narrow = false, camZ = 9.4, scale = 1;
  function size() {
    w = stage.clientWidth; h = stage.clientHeight; narrow = w / h < .95;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 0, camZ); cam.updateProjectionMatrix();
    scale = narrow ? .66 : clamp(w / h / 1.5, .8, 1.08);
  }
  new ResizeObserver(size).observe(stage); size();

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (matchMedia("(hover:hover)").matches && !calm) addEventListener("pointermove", e => { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const now = { b: $("#now"), t: $(".now-title"), c: $(".now-channel"), i: -1 };
  now.b.addEventListener("click", () => now.i >= 0 && openFilm(ringList[now.i].id));
  let spin = 0, last = 0, born = 0, shown = 0;

  // Slow computers: lower the sharpness step by step, then swap the moving clips for stills.
  let slow = 0, checked = 0, ratio = renderer.getPixelRatio();
  function keepSmooth(t, gap) {
    if (gap > .5) return;
    slow = slow ? slow * .9 + gap * .1 : gap;
    if (t - born < 700 || t - checked < 700 || slow < 1 / 28) return;
    checked = t;
    if (ratio > .6) { ratio = Math.max(.6, ratio * .7); renderer.setPixelRatio(ratio); size(); slow = 0; }
    else if (vids.length) {
      vids.splice(0).forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); });
      cards.forEach(c => { c.m.uniforms.map.value = c.still; }); slow = 0;
    }
  }

  function frameLoop(t) {
    requestAnimationFrame(frameLoop);
    if (scrollY > hero.offsetTop + hero.offsetHeight || document.hidden || player.open) { vids.forEach(v => v.pause()); last = t; return; }
    vids.forEach(v => { if (v.paused) v.play().catch(() => {}); });
    born ||= t; const gap = last ? (t - last) / 1000 : 0, dt = Math.min(.05, gap); last = t; if (gap) keepSmooth(t, gap);
    shown += (p - shown) * (calm ? 1 : 1 - Math.exp(-dt * 11));
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
    const u = ease(clamp((shown - .04) / .42)), run = clamp((shown - .4) / .6);
    const intro = calm ? 1 : 1 - Math.pow(1 - clamp((t - born) / 2000), 4);
    if (!calm) spin += dt * (.34 + (1 - intro) * 7) * (1 - u);
    const k = (1 - u) / R;

    const vhC = 2 * (camZ + R * scale) * Math.tan(Math.PI / 12);       // visible height where Ali stands
    const fs = narrow ? .70 : .86 * vhC / PH;
    face.scale.setScalar(fs);
    face.position.set(mouse.x * .07, -vhC / 2 + PH * fs / 2 - (narrow ? -vhC * .2 : .05) - u * 5.2, -R * scale);
    face.rotation.y = mouse.x * .1;
    face.material.uniforms.o.value = clamp(1 - u * 1.5);

    pivot.scale.setScalar(scale * (narrow ? 1 + u * .32 : 1 + u * .3));
    pivot.position.set(0, (narrow ? .12 : -.44) * (1 - u) - u * .12, -R * pivot.scale.x);
    pivot.rotation.set((.17 + mouse.y * .05) * (1 - u), mouse.x * .1 * (1 - u), (-.085 + mouse.x * .02) * (1 - u));
    const travel = spin + run * STEP * (narrow ? 5 : 6);
      let best = 1e9, bi = 0;
    for (const c of cards) {
      let s = c.i * STEP - travel; s = ((s + L / 2) % L + L) % L - L / 2; c.s = s;
      const un = c.m.uniforms; un.s0.value = s; un.k.value = k; un.fog.value = 1 - u;
      const z = k > 1e-4 ? (Math.cos(k * s) - 1) / k : 0;
      c.mesh.renderOrder = (z < -R ? 0 : 200) + (z + 2 * R) * 10; c.z = z;
      const d = Math.abs(s); if (d < best) { best = d; bi = c.i; }
      un.lit.value = 1 - u * .5 * clamp((d - STEP * .4) / (STEP * .5));
      const g = (1 + u * .16 * clamp(1 - d / STEP)) * (0.6 + .4 * intro); c.mesh.scale.y = g;
    }
    face.renderOrder = 100;
    if (bi !== now.i && stage.classList.contains("away")) { now.i = bi; now.t.textContent = ringList[bi].title; now.t.dir = "auto"; now.c.textContent = ringList[bi].channel; }
    renderer.render(scene, cam);
    if (!document.documentElement.classList.contains("gl")) document.documentElement.classList.add("gl");
  }
  requestAnimationFrame(frameLoop);

  // Click any screen to play it.
  const v3 = new T.Vector3();
  function hit(e) {
    const b = canvas.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top; let found = null;
    for (const c of cards) {
      if (c.z < -R) continue;
      const k = c.m.uniforms.k.value; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const dx of [-W / 2, W / 2]) for (const dy of [-H / 2, H / 2]) {
        const a = c.s + dx; v3.set(k > 1e-4 ? Math.sin(k * a) / k : a, dy, k > 1e-4 ? (Math.cos(k * a) - 1) / k : 0);
        ring.localToWorld(v3).project(cam); const x = (v3.x + 1) / 2 * w, y = (1 - v3.y) / 2 * h;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (X > x0 && X < x1 && Y > y0 && Y < y1 && (!found || c.z > found.z)) found = c;
    }
    return found;
  }
  canvas.addEventListener("click", e => { const c = hit(e); if (c) openFilm(c.f.id); });
  canvas.addEventListener("pointermove", e => { canvas.style.cursor = hit(e) ? "pointer" : ""; }, { passive: true });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); flatHero(); });
}
