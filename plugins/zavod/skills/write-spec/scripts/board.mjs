#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { A, G, R, T, arrow, esc, film, head, keys, node, page, pill, sep, setLabels } from '../../interactive-diagram/paper/paper.mjs';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
    console.error('usage: board.mjs <board.json> <out.html>');
    process.exit(2);
}
const board = JSON.parse(readFileSync(input, 'utf8'));

const TEXT = {
    ru: {
        replay: '↺ ещё раз', scroll: '← листай →',
        groups: { fix: ['Чиним сами', 'нарушают правило, не обсуждается'], risk: ['Риски', 'закрыть кодом или принять'], assumption: ['Допущения', 'проверить или принять'], choice: ['Подтверди', 'выбор без правила'] },
        tags: { fix: 'чиним', risk: 'риск', assumption: 'допущение', choice: 'выбор' },
        status: { fixed: '✓ чиним', open: '·', note: 'нужен комментарий', changed: 'пункт изменился' },
        rec: '★ советую', chosen: '✓ выбрано', fixLine: 'Не обсуждается: в спеку идёт исправление.', cost: 'Цена',
        noteLabel: 'Комментарий', notePlaceholder: 'что поменять или уточнить',
        moved: 'Пока сохранялось, решения поменялись. Нажми «Готово» ещё раз.',
        done: 'Готово', doneWait: 'Сначала реши все пункты', doneOk: 'Решения сохранены. Напиши агенту «готово».',
        saveFail: 'Не сохранилось: ', resetFail: 'Изменение не сохранилось: в хранилище осталось прежнее «Готово». Повтори изменение.', local: 'Хранилище недоступно: решения сохраняются только в этом браузере, агент их не увидит.', slow: 'Хранилище пока не отвечает.',
        mapCaption: 'Магента — нарушение, охра — вопрос тебе, бирюза — связь по правилу. Жми на связь или пункт.',
        archCaption: 'Красный пунктир — нарушение, чиним; фиолетовый пунктир — вопрос тебе; сплошная — связь по правилу. Жми на линию: справа откроется её пункт.',
        mapLines: ['Линии', 'Сплошная — связь по правилу', 'Красный пунктир — нарушение, чиним', 'Фиолетовый пунктир — вопрос тебе', 'Клик по линии открывает её пункт справа'],
        mapTypes: { frontend: 'клиент', backend: 'модуль', cloud: 'пакет' },
        edgeOk: 'Связь через публичный вход модуля, правило её разрешает. Решать нечего.', specTitle: 'Что попадёт в спеку', undecided: 'не решено',
        legend: { plain: 'модуль или шаг', new: 'после решения', gate: 'сбой', soft: 'внешние данные', crate: 'контракт', brk: 'проблема', okPill: 'ок', add: 'вопрос' },
        lede: (spec, rev) => `Раунд решений спеки ${spec}, ревизия ${rev}. Жми на связь или пункт: справа проиграется сценарий.`,
    },
    en: {
        replay: '↺ replay', scroll: '← scroll →',
        groups: { fix: ['We fix', 'they break a rule, no choice'], risk: ['Risks', 'close with code or accept'], assumption: ['Assumptions', 'check or accept'], choice: ['Confirm', 'a choice no rule makes'] },
        tags: { fix: 'fixing', risk: 'risk', assumption: 'assumption', choice: 'choice' },
        status: { fixed: '✓ fixing', open: '·', note: 'needs a comment', changed: 'item changed' },
        rec: '★ recommended', chosen: '✓ chosen', fixLine: 'No choice: the spec takes the fix.', cost: 'Cost',
        noteLabel: 'Comment', notePlaceholder: 'what to change or clarify',
        moved: 'The decisions changed while saving. Press Done again.',
        done: 'Done', doneWait: 'Decide every item first', doneOk: 'Decisions saved. Tell the agent "done".',
        saveFail: 'Not saved: ', resetFail: 'The change is not saved: the store still holds the earlier Done. Make the change again.', local: 'The store is unavailable: decisions stay in this browser only, and the agent cannot see them.', slow: 'The store has not answered yet.',
        mapCaption: 'Magenta is a violation, ochre a question for you, teal an edge the rules allow. Click an edge or an item.',
        archCaption: 'Red dashed: a violation we fix; violet dashed: a question for you; solid: an edge the rules allow. Click a line to open its item on the right.',
        mapLines: ['Lines', 'Solid: an edge the rules allow', 'Red dashed: a violation we fix', 'Violet dashed: a question for you', 'Click a line to open its item on the right'],
        mapTypes: { frontend: 'client', backend: 'module', cloud: 'package' },
        edgeOk: 'An edge through the public entry of the module; the rules allow it. Nothing to decide.', specTitle: 'What goes into the spec', undecided: 'undecided',
        legend: { plain: 'module or step', new: 'after the decision', gate: 'failure', soft: 'outside data', crate: 'contract', brk: 'problem', okPill: 'ok', add: 'question' },
        lede: (spec, rev) => `Decision round of spec ${spec}, revision ${rev}. Click an edge or an item: its scenario plays on the right.`,
    },
};
const L = TEXT[board.lang] ?? TEXT.en;
setLabels({ replay: L.replay, scroll: L.scroll });

