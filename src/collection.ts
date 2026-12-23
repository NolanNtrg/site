import { Effect, Schema } from "effect";
import albums from "./albums.json";

const Entry = Schema.Struct({
  title: Schema.String,
  artist: Schema.String,
  sleeve: Schema.optional(Schema.String),
  kind: Schema.Literal("project", "journal"),
  cover: Schema.String,
});

export const collection = Effect.runSync(Schema.decodeUnknown(Schema.NonEmptyArray(Entry))(albums));
export const wrap = (i: number) =>
  ((i % collection.length) + collection.length) % collection.length;
export const clamp = (n: number) => Math.min(1, Math.max(0, n));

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
