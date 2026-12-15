import sharp from 'sharp';

const GRID = 40;
const GAMMA = 1.4;
const CLAHE = { width: 24, height: 24, maxSlope: 3 }; // local contrast, so eyes, glasses and hair separate from skin

// Photo -> 40x40 levels (0..6): darker pixel = stronger square. The colour ramp itself flips between themes.
export async function photoLevels({ path, crop }) {
  const { data } = await sharp(path)
    .extract(crop)
    .greyscale()
    .clahe(CLAHE)
    .resize(GRID, GRID, { fit: 'cover' })
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const level = (v, inverted) => Math.round(Math.pow(inverted ? 1 - v / 255 : v / 255, GAMMA) * 6);
  return {
    light: Array.from(data, (v) => level(v, true)),
    dark: Array.from(data, (v) => level(v, true)),
  };
}
