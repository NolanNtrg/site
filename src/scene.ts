import * as T from "three";
import { levels, shelfDepth } from "./shelves";
import { createRecord } from "./record";
import { readingFrame, stackedControls } from "./reading";
import { createDeck } from "./deck";
import { clamp, collection, initialView, sectorAngle } from "./collection";

export function advanceRecord(
  { pull, turn, spin }: { pull: number; turn: number; spin: number },
  { extracted, flipped, step }: Pick<typeof initialView, "extracted" | "flipped" | "step">,
  dt: number,
) {
  if (dt === Infinity) return { pull: Number(extracted), turn: Number(flipped), spin: step };
  if (!extracted) {
    // Keep the visible side and section until the sleeve hides the record.
    if (turn > 0 && turn < 1) turn = clamp(turn + (turn < 0.5 ? -dt : dt) / 1020);
    else pull = clamp(pull - dt / 2350);
    return pull === 0 ? { pull, turn: 0, spin: 0 } : { pull, turn, spin };
  }
  pull = clamp(pull + dt / 2350);
  if (pull === 1) turn = clamp(turn + (flipped ? dt : -dt) / 1020);
  spin = !Number.isInteger(step) ? step : T.MathUtils.lerp(spin, step, 0.24);
  if (Math.abs(spin - step) < 0.002) spin = step;
  return { pull, turn, spin };
}

