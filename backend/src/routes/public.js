import path from 'node:path';
import sharp from 'sharp';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { Content, Settings, Crop, Variety, Region, Feature, Message, Media } from '../models.js';
import { env } from '../config/env.js';
import { contentShape, settingsShape } from '../lib/shapes.js';
import { clean, pickText, strictText, isId } from '../lib/schema.js';
import { mediaMap } from '../lib/media.js';
import { deliver } from '../lib/notify.js';
import { cached } from '../lib/cache.js';

const router = Router();

/** Turns every { en, ar } into a string and every media id into an image object. */
function localize(shape, value, lang, media) {
  if (Array.isArray(shape)) return value.map((v) => localize(shape[0], v, lang, media));
  if (typeof shape === 'object') {
    return Object.fromEntries(Object.entries(shape).map(([k, s]) => [k, localize(s, value[k], lang, media)]));
  }
  if (shape === 'text') return pickText(value, lang);
  if (shape === 'media') return media.get(value) || null;
  return value;
}

async function buildSite(lang) {
  const published = { published: true };
  const sort = { order: 1, createdAt: 1 };
  const [content, settings, crops, varieties, regions, features, media] = await Promise.all([
    Content.findOne({ key: 'main' }).lean(),
    Settings.findOne({ key: 'main' }).lean(),
    Crop.find(published).sort(sort).lean(),
    Variety.find(published).sort(sort).lean(),
    Region.find(published).sort(sort).lean(),
    Feature.find(published).sort(sort).lean(),
    mediaMap(lang),
  ]);
  const image = (id) => media.get(id) || null;
  const { siteName, logo, email, social, seo, pixels } = settingsShape;
  const stamps = [content, settings, ...crops, ...varieties, ...regions, ...features].map((d) => d?.updatedAt?.getTime() || 0);
  return {
    lang,
    updatedAt: new Date(Math.max(0, ...stamps)).toISOString(),
    content: localize(contentShape, clean(contentShape, content?.data), lang, media),
    settings: localize({ siteName, logo, email, social, seo, pixels }, clean(settingsShape, settings?.data), lang, media),
    crops: crops.map((c) => ({
      id: c.slug,
      name: pickText(c.name, lang),
      photos: c.photos.map(image).filter(Boolean),
      items: varieties.filter((v) => String(v.crop) === String(c._id)).map((v) => ({
        id: String(v._id),
        name: pickText(v.name, lang),
        desc: pickText(v.desc, lang),
        sub: strictText(v.sub, lang),
        type: strictText(v.type, lang),
        note: strictText(v.note, lang),
        badge: strictText(v.badge, lang),
        traits: v.traits.map((t) => pickText(t, lang)),
        seasons: v.seasons,
        iraq: v.iraq,
        image: image(v.image),
      })),
    })),
    regions: regions.map((r) => ({
      id: String(r._id), name: pickText(r.name, lang), countries: pickText(r.countries, lang), highlight: r.highlight,
    })),
    features: features.map((f) => ({
      id: String(f._id), title: pickText(f.title, lang), text: pickText(f.text, lang), icon: f.icon, highlight: f.highlight,
    })),
  };
}

router.get('/public/site', async (req, res) => {
  const lang = req.query.lang === 'ar' ? 'ar' : 'en';
  res.set('Cache-Control', 'no-store'); // browsers and Next.js must not hold on to it past a write
  res.json(await cached(`site:${lang}`, () => buildSite(lang)));
});

/** 1200x630 JPEG for link previews: not every network accepts the WebP uploads. */
router.get('/public/og', async (req, res) => {
  const [settings, content] = await Promise.all([Settings.findOne({ key: 'main' }).lean(), Content.findOne({ key: 'main' }).lean()]);
  const id = settings?.data?.seo?.ogImage || content?.data?.hero?.image;
  const media = isId(id) && (await Media.findById(id).lean());
  if (!media) return res.status(404).json({ error: 'No share image' });
  const jpeg = await sharp(path.join(env.uploadsDir, media.variants.at(-1).file))
    .resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  res.set('Cache-Control', 'public, max-age=86400').type('jpeg').send(jpeg);
});

const enquiry = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  phone: z.string().trim().max(40).default(''),
  country: z.string().trim().max(80).default(''),
  crop: z.string().trim().max(80).default(''),
  message: z.string().trim().min(1).max(4000),
  lang: z.enum(['en', 'ar']).default('en'),
  website: z.string().max(200).default(''), // honeypot
});

const limit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 6, standardHeaders: true, legacyHeaders: false });

router.post('/messages', limit, async (req, res) => {
  const parsed = enquiry.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid form data' });
  const { website, ...data } = parsed.data;
  if (website) return res.status(201).json({ ok: true });
  const message = await Message.create(data);
  deliver(message.toObject()).catch((error) => console.error('Delivery failed:', error.message));
  return res.status(201).json({ ok: true });
});

export default router;