const KINDS = ['fix', 'risk', 'assumption', 'choice'];
const ID = /^[A-Za-z][A-Za-z0-9_-]{0,40}$/;
const fail = (message) => {
    throw new Error(`board.json: ${message}`);
};
const modules = board.modules ?? [];
const edges = board.edges ?? [];
const items = board.items ?? [];
const moduleById = Object.fromEntries(modules.map((m) => [m.id, m]));
const str = (v) => typeof v === 'string' && v.trim().length > 0;
const isId = (v) => typeof v === 'string' && ID.test(v);
const tags = (v) => Array.isArray(v) && v.length > 0 && v.every(str);
const unique = (list, what) => {
    const seen = new Set();
    for (const id of list) {
        if (seen.has(id)) fail(`duplicate ${what} ${id}`);
        seen.add(id);
    }
};
unique(modules.map((m) => m.id), 'module');
unique(edges.map((e) => e.id), 'edge');
for (const m of modules) if (!isId(m.id) || !Number.isInteger(m.layer)) fail(`module ${m.id}: id and integer layer required`);
for (const e of edges) {
    if (!isId(e.id)) fail(`edge id ${e.id}`);
    if (!moduleById[e.from] || !moduleById[e.to]) fail(`edge ${e.id}: unknown module`);
    if (!['ok', 'fix', 'ask'].includes(e.status ?? 'ok')) fail(`edge ${e.id}: status is ok, fix or ask`);
}
const ids = new Set();
for (const it of items) {
    if (!isId(it.id) || ids.has(it.id)) fail(`item id ${it.id}`);
    ids.add(it.id);
    if (!KINDS.includes(it.kind)) fail(`item ${it.id}: kind is ${KINDS.join(', ')}`);
    if (!str(it.title)) fail(`item ${it.id}: title required`);
    if (it.kind === 'fix' && it.options) fail(`item ${it.id}: a fix has no options`);
    if (it.kind === 'fix' && !str(it.fix)) fail(`item ${it.id}: a fix needs its fix text`);
    if (it.kind === 'fix' && !tags(it.cost)) fail(`item ${it.id}: a fix needs its cost`);
    unique((it.options ?? []).map((o) => o.key), `option key in item ${it.id}:`);
    if (it.kind !== 'fix' && !(it.options?.length >= 2)) fail(`item ${it.id}: two options or more`);
    for (const o of it.options ?? []) if (!isId(o.key) || !str(o.label) || !str(o.how) || !str(o.spec) || !tags(o.cost)) fail(`item ${it.id}: option needs key, label, how, cost, spec`);
    for (const lane of it.scenario ?? []) if (!(lane.steps?.length > 0) || lane.steps.some((st) => !str(st.label))) fail(`item ${it.id}: each scenario lane needs steps with a label`);
    for (const e of it.edges ?? []) if (!edges.some((x) => x.id === e)) fail(`item ${it.id}: unknown edge ${e}`);
    for (const m of it.modules ?? []) if (!moduleById[m]) fail(`item ${it.id}: unknown module ${m}`);
}
const hash = (it) => {
    const edge = (e) => [e.id, e.from, e.to, e.label ?? '', e.status ?? 'ok', e.note ?? ''];
    const mod = (m) => [m.id, m.name ?? '', m.layer, m.owns ?? []];
    const lane = (l) => [l.title ?? '', l.steps.map((st) => [st.label, st.sub ?? '', st.kind ?? 'plain']), l.result ? [l.result.label, !!l.result.bad] : null];
    const option = (o) => [o.key, o.label, o.how, o.cost ?? [], !!o.rec, o.spec, !!o.note];
    const usedEdges = (it.edges ?? []).map((id) => edges.find((e) => e.id === id));
    const usedModules = [...new Set([...(it.modules ?? []), ...usedEdges.flatMap((e) => [e.from, e.to])])].map((id) => moduleById[id]);
    const shown = [it.kind, it.modules ?? [], it.edges ?? [], it.title, it.story ?? '', it.fix ?? '', it.cost ?? [], (it.scenario ?? []).map(lane), usedModules.map(mod), usedEdges.map(edge), (it.options ?? []).map(option)];
    return createHash('sha1').update(JSON.stringify(shown)).digest('hex').slice(0, 10);
};

const textWidth = (s, px) => [...String(s)].length * px;

function scenario(it) {
    const lanes = it.scenario ?? [];
    if (!lanes.length) return '';
    const parts = [];
    const seps = [];
    let y = 8;
    let t = 0.3;
    let width = 0;
    lanes.forEach((lane, index) => {
        if (index) {
            seps.push(y + 4);
            y += 14;
        }
        if (lane.title) {
            parts.push(T(16, y + 14, lane.title, 'lane-s', 'start', A('fade', t)));
            y += 22;
        }
        let x = 16;
        const h = lane.steps.some((s) => s.sub) ? 52 : 44;
        lane.steps.forEach((step, n) => {
            const w = Math.max(96, Math.min(210, Math.max(textWidth(step.label, 8), textWidth(step.sub ?? '', 7)) + 28));
            if (n) {
                parts.push(arrow(`M${x - 34},${y + h / 2} H${x}`, x, y + h / 2, 'r', step.kind === 'gate' ? 'brk' : '', t - 0.35, 0.3));
            }
            parts.push(node(x, y, w, h, step.label, step.sub ? [step.sub] : [], step.kind ?? 'plain', A('pop', t)));
            x += w + 34;
            t += 0.7;
        });
        if (lane.result) {
            const bad = !!lane.result.bad;
            const pw = Math.round([...lane.result.label].length * 7.4 + 26);
            parts.push(arrow(`M${x - 34},${y + h / 2} H${x}`, x, y + h / 2, 'r', bad ? 'brk' : 'ok', t - 0.35, 0.3));
            parts.push(pill(x + pw / 2, y + h / 2, lane.result.label, bad ? 'pill-brk' : 'pill-ok', 'pt', A('pop', t)));
            x += pw;
            t += 0.6;
        }
        width = Math.max(width, x + 16);
        y += h + 12;
        t += 0.4;
    });
    const w = Math.round(width);
    return film({ inner: seps.map((sy) => sep(sy, w)).join('') + parts.join(''), width: w, height: Math.round(y + 4), length: Math.ceil(t + 1), label: it.title, minWidth: Math.min(w, 520) });
}

