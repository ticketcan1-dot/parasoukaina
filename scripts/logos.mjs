/** Découpe le logo fourni : emblème à fond transparent, logo rond, icônes et image de partage. */
import sharp from "sharp";

const source = "scripts/logo-original.webp";
const rond = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080"><circle cx="540" cy="528" r="540"/></svg>');

const decoupe = await sharp(source).ensureAlpha().composite([{ input: rond, blend: "dest-in" }]).png().toBuffer();
const complet = await sharp(decoupe).extract({ left: 0, top: 0, width: 1080, height: 1068 }).png().toBuffer();

/** Soleil, montagnes et croix, sans le cercle : le blanc devient transparent, la croix garde sa coupe blanche. */
const zone = { left: 262, top: 50, width: 556, height: 492 };
const { data, info } = await sharp(source).extract(zone).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const sortie = Buffer.alloc(info.width * info.height * 4);
for (let i = 0; i < info.width * info.height; i++) {
  const x = zone.left + (i % info.width);
  const y = zone.top + Math.floor(i / info.width);
  const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
  const cercle = Math.hypot(x - 540, y - 528) > 500;
  const pouls = y > 380 && (x < 376 || x > 704);
  const a = cercle || pouls ? 0 : Math.min(1, Math.max(0, (238 - Math.min(r, g, b)) / 110));
  const c = (v) => (a === 0 ? 255 : Math.max(0, Math.min(255, Math.round((v - 255 * (1 - a)) / a))));
  sortie.set([c(r), c(g), c(b), Math.round(a * 255)], i * 4);
}
const embleme = await sharp(sortie, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
const croix = await sharp(source).extract({ left: 372, top: 268, width: 336, height: 280 }).png().toBuffer();

await sharp(embleme).resize({ height: 160 }).webp({ quality: 90 }).toFile("public/logo.webp");
await sharp(complet).resize(720, 720, { fit: "fill" }).webp({ quality: 90 }).toFile("public/logo-complet.webp");

const blanc = { r: 255, g: 255, b: 255, alpha: 1 };
await sharp(croix).resize(96, 96, { fit: "contain", background: blanc }).png().toFile("src/app/icon.png");
await sharp(complet).resize(168, 168, { fit: "contain", background: blanc }).extend({ top: 6, bottom: 6, left: 6, right: 6, background: blanc }).flatten({ background: blanc }).png().toFile("src/app/apple-icon.png");
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#ffffff" } })
  .composite([{ input: await sharp(complet).resize({ height: 590 }).png().toBuffer(), gravity: "centre" }])
  .png({ palette: true })
  .toFile("src/app/opengraph-image.png");
