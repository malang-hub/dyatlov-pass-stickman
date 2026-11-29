#!/usr/bin/env node
// render.mjs - Main render entry point for GrowKaz Stickman Studio
import { renderProject } from './engine/render.js';
import { loadConfig } from './engine/config.js';
import { parseArgs } from './engine/args.js';

const args = parseArgs(process.argv.slice(2));
const config = await loadConfig(args.project);

await renderProject(config, args);