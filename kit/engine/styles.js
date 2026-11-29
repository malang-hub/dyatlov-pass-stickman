// styles.js - Color styles and moods for GrowKaz Stickman Studio
export const STYLES = {
  emerald: {
    name: 'Emerald (Default)',
    bg: '#0a0f0a',
    fg: '#e8f5e9',
    rim: '#4ade80',
    key: '#22c55e',
    fill: '#166534',
    accent: '#facc15',
    grade: { lift: 0.02, gamma: 1.05, gain: 1.0, sat: 1.1, contrast: 1.05, vignette: 0.15, grain: 0.02, bloom: 0.1 }
  },
  ember: {
    name: 'Ember',
    bg: '#1a0a05',
    fg: '#fef3e2',
    rim: '#fb923c',
    key: '#f97316',
    fill: '#9a3412',
    accent: '#eab308',
    grade: { lift: 0.03, gamma: 1.0, gain: 1.05, sat: 1.15, contrast: 1.1, vignette: 0.2, grain: 0.03, bloom: 0.15 }
  },
  arctic: {
    name: 'Arctic',
    bg: '#081018',
    fg: '#e0f2fe',
    rim: '#22d3ee',
    key: '#06b6d4',
    fill: '#0e7490',
    accent: '#a5f3fc',
    grade: { lift: 0.01, gamma: 1.1, gain: 0.95, sat: 0.9, contrast: 1.0, vignette: 0.1, grain: 0.01, bloom: 0.08 }
  },
  sakura: {
    name: 'Sakura',
    bg: '#1a0a12',
    fg: '#fdf2f8',
    rim: '#f472b6',
    key: '#ec4899',
    fill: '#9d174d',
    accent: '#fbcfe8',
    grade: { lift: 0.02, gamma: 0.95, gain: 1.0, sat: 1.2, contrast: 1.0, vignette: 0.15, grain: 0.02, bloom: 0.12 }
  },
  retro: {
    name: 'Retro',
    bg: '#141008',
    fg: '#fef9c3',
    rim: '#eab308',
    key: '#ca8a04',
    fill: '#854d0e',
    accent: '#84cc16',
    grade: { lift: 0.05, gamma: 1.15, gain: 1.0, sat: 0.8, contrast: 1.2, vignette: 0.25, grain: 0.05, bloom: 0.05 }
  }
};

export const MOODS = {
  cold: { bgShift: '#081018', rimShift: '#22d3ee', keyShift: '#06b6d4' },
  warm: { bgShift: '#1a0a05', rimShift: '#fb923c', keyShift: '#f97316' },
  tense: { bgShift: '#1a0505', rimShift: '#f87171', keyShift: '#ef4444' },
  mystery: { bgShift: '#0f081a', rimShift: '#c084fc', keyShift: '#a855f7' },
  neutral: { bgShift: null, rimShift: null, keyShift: null }
};

export function mood(styleName, moodName) {
  const style = STYLES[styleName] || STYLES.emerald;
  const mood = MOODS[moodName] || MOODS.neutral;
  return {
    ...style,
    bg: mood.bgShift || style.bg,
    rim: mood.rimShift || style.rim,
    key: mood.keyShift || style.key
  };
}

export function S(styleName, key) {
  const style = STYLES[styleName] || STYLES.emerald;
  return style[key];
}