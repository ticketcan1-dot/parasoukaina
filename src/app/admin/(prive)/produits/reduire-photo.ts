"use client";

export type Photo = { grande: string; vignette: string };

/** Réduit la photo dans le navigateur : envoi rapide, pages légères, stockage gratuit préservé. */
export async function reduirePhoto(fichier: File): Promise<Photo> {
  if (!fichier.type.startsWith("image/")) throw new Error("Choisissez une image (JPG, PNG ou WebP).");
  let source: ImageBitmap;
  try {
    source = await createImageBitmap(fichier, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Cette image n’est pas lisible ici. Essayez en JPG ou PNG.");
  }
  try {
    return { grande: await dessiner(source, 1000, 0.86), vignette: await dessiner(source, 420, 0.82) };
  } finally {
    source.close();
  }
}

async function dessiner(source: ImageBitmap, cote: number, qualite: number): Promise<string> {
  const echelle = Math.min(1, cote / Math.max(source.width, source.height));
  const toile = document.createElement("canvas");
  toile.width = Math.max(1, Math.round(source.width * echelle));
  toile.height = Math.max(1, Math.round(source.height * echelle));
  const ctx = toile.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, toile.width, toile.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, toile.width, toile.height);
  // Safari ne sait pas écrire du WebP : il renvoie alors du PNG, trop lourd.
  const webp = toile.toDataURL("image/webp", qualite);
  return webp.startsWith("data:image/webp") ? webp : toile.toDataURL("image/jpeg", qualite);
}
