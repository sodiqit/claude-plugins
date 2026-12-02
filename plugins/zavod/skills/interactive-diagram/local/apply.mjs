#!/usr/bin/env node
// Re-applies the local patches on top of an upstream Archify copy. Idempotent:
// run it after editing anything in local/, and after re-syncing the upstream files.
//
//   node local/apply.mjs          apply
//   node local/apply.mjs --check  exit 1 when a patch is missing or stale

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const stale = [];

function patch(file, name, transform) {
  const target = path.join(root, file);
  const before = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
  const after = transform(before);
  if (after === before) return;
  stale.push(`${file}: ${name}`);
  if (!check) fs.writeFileSync(target, after);
}

function must(condition, message) {
  if (!condition) throw new Error(`local/apply.mjs: ${message}. Upstream moved; update the patch.`);
}

// Replaces `from` with `to`. Every occurrence when `all` is set, otherwise exactly one.
function swap(file, from, to, { all = false } = {}) {
  patch(file, to.split('\n').filter(Boolean).pop().trim().slice(0, 70), (source) => {
    if (!source.includes(from)) {
      must(source.includes(to), `${file} no longer contains ${JSON.stringify(from)}`);
      return source;
    }
    return all ? source.split(from).join(to) : source.replace(from, to);
  });
}

// 1. Paper tune: the block sits at the end of the last <style> element that every page
//    keeps, so it wins over the upstream editorial rules of equal specificity. Since 3.3
//    the template ends with optional sections (`<!-- ARCHIFY:<NAME>_START -->` ...
//    `_END -->`, such as the Code Analysis entry) that the renderer cuts out; a style
//    inside one of them is skipped, or the paper tune would vanish with it.
const OPEN = '/* >>> interactive-diagram: paper tune (local/paper.css) */';
const CLOSE = '/* <<< interactive-diagram: paper tune */';
// The plannotator style (local/plannotator.css) rides in the same block, after the paper
// tune; its rules apply only under html[data-style="plannotator"] (see 6 below).
const css = ['paper.css', 'plannotator.css']
  .map((file) => fs.readFileSync(path.join(root, 'local', file), 'utf8').trim())
  .join('\n\n');
patch('assets/template.html', 'paper tune', (source) => {
  const block = `${OPEN}\n${css}\n${CLOSE}\n`;
  let html = source;
  const start = html.indexOf(OPEN);
  if (start >= 0) {
    const end = html.indexOf(CLOSE, start);
    must(end > start, 'paper tune block has no closing marker');
    html = html.slice(0, start) + html.slice(end + CLOSE.length + 1);
  }
  const optional = [...html.matchAll(/<!-- ARCHIFY:(\w+)_START -->[\s\S]*?<!-- ARCHIFY:\1_END -->/g)]
    .map((m) => [m.index, m.index + m[0].length]);
  const kept = [...html.matchAll(/<\/style>/g)].map((m) => m.index)
    .filter((at) => !optional.some(([from, to]) => at > from && at < to));
  const close = kept.at(-1);
  must(close > 0, 'template has no <style> element outside optional sections');
  return `${html.slice(0, close)}${block}${html.slice(close)}`;
});

// 2. The paper look is the default; `meta.visual_preset` still selects another one.
swap('renderers/shared/cli.mjs', "visualPreset: meta.visual_preset || 'classic'", "visualPreset: meta.visual_preset || 'editorial'");
swap('renderers/shared/cli.mjs', "esc(meta.visual_preset || 'classic')", "esc(meta.visual_preset || 'editorial')");
swap('renderers/shared/utils.mjs', "visualPreset = 'classic',", "visualPreset = 'editorial',");
swap('delta/architecture-delta.mjs', "head.meta?.visual_preset || 'classic'", "head.meta?.visual_preset || 'editorial'");
swap('recipes/scenarios.mjs', "presentation: { preset: 'classic',", "presentation: { preset: 'editorial',", { all: true });
swap('locales/en.json', '"viewer.preset.editorial": "Editorial"', '"viewer.preset.editorial": "Paper"');
swap('locales/en.json', '"viewer.preset.editorial.hint": "Publication and launch notes"', '"viewer.preset.editorial.hint": "Warm paper and ink"');

// 3. No network call on delivery unless the user opts in with ARCHIFY_UPDATE_CHECK_DISABLED=0,
//    and no in-page update notice (#1489) unless ARCHIFY_UPDATE_NOTICE_DISABLED=0.
swap(
  'bin/archify.mjs',
  "const skillRoot = path.resolve(__dirname, '..');\n\n",
  "const skillRoot = path.resolve(__dirname, '..');\nprocess.env.ARCHIFY_UPDATE_CHECK_DISABLED ??= '1';\nprocess.env.ARCHIFY_UPDATE_NOTICE_DISABLED ??= '1';\n\n",
);

