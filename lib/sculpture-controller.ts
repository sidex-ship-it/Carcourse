import { createSculpture, posterMarkers } from "./sculpture.mjs";
import { journey } from "@/config/agency";

type Renderer = ReturnType<typeof createSculpture>;
const channel = (index: number) => [0, 1, 2].map((n) => Number(index === n));
const limit = (v: number, max: number) => Math.min(max, Math.max(-max, v));
const wrap = (v: number) => Math.atan2(Math.sin(v), Math.cos(v));

// React owns the controls. This instance owns a single persistent canvas,
// including when the artwork moves into the full-screen dialog.
export const maxZoom = 1.8;
export function createViewer(
  onMove: (changed: boolean) => void,
  onZoom: (value: number) => void,
  onStage: (stage: number) => void,
  onPause: () => void,
) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  let host: HTMLDivElement | null = null;
  let scene: Renderer | undefined;
  let stage = 0,
    elapsed = 0,
    focus = 0,
    light = 0;
  let guides: { path: SVGPathElement; dot: SVGCircleElement; start: string }[] =
    [];
  let fallback = posterMarkers(0);
  const quarter = Math.PI / 2;
  function chooseStage(next: number) {
    stage = next;
    elapsed = 0;
    onStage(stage);
    wake();
  }
  let points = fallback;
  function project(projected: number[][]) {
    points = projected;
    guides.forEach(({ path, dot, start }, i) => {
      const x = (points[i][0] * 500).toFixed(1),
        y = (points[i][1] * 500).toFixed(1);
      path.setAttribute("d", start + " L" + x + " " + y);
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", y);
    });
  }
  let gl: WebGL2RenderingContext | null = null;
  let initialized = false;
  let visible = false,
    playing = false,
    reduced = false;
  let frame = 0,
    last = 0,
    time = 0;
  let weights = channel(0),
    start = weights,
    target = weights,
    progress = 1;
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    tiltX = 0,
    tiltY = 0,
    hoverX = 0,
    hoverY = 0;
  let reset: { x: number; y: number; progress: number } | null = null;
  let drag: {
    id: number;
    x: number;
    y: number;
    time: number;
    moved: boolean;
  } | null = null;
  let zoom = 1,
    targetZoom = 1,
    full = false;
  let pinch: {
    id: number;
    x: number;
    y: number;
    span: number;
    initial: number;
  } | null = null;
  let quality = 1,
    slowFrames = 0;
  const smooth = (v: number) => v * v * (3 - 2 * v);

  function wake() {
    if (host && visible && !document.hidden && !frame)
      frame = requestAnimationFrame(draw);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = last = 0;
  }
  function draw(now: number) {
    frame = 0;
    if (!host) return;
    const dt = last ? Math.min((now - last) * 0.001, 0.064) : 1 / 60;
    if (playing && last && !drag && quality > 0.6) {
      // Heavy GPU load persisting for several frames warrants a smaller buffer.
      slowFrames = dt > 0.037 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 9) {
        quality *= 0.78;
        slowFrames = 0;
        resize();
      }
    }
    // The narrative advances on visible time, independently of the GPU speed.
    if (playing && !drag) {
      time += dt;
      elapsed += last ? Math.min(0.5, (now - last) / 1000) : 0;
      if (elapsed >= journey.secondsPerStep) chooseStage((stage + 1) % 4);
    }
    last = now;
    // Travel the short way when switching between the last and first stages.
    const delta = wrap(stage * quarter - focus);
    const stepping = Math.abs(delta) > 0.001;
    const ease = reduced ? 1 : 1 - Math.exp(-9 * dt);
    focus = stepping ? focus + delta * ease : stage * quarter;
    if ((playing && !drag) || stepping) {
      const offset = playing
        ? (elapsed / journey.secondsPerStep - 0.5) * 0.8
        : 0;
      light += wrap((stage + offset) * quarter - light) * ease;
    }
    if (progress < 1) {
      progress = reduced ? 1 : Math.min(1, progress + dt / 0.95);
      const f = smooth(progress);
      weights = start.map((w, i) => w + (target[i] - w) * f);
    }
    if (reset) {
      reset.progress = reduced ? 1 : Math.min(1, reset.progress + dt / 0.56);
      const f = 1 - smooth(reset.progress);
      x = reset.x * f;
      y = reset.y * f;
      if (f === 0) reset = null;
    } else if (!drag) {
      const decay = Math.exp(-5.6 * dt);
      x = wrap(x + (vx * (1 - decay)) / 5.6);
      y = wrap(y + (vy * (1 - decay)) / 5.6);
      vx *= decay;
      vy *= decay;
    }
    const follow = reduced ? 1 : 1 - Math.exp(-7 * dt);
    tiltX += (hoverX - tiltX) * follow;
    tiltY += (hoverY - tiltY) * follow;
    zoom += (targetZoom - zoom) * (reduced ? 1 : 1 - Math.exp(-15 * dt));
    if (Math.abs(targetZoom - zoom) < 0.001) zoom = targetZoom;
    if (scene && !gl?.isContextLost()) {
      const pulse = progress < 1 ? Math.sin(Math.PI * progress) * 0.16 : 0;
      const sweep = (2 * wrap(light - focus)) / quarter;
      project(
        scene.render(weights, {
          phase: time,
          x: x + tiltX,
          y: y + tiltY,
          z: pulse,
          zoom,
          step: focus / quarter,
          sweep,
        }),
      );
      if (host.dataset.engine !== "webgl") host.dataset.engine = "webgl";
    } else {
      // The fallback is a real high-resolution render, rotated in its plane.
      const angle = y + tiltY + Math.sin(time * 0.49) * 0.063;
      const c = Math.cos(angle) * zoom,
        s = Math.sin(angle) * zoom;
      project(fallback.map(([u, v]) => [c * u - s * v, s * u + c * v]));
      host.style.setProperty("--angle", angle + "rad");
      host.style.setProperty("--zoom", String(zoom));
      if (host.dataset.engine !== "poster") host.dataset.engine = "poster";
    }
    if (
      (playing && !drag) ||
      progress < 1 ||
      stepping ||
      zoom !== targetZoom ||
      reset ||
      (!drag && Math.abs(vx) + Math.abs(vy) > 0.006) ||
      Math.abs(tiltX - hoverX) + Math.abs(tiltY - hoverY) > 0.0005
    )
      wake();
    else last = 0;
  }

  function resize() {
    if (!host) return;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    // The SVG and WebGL canvas share a centred square projection. Cache the
    // endpoints on resize, keeping layout reads out of the animation loop.
    const k = 1000 / Math.min(w, h);
    const map =
      host.parentElement!.querySelector<HTMLElement>("[data-stages]")!;
    const halfWidth = (map.clientWidth * k) / 2;
    const halfHeight = (map.clientHeight * k) / 2;
    guides.forEach((g, i) => {
      const side = i === 0 || i === 3 ? -1 : 1;
      const edge = (i < 2 ? -1 : 1) * (halfHeight - 46 * k);
      g.start =
        "M" +
        side * (halfWidth - 14 * k) +
        " " +
        edge +
        " H" +
        side * (halfWidth - 78 * k);
    });
    // Supersample the bevels, but keep the maximum pixel budget finite.
    const ratio =
      Math.min(
        Math.max(2, Math.min(2.5, devicePixelRatio)),
        2400 / Math.max(w, h),
        Math.sqrt(2350000 / (w * h)),
      ) * (playing ? quality : 1);
    const width = Math.round(w * ratio),
      height = Math.round(h * ratio);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    wake();
  }
  function init() {
    initialized = true;
    try {
      gl = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (gl && !gl.isContextLost()) scene = createSculpture(gl);
    } catch (error) {
      console.warn("3D недоступно, используется резервное изображение.", error);
    }
    wake();
  }
  function lost(e: Event) {
    e.preventDefault();
    scene = undefined;
    wake();
  }
  function visibility() {
    stop();
    if (!visible || document.hidden) return;
    if (!initialized) init();
    wake();
  }
  const intersection = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target !== host) continue;
      visible = entry.isIntersecting;
      visibility();
    }
  });
  const observer = new ResizeObserver(resize);
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", init);

  function down(e: PointerEvent) {
    if (!host || e.button !== 0) return;
    if (
      drag &&
      full &&
      e.pointerType === "touch" &&
      e.pointerId !== drag.id &&
      !pinch
    ) {
      host.setPointerCapture(e.pointerId);
      pinch = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        span: Math.max(1, Math.hypot(drag.x - e.clientX, drag.y - e.clientY)),
        initial: targetZoom,
      };
      vx = vy = 0;
      return;
    }
    if (drag || !e.isPrimary) return;
    host.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      time: e.timeStamp,
      moved: false,
    };
    vx = vy = hoverX = hoverY = 0;
    reset = null;
  }
  function move(e: PointerEvent) {
    if (!host) return;
    if (!drag) {
      if (playing && !reduced && e.pointerType === "mouse" && !reset) {
        const rect = host.getBoundingClientRect();
        hoverY = ((e.clientX - rect.left) / rect.width - 0.5) * 0.44;
        hoverX = ((e.clientY - rect.top) / rect.height - 0.5) * 0.34;
        wake();
      }
      return;
    }
    if (pinch) {
      if (e.pointerId === drag.id) {
        drag.x = e.clientX;
        drag.y = e.clientY;
      } else if (e.pointerId === pinch.id) {
        pinch.x = e.clientX;
        pinch.y = e.clientY;
      } else return;
      zoomTo(
        (pinch.initial * Math.hypot(pinch.x - drag.x, pinch.y - drag.y)) /
          pinch.span,
      );
      return;
    }
    if (e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6)
      return;
    drag.moved = true;
    const rate = 4.5 / Math.min(host.clientWidth, host.clientHeight) / zoom;
    const dx = (e.clientY - drag.y) * rate;
    const dy = (e.clientX - drag.x) * rate;
    if (!dx && !dy) return;
    x = wrap(x + dx);
    y = wrap(y + dy);
    const dt = Math.max(0.009, (e.timeStamp - drag.time) * 0.001);
    if (!reduced && playing) {
      vx = 0.45 * vx + 0.55 * limit(dx / dt, 4.2);
      vy = 0.45 * vy + 0.55 * limit(dy / dt, 4.2);
    }
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.time = e.timeStamp;
    onMove(true);
    wake();
  }
  function revealCaption() {
    if (!host || full) return;
    const figure = host.parentElement?.parentElement;
    if (figure && figure.getBoundingClientRect().bottom > window.innerHeight) {
      figure.scrollIntoView({
        block: "nearest",
        behavior: reduced ? "instant" : "smooth",
      });
    }
  }
  function inspect(next: number) {
    onPause();
    chooseStage(next);
    revealCaption();
  }
  function pick(e: PointerEvent) {
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const u = (e.clientX - rect.left) / rect.width,
      v = (e.clientY - rect.top) / rect.height;
    if (u <= 0 || v <= 0 || u >= 1 || v >= 1) return;
    const unit = Math.min(rect.width, rect.height) / 2;
    const dx = (u - 0.5) * rect.width,
      dy = (v - 0.5) * rect.height;
    // The projected dots have a larger touch target. Elsewhere, select a
    // surface by depth in WebGL or use the nearest marker on the poster.
    const distances = points.map(([a, b]) =>
      Math.hypot(dx - unit * a, dy - unit * b),
    );
    const distance = Math.min(...distances);
    if (
      (!scene && distance < unit * 0.43) ||
      (host.parentElement?.dataset.exploring !== "true" && distance < 22)
    ) {
      inspect(distances.indexOf(distance));
      return;
    }
    const hit = scene?.pick(u, v) ?? -1;
    if (hit >= 0) inspect(hit);
  }
  function up(e: PointerEvent) {
    if (pinch && (pinch.id === e.pointerId || drag?.id === e.pointerId)) {
      pinch = null;
      drag = null;
      wake();
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    if (
      !drag.moved &&
      e.type === "pointerup" &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6
    )
      pick(e);
    if (e.type === "pointercancel" || e.timeStamp - drag.time > 85) vx = vy = 0;
    drag = null;
    wake();
  }
  function leave() {
    hoverX = hoverY = 0;
    wake();
  }
  function zoomTo(next: number) {
    if (!full) return;
    targetZoom = Math.max(1, Math.min(maxZoom, Math.round(next * 1000) / 1000));
    onZoom(targetZoom);
    wake();
  }
  function wheel(e: WheelEvent) {
    if (!full || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    zoomTo(targetZoom - limit(e.deltaY * 0.0025, 0.2));
  }
  function home() {
    zoomTo(1);
    reset = { x, y, progress: 0 };
    vx = vy = hoverX = hoverY = 0;
    onMove(false);
    wake();
  }
  function key(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (full && ["+", "=", "-"].includes(e.key)) {
      e.preventDefault();
      zoomTo(targetZoom + (e.key === "-" ? -0.25 : 0.25));
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      home();
      return;
    }
    const horizontal =
      Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
    const vertical =
      Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
    if (!horizontal && !vertical) return;
    e.preventDefault();
    reset = null;
    vx = vy = 0;
    x = wrap(x + (vertical * Math.PI) / 12);
    y = wrap(y + ((horizontal + (scene ? 0 : vertical)) * Math.PI) / 12);
    onMove(true);
    wake();
  }
  function detach() {
    stop();
    intersection.disconnect();
    observer.disconnect();
    visible = false;
    drag = pinch = null;
    hoverX = hoverY = 0;
    if (!host) return;
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerleave", leave);
    host.removeEventListener("pointerup", up);
    host.removeEventListener("pointercancel", up);
    host.removeEventListener("lostpointercapture", up);
    host.removeEventListener("keydown", key);
    host.removeEventListener("wheel", wheel);
    delete host.dataset.engine;
    canvas.remove();
    host = null;
    guides = [];
  }

  return {
    mount(container: HTMLDivElement) {
      detach();
      host = container;
      guides = Array.from(
        host.parentElement!.querySelectorAll<SVGGElement>("[data-leader]"),
        (node) => ({
          path: node.querySelector("path")!,
          dot: node.querySelector("circle")!,
          start: "",
        }),
      );
      full = !!host.closest("dialog");
      if (!full) {
        zoom = targetZoom = 1;
        onZoom(1);
      }
      quality = 1;
      slowFrames = 0;
      host.appendChild(canvas);
      host.addEventListener("pointerdown", down);
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", leave);
      host.addEventListener("pointerup", up);
      host.addEventListener("pointercancel", up);
      host.addEventListener("lostpointercapture", up);
      host.addEventListener("keydown", key);
      if (full) host.addEventListener("wheel", wheel, { passive: false });
      observer.observe(host);
      intersection.observe(host);
      resize();
    },
    motion(run: boolean, minimal: boolean) {
      const changed = playing !== run;
      playing = run;
      if (changed) resize();
      reduced = minimal;
      if (!run || minimal) {
        vx = vy = hoverX = hoverY = 0;
      }
      wake();
    },
    select(index: number) {
      if (target[index] === 1) return;
      fallback = posterMarkers(index);
      if (playing) chooseStage(0);
      start = weights;
      target = channel(index);
      progress = visible && !reduced ? 0 : 1;
      if (progress === 1) weights = target;
      wake();
    },
    home,
    zoomTo,
    inspect,
    dispose() {
      detach();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", init);
      document.removeEventListener("visibilitychange", visibility);
      scene?.dispose();
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
