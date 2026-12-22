import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { env } from '../config/env.js';
import { Media, Content, Settings, Crop, Variety } from '../models.js';
import { InputError } from './schema.js';

const WIDTHS = [480, 960, 1600, 2400];
const FORMATS = ['jpeg', 'png', 'webp', 'heif'];

/** Decodes the buffer (the real validation), strips metadata and writes WebP sizes. */
export async function processImage(buffer) {
  let meta;
  try {
    meta = await sharp(buffer).metadata();
  } catch {
    throw new InputError('The file is not a readable image');
  }
  if (!FORMATS.includes(meta.format)) throw new InputError('Only JPEG, PNG, WebP or AVIF images are accepted');

  const rotated = (meta.orientation || 1) >= 5;
  const fullWidth = rotated ? meta.height : meta.width;
  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, fullWidth)))];
  const now = new Date();
  const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const id = crypto.randomUUID();
  await fs.mkdir(path.join(env.uploadsDir, folder), { recursive: true });

  const variants = [];
  let bytes = 0;
  try {
    for (const width of widths) {
      const file = `${folder}/${id}-${width}.webp`;
      const info = await sharp(buffer).rotate().resize({ width, withoutEnlargement: true })
        .webp({ quality: 80 }).toFile(path.join(env.uploadsDir, file));
      variants.push({ w: info.width, h: info.height, file });
      bytes += info.size;
    }
    const tiny = await sharp(buffer).rotate().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
    const largest = variants.at(-1);
    return { variants, bytes, width: largest.w, height: largest.h, blur: `data:image/webp;base64,${tiny.toString('base64')}` };
  } catch (error) {
    await removeFiles(variants);
    throw error instanceof InputError ? error : new InputError('The image could not be processed');
  }
}

export async function removeFiles(variants = []) {
  await Promise.all(variants.map((v) => fs.rm(path.join(env.uploadsDir, v.file), { force: true })));
}

export function publicMedia(doc, lang) {
  if (!doc) return null;
  const variants = doc.variants.map((v) => ({ w: v.w, url: `/uploads/${v.file}` }));
  return {
    id: String(doc._id),
    src: variants.at(-1).url,
    srcSet: variants.map((v) => `${v.url} ${v.w}w`).join(', '),
    thumb: variants[0].url,
    width: doc.width,
    height: doc.height,
    alt: lang ? doc.alt?.[lang] || '' : doc.alt,
  };
}

export async function mediaMap(lang) {
  const docs = await Media.find().lean();
  return new Map(docs.map((d) => [String(d._id), publicMedia(d, lang)]));
}

/** Every place that can reference media. Add new models here. */
export async function mediaUsage(id) {
  const sources = [
    ['Page sections', Content], ['Settings', Settings], ['Crops', Crop], ['Varieties', Variety],
  ];
  const used = [];
  for (const [label, Model] of sources) {
    const docs = await Model.find().lean();
    if (JSON.stringify(docs).includes(`"${id}"`)) used.push(label);
  }
  return used;
}
