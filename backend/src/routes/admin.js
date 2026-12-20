import { Router } from 'express';
import multer from 'multer';
import { Content, Settings, Media, Message, Crop, Variety, Region } from '../models.js';
import { contentShape, settingsShape } from '../lib/shapes.js';
import { clean, InputError, isId } from '../lib/schema.js';
import { encrypt } from '../lib/crypto.js';
import { processImage, removeFiles, publicMedia, mediaUsage } from '../lib/media.js';
import { sendEmail, sendTelegram, deliver } from '../lib/notify.js';
import { revalidateSite } from '../lib/revalidate.js';

const router = Router();
const readData = async (Model) => (await Model.findOne({ key: 'main' }).lean())?.data || {};
const writeData = (Model, data) => Model.findOneAndUpdate({ key: 'main' }, { data }, { upsert: true, new: true });

router.get('/overview', async (req, res) => {
  const [crops, varieties, regions, media, messages, unread, recent] = await Promise.all([
    Crop.countDocuments(), Variety.countDocuments(), Region.countDocuments(), Media.countDocuments(),
    Message.countDocuments(), Message.countDocuments({ read: false }),
    Message.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  const [cropDocs, varietyDocs] = await Promise.all([
    Crop.find().sort({ order: 1 }).lean(),
    Variety.find({ published: true }, 'crop seasons').lean(),
  ]);
  const calendar = cropDocs.map((c) => {
    const own = varietyDocs.filter((v) => String(v.crop) === String(c._id));
    return { id: String(c._id), name: c.name, total: own.length, seasons: [0, 1, 2, 3].map((s) => own.filter((v) => v.seasons.includes(s)).length) };
  });
  res.json({ counts: { crops, varieties, regions, media, messages, unread }, recent, calendar });
});

/* ---- singletons ---- */
router.get('/content', async (req, res) => res.json(clean(contentShape, await readData(Content))));

router.put('/content', async (req, res) => {
  const current = await readData(Content);
  const next = clean(contentShape, { ...current, ...req.body });
  await writeData(Content, next);
  await revalidateSite();
  res.json(next);
});

const settingsView = (data) => ({
  ...clean(settingsShape, data),
  secrets: {
    smtpPassword: Boolean(data.secrets?.smtpPassword),
    telegramToken: Boolean(data.secrets?.telegramToken),
  },
});

router.get('/settings', async (req, res) => res.json(settingsView(await readData(Settings))));

router.put('/settings', async (req, res) => {
  const current = await readData(Settings);
  const next = clean(settingsShape, { ...current, ...req.body });
  next.secrets = { ...current.secrets };
  for (const name of ['smtpPassword', 'telegramToken']) {
    const value = req.body?.secrets?.[name];
    if (value === null) delete next.secrets[name];
    else if (typeof value === 'string' && value.trim()) next.secrets[name] = encrypt(value.trim());
  }
  await writeData(Settings, next);
  await revalidateSite();
  res.json(settingsView(next));
});

router.post('/settings/test/:channel', async (req, res) => {
  const data = await readData(Settings);
  try {
    if (req.params.channel === 'email') {
      await sendEmail(data, { subject: 'Sunrise Seeds test email', text: 'Email delivery works.' });
    } else if (req.params.channel === 'telegram') {
      await sendTelegram(data, 'Sunrise Seeds: Telegram delivery works.');
    } else {
      throw new Error('Unknown channel');
    }
  } catch (error) {
    throw new InputError(error.message, 422);
  }
  res.json({ ok: true });
});

/* ---- media ---- */
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 10 } });

// Multer 1.x reads multipart filenames as latin1, but browsers send UTF-8 (Arabic names would be garbled).
const fileName = ({ originalname }) =>
  (/[^\x00-\xff]/.test(originalname) ? originalname : Buffer.from(originalname, 'latin1').toString('utf8')).slice(0, 200);

router.get('/media', async (req, res) => {
  const docs = await Media.find().sort({ createdAt: -1 }).lean();
  res.json(docs.map((d) => ({ ...publicMedia(d), originalName: d.originalName, bytes: d.bytes })));
});

router.post('/media', upload.array('files', 10), async (req, res) => {
  if (!req.files?.length) throw new InputError('Choose an image to upload');
  const done = [];
  try {
    for (const file of req.files) {
      const image = await processImage(file.buffer);
      done.push({ ...image, originalName: fileName(file), alt: { en: '', ar: '' } });
    }
  } catch (error) {
    await Promise.all(done.map((d) => removeFiles(d.variants))); // all or nothing
    throw error;
  }
  const docs = await Media.insertMany(done);
  res.status(201).json(docs.map((d) => publicMedia(d)));
});

const findMedia = async (id) => {
  const doc = isId(id) && (await Media.findById(id));
  if (!doc) throw new InputError('Image not found', 404);
  return doc;
};

router.put('/media/:id', async (req, res) => {
  const doc = await findMedia(req.params.id);
  doc.alt = clean('text', req.body?.alt);
  await doc.save();
  await revalidateSite();
  res.json(publicMedia(doc));
});

router.put('/media/:id/file', upload.single('file'), async (req, res) => {
  const doc = await findMedia(req.params.id);
  if (!req.file) throw new InputError('Choose an image to upload');
  const old = doc.variants.map((v) => ({ file: v.file }));
  doc.set({ ...(await processImage(req.file.buffer)), originalName: fileName(req.file) });
  await doc.save();
  await revalidateSite();
  await removeFiles(old); // only after the site stopped pointing at them
  res.json(publicMedia(doc));
});

router.delete('/media/:id', async (req, res) => {
  const doc = await findMedia(req.params.id);
  const used = await mediaUsage(String(doc._id));
  if (used.length) throw new InputError(`This image is used in: ${used.join(', ')}`, 409);
  await doc.deleteOne();
  await removeFiles(doc.variants);
  res.json({ ok: true });
});

/* ---- messages ---- */
router.get('/messages', async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = 20;
  const filter = {};
  if (req.query.status === 'unread') filter.read = false;
  if (req.query.status === 'read') filter.read = true;
  const search = String(req.query.search || '').slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (search) filter.$or = ['name', 'email', 'phone', 'message'].map((f) => ({ [f]: new RegExp(search, 'i') }));
  const [items, total] = await Promise.all([
    Message.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Message.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
});

const idList = (body) => (Array.isArray(body?.ids) ? body.ids.filter(isId) : []);

router.patch('/messages', async (req, res) => {
  await Message.updateMany({ _id: { $in: idList(req.body) } }, { read: req.body?.read === true });
  res.json({ ok: true });
});

router.delete('/messages', async (req, res) => {
  await Message.deleteMany({ _id: { $in: idList(req.body) } });
  res.json({ ok: true });
});

router.post('/messages/:id/resend', async (req, res) => {
  const message = isId(req.params.id) && (await Message.findById(req.params.id).lean());
  if (!message) throw new InputError('Not found', 404);
  await deliver(message);
  res.json({ ok: true });
});

export default router;
