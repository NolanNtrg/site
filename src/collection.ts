import { Effect, Schema } from "effect";
import albums from "./albums.json";
import copy from "./locales/fr.json";

const ProjectId = Schema.Literal("wave", "bloom", "night", "loop", "grain");
const Resource = Schema.Struct({
  title: Schema.NonEmptyTrimmedString,
  url: Schema.URL.pipe(Schema.filter((url) => url.protocol === "https:")),
});
const Project = Schema.Struct({
  title: Schema.NonEmptyTrimmedString,
  project: Schema.NonEmptyTrimmedString,
  journal: Schema.NonEmptyTrimmedString,
  details: Schema.NonEmptyTrimmedString,
  stack: Schema.NonEmptyTrimmedString,
  links: Schema.Tuple(Resource, Resource),
});
export const projects = Schema.decodeUnknownSync(Schema.Record({ key: ProjectId, value: Project }))(
  copy.projects,
);

const Entry = Schema.Struct({
  title: Schema.String,
  artist: Schema.String,
  sleeve: Schema.optional(Schema.String),
  kind: Schema.Literal("project", "journal"),
  project: ProjectId,
  cover: Schema.String,
});

export const collection = Effect.runSync(Schema.decodeUnknown(Schema.NonEmptyArray(Entry))(albums));
export const wrap = (i: number) =>
  ((i % collection.length) + collection.length) % collection.length;
export const clamp = (n: number) => Math.min(1, Math.max(0, n));

export const sectorAngle = (2 * Math.PI) / 3;
export const sectorIndex = (step: number) => ((Math.round(step) % 3) + 3) % 3;
export const initialView = {
  index: 0,
  zoom: 0,
  extracted: false,
  flipped: false,
  step: 0,
  reading: false,
};
type Action =
  | { type: "select"; index: number }
  | { type: "zoom"; delta: number }
  | { type: "section"; index: number }
  | { type: "spin"; step: number }
  | { type: "advance"; direction: number }
  | { type: "read" | "toggle" | "flip" | "back" | "shelf" };

export function navigateCollection(view: typeof initialView, action: Action) {
  switch (action.type) {
    case "select":
      return { ...initialView, index: wrap(action.index), zoom: 1 };
    case "zoom":
      return view.extracted ? view : { ...view, zoom: clamp(view.zoom + action.delta) };
    case "advance":
      return view.extracted
        ? { ...view, step: Math.round(view.step) + action.direction }
        : { ...initialView, index: wrap(view.index + action.direction), zoom: 1 };
    case "section": {
      if (!view.extracted) return view;
      // Pick the nearest occurrence of this section across full revolutions.
      const turns = Math.round((view.step - action.index) / 3);
      return { ...view, step: action.index + 3 * turns };
    }
    case "spin":
      return view.extracted && !view.reading ? { ...view, step: action.step } : view;
    case "read":
      return view.extracted
        ? { ...view, step: Math.round(view.step), reading: !view.reading }
        : view;
    case "flip":
      return view.extracted ? { ...view, flipped: !view.flipped, step: 0, reading: false } : view;
    case "toggle":
      return view.zoom === 1
        ? { ...view, extracted: !view.extracted, flipped: false, step: 0, reading: false }
        : view;
    case "back":
      if (view.reading) return { ...view, reading: false };
      if (view.extracted)
        return { ...view, extracted: false, flipped: false, step: 0, reading: false };
      return { ...initialView, index: view.index };
    case "shelf":
      return { ...initialView, index: view.index };
  }
}

export function navigation(key: string, atShelf: boolean, zoom: number) {
  if (key === "Home") return "home";
  if (key === "ArrowUp" || key === "Escape") return zoom > 0 ? "shelf" : "home";
  if (key === "ArrowDown") return atShelf ? "record" : "shelf";
}

// Return the portion of a vertical wheel event that moves the camera.
export function zoomDelta(pixels: number, remaining: number, zoom: number) {
  if (pixels < 0) return zoom > 0 ? pixels / 450 : 0;
  return Math.max(0, pixels - Math.max(0, remaining)) / 450;
}
