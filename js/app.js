// =============================================================
//  APP-SPECIFIEKE CODE — VERVANG DIT BESTAND PER APP
// =============================================================
// De domeinregels staan in items.js. Dit bestand bouwt het scherm op via de Core-context.

import { h } from './core/dom.js';
import * as ui from './core/ui.js';
import { newRecord, alive, updateById, removeById } from './core/records.js';
import { APP } from './config.js';
import { SCHEMA, initialData, migrate, merge, getMutationTimestamp } from './items.js';

const { filterControl, emptyState, card, chartCard } = ui;
const viewKey = `${APP.storagePrefix}:demo-detail`;
let filter = 'all';
let expanded = false;
try { expanded = localStorage.getItem(viewKey) === '1'; } catch { /* opslag niet beschikbaar */ }

const themes = [
  ['', 'Systeem'], ['light', 'Licht'], ['dark', 'Donker'], ['black', 'Zwart'],
  ['navy', 'Nachtblauw'], ['soft', 'Zacht'], ['contrast', 'Hoog contrast'],
];
const themeKey = `${APP.storagePrefix}:demo-theme`;
let theme = '';
if (chartCard) {
  try {
    const saved = localStorage.getItem(themeKey);
    if (themes.some(([id]) => id === saved)) theme = saved;
  } catch { /* systeemvoorkeur blijft actief */ }
  applyTheme(theme);
}

function applyTheme(value) {
  if (value) document.documentElement.dataset.pwaTheme = value;
  else delete document.documentElement.dataset.pwaTheme;
}

function themeControl() {
  const select = h('select', { onChange: (event) => {
    theme = event.target.value;
    applyTheme(theme);
    try { localStorage.setItem(themeKey, theme); } catch { /* sessiekeuze blijft geldig */ }
  } }, themes.map(([value, name]) => h('option', { value }, name)));
  select.value = theme;
  return h('label', { class: 'field' }, h('span', {}, 'Thema'), select);
}

function drawSummary(host, total, open) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 100 48');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${open} open, ${total - open} klaar`);
  for (const [count, y, trend] of [[open, 13, 'open'], [total - open, 32, 'positive']]) {
    const bar = document.createElementNS(namespace, 'rect');
    bar.setAttribute('x', '5');
    bar.setAttribute('y', y);
    bar.setAttribute('height', '10');
    bar.setAttribute('width', total ? (90 * count) / total : 0);
    bar.setAttribute('class', `demo-bar demo-bar-${trend}`);
    svg.append(bar);
  }
  host.append(svg, h('p', {}, `Open: ${open} · Klaar: ${total - open}`));
}

export const app = {
  // Schermen in de navigatie. icon: een naam uit core/nav.js (ICONS) of een lijst SVG-paden.
  screens: [
    { id: 'items', label: 'Lijst', icon: 'list' },
    { id: 'summary', label: 'Overzicht', icon: 'chart' },
  ],

  // De schil weigert te bewerken/synchroniseren als gegevens een hoger schema
  // hebben dan dit (dan draait er ergens al een nieuwere app-versie).
  schemaVersion: SCHEMA,

  initialData,
  migrate,
  merge,
  getMutationTimestamp,

  render(root, ctx) {
    const all = alive(ctx.data.items);
    const open = all.filter((i) => !i.done).length;
    ctx.setBadge('items', open);

    if (ctx.screen === 'summary') {
      const summary = chartCard
        ? chartCard({ title: 'Stand', render: (host) => drawSummary(host, all.length, open) }).element
        : card('Stand', h('p', {}, `Open: ${open} · Klaar: ${all.length - open}`));
      root.replaceChildren(summary, ...(chartCard ? [themeControl()] : []), h('div', { class: 'button-row' },
        h('button', { class: 'btn', type: 'button', onClick: () => ctx.go('items') }, 'Naar de lijst')));
      return;
    }

    const items = all
      .filter((i) => filter === 'all' || (filter === 'done') === !!i.done)
      .sort((a, b) => Number(a.done) - Number(b.done) || b.createdAt - a.createdAt);

    const input = h('input', {
      name: 'title', type: 'text', placeholder: 'Nieuw item…', autocomplete: 'off', required: true,
    });

    const form = h('form', {
      class: 'card add-form',
      onSubmit: async (e) => {
        e.preventDefault();
        const title = input.value.trim();
        if (!title) return;
        try {
          await ctx.update((d) => { d.items.push(newRecord({ title, done: false })); });
        } catch { return; } // Core toont de opslagfout en houdt het veld intact.
        root.querySelector('input[name=title]')?.focus();
      },
    }, h('label', { class: 'field' }, h('span', {}, 'Nieuw item'), input), h('button', { class: 'btn btn-primary', type: 'submit' }, 'Toevoegen'));

    const filters = filterControl({
      label: 'Statusfilter',
      options: [{ value: 'all', label: 'Alles' }, { value: 'open', label: 'Open' }, { value: 'done', label: 'Klaar' }],
      value: filter,
      onChange: (v) => {
        filter = v;
        app.render(root, ctx);
        const controls = [...root.querySelectorAll('.filter button, .filter select')];
        controls.find((el) => el.offsetWidth && (el.tagName === 'SELECT' || el.getAttribute('aria-pressed') === 'true'))?.focus();
      },
    });

    const list = items.length
      ? h('ul', { class: 'card list' }, items.map((item) => h('li', { class: `list-item${item.done ? ' is-done' : ''}` },
        h('label', { class: 'check' },
          h('input', {
            type: 'checkbox',
            checked: item.done,
            onChange: (e) => ctx.update((d) => { updateById(d.items, item.id, { done: e.target.checked }); })
              .catch(() => app.render(root, ctx)),
          }),
          h('span', {}, item.title)),
        expanded && h('details', {}, h('summary', {}, 'Details'),
          h('p', {}, item.done ? 'Status: klaar' : 'Status: open')),
        h('button', {
          class: 'icon-btn',
          type: 'button',
          'aria-label': `Verwijder ${item.title}`,
          onClick: () => {
            if (ctx.confirm(`"${item.title}" verwijderen?`)) {
              ctx.update((d) => { removeById(d.items, item.id); })
                .then(() => root.querySelector('input[name=title]')?.focus()).catch(() => {});
            }
          },
        }, '✕'))))
      : all.length
        ? emptyState('Geen items met dit filter', null, h('button', { type: 'button', class: 'btn', onClick: () => {
          filter = 'all';
          app.render(root, ctx);
          root.querySelector('input[name=title]')?.focus();
        } }, 'Toon alle items'))
        : emptyState('Nog geen items', 'Voeg een item toe om te beginnen.');

    const display = h('button', {
      id: 'demo-detail-toggle', type: 'button', class: 'btn btn-ghost',
      'aria-pressed': String(expanded),
      onClick: () => {
        expanded = !expanded;
        try { localStorage.setItem(viewKey, expanded ? '1' : '0'); } catch { /* sessiekeuze blijft geldig */ }
        app.render(root, ctx);
        root.querySelector('#demo-detail-toggle')?.focus();
      },
    }, 'Volledige weergave');
    root.replaceChildren(form, h('div', { class: 'button-row' }, filters, display), list);
  },
};