// 3b. The Star / Feedback footer (#1455-1457) is opt-in: `meta.feedback_links: true` shows it.
swap('renderers/shared/cli.mjs', 'feedbackLinks: meta.feedback_links !== false,', 'feedbackLinks: meta.feedback_links === true,');
swap('renderers/shared/utils.mjs', '  feedbackLinks = true,\n', '  feedbackLinks = false,\n');
swap('explainer/render.mjs', 'const hasFeedback = document.meta.feedback_links !== false;', 'const hasFeedback = document.meta.feedback_links === true;');
swap(
  'schemas/README.md',
  'Every diagram page, and the Explainer footer, ends with a quiet line linking to email\nfeedback, GitHub Issues and the GitHub repository (star). Set `meta.feedback_links: false`\nto omit it, for example in a client-facing document;',
  'Here the footer line linking to email feedback, GitHub Issues and the GitHub\nrepository (star) is off by default. Set `meta.feedback_links: true` to show it;',
);
swap(
  'schemas/README.md',
  'to show it; Explainer shorthand uses\n`@meta feedback_links=false`.',
  'to show it; Explainer shorthand uses\n`@meta feedback_links=true`.',
);

// 4. Russian reader interface: upstream bundles a complete `ru` catalog (since 3.3.0);
//    local/ru.json holds our wording and is laid over it key by key, so keys upstream
//    adds later arrive translated and ours win where both exist. Before 3.3.0 there
//    was no bundled catalog, and local/ru.json alone becomes it.
const ru = path.join(root, 'local/ru.json');
if (fs.existsSync(ru)) {
  const ours = JSON.parse(fs.readFileSync(ru, 'utf8'));
  patch('locales/ru.json', 'ru catalog', (json) => {
    const merged = { ...(json ? JSON.parse(json) : {}), ...ours };
    return `${JSON.stringify(merged, null, 2)}\n`;
  });
  patch('locales/manifest.json', 'ru enrolled', (json) => {
    const manifest = JSON.parse(json);
    if (manifest.catalogs.some((entry) => entry.locale === 'ru')) return json;
    manifest.catalogs.push({ locale: 'ru', file: 'ru.json' });
    const rows = manifest.catalogs.map((entry) => `    ${JSON.stringify(entry).replace(/([{,:])/g, '$1 ').replace('}', ' }')}`);
    return `{\n  "catalogs": [\n${rows.join(',\n')}\n  ]\n}\n`;
  });
}

// 5. The authoring references state the same defaults the code now has.
swap(
  'references/authoring-contract.md',
  'Omit `meta.visual_preset` by default. The renderer then opens the diagram in\n`classic` for both light and dark color modes.',
  'Omit `meta.visual_preset` by default. The renderer then opens the diagram in\nthe paper house style (`editorial`) for both light and dark color modes.',
);
swap(
  'references/authoring-contract.md',
  'Author `signal-flow`, `blueprint`, or `editorial` only when the user\nexplicitly requests that visual style.',
  'Author `classic`, `signal-flow`, or `blueprint` only when the user\nexplicitly requests that visual style.',
);
swap('references/authoring-defaults.md', 'Omit `meta.visual_preset` for classic,', 'Omit `meta.visual_preset` for the paper house style,');
swap(
  'schemas/README.md',
  '`visual_preset` accepts `classic` (the stable default), `signal-flow`',
  '`visual_preset` accepts `editorial` (the default: the paper house style), `classic` (the upstream look), `signal-flow`',
);
swap('schemas/README.md', 'review),\nor `editorial` (warm publication-style design review and documentation).', 'review).');

// 6. Plannotator style: `--style plannotator` on any archify command (or
//    ARCHIFY_STYLE=plannotator) puts data-style="plannotator" on <html>, which switches
//    on local/plannotator.css. The flag is taken out of argv before upstream parses it,
//    and the env carries it into the commands archify spawns. Paper stays the default.
swap(
  'bin/archify.mjs',
  "process.env.ARCHIFY_UPDATE_NOTICE_DISABLED ??= '1';\n\nconst TYPES = new Set(",
  "process.env.ARCHIFY_UPDATE_NOTICE_DISABLED ??= '1';\n\n" +
  "{\n" +
  "  const at = process.argv.findIndex((arg, i) => i > 1 && (arg === '--style' || arg.startsWith('--style=')));\n" +
  "  if (at > 1) {\n" +
  "    const inline = process.argv[at].startsWith('--style=');\n" +
  "    process.env.ARCHIFY_STYLE = inline ? process.argv[at].slice('--style='.length) : (process.argv[at + 1] ?? '');\n" +
  "    process.argv.splice(at, inline ? 1 : 2);\n" +
  "  }\n" +
  "  if (process.env.ARCHIFY_STYLE && !['paper', 'plannotator'].includes(process.env.ARCHIFY_STYLE)) {\n" +
  "    console.error(`--style accepts paper (the default) or plannotator, not ${JSON.stringify(process.env.ARCHIFY_STYLE)}`);\n" +
  "    process.exit(2);\n" +
  "  }\n" +
  "}\n\nconst TYPES = new Set(",
);
swap(
  'renderers/shared/utils.mjs',
  'data-preset="${esc(visualPreset)}">`)',
  'data-preset="${esc(visualPreset)}"${process.env.ARCHIFY_STYLE === \'plannotator\' ? \' data-style="plannotator"\' : \'\'}>`)',
);

if (check && stale.length) {
  console.error(`missing local patches:\n  ${stale.join('\n  ')}`);
  process.exit(1);
}
console.log(stale.length ? `applied:\n  ${stale.join('\n  ')}` : 'local patches are in place');
