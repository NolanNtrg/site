import * as T from "three";
import { collection, projects, sectorAngle } from "./collection";
import { paginate } from "./reading";
import copy from "./locales/fr.json";

const paper = {
  wave: "#ffad68",
  bloom: "#ffbebe",
  night: "#aec7ff",
  loop: "#dce999",
  grain: "#f4e3ba",
};

const size = 1536;
const radius = size / 2;
const hole = 18;
const linkRadii = [430, 245];

export function label(index: number, reverse: boolean) {
  const entry = collection[index];
  const project = projects[entry.project];
  const sections = reverse
    ? [
        { title: copy.stack, text: project.stack },
        { title: copy.resources, text: "" },
        { title: copy.sleeve, text: entry.title + " · " + entry.artist },
      ]
    : [
        { title: project.title, text: project.project },
        { title: copy.details, text: project.details },
        { title: copy.journal, text: project.journal },
      ];
  return {
    sections,
    side: reverse ? copy.reverse : copy.front,
    links: reverse ? project.links : [],
    color: paper[entry.project],
  };
}

function circle(c: CanvasRenderingContext2D, r: number, color: string, width = 0) {
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}

function grooves(c: CanvasRenderingContext2D) {
  const gloss = c.createConicGradient(-0.49, 0, 0);
  for (let i = 0; i < 2; i++) {
    for (const [stop, color] of [
      [0, "#111114"],
      [0.14, "#2c2d30"],
      [0.22, "#616164"],
      [0.27, "#48494b"],
      [0.41, "#19191b"],
      [0.68, "#09090a"],
      [0.86, "#181819"],
      [1, "#111114"],
    ] as const)
      gloss.addColorStop((i + stop) / 2, color);
  }
  c.fillStyle = gloss;
  c.fillRect(-radius, -radius, size, size);
  for (let r = 157; r < 757; r += 5) circle(c, r, "#0007", 2);
  for (const r of [172, 320, 486, 593, 736, 759]) {
    circle(c, r, "#070709", 6);
    circle(c, r + 4, "#ffffff30", 1.5);
  }
  circle(c, 766, "#111", 4);
}

// Each glyph follows the tangent to its groove. Keep the whole line within one sector.
function arcText(c: CanvasRenderingContext2D, text: string, r: number, span = 1.77) {
  const glyphs = Array.from(text, (letter) => ({ letter, width: c.measureText(letter).width }));
  const width = glyphs.reduce((sum, glyph) => sum + glyph.width, 0);
  const scale = Math.min(1, (span * r) / width);
  c.save();
  c.rotate((-width * scale) / (2 * r));
  for (const glyph of glyphs) {
    const half = (glyph.width * scale) / (2 * r);
    c.rotate(half);
    c.save();
    c.translate(0, -r);
    c.scale(scale, scale);
    c.fillText(glyph.letter, 0, 0);
    c.restore();
    c.rotate(half);
  }
  c.restore();
}

function description(c: CanvasRenderingContext2D, text: string) {
  const radii = [466, 391, 316, 241];
  c.font = '510 65px "Inter Variable", sans-serif';
  const [lines, more] = paginate(
    text,
    radii.map((r) => r * 1.69),
    (s) => c.measureText(s).width,
  );
  lines.forEach((line, i) =>
    arcText(c, line + (more && i === lines.length - 1 ? "…" : ""), radii[i]),
  );
}

