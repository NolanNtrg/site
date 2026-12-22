import { Effect, Schema } from "effect";

const Entry = Schema.Struct({
  title: Schema.String,
  artist: Schema.String,
  sleeve: Schema.optional(Schema.String),
  kind: Schema.Literal("Projet", "Journal"),
  cover: Schema.String,
  description: Schema.String,
});
const albums = [
  { title: "UTOPIA", artist: "Travis Scott", cover: "/covers/utopia.webp" },
  {
    title: "Days Before Rodeo (Deluxe – 10 ans)",
    artist: "Travis Scott",
    cover: "/covers/days-before-rodeo.webp",
    sleeve: "/covers/days-before-rodeo-sleeve.webp",
  },
  { title: "Vanille Fraise", artist: "nelick", cover: "/covers/vanille-fraise.webp" },
  { title: "ASTROWORLD", artist: "Travis Scott", cover: "/covers/astroworld.webp" },
  {
    title: "Birds in the Trap Sing McKnight",
    artist: "Travis Scott",
    cover: "/covers/birds-in-the-trap-sing-mcknight.webp",
  },
  { title: "Rodeo", artist: "Travis Scott", cover: "/covers/rodeo.webp" },
  { title: "MUSIC", artist: "Playboi Carti", cover: "/covers/music.webp" },
  { title: "Whole Lotta Red", artist: "Playboi Carti", cover: "/covers/whole-lotta-red.webp" },
  { title: "Playboi Carti", artist: "Playboi Carti", cover: "/covers/playboi-carti.webp" },
  { title: "Love Sick (Deluxe)", artist: "Don Toliver", cover: "/covers/love-sick-deluxe.webp" },
];
export const collection = Effect.runSync(
  Schema.decodeUnknown(Schema.NonEmptyArray(Entry))(
    albums.map((album, i) => ({
      ...album,
      kind: i % 2 ? "Journal" : "Projet",
      description:
        i % 2
          ? "Emplacement réservé à une note du journal."
          : "Emplacement réservé à un projet du portfolio.",
    })),
  ),
);
export const wrap = (i: number) =>
  ((i % collection.length) + collection.length) % collection.length;
export const clamp = (n: number) => Math.min(1, Math.max(0, n));
