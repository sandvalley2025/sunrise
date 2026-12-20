// Reads the text and catalog straight out of the reference page's script.
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

export async function readReference() {
  const html = await fs.readFile(path.join(env.referenceDir, 'index.html'), 'utf8');
  const grab = (name) => {
    const match = html.match(new RegExp(`var ${name} = (.+);\\r?\\n`));
    if (!match) throw new Error(`Could not find ${name} in the reference page`);
    return JSON.parse(match[1]);
  };
  return { T: grab('T'), GROUPS: grab('GROUPS') };
}
