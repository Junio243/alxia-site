import * as T from "three";
import { group, ensemble, studio, sculpture } from "./models.js";

function start() {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 0.91;
  const debug = context.getExtension("WEBGL_debug_renderer_info");
  const software =
    debug &&
    /swiftshader|llvmpipe|software rasterizer/i.test(
      context.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    );
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "world";
  const env = studio();
  let width,
    height,
    last = 0,
    time = 0,
    raf,
    drag,
    blocked = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = new T.Vector2(),
    target = new T.Vector2();
  const stages = Array.from(
    document.querySelectorAll("[data-scene]"),
    (node) => {
      const scene = new T.Scene();
      scene.environment = env;
      scene.environmentIntensity = 0.78;
      for (const [x, y, z, color, intensity] of [
        [-4, 6, 4, 0xfff5f2, 1.24],
        [4, 2, 1, 0xcde4ff, 0.78],
        [1, 3, -4, 0xdcd5ff, 1.65],
      ]) {
        const lamp = new T.DirectionalLight(color, intensity);
        lamp.position.set(x, y, z);
        scene.add(lamp);
      }
      const name = node.dataset.scene;
      const hero = name === "hero" || name === "lineup";
      const camera = new T.PerspectiveCamera(28, 1, 0.1, 90);
      const stage = {
        node,
        scene,
        camera,
        hero,
        spin: 0,
        speed: 0,
        focus: [0, 0, 0],
        active: -1,
        update: hero
          ? ensemble(scene, name === "lineup")
          : sculpture(group(scene), name),
      };
      const control = name === "hero" ? document.querySelector(".cast") : node;
      function turn(direction) {
        stage.speed = direction * 3.7;
        request();
      }
      control.addEventListener("keydown", (e) => {
        if (["ArrowLeft", "ArrowRight"].includes(e.key) && !isOff()) {
          e.preventDefault();
          turn(e.key === "ArrowLeft" ? -1 : 1);
        }
      });
      let moved = false;
      control.addEventListener("pointerdown", (e) => {
        if (isOff() || !e.isPrimary || e.button !== 0) return;
        moved = false;
        drag = {
          stage,
          x: e.clientX,
          origin: e.clientX,
          control,
          id: e.pointerId,
        };
        stage.speed = 0;
      });
      control.addEventListener("dragstart", (e) => e.preventDefault());
      control.addEventListener(
        "click",
        (e) => {
          if (moved && e.detail) {
            e.preventDefault();
            e.stopPropagation();
            moved = false;
          } else if (name !== "hero" && !isOff()) turn(1);
        },
        true,
      );
      if (hero)
        control.querySelectorAll(".sat").forEach((a, i) => {
          for (const ev of ["pointerenter", "focus"])
            a.addEventListener(ev, () => (stage.active = i));
          for (const ev of ["pointerleave", "blur"])
            a.addEventListener(ev, () => (stage.active = -1));
        });
      stage.motion = () => (moved = true);
      return stage;
    },
  );
  function isOff() {
    return (
      reduced.matches || document.documentElement.classList.contains("paused")
    );
  }
  function resize() {
    width = document.documentElement.clientWidth;
    height = innerHeight;
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        1.55,
        software ? 840 / width : 1750 / width,
      ),
    );
    renderer.setSize(width, height);
    request();
  }
  function request() {
    if (!raf && !document.hidden && !blocked)
      raf = requestAnimationFrame(render);
  }
  function render(now) {
    raf = 0;
    const off = isOff();
    // Pausing keeps the scene visible while suppressing automatic motion.
    for (const s of stages)
      if (s.node.tagName === "BUTTON") {
        if (s.node.disabled !== off) s.node.disabled = off;
      }
    if (!off && now - last < 1000 / (software ? 18 : 60) - 1) {
      request();
      return;
    }
    const dt = off ? 0 : Math.min(0.06, (now - last) / 1000);
    last = now;
    time += dt;
    pointer.lerp(target, 1 - Math.exp(-dt * 6));
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    let visible = false;
    for (const s of stages) {
      const r = s.node.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom < 0 || r.top > height) continue;
      visible = true;
      const progress = T.MathUtils.clamp(
        (height / 2 - r.top - r.height * 0.5) / (height * 0.5 + r.height * 0.5),
        -1,
        1,
      );
      const cam = s.camera;
      const w = s.hero ? 10.3 : 4.65;
      cam.aspect = r.width / r.height;
      const area = Math.max(w / cam.aspect, s.hero ? 4.86 : 4.35);
      const dist = s.hero ? 15 : 9;
      cam.fov = (2 * Math.atan(area / (2 * dist)) * 180) / Math.PI;
      const pitch = s.hero ? 0.13 + (off ? 0 : 0.078 * progress) : 0.035;
      cam.position.set(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist);
      cam.lookAt(0, s.hero ? -0.12 : 0, 0);
      cam.updateProjectionMatrix();
      if (!off && drag?.stage !== s) {
        s.speed += (-7.6 * s.spin - 4.2 * s.speed) * dt;
        s.spin += s.speed * dt;
      }
      s.focus = s.focus.map(
        (v, i) => v + ((s.active === i ? 1 : 0) - v) * (1 - Math.exp(-dt * 6)),
      );
      if (s.hero) s.update(time, pointer, s.focus, s.spin, off ? 0 : progress);
      else s.update(time, off ? 0 : progress, pointer.x, s.spin);
      const bounds = [
        Math.round(r.left),
        Math.round(height - r.bottom),
        Math.round(r.width),
        Math.round(r.height),
      ];
      renderer.setViewport(...bounds);
      renderer.setScissor(...bounds);
      renderer.render(s.scene, cam);
    }
    if (visible && !off) request();
  }
  window.addEventListener(
    "pointermove",
    (e) => {
      target.set((e.clientX / width) * 2 - 1, (e.clientY / height) * 2 - 1);
      if (!drag || drag.id !== e.pointerId || isOff()) return;
      if (Math.abs(e.clientX - drag.origin) < 5 && drag.x === drag.origin)
        return;
      drag.stage.motion();
      if (!drag.control.hasPointerCapture(e.pointerId))
        drag.control.setPointerCapture(e.pointerId);
      const change = ((e.clientX - drag.x) / Math.min(width, 800)) * 6.4;
      drag.stage.spin = T.MathUtils.clamp(drag.stage.spin + change, -4.4, 4.4);
      drag.stage.speed = T.MathUtils.clamp(change * 30, -6, 6);
      drag.x = e.clientX;
    },
    { passive: true },
  );
  for (const ev of ["pointerup", "pointercancel", "blur"])
    window.addEventListener(ev, () => (drag = null));
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", resize);
  window.addEventListener("motionchange", request);
  document.addEventListener("toggle", request, true);
  document.addEventListener("change", request);
  new MutationObserver(request).observe(document.querySelector("#output"), {
    childList: true,
    subtree: true,
  });
  reduced.addEventListener("change", request);
  document.addEventListener("visibilitychange", request);
  const ro = new ResizeObserver(request);
  ro.observe(document.body);
  stages.forEach((s) => ro.observe(s.node));
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    blocked = true;
    cancelAnimationFrame(raf);
    raf = 0;
    document.documentElement.classList.remove("webgl");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    blocked = false;
    resize();
    document.documentElement.classList.add("webgl");
  });
  document.body.append(canvas);
  resize();
  requestAnimationFrame(() => document.documentElement.classList.add("webgl"));
}
start();