function layout() {
    const CLS = { ok: 'ok', fix: 'brk', ask: 'add' };
    const labelOf = (e) => (e.label ?? '') + (e.status === 'fix' ? ' ✕' : '');
    const byLayer = new Map();
    for (const m of modules) byLayer.set(m.layer, [...(byLayer.get(m.layer) ?? []), m]);
    const layers = [...byLayer.keys()].sort((a, b) => a - b);
    const rank = Object.fromEntries(layers.map((l, i) => [l, i]));
    const AREA = 600;
    const box = {};
    const rows = [];
    let y = 40;
    for (const layer of layers) {
        const row = byLayer.get(layer);
        const h = Math.max(50, 34 + 15 * row.reduce((n, m) => Math.max(n, (m.owns ?? []).length), 0));
        const gap = 40;
        const w = Math.min(200, (AREA - 40 - gap * (row.length - 1)) / row.length);
        const total = w * row.length + gap * (row.length - 1);
        row.forEach((m, i) => {
            box[m.id] = { x: 20 + (AREA - 40 - total) / 2 + i * (w + gap), y, w, h };
        });
        rows.push({ y, h });
        y += h + 96;
    }
    const height = y - 96 + 30;
    const plan = edges.map((e) => {
        const ra = rank[moduleById[e.from].layer];
        const rb = rank[moduleById[e.to].layer];
        return { e, a: box[e.from], b: box[e.to], ra, rb, span: Math.abs(ra - rb) };
    });
    const out = [];
    const texts = [];
    const pairs = new Map();
    for (const p of plan.filter((q) => q.span === 1)) {
        const key = [Math.min(p.ra, p.rb), p.e.from < p.e.to ? `${p.e.from}|${p.e.to}` : `${p.e.to}|${p.e.from}`].join(':');
        pairs.set(key, [...(pairs.get(key) ?? []), p]);
    }
    for (const group of pairs.values()) {
        const { a, b } = group[0];
        const lo = Math.max(a.x, b.x) + 18;
        const hi = Math.min(a.x + a.w, b.x + b.w) - 18;
        group.forEach((p, i) => {
            const down = p.rb > p.ra;
            const top = down ? p.a : p.b;
            const bottom = down ? p.b : p.a;
            const y1 = top.y + top.h;
            const y2 = bottom.y;
            const mid = (y1 + y2) / 2 + 4;
            const cls = CLS[p.e.status ?? 'ok'];
            const label = labelOf(p.e);
            if (hi - lo >= 30 * (group.length - 1)) {
                const step = group.length > 1 ? Math.min(56, (hi - lo) / (group.length - 1)) : 0;
                const x = (lo + hi) / 2 + (i - (group.length - 1) / 2) * step;
                const end = down ? y2 : y1;
                const d = down ? `M${x},${y1} V${y2 - 11}` : `M${x},${y2} V${y1 + 11}`;
                const left = i < (group.length - 1) / 2 || (group.length === 1 && false);
                out.push({ e: p.e, d, hit: down ? `M${x},${y1} V${y2}` : `M${x},${y2} V${y1}`, x2: x, y2: end, dir: down ? 'd' : 'u', cls });
                if (label) texts.push({ id: p.e.id, x: left ? x - 7 : x + 7, y: mid, anchor: left ? 'end' : 'start', label });
            } else {
                const x1 = p.a.x + p.a.w / 2 + (i - (group.length - 1) / 2) * 24;
                const x2 = p.b.x + p.b.w / 2 + (i - (group.length - 1) / 2) * 24;
                const ys = down ? p.a.y + p.a.h : p.a.y;
                const ye = down ? p.b.y : p.b.y + p.b.h;
                const ym = y1 + 22 + i * 14;
                out.push({ e: p.e, d: `M${x1},${ys} V${ym} H${x2} V${down ? ye - 11 : ye + 11}`, hit: `M${x1},${ys} V${ym} H${x2} V${ye}`, x2, y2: ye, dir: down ? 'd' : 'u', cls });
                if (label) texts.push({ id: p.e.id, x: (x1 + x2) / 2, y: ym - 6, anchor: 'middle', label });
            }
        });
    }
    const skips = plan.filter((p) => p.span > 1).sort((p, q) => p.span - q.span);
    const side = {};
    for (const p of skips) {
        side[p.e.from] = [...(side[p.e.from] ?? []), p.e.id];
        side[p.e.to] = [...(side[p.e.to] ?? []), p.e.id];
    }
    const portY = (id, edgeId) => {
        const list = side[id];
        const b = box[id];
        const step = Math.min(14, (b.h - 16) / Math.max(1, list.length - 1));
        return b.y + b.h / 2 + (list.indexOf(edgeId) - (list.length - 1) / 2) * step;
    };
    let channel = 0;
    let width = AREA;
    skips.forEach((p) => {
        const lo = Math.min(p.ra, p.rb);
        const hi = Math.max(p.ra, p.rb);
        const spanned = modules.filter((m) => rank[m.layer] >= lo && rank[m.layer] <= hi).map((m) => box[m.id]);
        const top = Math.min(p.a.y, p.b.y);
        const bottom = Math.max(p.a.y + p.a.h, p.b.y + p.b.h);
        const clear = texts.filter((t) => t.anchor === 'start' && t.y > top && t.y < bottom).map((t) => t.x + textWidth(t.label, 7.4) - 14);
        const cx = Math.max(...spanned.map((b) => b.x + b.w), ...clear, channel - 16) + 24;
        channel = cx + 16;
        const y1 = portY(p.e.from, p.e.id);
        const y2 = portY(p.e.to, p.e.id);
        const xa = p.a.x + p.a.w;
        const xb = p.b.x + p.b.w;
        const cls = CLS[p.e.status ?? 'ok'];
        out.push({ e: p.e, d: `M${xa},${y1} H${cx} V${y2} H${xb + 11}`, hit: `M${xa},${y1} H${cx} V${y2} H${xb}`, x2: xb, y2, dir: 'l', cls });
        const label = labelOf(p.e);
        if (label) {
            texts.push({ id: p.e.id, x: cx + 7, y: (y1 + y2) / 2 + 4, anchor: 'start', label });
            width = Math.max(width, cx + 14 + textWidth(label, 7.4));
        }
    });
    for (const p of plan.filter((q) => q.span === 0)) {
        const rowTop = p.a.y;
        const ym = rowTop - 14 - out.filter((o) => o.same).length * 12;
        const x1 = p.a.x + p.a.w / 2;
        const x2 = p.b.x + p.b.w / 2 + (x1 < p.b.x ? -16 : 16);
        out.push({ e: p.e, same: true, d: `M${x1},${rowTop} V${ym} H${x2} V${p.b.y - 11}`, hit: `M${x1},${rowTop} V${ym} H${x2} V${p.b.y}`, x2, y2: p.b.y, dir: 'd', cls: CLS[p.e.status ?? 'ok'] });
        const label = labelOf(p.e);
        if (label) texts.push({ id: p.e.id, x: (x1 + x2) / 2, y: ym - 5, anchor: 'middle', label });
    }
    const W = Math.ceil(width + 12);
    const nodes = modules.map((m) => {
        const b = box[m.id];
        return `<g class="mod" data-mod="${esc(m.id)}">${node(b.x, b.y, b.w, b.h, m.name ?? m.id, m.owns ?? [])}</g>`;
    });
    const drawn = out.map((o) => {
        const t = texts.find((x) => x.id === o.e.id);
        const name = labelOf(o.e) || o.e.id;
        return `<g class="pk" data-pick="${esc(o.e.id)}" tabindex="0" role="button" aria-label="${esc(name)}"><path d="${o.hit}" class="hit"/><path d="${o.d}" class="edge ${o.cls}"/>${head(o.x2, o.y2, o.dir, o.cls)}${t ? T(t.x, t.y, t.label, 'ms', t.anchor) : ''}</g>`;
    });
    return `<figure class="plate ov"><svg viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(board.title ?? 'map')}">${nodes.join('')}${drawn.join('')}</svg><figcaption>${esc(L.mapCaption)}</figcaption></figure>`;
}

