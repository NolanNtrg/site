const pitch = 1.07;
export const shelfDepth = 1.73;
export const levels = [2, 2, 3].map((count, row) => ({
  y: (1 - row) * 1.52,
  length: count * pitch + 0.64 + (row === 1 ? 0.28 : 0),
  slots: [
    { wall: "left", x: -1.03, disc: false },
    ...Array.from({ length: count }, (_, col) => ({
      wall: "back",
      x: 0.76 + pitch * col + (row === 1 ? 0.14 : 0),
      disc: col === count - 1,
    })),
  ],
}));