export function mount(
  canvas: HTMLCanvasElement,
  dial: HTMLDivElement,
  select: (i: number) => void,
  zoomBy: (delta: number) => void,
  toggle: () => void,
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
    parent: T.Object3D,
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
    face: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;
    cast: ReturnType<typeof shadow>;
    preview?: T.Mesh;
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
      let preview: T.Mesh | undefined;
      if (slot.disc) {
        preview = sheet(
          sleeve,
          0.345,
          0.5,
          0.01,
          0.982,
          0.982,
          new T.MeshBasicMaterial({ map: disc, alphaTest: 0.5 }),
        );
        targets.set(preview, covers.length);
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
      body.position.z = body.scale.z / 2 - faceDepth;
      cover.add(body);
      cover.position.set(0, 0.5, faceDepth);
      sleeve.add(cover);
      targets.set(cover, covers.length);
      const shade = sheet(outer ?? cover, 0, 0, 0, 1, 1, veil.clone());
      shade.material.depthTest = true;
      shade.renderOrder = 2.75;
      const cast = shadow(cover, 0, -0.025, -0.002, 1, 1, 0.38, 0.035);
      cast.renderOrder = 4;
      cast.material.depthTest = false;
      covers.push({
        face: cover,
        cast,
        yaw: parent.rotation.y,
        outer,
        preview,
        shade,
        emphasis: 0,
      });
    }
  }
  const curtain = sheet(camera, 0, 0, -0.1, 10, 10, veil);
  curtain.renderOrder = 1;
  const deck = createDeck(renderer);
  const deckCenter = new T.Vector3();
  shadow(deck.plinth, 0, -0.224, 0, 1.42, 1.1, 0.42, 0.08).rotation.x = -Math.PI / 2;
  shadow(deck.plinth, 0, -0.223, 0, 1.38, 1.04, 0.34, 0.035).rotation.x = -Math.PI / 2;
  const record = createRecord(3);
  const vinyl = record.group;
  scene.add(deck.group, vinyl);
  renderer.shadowMap.enabled = true;
  const { lerp, smoothstep, smootherstep } = T.MathUtils;
  const orientation = new T.Quaternion(),
    faceRotation = new T.Quaternion();
  const staging = new T.Vector3(),
    aim = new T.Vector3();
  const projected = new T.Vector3();
  const homeYaw = T.MathUtils.degToRad(36),
    homePitch = T.MathUtils.degToRad(7.5);
  const home = new T.Vector3(1.65, -0.23, 0.445);
  const center = home.clone(),
    target = new T.Vector3();
  let extracted = false,
    reading = false,
    closeup = 0,
    flipped = false,
    pull = 0,
    turn = 0,
    previousTime = 0,
    step = 0,
    spin = 0,
    zoom = 0,
    index = 0,
    intro = 1,
    previewDistance = 8,
    distance = 8,
    focus = 3,
    endDistance = 0,
    frame = 0,
    progress = 0,
    yaw = homeYaw;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let disposed = false;
  function render() {
    if (!disposed) renderer.render(scene, camera);
  }
  function move() {
    const now = performance.now();
    const dt = reduced.matches ? Infinity : frame ? Math.min(90, now - previousTime) : 0;
    previousTime = now;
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
        : T.MathUtils.clamp(targetOpacity, current - dt / duration, current + dt / duration);
      outer.material.opacity = opacity;
      if (opacity !== targetOpacity) fading = true;
      if (targetOpacity === 1) speed *= T.MathUtils.smoothstep(opacity, 0.5, 1);
    });
    progress = T.MathUtils.lerp(progress, zoom, speed);
    if (Math.abs(progress - zoom) < 0.0001) progress = zoom;
    veil.opacity = 0.88 * progress ** 4;
    covers.forEach((record, i) => {
      const { face, outer, shade, preview, cast } = record;
      const active = i === index && zoom > 0;
      face.position.x = 0;
      face.material.depthTest = true;
      // Finish revealing the sleeve before blending the record back into the shelf.
      if (active) record.emphasis = 1;
      else if (!outer || outer.material.opacity === 1) {
        record.emphasis *= 1 - speed;
        if (record.emphasis < 0.001) record.emphasis = 0;
        else fading = true;
      }
      face.renderOrder = active ? 5 : record.emphasis > 0 ? 2 : 0;
      cast.visible = active;
      cast.material.depthTest = false;
      cast.material.opacity = 0.38 * progress * record.emphasis;
      if (preview) {
        preview.visible = !active || progress < 1;
        preview.position.x = 0.345 * (1 - progress * record.emphasis);
      }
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

    const moving =
      progress !== zoom || center.distanceTo(target) > 0.0001 || Math.abs(heading - yaw) > 0.0001;
    // Clear the shelf upright, travel over the cabinet, then descend onto the spindle.
    if (!extracted || !moving)
      ({ pull, turn, spin } = advanceRecord(
        { pull, turn, spin },
        { extracted, flipped, step },
        dt,
      ));
    const readTarget = Number(reading && pull === 1 && turn === Number(flipped));
    closeup = T.MathUtils.clamp(closeup + ((readTarget ? 1 : -1) * dt) / 550, 0, 1);
    const detail = smootherstep(closeup, 0, 1);
    record.setInk(1 - smoothstep(detail, 0.1, 0.75));
    const slide = smootherstep(pull, 0, 0.29);
    const side = selected.yaw > 0;
    const clear = smootherstep(pull, side ? 0.22 : 0.12, 0.53);
    const travel = smootherstep(pull, 0.31, 0.85);
    const settle = smootherstep(pull, 0.68, 0.95);
    const flip = smootherstep(turn, 0.16, 0.84);
    const raise = smoothstep(Math.min(turn, 1 - turn), 0.04, 0.42);
    veil.opacity *= 1 - smoothstep(pull, 0.13, 0.42);
    vinyl.visible = deck.group.visible = pull > 0;
    deck.light.intensity = 1.05 * travel;
    sun.intensity = 1.95 - 1.15 * travel;
    if (pull > 0) {
      record.show(index);
      const sleeve = selected.face;
      const release = slide * (1 - clear);
      // On the left wall local right points toward the corner. Move the
      // sleeve farther left to keep the record clear of the back wall.
      sleeve.position.x = -(side ? 0.86 : 0.49) * release;
      sleeve.position.z += release * 0.16 - (selected.outer ? 0 : 0.18 * clear);
      sleeve.material.depthTest = slide === 1;
      selected.cast.material.depthTest = slide === 1;
      selected.cast.material.opacity = 0.38 * (1 - clear);
      // The record and the deck share the shelf's world coordinates.
      staging.copy(target);
      staging.x += side
        ? 0.12 * slide + 1.12 * smootherstep(pull, 0.21, 0.49)
        : 0.6 * slide + 0.38 * clear;
      staging.z += side
        ? -0.235 * slide + 1.67 * smootherstep(pull, 0.29, 0.56)
        : 0.12 * slide + 2.03 * clear;
      staging.y += 0.03 * slide + 0.07 * clear;
      vinyl.position.copy(staging).lerp(deck.group.position, travel);
      vinyl.position.y +=
        travel * (0.47 * (1 - settle) + 0.57 * raise) + 0.42 * Math.sin(Math.PI * travel);
      const flatten = smootherstep(pull, 0.32, 0.82);
      orientation.setFromEuler(
        new T.Euler(-lerp(lean, Math.PI / 2, flatten), selected.yaw * (1 - flatten), 0, "YXZ"),
      );
      faceRotation.setFromEuler(
        new T.Euler(
          0,
          Math.PI * flip,
          spin * sectorAngle * (turn > 0.5 ? -1 : 1) + 0.16 * Math.sin(Math.PI * flatten),
          "YXZ",
        ),
      );
      vinyl.quaternion.copy(orientation).multiply(faceRotation);
      // Leave space for the cartridge and lift the arm before turning the record over.
      const engage =
        smoothstep(pull, 0.92, 1) * (1 - smoothstep(Math.min(turn, 1 - turn), 0, 0.12));
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      deck.pose(engage * (1 - smoothstep(detail, 0, 0.45)));
      const view = smootherstep(pull, 0.21, 0.94);
      const panorama = Math.sin(view * Math.PI);
      const pitch = lerp(lean, 1.35, view) - 0.23 * panorama;
      const heading = selected.yaw * (1 - smootherstep(pull, 0.15, 0.67)) + 0.32 * panorama;
      // Pull back earlier on narrow screens so the record clears the edge of the frame.
      const narrow = smoothstep(1 / camera.aspect, 1, 1.8);
      aim.copy(target).lerp(vinyl.position, lerp(0.31 + 0.45 * narrow, 1, clear));
      if (side) aim.z += 0.25 * release * (1 - narrow);
      aim.addScaledVector(deckCenter, view);
      aim.y -= 0.57 * raise;
      const frame = readingFrame(w, h);
      const readDistance = h / (4 * frame.radius * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
      if (detail > 0) {
        aim.x = lerp(aim.x, deck.group.position.x, detail);
        aim.y = lerp(aim.y, deck.group.position.y + 0.006, detail);
        aim.z = lerp(
          aim.z,
          deck.group.position.z - 0.5 + (h / 2 - frame.top) / (2 * frame.radius),
          detail,
        );
      }
      camera.rotation.set(-lerp(pitch, Math.PI / 2, detail), heading, 0, "YXZ");
      camera.position
        .set(
          0,
          0,
          lerp(
            lerp(focus, endDistance, view) + panorama * 4.6 + raise * 0.46 + narrow * release * 1.6,
            readDistance,
            detail,
          ),
        )
        .applyQuaternion(camera.quaternion)
        .add(aim);
    }
    canvas.toggleAttribute("data-reading", detail > 0.95);
    const landed = closeup === 0 && pull === 1 && (turn === 0 || turn === 1);
    canvas.toggleAttribute("data-landed", landed);
    canvas.toggleAttribute("data-aligned", landed && spin === step && Number.isInteger(step));
    if (landed) {
      camera.updateMatrixWorld();
      projected.copy(deck.group.position).project(camera);
      const x = projected.x;
      dial.style.left = (x + 1) * 50 + "%";
      dial.style.top = (1 - projected.y) * 50 + "%";
      projected.copy(deck.group.position);
      projected.x += 0.5;
      projected.project(camera);
      dial.style.width = (projected.x - x) * canvas.clientWidth + "px";
    }
    if (
      fading ||
      moving ||
      closeup !== readTarget ||
      spin !== step ||
      pull !== Number(extracted) ||
      turn !== Number(flipped)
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
    const stacked = stackedControls(w, h);
    const room = h - (stacked ? 248 : h <= 540 ? 124 : 166);
    const diameter = deck.fit(w, Math.max(room, h * 0.48));
    endDistance = h / diameter / scale;
    deckCenter.copy(deck.plinth.position);
    if (stacked) deckCenter.z += (0.045 * h + 18) / diameter;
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
    const hit = ray.intersectObjects(pickables, false).find(({ object }) => object.visible)?.object;
    return hit ? (targets.get(hit) ?? -1) : -1;
  }
  let drag: { x: number; y: number; previous: number } | undefined;
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, previous: e.clientY };
  };
  canvas.onpointermove = (e) => {
    if (!drag) {
      canvas.style.cursor = extracted || hit(e) >= 0 ? "pointer" : "default";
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
    if (!extracted && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
      select(index + Math.sign(dx));
    else if (Math.hypot(dx, dy) < 8) {
      const i = hit(e);
      if (extracted || (zoom === 1 && i === index)) toggle();
      else if (i >= 0) select(i);
    }
  };
  return {
    reveal(value: number) {
      intro = value;
      if (!frame) move();
    },
    update(view: typeof initialView) {
      if (view.extracted && flipped !== view.flipped) spin -= Math.round(spin / 3) * 3;
      if (index !== view.index || view.zoom < 1) pull = turn = spin = closeup = 0;
      ({ index, zoom, extracted, flipped, step, reading } = view);
      if (!frame) move();
    },
    dispose() {
      disposed = true;
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      canvas.onpointerup = canvas.onpointerdown = canvas.onlostpointercapture = null;
      canvas.onpointermove = null;
      scene.traverse((m) => {
        if (m instanceof T.Mesh) m.material.dispose();
      });
      textures.forEach((t) => t.dispose());
      sleeveGeometry.dispose();
      record.dispose();
      deck.dispose();
      cube.dispose();
      plane.dispose();
      renderer.dispose();
    },
  };
}
