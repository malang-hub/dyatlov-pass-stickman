// config.js - Configuration loader for GrowKaz Stickman Studio
import fs from 'fs';
import path from 'path';

export async function loadConfig(projectPath) {
  const resolvedProjectPath = path.resolve(projectPath);
  const configPath = path.join(resolvedProjectPath, 'config.json');
  if (!fs.existsSync(configPath)) {
    throw new Error(`Config not found: ${configPath}`);
  }
 const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  config.projectPath = resolvedProjectPath;
  return config;
}

export function getDefaults() {
  return {
    aspect: '16:9',
    resolution: '1080p',
    fps: 24,
    style: 'emerald',
    captions: false
  };
}

export function resolveResolution(res, aspect) {
  const base = {
    '720p': { '16:9': [1280, 720], '9:16': [720, 1280] },
    '1080p': { '16:9': [1920, 1080], '9:16': [1080, 1920] },
    '1440p': { '16:9': [2560, 1440], '9:16': [1440, 2560] },
    '2160p': { '16:9': [3840, 2160], '9:16': [2160, 3840] }
  };
  return base[res]?.[aspect] || base['1080p'][aspect];
}
