/**
  Use these spacings for margins/paddings and other whitespace throughout your app.
 */
export const spacing = {
  z: 0,
  i: 1,
  ii: 2,
  iii: 3,
  iv: 4,
  v: 5,
  vi: 6,
  vii: 7,
  viii: 8,
  ix: 9,
  x: 10,
  xi: 11,
  xii: 12,
  xiii: 13,
  xiv: 14,
  xv: 15,
  xvi: 16,
  xvii: 17,
  xviii: 18,
  xix: 19,
  xx: 20,
  xxiv: 24,
  xxviii: 28,
  xxxii: 32,
  xxxvi: 36,
  l: 50,
  i100: 100,
  i120: 120,
  i200: 200,
} as const;

export type Spacing = keyof typeof spacing;
