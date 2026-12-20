import { Router } from 'express';
import { Crop, Variety, Region, Feature } from '../models.js';
import { resourceShapes } from '../lib/shapes.js';
import { cleanPartial, InputError, isId } from '../lib/schema.js';
import { revalidateSite } from '../lib/revalidate.js';

const slugify = (v) => v.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function uniqueSlug(name) {
  const base = slugify(name) || 'crop';
  let slug = base;
  for (let i = 2; await Crop.exists({ slug }); i += 1) slug = `${base}-${i}`;
  return slug;
}

const resources = {
  crops: {
    Model: Crop,
    title: 'name',
    beforeCreate: async (data) => ({ ...data, slug: await uniqueSlug(data.name.en || data.name.ar) }),
    beforeDelete: async (doc) => {
      if (await Variety.exists({ crop: doc._id })) throw new InputError('Move or delete its varieties first', 409);
    },
  },
  varieties: {
    Model: Variety,
    title: 'name',
    check: async (data) => {
      if (data.crop !== undefined && !(isId(data.crop) && (await Crop.exists({ _id: data.crop })))) {
        throw new InputError('Choose a crop');
      }
      if (data.seasons) data.seasons = [...new Set(data.seasons)].filter((s) => [0, 1, 2, 3].includes(s)).sort();
      if (data.traits) data.traits = data.traits.filter((t) => t.en || t.ar);
    },
  },
  regions: { Model: Region, title: 'name' },
  features: { Model: Feature, title: 'title' },
};

const router = Router();

for (const [name, { Model, title, check, beforeCreate, beforeDelete }] of Object.entries(resources)) {
  const shape = resourceShapes[name];
  const requireTitle = (data) => {
    if (data[title] && !data[title].en && !data[title].ar) throw new InputError('A name is required');
  };
  const find = async (id) => {
    const doc = isId(id) && (await Model.findById(id));
    if (!doc) throw new InputError('Not found', 404);
    return doc;
  };

  router.get(`/${name}`, async (req, res) => {
    res.json(await Model.find().sort({ order: 1, createdAt: 1 }).lean());
  });

  router.post(`/${name}`, async (req, res) => {
    let data = cleanPartial(shape, req.body);
    data[title] ??= { en: '', ar: '' };
    requireTitle(data);
    if (name === 'varieties') data.crop ??= '';
    await check?.(data);
    if (beforeCreate) data = await beforeCreate(data);
    const last = await Model.findOne().sort({ order: -1 }).lean();
    const doc = await Model.create({ ...data, order: (last?.order ?? -1) + 1 });
    await revalidateSite();
    res.status(201).json(doc);
  });

  router.put(`/${name}/order`, async (req, res) => {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter(isId) : [];
    if (ids.length) {
      await Model.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { order } } })));
      await revalidateSite();
    }
    res.json({ ok: true });
  });

  router.put(`/${name}/:id`, async (req, res) => {
    const doc = await find(req.params.id);
    const data = cleanPartial(shape, req.body);
    requireTitle(data);
    await check?.(data);
    doc.set(data);
    await doc.save();
    await revalidateSite();
    res.json(doc);
  });

  router.delete(`/${name}/:id`, async (req, res) => {
    const doc = await find(req.params.id);
    await beforeDelete?.(doc);
    await doc.deleteOne();
    await revalidateSite();
    res.json({ ok: true });
  });
}

export default router;
