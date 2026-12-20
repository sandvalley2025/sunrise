import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env, PASSWORD_RULE } from '../config/env.js';
import { connectDb } from '../config/db.js';
import { User, Media, Content, Settings, Crop, Variety, Region, Feature } from '../models.js';
import { processImage, removeFiles } from '../lib/media.js';
import { readReference } from './reference.js';
import { revalidateSite } from '../lib/revalidate.js';

export async function ensureAdmin() {
  if (await User.exists({})) return;
  if (!env.adminEmail || !PASSWORD_RULE.test(env.adminPassword)) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters with a letter and a number)');
  }
  await User.create({ email: env.adminEmail, passwordHash: await bcrypt.hash(env.adminPassword, 12) });
  console.log('Admin account created');
}

async function image(file, altEn = '', altAr = '') {
  const existing = await Media.findOne({ originalName: file }).lean();
  if (existing) return String(existing._id);
  const buffer = await fs.readFile(path.join(env.referenceDir, 'images', file));
  const doc = await Media.create({ ...(await processImage(buffer)), originalName: file, alt: { en: altEn, ar: altAr } });
  return String(doc._id);
}

/** Idempotent: fills only what is empty. `reset` replaces content but keeps the admin and messages. */
export async function seed({ reset = false } = {}) {
  await ensureAdmin();
  // Read the reference before deleting anything: a reset without it would only destroy.
  const { T, GROUPS } = await readReference();
  if (reset) {
    await fs.access(path.join(env.referenceDir, 'images'));
    for (const doc of await Media.find().lean()) await removeFiles(doc.variants);
    await Promise.all([Media, Content, Settings, Crop, Variety, Region, Feature].map((M) => M.deleteMany({})));
  }
  const { en, ar } = T;
  const t = (key) => ({ en: en[key], ar: ar[key] });
  const both = (v) => ({ en: v, ar: v });

  if (!(await Content.exists({ key: 'main' }))) {
    await Content.create({
      key: 'main',
      data: {
        nav: {
          home: t('nav_home'), about: t('nav_about'), why: t('nav_why'),
          varieties: t('nav_var'), markets: t('nav_mk'), contact: t('nav_ct'),
        },
        hero: { title: { en: 'American seeds for fields all over the world', ar: 'بذور أمريكية لحقول العالم' }, text: t('hero_p'), button: t('browse'), image: await image('hero.jpg') },
        about: { heading: t('about_h'), text: t('about_p'), button: t('our_mk') },
        vision: { title: t('v_h'), text: t('v_d') },
        mission: { title: t('m_h'), text: t('m_d') },
        slogan: { title: both('Grow Beyond Seed Potential'), subtitle: both('Committed To Quality, Committed To You') },
        numbers: [
          { value: both('25+'), label: t('n1') },
          { value: both('15+'), label: t('n2') },
          { value: t('n3v'), label: t('n3') },
          { value: both('100+'), label: t('n4') },
        ],
        bento: {
          image1: await image('pepper_green_plant.jpg'),
          catalog: { title: t('s1_t'), text: t('s1_d') },
          image2: await image('cuc_leaves.jpg'),
          since: { year: 2002, title: t('s2_t'), text: t('s2_d') },
        },
        why: { heading: t('why_h'), text: t('why_p'), image: await image('tomato_aisle.jpg') },
        varieties: { headingTemplate: t('vt'), text: both('') },
        markets: { heading: { en: 'A global footprint, serving growers all over the world', ar: 'حضور عالمي يخدم المزارعين في جميع أنحاء العالم' }, text: t('mk_p'), image: await image('tractor.jpg') },
        contact: {
          heading: t('ct_h'), text: t('ct_p'), hq: t('ct_hq'),
          countries: en.countries.map((name, i) => ({ en: name, ar: ar.countries[i] })),
        },
        footer: {
          description: t('foot_d'), siteTitle: t('foot_site'), cropsTitle: t('foot_crops'),
          copyright: both('© Sunrise SRL Seeds, Michigan, USA'),
        },
      },
    });
  }

  if (!(await Settings.exists({ key: 'main' }))) {
    await Settings.create({
      key: 'main',
      data: {
        siteName: { en: 'Sunrise Seeds', ar: 'صن رايز للبذور' },
        logo: await image('logo.png', 'Sunrise', 'صن رايز'),
        email: 'info@sunrise-seeds.com',
        social: {
          facebook: 'https://www.facebook.com/sunrise.srl.seeds',
          linkedin: 'https://www.linkedin.com/company/sunrise-srl-seeds',
          instagram: '', youtube: '', x: '', whatsapp: '',
        },
        seo: {
          title: t('title'),
          description: {
            en: 'Sunrise SRL Seeds is a Michigan-based seed company, in the market since 2002, with varieties available in Jordan, Egypt and Iraq.',
            ar: ar.hero_p,
          },
          ogImage: null,
          noindex: false,
        },
        pixels: { enabled: false, metaPixelId: '', ga4Id: '', gtmId: '' },
        // Passwords and tokens are entered in the dashboard and stored encrypted, never seeded.
        mail: { enabled: false, mode: 'app', to: '', host: '', port: 587, secure: false, user: '', fromName: 'Sunrise Seeds' },
        telegram: { enabled: false, chatIds: '' },
      },
    });
  }

  if (!(await Crop.exists({}))) {
    for (const [order, group] of GROUPS.entries()) {
      const photos = [];
      for (const file of group.photos) photos.push(await image(file, en.crops[group.id], ar.crops[group.id]));
      const crop = await Crop.create({
        slug: group.id, name: { en: en.crops[group.id], ar: ar.crops[group.id] }, photos, order,
      });
      await Variety.insertMany(group.items.map((item, i) => {
        const pair = (key) => ({ en: item[key] || '', ar: item.ar[key] || '' });
        return {
          crop: crop._id, order: order * 100 + i,
          name: pair('name'), sub: pair('sub'), desc: pair('desc'),
          type: pair('type'), note: pair('note'), badge: pair('badge'),
          traits: item.traits.map((trait, k) => ({ en: trait, ar: item.ar.traits[k] || '' })),
          seasons: item.s,
          iraq: Boolean(item.iraq),
        };
      }));
    }
  }

  if (!(await Region.exists({}))) {
    await Region.insertMany(['am', 'eu', 'me', 'na', 'as'].map((k, order) => ({
      name: t(`r_${k}`), countries: t(`r_${k}_d`), highlight: k === 'me', order,
    })));
  }

  if (!(await Feature.exists({}))) {
    const icons = ['sun', 'shield', 'box', 'calendar'];
    await Feature.insertMany(icons.map((icon, i) => ({
      title: t(`f${i + 1}_t`), text: t(`f${i + 1}_d`), icon, highlight: i === 0, order: i,
    })));
  }
}

if (process.argv[1]?.endsWith(path.join('seed', 'index.js'))) {
  try {
    await connectDb();
    await seed({ reset: process.argv.includes('--reset') });
    await revalidateSite();
    console.log('Seed complete');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