const optCard = (o) => `<button type="button" class="dbtn" data-k="${esc(o.key)}">
  <span class="ot">${esc(o.label)}${o.rec ? `<i>${esc(L.rec)}</i>` : ''}</span>
  <span class="oh">${esc(o.how)}</span>
  <span class="oc">${(o.cost ?? []).map((c) => `<em>${esc(c)}</em>`).join('')}</span>
</button>`;
const TONE = { fix: 'brk', risk: 'brk', assumption: 'add', choice: 'ok' };
const panel = (it) => `<div class="pane" data-pane="${esc(it.id)}" hidden>
  <div class="dhead"><h3>${esc(it.title)}</h3><span class="dtag ${TONE[it.kind]}">${esc(L.tags[it.kind])}</span></div>
  ${it.story ? `<p class="what">${esc(it.story)}</p>` : ''}
  ${scenario(it)}
  ${it.kind === 'fix' ? `<p class="okline">${esc(L.fixLine)} ${esc(it.fix ?? '')}${it.cost?.length ? ` ${esc(L.cost)}: ${esc(it.cost.join(', '))}.` : ''}</p>` : ''}
  ${it.options ? `<div class="dbtns">${it.options.map(optCard).join('')}</div>
  <label class="note"><span>${esc(L.noteLabel)}</span><textarea rows="2" placeholder="${esc(L.notePlaceholder)}"></textarea></label>` : ''}
</div>`;
const edgePanel = (e) => `<div class="pane" data-pane="${esc(e.id)}" hidden>
  <div class="dhead"><h3>${esc(`${moduleById[e.from].name ?? e.from} → ${moduleById[e.to].name ?? e.to}`)}</h3><span class="dtag ok">${esc(e.label ?? '')}</span></div>
  <p class="okline">${esc(e.note ?? L.edgeOk)}</p>
</div>`;
const row = (it) => `<button type="button" class="row" data-row="${esc(it.id)}"><span class="rk-dot ${TONE[it.kind]}"></span><span class="rt">${esc(it.title)}</span><span class="rs" data-rs></span></button>`;
const groups = KINDS.filter((k) => items.some((it) => it.kind === k))
    .map((k) => `<section class="grp ${TONE[k]}"><div class="gh"><b>${esc(L.groups[k][0])}</b><span>${esc(L.groups[k][1])}</span></div><div class="rows">${items.filter((it) => it.kind === k).map(row).join('')}</div></section>`)
    .join('');


