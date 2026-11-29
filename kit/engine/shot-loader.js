// shot-loader.js - Load shots.json for GrowKaz Stickman Studio
import fs from 'fs';
import path from 'path';

export async function loadShots(projectPath) {
  const shotsPath = path.join(projectPath, 'story', 'shots.json');
  if (!fs.existsSync(shotsPath)) {
    throw new Error(`Shots file not found: ${shotsPath}`);
  }
  const data = JSON.parse(fs.readFileSync(shotsPath, 'utf-8'));
  return data.shots || data;
}

export function saveShots(projectPath, shots) {
  const shotsPath = path.join(projectPath, 'story', 'shots.json');
  fs.writeFileSync(shotsPath, JSON.stringify({ shots }, null, 2));
}