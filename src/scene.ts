import * as T from "three";
import { levels, shelfDepth } from "./shelves";
import { collection } from "./collection";

export function mount(
  canvas: HTMLCanvasElement,
  select: (i: number) => void,
  zoomBy: (delta: number) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(24, 1, 0.05, 60);
  const textures: T.Texture[] = [];
  const cube = new T.BoxGeometry(),
    plane = new T.PlaneGeometry();
  // Project the artwork straight through the sleeve so each side follows its nearest edge.
  const sleeveGeometry = new T.BoxGeometry();
  const { position, uv } = sleeveGeometry.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) + 0.5, position.getY(i) + 0.5);
  }
  function box(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) {
    const mesh = new T.Mesh(cube, new T.MeshStandardMaterial({ color }));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  function sheet(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    material: T.Material,
  ) {
    const mesh = new T.Mesh(plane, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, 1);
    parent.add(mesh);
    return mesh;
  }
  function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    draw(el.getContext("2d")!);
    const map = new T.CanvasTexture(el);
    map.colorSpace = T.SRGBColorSpace;
    textures.push(map);
    return map;
  }
  const shades = new Map<string, T.Texture>();
  function shadow(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    opacity: number,
    blur = 0.09,
  ) {
    const key = [w, h, blur].join(":");
    let map = shades.get(key);
    const padding = 3 * blur;
    const width = w + 2 * padding,
      height = h + 2 * padding;
    if (!map) {
      const density = 160;
      map = texture(Math.ceil(width * density), Math.ceil(height * density), (c) => {
        c.filter = "blur(" + blur * density + "px)";
        c.fillStyle = "#321e0c";
        c.fillRect(padding * density, padding * density, w * density, h * density);
      });
      shades.set(key, map);
    }
    return sheet(
      parent,
      x,
      y,
      z,
      width,
      height,
      new T.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false }),
    );
  }
  const disc = texture(1024, 1024, (c) => {
    const g = c.createConicGradient(0, 512, 512);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 4 === 1 ? "#575454" : "#0e0d0e");
    c.fillStyle = g;
    c.beginPath();
    c.arc(512, 512, 511, 0, Math.PI * 2);
    c.fill();
    for (let r = 180; r < 509; r += 3) {
      c.strokeStyle = r % 60 === 0 ? "#000" : "#0006";
      c.beginPath();
      c.arc(512, 512, r, 0, Math.PI * 2);
      c.stroke();
    }
  });
  scene.add(new T.HemisphereLight(0xfffaf4, 0xe7dcd1, 1.65));
  const sun = new T.DirectionalLight(0xfff9ef, 1.95);
  sun.position.set(3, 7, 5);
  scene.add(sun, camera);
  const white = "#fffdf8";
  const left = new T.Group(),
    back = new T.Group();
  left.rotation.y = Math.PI / 2;
  scene.add(left, back);
  function wall(parent: T.Group, direction: number, colors: string[]) {
    const map = texture(2048, 8, (c) => {
      const g = c.createLinearGradient(0, 0, 2048, 0);
      const stops = [0, 0.006, 0.035, 0.15, 1];
      colors.forEach((color, i) => g.addColorStop(direction > 0 ? stops[i] : 1 - stops[i], color));
      c.fillStyle = g;
      c.fillRect(0, 0, 2048, 8);
    });
    sheet(parent, direction * 18, 0, 0, 36, 64, new T.MeshBasicMaterial({ map }));
  }
  wall(left, -1, ["#c5baaa", "#d7cebf", "#e1dacf", "#ede8df", "#e4dace"]);
  wall(back, 1, ["#d7cdbf", "#e8e1d6", "#f4efe6", "#f6f3eb", "#e7dfd2"]);

  const railMap = texture(64, 100, (c) => {
    c.fillStyle = "#edeae3";
    c.fillRect(0, 0, 64, 100);
    c.fillStyle = "#787169";
    c.fillRect(25, 27, 14, 46);
    c.fillStyle = "#514b43";
    c.fillRect(25, 27, 14, 9);
  });
  railMap.wrapT = T.RepeatWrapping;
  function rail(parent: T.Group, x: number, top: number) {
    const height = top - levels[levels.length - 1].y + 0.72,
      y = top - height / 2;
    shadow(parent, x - 0.012, y, 0.003, 0.108, height, 0.19, 0.018);
    box(parent, x, y, 0.025, 0.066, height, 0.05, white);
    const map = railMap.clone();
    map.repeat.y = height / 0.105;
    textures.push(map);
    sheet(parent, x, y, 0.051, 0.064, height, new T.MeshBasicMaterial({ map }));
  }
  rail(left, -1.47, levels[0].y + 0.71);
  rail(back, 0.36, levels[0].y + 0.71);
  function plankShadow(parent: T.Group, x: number, width: number, y: number) {
    shadow(parent, x - 0.07, y - 0.25, 0.005, width, 0.54, 0.13, 0.14);
    shadow(parent, x - 0.03, y - 0.12, 0.006, width, 0.29, 0.19, 0.054);
    shadow(parent, x, y - 0.05, 0.007, width, 0.14, 0.26, 0.03);
  }
  function bracket(parent: T.Group, x: number, y: number) {
    box(parent, x, y - 0.07, 0.26, 0.055, 0.062, 0.5, "#f5f2ea");
    box(parent, x, y - 0.13, 0.08, 0.056, 0.18, 0.07, white);
    box(parent, x, y - 0.14, 0.2, 0.043, 0.045, 0.27, white).rotation.x = -0.45;
  }
  const targets = new Map<T.Object3D, number>();
  const loader = new T.TextureLoader();
  function artwork(url: string) {
    const map = loader.load(url, render);
    textures.push(map);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    return new T.MeshBasicMaterial({ map, transparent: true });
  }
  const veil = new T.MeshBasicMaterial({
    color: 0xeeeae3,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    depthTest: false,
  });
  const covers: {
    shade: T.Mesh<T.PlaneGeometry, T.Material>;
    emphasis: number;
    face: T.Mesh;
    yaw: number;
    outer?: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;
  }[] = [];
  const lean = T.MathUtils.degToRad(5);
  const foot = 0.052 + Math.sin(lean);
  const thickness = 0.08;
  const faceDepth = 0.048;
  for (const [row, { length, y, slots }] of levels.entries()) {
    const surface = y - 0.5;
    const base = surface - thickness / 2;
    box(back, length / 2, base, shelfDepth / 2, length, thickness, shelfDepth, white);
    shadow(back, length / 2, surface + 0.001, 0.08, length - 0.28, 0.32, 0.19, 0.13).rotation.x =
      -Math.PI / 2;
    shadow(
      left,
      -shelfDepth / 2,
      surface + 0.001,
      0.08,
      shelfDepth - 0.28,
      0.32,
      0.17,
      0.13,
    ).rotation.x = -Math.PI / 2;
    plankShadow(back, length / 2, length, base);
    plankShadow(left, -shelfDepth / 2, shelfDepth, base);
    if (row !== 1) rail(back, length - 0.2, y + 0.71);
    bracket(left, -1.47, base);
    bracket(back, 0.36, base);
    bracket(back, levels[0].length - 0.2, base);
    if (row === 2) bracket(back, length - 0.2, base);
    for (const slot of slots) {
      const parent = slot.wall === "left" ? left : back;
      const x = slot.x;
      const sleeve = new T.Group();
      sleeve.position.set(x, surface, foot);
      sleeve.rotation.x = -lean;
      parent.add(sleeve);
      if (slot.disc) {
        const record = sheet(
          sleeve,
          0.345,
          0.5,
          0.01,
          0.982,
          0.982,
          new T.MeshBasicMaterial({ map: disc, alphaTest: 0.5 }),
        );
        targets.set(record, covers.length);
      }
      shadow(parent, x - 0.045, y - 0.055, 0.056, 1, 1, 0.28);
      shadow(parent, x - 0.018, y - 0.022, 0.057, 1, 1, 0.22, 0.04);
      shadow(parent, x, surface + 0.002, foot + 0.02, 1, 0.075, 0.34, 0.027).rotation.x =
        -Math.PI / 2;
      const entry = collection[covers.length];
      const outer = entry.sleeve ? new T.Mesh(plane, artwork(entry.sleeve)) : undefined;
      if (outer) {
        outer.material.depthWrite = false;
        // Render order layers the artwork without exposing its edges at oblique angles.
        outer.position.set(0, 0.5, faceDepth);
        sleeve.add(outer);
      }
      const cover = new T.Mesh(plane, artwork(entry.cover));
      const body = new T.Mesh(
        sleeveGeometry,
        new T.MeshStandardMaterial({ map: outer?.material.map ?? cover.material.map }),
      );
      body.scale.z = 0.047;
      body.position.set(0, 0.5, body.scale.z / 2);
      sleeve.add(body);
      cover.position.set(0, 0.5, faceDepth);
      sleeve.add(cover);
      targets.set(cover, covers.length);
      const shade = sheet(outer ?? cover, 0, 0, 0, 1, 1, veil.clone());
      shade.material.depthTest = true;
      shade.renderOrder = 3;
      covers.push({ face: cover, yaw: parent.rotation.y, outer, shade, emphasis: 0 });
    }
  }
  const curtain = sheet(camera, 0, 0, -0.1, 10, 10, veil);
  curtain.renderOrder = 1;
  const homeYaw = T.MathUtils.degToRad(36),
    homePitch = T.MathUtils.degToRad(7.5);
  const home = new T.Vector3(1.65, -0.23, 0.445);
  const center = home.clone(),
    target = new T.Vector3();
  let zoom = 0,
    index = 0,
    intro = 1,
    previewDistance = 8,
    distance = 8,
    focus = 3,
    frame = 0,
    progress = 0,
    yaw = homeYaw;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function render() {
    renderer.render(scene, camera);
  }
  let lastMove = 0;
  function move() {
    const now = performance.now();
    const elapsed = frame ? now - lastMove : 0;
    lastMove = now;
    let fading = false;
    const selected = covers[index];
    // Keep the departing record in view until its sleeve is visible again.
    let speed = reduced.matches ? 1 : 0.16;
    covers.forEach(({ outer }, i) => {
      if (!outer) return;
      const targetOpacity = i === index ? 1 - zoom : 1;
      const current = outer.material.opacity;
      const duration = targetOpacity < current ? 240 : 160;
      const opacity = reduced.matches
        ? targetOpacity
        : T.MathUtils.clamp(
            targetOpacity,
            current - elapsed / duration,
            current + elapsed / duration,
          );
      outer.material.opacity = opacity;
      if (opacity !== targetOpacity) fading = true;
      if (targetOpacity === 1) speed *= T.MathUtils.smoothstep(opacity, 0.5, 1);
    });
    progress = T.MathUtils.lerp(progress, zoom, speed);
    if (Math.abs(progress - zoom) < 0.0001) progress = zoom;
    veil.opacity = 0.88 * progress ** 4;
    covers.forEach((record, i) => {
      const { face, outer, shade } = record;
      // Finish revealing the sleeve before blending the record back into the shelf.
      if (i === index && zoom > 0) record.emphasis = 1;
      else if (!outer || outer.material.opacity === 1) {
        record.emphasis *= 1 - speed;
        if (record.emphasis < 0.001) record.emphasis = 0;
        else fading = true;
      }
      face.renderOrder = record.emphasis > 0 ? 2 : 0;
      if (outer) outer.renderOrder = face.renderOrder + 0.5;
      face.position.z = faceDepth + (outer ? 0 : 0.18 * progress * record.emphasis);
      shade.material.opacity = veil.opacity * (1 - record.emphasis);
      shade.visible = record.emphasis > 0 && shade.material.opacity > 0;
    });
    selected.face.getWorldPosition(target);
    target.lerp(home, 1 - zoom);
    center.lerp(target, speed);
    const heading = T.MathUtils.lerp(homeYaw, selected.yaw, zoom);
    yaw = T.MathUtils.lerp(yaw, heading, speed);
    camera.rotation.set(-T.MathUtils.lerp(homePitch, lean, progress), yaw, 0, "YXZ");
    const overview = T.MathUtils.lerp(distance, previewDistance, intro);
    camera.position
      .set(0, 0, T.MathUtils.lerp(overview, focus, progress))
      .applyQuaternion(camera.quaternion)
      .add(center);
    // Frame the top row at the lower edge of the hero, then pull back to reveal all rows.
    camera.position.x -= 0.48 * intro;
    camera.position.y += intro * (levels[0].y + 0.71 - home.y + 0.104 * previewDistance);
    if (
      fading ||
      progress !== zoom ||
      center.distanceTo(target) > 0.0001 ||
      Math.abs(heading - yaw) > 0.0001
    )
      frame = requestAnimationFrame(move);
    else frame = 0;
    render();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const scale = 2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    previewDistance = Math.max(4.35, 3.85 / camera.aspect) / scale + 0.55;
    distance = Math.max(6.23, 4.72 / camera.aspect) / scale + 0.55;
    focus = Math.max(1.59, 1.28 / camera.aspect) / scale;
    if (!frame) move();
  }
  resize();
  window.addEventListener("resize", resize);
  const pickables = Array.from(targets.keys());
  function hit(e: PointerEvent) {
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / canvas.clientWidth) * 2 - 1,
        1 - (e.clientY / canvas.clientHeight) * 2,
      ),
      camera,
    );
    const hit = ray.intersectObjects(pickables)[0]?.object;
    return targets.get(hit) ?? -1;
  }
  let drag: { x: number; y: number; previous: number } | undefined;
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, previous: e.clientY };
  };
  canvas.onpointermove = (e) => {
    if (!drag) {
      canvas.style.cursor = hit(e) >= 0 ? "pointer" : "default";
      return;
    }
    if (intro === 0 && Math.abs(e.clientY - drag.y) > Math.abs(e.clientX - drag.x)) {
      zoomBy((drag.previous - e.clientY) / 220);
    }
    drag.previous = e.clientY;
  };
  canvas.onlostpointercapture = () => {
    drag = undefined;
  };
  canvas.onpointerup = (e) => {
    if (!drag) return;
    const dx = drag.x - e.clientX,
      dy = drag.y - e.clientY;
    drag = undefined;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) select(index + Math.sign(dx));
    else if (Math.hypot(dx, dy) < 8) {
      const i = hit(e);
      if (i >= 0) select(i);
    }
  };
  return {
    reveal(value: number) {
      intro = value;
      if (!frame) move();
    },
    update(z: number, i: number) {
      zoom = z;
      index = i;
      if (!frame) move();
    },
    dispose() {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      canvas.onpointerup = canvas.onpointerdown = canvas.onlostpointercapture = null;
      canvas.onpointermove = null;
      scene.traverse((m) => {
        if (m instanceof T.Mesh) m.material.dispose();
      });
      textures.forEach((t) => t.dispose());
      sleeveGeometry.dispose();
      cube.dispose();
      plane.dispose();
      renderer.dispose();
    },
  };
}