const ARCHIFY = process.env.ARCHIFY_CLI ?? join(homedir(), '.agents/skills/interactive-diagram/bin/archify.mjs');
const TYPES = new Set(['frontend', 'backend', 'database', 'cloud', 'security', 'messagebus', 'external']);
const units = (text) => [...String(text)].reduce((n, ch) => n + (/[Ѐ-ӿ]/.test(ch) ? 1.15 : ch.charCodeAt(0) > 0x2e80 ? 2 : 1), 0);
function archifyCandidate() {
    const byLayer = new Map();
    for (const m of modules) byLayer.set(m.layer, [...(byLayer.get(m.layer) ?? []), m]);
    const layers = [...byLayer.keys()].sort((a, b) => a - b);
    const rows = layers.map((l) => [...byLayer.get(l)]);
    const near = (id) => edges.filter((e) => e.from === id || e.to === id).map((e) => (e.from === id ? e.to : e.from));
    for (let pass = 0; pass < 6; pass++) {
        const slot = {};
        rows.forEach((row) => row.forEach((m, i) => (slot[m.id] = (i + 0.5) / row.length)));
        const order = pass % 2 ? [...rows].reverse() : rows;
        for (const row of order) {
            const score = (m) => {
                const xs = near(m.id).filter((id) => slot[id] !== undefined).map((id) => slot[id]);
                return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : slot[m.id];
            };
            row.sort((a, b) => score(a) - score(b));
            row.forEach((m, i) => (slot[m.id] = (i + 0.5) / row.length));
        }
    }
    const size = (m) => {
        const sub = (m.owns ?? []).join(' · ');
        const w = Math.max(150, Math.min(300, Math.ceil(Math.max(units(m.name ?? m.id) * 7.2 + 40, units(sub) * 5.4 + 16))));
        return [w, 64];
    };
    const gapX = 120;
    const rowW = rows.map((row) => row.reduce((n, m) => n + size(m)[0], 0) + gapX * (row.length - 1));
    const maxW = Math.max(...rowW);
    const components = [];
    rows.forEach((row, r) => {
        let x = 40 + (maxW - rowW[r]) / 2;
        for (const m of row) {
            const [w, h] = m.size ?? size(m);
            const type = TYPES.has(m.type) ? m.type : m.layer === layers[0] ? 'frontend' : m.layer === layers.at(-1) ? 'cloud' : 'backend';
            const c = { id: m.id, type, label: m.name ?? m.id, pos: m.pos ?? [Math.round(x), 40 + r * 190], size: [w, h] };
            const sub = (m.owns ?? []).join(' · ');
            if (sub) c.sublabel = sub;
            components.push(c);
            x += w + gapX;
        }
    });
    const boxes = Object.fromEntries(components.map((c) => [c.id, c]));
    const VARIANT = { fix: 'security', ask: 'dashed' };
    const connections = edges.map((e) => {
        const c = { id: e.id, from: e.from, to: e.to };
        const a = boxes[e.from];
        const b = boxes[e.to];
        const overlap = Math.min(a.pos[0] + a.size[0], b.pos[0] + b.size[0]) - Math.max(a.pos[0], b.pos[0]);
        if (overlap >= 40 && b.pos[1] >= a.pos[1] + a.size[1] + 40) Object.assign(c, { fromSide: 'bottom', toSide: 'top' });
        if (overlap >= 40 && a.pos[1] >= b.pos[1] + b.size[1] + 40) Object.assign(c, { fromSide: 'top', toSide: 'bottom' });
        if (e.label) c.label = e.label;
        const owner = edgeOwner[e.id];
        const asked = owner && items.find((it) => it.id === owner)?.kind !== 'fix';
        const status = e.status === 'ok' && asked ? 'ask' : e.status;
        if (VARIANT[status]) c.variant = VARIANT[status];
        return c;
    });
    const usedTypes = [...new Set(components.map((c) => c.type))];
    const legendNames = { ...L.mapTypes, ...(board.legend ?? {}) };
    const entries = Object.fromEntries(usedTypes.filter((t) => legendNames[t]).map((t) => [t, { label: legendNames[t] }]));
    return {
        schema_version: 1,
        diagram_type: 'architecture',
        meta: { title: board.title ?? 'map', locale: board.lang === 'ru' ? 'ru' : 'en', output: 'map.html', quality_profile: 'standard', ...(Object.keys(entries).length ? { legend: { mode: 'auto', entries } } : {}) },
        components,
        connections,
        cards: [{ dot: 'rose', title: L.mapLines[0], items: L.mapLines.slice(1) }],
    };
}
function archifyMap() {
    if (process.env.BOARD_MAP === 'paper' || !existsSync(ARCHIFY) || !modules.length) return null;
    const dir = mkdtempSync(join(tmpdir(), 'board-map-'));
    const cand = join(dir, 'candidate.json');
    const out = join(dir, 'map.html');
    const candidate = archifyCandidate();
    const byLabel = new Map(candidate.connections.filter((c) => c.label).map((c) => [c.label, c]));
    for (let attempt = 0; ; attempt++) {
        writeFileSync(cand, JSON.stringify(candidate, null, 1));
        try {
            execFileSync(process.execPath, [ARCHIFY, 'render', 'architecture', cand, out, '--quality', 'standard'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
            break;
        } catch (err) {
            const text = `${err.stdout ?? ''}${err.stderr ?? ''}`;
            const fixes = [...text.matchAll(/^- Label "(.+)" overlaps[\s\S]*?Suggested fix: set labelAt \[(-?\d+), (-?\d+)\]/gm)];
            let moved = 0;
            for (const [, label, x, y] of fixes) {
                const c = byLabel.get(label);
                if (c && !c.labelAt) {
                    c.labelAt = [Number(x), Number(y)];
                    moved++;
                }
            }
            if (!moved || attempt >= 4) {
                process.stderr.write(`board: archify map failed, paper map used instead (${dir})\n${text}\n`);
                return null;
            }
        }
    }
    process.stderr.write(`board: archify map ${out}\n`);
    const html = readFileSync(out, 'utf8');
    return `<figure class="plate ov archmap"><iframe id="mapframe" class="mapframe" title="${esc(board.title ?? 'map')}" srcdoc="${esc(html)}"></iframe><figcaption>${esc(L.archCaption)}</figcaption></figure>`;
}

const edgeOwner = {};
for (const it of items) for (const e of it.edges ?? []) edgeOwner[e] ??= it.id;
const looseEdges = edges.filter((e) => !edgeOwner[e.id]);

const body = `<p class="banner" id="banner" hidden></p>
<div class="bar-wrap"><div class="pbar"><i id="pfill"></i></div><span class="ptext" id="ptext"></span><button type="button" class="publish" id="publish" aria-disabled="true">${esc(L.done)}</button></div>
${modules.length ? `<div class="mapwrap">${archifyMap() ?? layout()}</div>` : ''}
<div class="board" id="board">
  <div class="left">
    <div class="grps">${groups}</div>
  </div>
  <aside class="right" id="right">${items.map(panel).join('\n')}${looseEdges.map(edgePanel).join('\n')}</aside>
</div>
<details class="spec"><summary>${esc(L.specTitle)}</summary><pre id="spec"></pre></details>
<div class="toast" id="toast" role="status"></div>`;

const used = new Set();
const SHAPE = { 'c-plain': 'plain', 'c-new': 'new', 'c-soft': 'soft', 'c-gate': 'gate', crate: 'crate', 'pill-brk': 'brk', 'pill-ok': 'okPill', 'pill-add': 'add' };
for (const [, value] of body.matchAll(/class="([^"]*)"/g)) for (const token of value.split(/\s+/)) if (SHAPE[token]) used.add(SHAPE[token]);
const legend = keys([...used].map((shape) => [shape, L.legend[shape]]));

const DATA = {
    board: board.id ?? createHash('sha1').update(String(board.spec)).digest('hex').slice(0, 10),
    rev: board.rev ?? 1,
    order: items.filter((it) => it.kind !== 'fix').map((it) => it.id),
    hash: Object.fromEntries(items.map((it) => [it.id, hash(it)])),
    options: Object.fromEntries(items.filter((it) => it.options).map((it) => [it.id, Object.fromEntries(it.options.map((o) => [o.key, { label: o.label, spec: o.spec, note: !!o.note }]))])),
    title: Object.fromEntries(items.map((it) => [it.id, it.title])),
    kind: Object.fromEntries(items.map((it) => [it.id, it.kind])),
    fix: Object.fromEntries(items.filter((it) => it.kind === 'fix').map((it) => [it.id, it.fix ?? it.title])),
    edgeOwner,
    modules: Object.fromEntries(items.map((it) => [it.id, it.modules ?? []])),
    edges: Object.fromEntries(items.map((it) => [it.id, it.edges ?? []])),
    groups: Object.fromEntries(KINDS.map((k) => [k, L.groups[k][0]])),
    text: { moved: L.moved, status: L.status, done: L.done, doneWait: L.doneWait, doneOk: L.doneOk, saveFail: L.saveFail, resetFail: L.resetFail, local: L.local, slow: L.slow, undecided: L.undecided },
};

const SCRIPT = `<script>
(function(){
var D=${JSON.stringify(DATA).replace(/</g, '\\u003c')};
var S={},cur=null,seen={},db=null,LOCAL='spec-board:'+D.board,queue={},failed={},sDone=false,inflight=0,resetP=null,epoch=0,pend={},server=null,stat=null,attempt=null,clicking=false,ready,open,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
ready=new Promise(function(r){open=r;});
function all(s){return [].slice.call(document.querySelectorAll(s));}
function $(id){return document.getElementById(id);}
var toast=$('toast'),tt=0;
function say(t){toast.textContent=t;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show');},2200);}
function banner(t){var b=$('banner');b.textContent=t||'';b.hidden=!t;}
function valid(id){var v=S[id];return !!(v&&v.h===D.hash[id]&&D.options[id]&&D.options[id][v.k]);}
function settled(id){if(!valid(id))return false;var v=S[id];return !(D.options[id][v.k].note&&!(v.note||'').trim());}
function loadLocal(){try{S=JSON.parse(localStorage.getItem(LOCAL)||'{}')||{};}catch(e){S={};}}
function saveLocal(){try{localStorage.setItem(LOCAL,JSON.stringify(S));}catch(e){}}
function status(body){
  queue.$status=(queue.$status||Promise.resolve()).then(function(){return db.doc('board/status').set(Object.assign({rev:D.rev,at:new Date().toISOString()},body));});
  var p=queue.$status;queue.$status=p.catch(function(){});return p;
}
function reset(){
  if(!sDone&&!inflight)return Promise.resolve();
  if(!resetP)resetP=status({done:false}).then(function(){resetP=null;sDone=false;},function(e){resetP=null;throw e;});
  return resetP;
}
function rows(snap){var got={};snap.docs.forEach(function(d){if(d.exists)got[d.id]=Object.assign({},d.data());});return got;}
function same(got,answers){return D.order.every(function(id){var v=got[id],a=answers&&answers[id];return !!v&&!!a&&v.k===a.k&&v.h===a.h&&(v.note||'')===(a.note||'');});}
function busy(){return Object.keys(pend).some(function(id){return pend[id]>0;})||inflight>0;}
function heal(){if(server&&stat&&stat.done&&stat.rev===D.rev&&!busy()&&!same(server,stat.answers))reset().catch(function(){});}
function write(id){
  var body=S[id];
  epoch++;
  if(!db){saveLocal();return;}
  var ref=db.doc('decisions/'+id);
  pend[id]=(pend[id]||0)+1;
  var copy=body?JSON.parse(JSON.stringify(body)):null;
  queue[id]=(queue[id]||Promise.resolve()).then(function(){return ready;}).then(function(){return reset().catch(function(e){throw {reset:e};});}).then(function(){return copy?ref.set(copy):ref.delete();}).then(function(){delete failed[id];},function(e){failed[id]=1;say(e&&e.reset?D.text.resetFail:D.text.saveFail+((e&&e.code)||e));}).then(function(){pend[id]--;heal();});
}
function pick(id,scroll){
  cur=id;
  all('.pane').forEach(function(p){
    var on=p.dataset.pane===id;p.hidden=!on;
    if(on&&!reduce){if(seen[id]){var b=p.querySelector('.replay');if(b){b.disabled=false;setTimeout(function(){b.click();},30);}}seen[id]=1;}
  });
  var mods=D.modules[id]||[],eds=D.edges[id]||[];
  all('[data-pick]').forEach(function(g){g.classList.toggle('picked',g.dataset.pick===id||eds.indexOf(g.dataset.pick)>=0);});
  all('[data-mod]').forEach(function(g){g.classList.toggle('picked',mods.indexOf(g.dataset.mod)>=0);});
  all('[data-row]').forEach(function(r){r.classList.toggle('picked',r.dataset.row===id);});
  frameMark(id,eds,mods);
  if(scroll==='map')$('board').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
  else if(scroll&&innerWidth<=900)$('right').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
  render();
}
function render(){
  var done=0;D.order.forEach(function(id){if(settled(id))done++;});
  all('[data-pick]').forEach(function(g){var o=D.edgeOwner[g.dataset.pick];g.classList.toggle('done',!!o&&(D.kind[o]==='fix'||settled(o)));});
  all('[data-row]').forEach(function(r){
    var id=r.dataset.row,fx=D.kind[id]==='fix',v=S[id],t;
    if(fx)t=D.text.status.fixed;else if(settled(id))t='✓ '+D.options[id][v.k].label;else if(valid(id))t=D.text.status.note;else if(v)t=D.text.status.changed;else t=D.text.status.open;
    r.classList.toggle('done',fx||settled(id));r.querySelector('[data-rs]').textContent=t;
  });
  all('.pane').forEach(function(p){
    var id=p.dataset.pane,v=valid(id)?S[id]:null;
    p.querySelectorAll('.dbtn').forEach(function(b){var on=!!v&&b.dataset.k===v.k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
    var ta=p.querySelector('textarea');if(ta&&document.activeElement!==ta)ta.value=(S[id]&&S[id].note)||'';
  });
  $('pfill').style.width=(D.order.length?100*done/D.order.length:100)+'%';
  $('ptext').textContent=done+' / '+D.order.length;
  var ready=done===D.order.length,pub=$('publish');pub.classList.toggle('ready',ready);pub.setAttribute('aria-disabled',ready?'false':'true');
  var out=[];
  Object.keys(D.fix).forEach(function(id){out.push('✓ '+D.fix[id]);});
  D.order.forEach(function(id){var v=S[id];out.push(settled(id)?'✓ '+D.options[id][v.k].spec+(v.note?' ('+v.note.trim()+')':''):'? '+D.title[id]+': '+D.text.undecided);});
  $('spec').textContent=out.join('\\n');
}
all('[data-pick]').forEach(function(g){
  var go=function(){pick(D.edgeOwner[g.dataset.pick]||g.dataset.pick,'map');};
  g.addEventListener('click',go);
  g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});
});
all('[data-row]').forEach(function(r){r.addEventListener('click',function(){pick(r.dataset.row,true);});});
function frameDoc(){var f=$('mapframe');try{return f&&f.contentDocument;}catch(e){return null;}}
function frameMark(id,eds,mods){
  var d=frameDoc();if(!d)return;
  d.querySelectorAll('[data-edge-id]').forEach(function(g){g.classList.toggle('bpick',g.dataset.edgeId===id||eds.indexOf(g.dataset.edgeId)>=0);});
  d.querySelectorAll('[data-node-id]').forEach(function(g){g.classList.toggle('bpick',mods.indexOf(g.dataset.nodeId)>=0);});
}
function frameWire(){
  var d=frameDoc();if(!d||d.__board)return;d.__board=1;
  var st=d.createElement('style');
  st.textContent='path.bpick[data-edge-id]{stroke-width:3.2px!important;filter:drop-shadow(0 0 3px rgba(214,51,132,.55))}g.bpick[data-node-id] rect{stroke-width:3px!important}[data-edge-id]{cursor:pointer}';
  d.head.appendChild(st);
  d.addEventListener('click',function(e){
    var g=e.target.closest&&e.target.closest('[data-edge-id]');if(!g)return;
    var eid=g.dataset.edgeId;pick(D.edgeOwner[eid]||eid,'map');
  },true);
  if(cur)pick(cur);
}
if($('mapframe')){$('mapframe').addEventListener('load',frameWire);frameWire();}
all('.pane').forEach(function(p){
  var id=p.dataset.pane;
  p.querySelectorAll('.dbtn').forEach(function(b){b.addEventListener('click',function(){
    if(valid(id)&&S[id].k===b.dataset.k){delete S[id];write(id);render();return;}
    var note=(S[id]&&S[id].note)||'';
    S[id]={k:b.dataset.k,note:note,h:D.hash[id],rev:D.rev,at:new Date().toISOString()};write(id);render();
    if(!settled(id)){var ta=p.querySelector('textarea');if(ta)ta.focus();return;}
    var i=D.order.indexOf(id),next=D.order.slice(i+1).concat(D.order.slice(0,i)).find(function(x){return !settled(x);});
    if(next)setTimeout(function(){pick(next,false);},450);
  });});
  var ta=p.querySelector('textarea');
  if(ta)ta.addEventListener('change',function(){
    if(!S[id])S[id]={k:'',h:D.hash[id],rev:D.rev};
    S[id]=Object.assign({},S[id],{note:ta.value,at:new Date().toISOString()});write(id);render();
  });
});
$('publish').addEventListener('click',function(){
  if(this.getAttribute('aria-disabled')==='true'){say(D.text.doneWait);return;}
  document.querySelector('details.spec').open=true;
  if(!db){say(D.text.local);return;}
  if(clicking)return;
  clicking=true;
  var at=epoch,answers={};
  D.order.forEach(function(id){var v=S[id]||{};answers[id]={k:v.k,h:v.h,note:v.note||''};});
  Promise.all(Object.keys(queue).map(function(k){return queue[k];})).then(function(){
    if(epoch!==at||!D.order.every(settled)){say(D.text.moved);return;}
    var bad=Object.keys(failed);
    if(bad.length){say(D.text.saveFail+bad.join(', '));return;}
    inflight++;
    var att={answers:answers,changed:false},nonce=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2));
    attempt=att;
    return db.collection('decisions').get().then(function(snap){
      if(epoch!==at||att.changed||snap.metadata.fromCache||!same(rows(snap),answers)){say(D.text.moved);return;}
      return status({done:true,answers:answers,nonce:nonce}).then(function(){
        sDone=true;
        if(epoch!==at||att.changed){say(D.text.moved);return reset().catch(function(){say(D.text.resetFail);});}
        say(D.text.doneOk);
      });
    }).finally(function(){inflight--;if(attempt===att)attempt=null;heal();});
  }).catch(function(e){say(D.text.saveFail+((e&&e.code)||e));}).finally(function(){clicking=false;});
});
addEventListener('beforeunload',function(e){if(busy()||resetP||clicking)e.preventDefault();});
function first(){pick(D.order.find(function(x){return !settled(x);})||D.order[0]||Object.keys(D.fix)[0],false);}
loadLocal();first();
var c=window.claude;
if(c&&c.use)c.use('db').then(function(store){
  if(!store){banner(D.text.local);return;}
  db=store;
  var timer=setTimeout(function(){banner(D.text.slow);},10000);
  db.collection('decisions').onSnapshot(function(snap){
    if(!snap.metadata.fromCache){clearTimeout(timer);banner('');}
    var got=rows(snap),next=Object.assign({},got);
    if(!snap.metadata.fromCache&&attempt&&!same(got,attempt.answers))attempt.changed=true;
    if(!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites){server=got;heal();}
    Object.keys(pend).forEach(function(id){if(pend[id]>0){if(S[id])next[id]=S[id];else delete next[id];}});
    S=next;render();
  },function(e){clearTimeout(timer);banner(D.text.saveFail+((e&&e.code)||e));});
  db.doc('board/status').onSnapshot(function(d){
    stat=d.exists?d.data():null;
    if(stat&&stat.done&&stat.rev===D.rev)sDone=true;
    if(!d.metadata.fromCache){open();heal();}
  },function(){sDone=true;open();});
});
else banner(D.text.local);
})();
</script>`;

const EXTRA_CSS = `
.wrap{gap:24px}
.banner{margin:0;padding:8px 12px;border:1.5px solid var(--ochre);border-radius:10px;background:var(--yellowSoft);font-size:14px}
.bar-wrap{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--paper);padding-block:10px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;border-bottom:1.5px solid var(--deep)}
.pbar{flex:1 1 200px;height:10px;border:1.5px solid var(--ink);border-radius:6px;overflow:hidden;background:var(--plate)}
.pbar i{display:block;height:100%;width:0;background:var(--teal);transition:width .3s}
.ptext{font-family:var(--mono);font-size:13px;color:var(--ink2)}
.publish{font:600 14px var(--sans);padding:7px 14px;border-radius:8px;border:1.5px solid var(--ink);background:var(--plate);color:var(--ink3);cursor:pointer}
.publish.ready{background:var(--teal);color:var(--onTeal)}
.mapwrap{margin-block:14px 22px;min-width:0}
.mapframe{display:block;width:100%;height:min(980px,90vh);border:0;border-radius:8px;background:var(--plate)}
.board{scroll-margin-top:calc(env(safe-area-inset-top,0px) + 64px)}
.board{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:22px;align-items:start}
@media (max-width:900px){.board{grid-template-columns:minmax(0,1fr)}}
.left{display:grid;gap:14px;min-width:0}
.right{position:sticky;top:calc(env(safe-area-inset-top,0px) + 64px);min-width:0}
@media (max-width:900px){.right{position:static}}
.ov{padding:8px}
.ov svg{display:block;width:100%;height:auto}
.ov figcaption{font-size:13px;color:var(--ink2);padding:4px 8px 0}
.pk{cursor:pointer;outline:none}
.pk .hit{fill:none;stroke:transparent;stroke-width:20}
.pk:hover .edge,.pk:focus-visible .edge{stroke-width:4.6}
.pk.picked .edge{stroke-width:5}
.pk.done .edge.brk,.pk.done .head.brk{opacity:.45}
.mod.picked rect{stroke:var(--magenta);stroke-width:3.4}
.grps{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
.grp{border:1.5px solid var(--ink);border-left-width:6px;border-radius:10px;padding:8px 10px 10px;display:grid;gap:6px;align-content:start}
.grp.brk{border-left-color:var(--magenta)}
.grp.add{border-left-color:var(--ochre)}
.grp.ok{border-left-color:var(--teal)}
.gh{display:flex;flex-direction:column}
.gh b{font:600 15px var(--sans)}
.gh span{font-size:12.5px;color:var(--ink2)}
.rows{display:grid;grid-template-columns:minmax(0,1fr);gap:6px}
.rk-dot{flex:none;width:10px;height:10px;border-radius:50%;border:1.5px solid var(--ink);align-self:center}
.rk-dot.brk{background:var(--magenta);border-color:var(--magenta)}
.rk-dot.add{background:var(--yellow);border-color:var(--ochre)}
.rk-dot.ok{background:var(--teal);border-color:var(--teal)}
.row{display:flex;gap:8px;align-items:baseline;text-align:left;font:500 14px var(--sans);padding:8px 12px;border-radius:10px;border:1.5px solid var(--ink);background:var(--plate);color:var(--ink);cursor:pointer;min-width:0}
.row .rt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row .rs{font-size:12.5px;color:var(--ink3);max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row.done .rs{color:var(--tealDeep)}
.row.picked,.row:focus-visible{outline:2.5px solid var(--teal);outline-offset:1px}
.pane{display:grid;gap:10px}
.pane[hidden]{display:none}
.pane>*{min-width:0}
.pane .plate{margin:0}
.dhead{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.dhead h3{margin:0;font:600 20px/1.25 var(--sans)}
.dtag{font-family:var(--mono);font-size:12px;padding:1px 9px;border-radius:999px;border:1.5px solid var(--ink)}
.dtag.brk{background:var(--magenta);color:var(--onTeal);border-color:var(--magenta)}
.dtag.add{background:var(--yellowSoft)}
.dtag.ok{background:var(--teal);color:var(--onTeal);border-color:var(--teal)}
.okline{margin:0;color:var(--ink2)}
.what{margin:0;font-size:15.5px;line-height:1.5}
.dbtns{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.dbtn{display:grid;gap:6px;align-content:start;text-align:left;font:400 14px/1.45 var(--sans);padding:12px 14px;border-radius:12px;border:1.5px solid var(--ink);background:var(--plate);color:var(--ink);cursor:pointer;box-shadow:3px 3px 0 var(--deep);transition:transform .08s,box-shadow .08s}
.dbtn:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--deep)}
.dbtn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--deep)}
.dbtn:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.dbtn .ot{font:600 16px var(--sans);display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.dbtn .ot i{font:500 12px var(--mono);font-style:normal;color:var(--ochre)}
.dbtn .oh{color:var(--ink2)}
.dbtn .oc{display:flex;flex-wrap:wrap;gap:5px}
.dbtn .oc em{font:500 12px var(--mono);font-style:normal;padding:1px 8px;border-radius:999px;border:1.2px solid var(--ink3)}
.dbtn.on{border-color:var(--teal);border-width:3px;padding:10.5px 12.5px}
.dbtn.on .ot::after{content:"${L.chosen}";font:600 12px var(--mono);color:var(--teal);margin-left:auto}
.note{display:grid;gap:4px;font-size:13px;color:var(--ink2)}
.note textarea{font:400 14px var(--sans);padding:8px 10px;border-radius:10px;border:1.5px solid var(--ink3);background:var(--plate);color:var(--ink);resize:vertical}
details.spec summary{cursor:pointer;font:600 15px var(--sans)}
details.spec pre{font-family:var(--mono);font-size:12.5px;background:var(--plate);border:1.5px solid var(--ink);border-radius:10px;padding:12px 14px;overflow-x:auto;white-space:pre-wrap}
.toast{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:var(--ink);color:var(--paper);padding:8px 14px;border-radius:10px;font:500 14px var(--sans);opacity:0;transition:opacity .2s;pointer-events:none;max-width:calc(100vw - 32px)}
.toast.show{opacity:1}
@media (prefers-reduced-motion:reduce){.pbar i,.dbtn{transition:none}}
`;

let html = page({
    title: board.pageTitle ?? 'Spec Decision Board',
    h1: esc(board.title ?? 'decisions'),
    lede: esc(L.lede(board.spec ?? '', board.rev ?? 1)),
    keys: legend,
    sections: [body],
    standalone: false,
    lang: board.lang ?? 'en',
    meta: '<meta name="claude:viewport-fit-sides" content="cover">',
});
html = html.replace('</style>', `${EXTRA_CSS}\n</style>`) + SCRIPT;
writeFileSync(output, html);
console.log(JSON.stringify({ output, bytes: Buffer.byteLength(html, 'utf8'), toDecide: DATA.order, hash: DATA.hash }));
