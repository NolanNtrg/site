import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Local origin is the centre of a seated record. One unit is its diameter.
export function createDeck(renderer: T.WebGLRenderer) {
  const group = new T.Group();
  group.position.set(6.7, -1.34, 2.35);
  const player = new T.Group();
  group.add(player);
  const enamel = new T.MeshStandardMaterial({ color: 0xe9e5db, roughness: 0.46 });
  const black = new T.MeshStandardMaterial({ color: 0x19191b, roughness: 0.58 });
  const rubber = new T.MeshStandardMaterial({ color: 0x0d0e10, roughness: 0.95 });
  const room = new RoomEnvironment();
  const generator = new T.PMREMGenerator(renderer);
  const reflections = generator.fromScene(room, 0.04);
  room.dispose();
  generator.dispose();
  const steel = new T.MeshStandardMaterial({
    color: 0xadaea9,
    envMap: reflections.texture,
    envMapIntensity: 0.16,
    metalness: 0.85,
    roughness: 0.29,
  });
  const chrome = new T.MeshStandardMaterial({
    color: 0xd9d8d2,
    envMap: reflections.texture,
    envMapIntensity: 0.17,
    metalness: 0.94,
    roughness: 0.16,
  });
  const amber = new T.MeshStandardMaterial({ color: 0xf36322, emissive: 0x642300 });
  const cylinder = new T.CylinderGeometry(1, 1, 1, 96);
  const geometries = new Set<T.BufferGeometry>();
  function part(
    parent: T.Group,
    geometry: T.BufferGeometry,
    material: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.set(x, y, z);
    geometries.add(geometry);
    parent.add(mesh);
    return mesh;
  }
  function block(
    parent: T.Group,
    material: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
  ) {
    return part(parent, new RoundedBoxGeometry(w, h, d, 3, r), material, x, y, z);
  }
  function round(
    parent: T.Group,
    material: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    const mesh = part(parent, cylinder, material, x, y, z);
    mesh.scale.set(r, h, r);
    return mesh;
  }
  const grain = makeWood();
  const table = new T.MeshStandardMaterial({ map: grain, roughness: 0.86 });
  block(group, table, 0, -0.32, 0, 4.6, 0.19, 3.98, 0.035);
  block(group, table, 0, -1.39, 0, 4.48, 2, 3.85, 0.02);
  for (const x of [-0.48, 0.68])
    for (const z of [-0.435, 0.435]) {
      round(player, rubber, x, -0.206, z, 0.069, 0.038);
      round(player, steel, x, -0.19, z, 0.07, 0.016);
    }
  block(player, black, 0.105, -0.176, 0, 1.435, 0.026, 1.105, 0.012);
  block(player, enamel, 0.105, -0.114, 0, 1.47, 0.11, 1.14, 0.024);
  round(player, rubber, 0, -0.053, 0, 0.529, 0.013);
  round(player, steel, 0, -0.035, 0, 0.524, 0.028);
  round(player, chrome, 0, -0.022, 0, 0.52, 0.004);
  round(player, rubber, 0, -0.013, 0, 0.51, 0.013);
  round(player, chrome, 0, 0.003, 0, 0.0105, 0.045);
  part(player, new T.SphereGeometry(0.0105, 32, 12), steel, 0, 0.025, 0).scale.y = 0.36;
  block(player, black, 0, -0.059, -0.543, 0.06, 0.004, 0.012, 0.002);
  block(player, amber, 0, -0.056, -0.543, 0.046, 0.003, 0.006, 0.001);
  // Pivot, counterweight, arm tube and cartridge.
  const x = 0.638,
    z = -0.323;
  round(player, black, x, -0.049, z, 0.105, 0.024);
  round(player, steel, x, -0.03, z, 0.096, 0.018);
  round(player, rubber, x, -0.008, z, 0.081, 0.029);
  round(player, chrome, x, 0.015, z, 0.054, 0.04);
  const arm = new T.Group();
  arm.position.set(x, 0.068, z);
  player.add(arm);
  round(arm, black, 0, 0, 0, 0.058, 0.078);
  round(arm, steel, 0, 0.04, 0, 0.048, 0.009);
  round(arm, black, 0, 0.046, 0, 0.031, 0.006);
  round(arm, chrome, 0, 0.051, 0, 0.012, 0.005);
  round(arm, chrome, 0, 0, 0.185, 0.0125, 0.7).rotation.x = Math.PI / 2;
  round(arm, black, 0, 0, -0.132, 0.049, 0.09).rotation.x = Math.PI / 2;
  for (const at of [-0.157, -0.151, -0.095])
    round(arm, steel, 0, 0, at, 0.0495, 0.003).rotation.x = Math.PI / 2;
  round(arm, black, 0, 0, 0.471, 0.016, 0.055).rotation.x = Math.PI / 2;
  block(arm, black, 0, -0.01, 0.533, 0.059, 0.033, 0.095, 0.006);
  block(arm, steel, 0.043, 0.004, 0.52, 0.067, 0.005, 0.012, 0.002);
  for (const dx of [-0.014, 0.014]) round(arm, chrome, dx, 0.007, 0.526, 0.005, 0.003);
  block(arm, amber, 0, -0.038, 0.546, 0.043, 0.024, 0.054, 0.004);
  round(arm, black, 0, -0.056, 0.543, 0.002, 0.012);
  const light = new T.DirectionalLight(0xfffaf3, 1.55);
  light.position.set(-1.45, 3, -1.05);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, {
    left: -1.22,
    right: 1.22,
    top: 1.22,
    bottom: -1.22,
    near: 0.5,
    far: 6,
  });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.normalBias = 0.0015;
  light.shadow.bias = -0.00015;
  light.shadow.radius = 8;
  group.add(light, light.target);
  return {
    group,
    player,
    light,
    pose(engage: number) {
      arm.rotation.order = "YXZ";
      arm.rotation.y = 0.035 - 0.39 * engage;
      arm.rotation.x = -0.09 * Math.sin(Math.PI * engage) - 0.02 * (1 - engage);
    },
    dispose() {
      geometries.forEach((geometry) => geometry.dispose());
      grain.dispose();
      light.dispose();
      reflections.dispose();
    },
  };
}

function makeWood() {
  const el = document.createElement("canvas");
  el.width = el.height = 2048;
  const c = el.getContext("2d")!;
  c.fillStyle = "#d6b995";
  c.fillRect(0, 0, 2048, 2048);
  const random = T.MathUtils.seededRandom;
  random(11);
  for (let i = 0; i < 15000; i++) {
    const x = random() * 2300 - 500,
      y = random() * 2048;
    const amplitude = 1 + 3 * Math.sin(y / 140);
    c.beginPath();
    c.moveTo(x, y);
    for (let j = 0; j < 20; j++) {
      const u = x + j * 32;
      c.lineTo(u, y + amplitude * Math.sin(u / 123 + y / 260) + random() * 1.8);
    }
    c.lineWidth = 0.3 + random() ** 3 * 3;
    c.strokeStyle = random() < 0.45 ? "#fff6dc12" : "#81572c0c";
    c.stroke();
  }
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
