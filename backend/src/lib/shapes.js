// Shapes of the two singletons and of each collection. The dashboard forms mirror these.
const nav = { home: 'text', about: 'text', why: 'text', varieties: 'text', markets: 'text', contact: 'text' };

export const contentShape = {
  nav,
  hero: { title: 'text', text: 'text', button: 'text', image: 'media' },
  about: { heading: 'text', text: 'text', button: 'text' },
  vision: { title: 'text', text: 'text' },
  mission: { title: 'text', text: 'text' },
  slogan: { title: 'text', subtitle: 'text' },
  numbers: [{ value: 'text', label: 'text' }],
  bento: {
    image1: 'media',
    catalog: { title: 'text', text: 'text' },
    image2: 'media',
    since: { year: 'num', title: 'text', text: 'text' },
  },
  why: { heading: 'text', text: 'text', image: 'media' },
  varieties: { headingTemplate: 'text', text: 'text' },
  markets: { heading: 'text', text: 'text', image: 'media' },
  contact: { heading: 'text', text: 'text', hq: 'text', countries: ['text'] },
  footer: { description: 'text', siteTitle: 'text', cropsTitle: 'text', copyright: 'text' },
};

export const settingsShape = {
  siteName: 'text',
  logo: 'media',
  email: 'str',
  social: { facebook: 'url', linkedin: 'url', instagram: 'url', youtube: 'url', x: 'url', whatsapp: 'url' },
  seo: { title: 'text', description: 'text', ogImage: 'media', noindex: 'bool' },
  pixels: { enabled: 'bool', metaPixelId: 'str', ga4Id: 'str', gtmId: 'str' },
  mail: { enabled: 'bool', mode: 'str', to: 'str', host: 'str', port: 'num', secure: 'bool', user: 'str', fromName: 'str' },
  telegram: { enabled: 'bool', chatIds: 'str' },
};

export const resourceShapes = {
  crops: { name: 'text', photos: ['media'], published: 'bool' },
  varieties: {
    crop: 'str', name: 'text', sub: 'text', desc: 'text', type: 'text', note: 'text', badge: 'text',
    traits: ['text'], seasons: ['num'], iraq: 'bool', image: 'media', published: 'bool',
  },
  regions: { name: 'text', countries: 'text', highlight: 'bool', published: 'bool' },
  features: { title: 'text', text: 'text', icon: 'str', highlight: 'bool', published: 'bool' },
};
