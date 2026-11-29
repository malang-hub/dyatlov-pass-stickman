// args.js - Argument parser for render.mjs
export function parseArgs(argv) {
  const args = {
    project: '',
    styles: 'emerald',
    at: '',
    scale: 1,
    sheet: false,
    stills: '',
    from: 0,
    to: -1,
    preview: false,
    qc: false
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--project') args.project = argv[++i];
    else if (arg === '--styles') args.styles = argv[++i];
    else if (arg === '--at') args.at = argv[++i];
    else if (arg === '--scale') args.scale = parseFloat(argv[++i]);
    else if (arg === '--sheet') args.sheet = true;
    else if (arg === '--stills') args.stills = argv[++i];
    else if (arg === '--from') args.from = parseFloat(argv[++i]);
    else if (arg === '--to') args.to = parseFloat(argv[++i]);
    else if (arg === '--preview') args.preview = true;
    else if (arg === '--qc') args.qc = true;
  }

  return args;
}