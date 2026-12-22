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
