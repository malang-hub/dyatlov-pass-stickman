// set-loader.js - Load scene sets for GrowKaz Stickman Studio
import fs from 'fs';
import path from 'path';

export async function loadSets(projectPath) {
  const setsDir = path.join(projectPath, 'scenes', 'sets');
  if (!fs.existsSync(setsDir)) {
    return {};
  }

  const sets = {};
  const files = fs.readdirSync(setsDir).filter(f => f.endsWith('.js'));

  for (const file of files) {
    const name = file.replace('.js', '');
    try {
      const module = await import(`file://${path.join(setsDir, file)}`);
      sets[name] = module.default || module;
    } catch (e) {
      console.warn(`Failed to load set ${name}:`, e.message);
    }
  }

  return sets;
}