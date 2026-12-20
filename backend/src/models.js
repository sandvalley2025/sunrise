import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const T = { en: { type: String, default: '' }, ar: { type: String, default: '' } };
const mediaRef = { type: String, default: null };
const sortable = { order: { type: Number, default: 0 }, published: { type: Boolean, default: true } };
const opts = { timestamps: true, minimize: false };

export const User = model('User', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  tokenVersion: { type: Number, default: 0 },
  failedAttempts: { type: Number, default: 0 },
  lockedUntil: { type: Date, default: null },
}, opts));

export const Media = model('Media', new Schema({
  originalName: String,
  variants: [{ _id: false, w: Number, h: Number, file: String }],
  width: Number,
  height: Number,
  bytes: Number,
  blur: String,
  alt: T,
}, opts));

export const Crop = model('Crop', new Schema({
  slug: { type: String, required: true, unique: true },
  name: T,
  photos: [String],
  ...sortable,
}, opts));

export const Variety = model('Variety', new Schema({
  crop: { type: Schema.Types.ObjectId, ref: 'Crop', required: true, index: true },
  name: T, sub: T, desc: T, type: T, note: T, badge: T,
  traits: [{ _id: false, ...T }],
  seasons: [Number],
  iraq: { type: Boolean, default: false },
  image: mediaRef,
  ...sortable,
}, opts));

export const Region = model('Region', new Schema({
  name: T,
  countries: T,
  highlight: { type: Boolean, default: false },
  ...sortable,
}, opts));

export const Feature = model('Feature', new Schema({
  title: T,
  text: T,
  icon: { type: String, default: 'sun' },
  highlight: { type: Boolean, default: false },
  ...sortable,
}, opts));

export const Message = model('Message', new Schema({
  name: String,
  email: String,
  phone: String,
  country: String,
  crop: String,
  message: String,
  lang: String,
  read: { type: Boolean, default: false },
  delivery: {
    email: { status: { type: String, default: 'pending' }, error: String },
    telegram: { status: { type: String, default: 'pending' }, error: String },
  },
}, opts));

const singleton = (name) => model(name, new Schema({
  key: { type: String, default: 'main', unique: true },
  data: { type: Schema.Types.Mixed, default: {} },
}, opts));

export const Content = singleton('Content');
export const Settings = singleton('Settings');