function imprint(c: CanvasRenderingContext2D, index: number, reverse: boolean) {
  const info = label(index, reverse);
  c.textAlign = "center";
  c.textBaseline = "middle";
  info.sections.forEach(({ title, text }, i) => {
    c.save();
    c.rotate(i * sectorAngle);
    c.strokeStyle = info.color;
    c.lineWidth = 5;
    c.beginPath();
    c.arc(0, 0, 725, -Math.PI / 2 - 0.94, -Math.PI / 2 + 0.94);
    c.stroke();
    c.fillStyle = info.color;
    c.font = '680 39px "Inter Variable", sans-serif';
    c.letterSpacing = "4px";
    arcText(c, "0" + (i + 1) + (i === 0 ? "  /  " + copy.demo.toUpperCase() : ""), 668);
    c.fillStyle = "#fff";
    c.font = '730 106px "Inter Variable", sans-serif';
    c.letterSpacing = "-4px";
    arcText(c, title, 574);
    c.letterSpacing = "0px";
    if (text) description(c, text.split("\n", 1)[0]);
    else
      info.links.forEach((link, j) => {
        const r = linkRadii[j];
        c.font = '610 65px "Inter Variable", sans-serif';
        arcText(c, link.title + " ↗", r);
        c.beginPath();
        const sweep = Math.min(0.87, c.measureText(link.title + " ↗").width / (2 * r));
        c.arc(0, 0, r - 47, -Math.PI / 2 - sweep, -Math.PI / 2 + sweep);
        c.stroke();
      });
    c.rotate(sectorAngle / 2);
    c.fillStyle = "#ffffff66";
    c.fillRect(-1, -708, 2, 501);
    c.fillStyle = info.color;
    c.fillRect(-5, -727, 10, 26);
    c.restore();
  });
  circle(c, 158, "#080809");
  circle(c, 147, info.color);
  circle(c, 133, "#19191a77", 2);
  circle(c, 126, "#19191a55", 1);
  circle(c, hole + 4, "#141415");
  c.globalCompositeOperation = "destination-out";
  circle(c, hole, "#000");
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "#151516";
  c.font = '790 43px "Inter Variable", sans-serif';
  arcText(c, info.side.toUpperCase(), 89, 2.4);
  c.rotate(Math.PI);
  c.font = '680 35px "Inter Variable", sans-serif';
  arcText(c, "№ " + String(index + 1).padStart(2, "0"), 88);
}

function prepare(canvas: HTMLCanvasElement) {
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  c.translate(radius, radius);
  return c;
}

export function printRecord(
  canvas: HTMLCanvasElement,
  index: number,
  reverse: boolean,
  reading: boolean,
) {
  const c = prepare(canvas);
  grooves(c);
  if (!reading) imprint(c, index, reverse);
}

export const linkPaths = linkRadii.map((r) => {
  const x = r * Math.sin(0.9),
    y = -r * Math.cos(0.9);
  return "M " + -x + " " + y + " A " + r + " " + r + " 0 0 1 " + x + " " + y;
});

export function createRecord(order: number) {
  const group = new T.Group();
  const surface = new T.RingGeometry(hole / size, 0.5, 192);
  const thickness = 0.012;
  const vinyl = document.createElement("canvas");
  grooves(prepare(vinyl));
  const shine = new T.CanvasTexture(vinyl);
  shine.center.set(0.5, 0.5);
  shine.colorSpace = T.SRGBColorSpace;
  const sides = [false, true].map((reverse) => {
    const canvas = document.createElement("canvas");
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.minFilter = T.LinearMipmapNearestFilter;
    map.anisotropy = 4;
    // Keep the print legible independently of the gloss on the vinyl.
    const base = new T.Mesh(
      surface,
      new T.MeshPhongMaterial({ map: shine, transparent: true, specular: 0x282828, shininess: 32 }),
    );
    const print = new T.Mesh(
      surface,
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    for (const mesh of [base, print]) {
      mesh.rotation.y = reverse ? Math.PI : 0;
      mesh.position.z = ((reverse ? -1 : 1) * thickness) / 2;
      group.add(mesh);
    }
    base.castShadow = true;
    base.receiveShadow = true;
    base.renderOrder = order;
    print.renderOrder = order + 0.5;
    return { map, canvas, reverse, print };
  });
  const rim = new T.CylinderGeometry(0.5, 0.5, thickness, 192, 1, true);
  const edge = new T.Mesh(
    rim,
    new T.MeshStandardMaterial({ color: 0x222225, roughness: 0.31, transparent: true }),
  );
  edge.rotation.x = Math.PI / 2;
  edge.renderOrder = order;
  group.add(edge);
  let current = -1;
  return {
    group,
    setInk(opacity: number) {
      for (const { print } of sides) print.material.opacity = opacity;
    },
    show(index: number) {
      if (current === index) return;
      for (const { map, canvas, reverse } of sides) {
        imprint(prepare(canvas), index, reverse);
        map.needsUpdate = true;
      }
      current = index;
    },
    dispose() {
      shine.dispose();
      sides.forEach(({ map }) => map.dispose());
      surface.dispose();
      rim.dispose();
    },
  };
}
