import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const dir = "public/images/portrait";
await mkdir(dir, { recursive: true });
for (const width of [320, 400, 640, 800, 1200]) {
  const { size } = await sharp("public/images/heroimage.webp")
    .resize(width)
    .webp({ quality: 86, effort: 6 })
    .toFile(`${dir}/will-${width}.webp`);
  console.log(width, size, "bytes");
}
