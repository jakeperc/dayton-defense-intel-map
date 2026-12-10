// SEC 03 — where the money goes (data/money.json): headline figures with their
// own sources, then DoD contract obligations performed in Greene and Montgomery
// counties drawn to scale. The bars render from the dated snapshot at once and
// are replaced by a live USASpending pull when the API answers.
import { MONEY, nodeById } from '../lib/data.js';
import { esc, sourcesHTML } from '../lib/sources.js';
import { fmtUSD, post } from './contracts.js';
import { selectOrg } from './inspector.js';

const OB = MONEY.obligations;
const norm = (n) =>
  String(n || '').toUpperCase().replace(/[.,]/g, '').replace(/\s+(LLC|INC|INCORPORATED|CORP|CORPORATION|CO|LP|LLP|LTD)\b/g, '').replace(/\s+/g, ' ').trim();

function mapRecipient(name) {
  const n = norm(name);
  return OB.recipient_map.find((m) => n.startsWith(m.match)) || null;
}

function bars(rows, { link = false } = {}) {
  const max = Math.max(...rows.map((r) => r.amount), 1);
  return rows
    .map((r) => {
      const w = Math.max(0, (100 * r.amount) / max);
      let tag = '';
      if (link) {
        const m = mapRecipient(r.name);
        if (m && m.org && nodeById[m.org]) tag = '<button class="org-link" data-org="' + m.org + '">on map · ' + esc(nodeById[m.org].dossier.ref) + '</button>';
        else if (m && !m.org) tag = '<span class="off-map">out of scope: ' + esc(m.scope) + '</span>';
        else tag = '<span class="off-map">not yet classified</span>';
      }
      return (
        '<div class="hbar" title="' + esc(r.name) + ': ' + fmtUSD(r.amount) + '"><span class="hb-name">' + esc(r.name) + '</span>' +
        '<span class="hb-track"><span class="hb-fill" style="width:' + w.toFixed(2) + '%"></span></span>' +
        '<span class="hb-val">' + fmtUSD(r.amount) + '</span>' + (link ? '<span class="hb-tag">' + tag + '</span>' : '') + '</div>'
      );
    })
    .join('');
}

function render(data, label, { live = false } = {}) {
  const top = data.by_agency.filter((r) => r.amount > 0).slice(0, 6);
  const rest = data.by_agency.filter((r) => r.amount > 0).slice(6).reduce((s, r) => s + r.amount, 0);
  const agencyRows = rest > 0 ? [...top, { name: 'All other DoD components', amount: rest }] : top;
  document.getElementById('money-total').textContent = fmtUSD(data.total);
  document.getElementById('money-stamp').textContent = label;
  // Grades belong to the dated snapshot only. A live pull is shown as returned and is not graded
  // (METHODOLOGY.md, Live data), so its captions must not keep the snapshot's [D].
  document.querySelectorAll('#money .money-grade').forEach((g) => (g.textContent = live ? '· LIVE · NOT GRADED' : '[D]'));
  document.getElementById('money-agency').innerHTML = bars(agencyRows);
  const recip = document.getElementById('money-recip');
  recip.innerHTML = bars(data.top_recipients.slice(0, 20), { link: true });
  recip.querySelectorAll('[data-org]').forEach((b) =>
    b.addEventListener('click', () => {
      selectOrg(b.dataset.org);
      document.getElementById('atlas').scrollIntoView({ behavior: 'smooth' });
    }));
}

async function refreshLive() {
  const d = new Date();
  const today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const filters = {
    award_type_codes: ['A', 'B', 'C', 'D'],
    agencies: [{ type: 'awarding', tier: 'toptier', name: 'Department of Defense' }],
    time_period: [{ start_date: OB.start, end_date: today }],
    place_of_performance_locations: [{ country: 'USA', state: 'OH', county: '057' }, { country: 'USA', state: 'OH', county: '113' }],
  };
  const [agency, p1, p2] = await Promise.all([
    post('spending_by_category/awarding_subagency/', { filters, category: 'awarding_subagency', limit: 30, page: 1 }),
    post('spending_by_category/recipient/', { filters, category: 'recipient', limit: 50, page: 1 }),
    post('spending_by_category/recipient/', { filters, category: 'recipient', limit: 50, page: 2 }),
  ]);
  if (!agency.length || !p1.length) throw new Error('empty response');
  const grouped = {};
  for (const r of [...p1, ...p2]) {
    const k = norm(r.name);
    grouped[k] = (grouped[k] || 0) + r.amount;
  }
  const by_agency = agency.map((r) => ({ name: r.name, amount: r.amount })).sort((a, b) => b.amount - a.amount);
  return {
    total: by_agency.reduce((s, r) => s + r.amount, 0),
    by_agency,
    top_recipients: Object.entries(grouped).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount).slice(0, 20),
  };
}

export function buildMoney() {
  document.getElementById('money-footprint').innerHTML = MONEY.footprint
    .map((f) => '<div class="stat"><div class="v">' + esc(f.value) + '</div><div class="l">' + esc(f.label) + '</div><div class="stat-src">' + sourcesHTML(f.sources) + '</div></div>')
    .join('');
  document.getElementById('money-caveat').textContent = MONEY.caveat;
  document.getElementById('money-src').innerHTML = sourcesHTML(OB.sources);
  render(OB, 'SNAPSHOT · USASPENDING, QUERIED ' + OB.as_of + ' · WINDOW ' + OB.start + ' TO ' + OB.end);
  refreshLive()
    .then((live) => {
      const now = new Date();
      const p2 = (n) => String(n).padStart(2, '0');
      const stamp = now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate()) + ' ' + p2(now.getHours()) + ':' + p2(now.getMinutes());
      render(live, 'LIVE · USASPENDING, FETCHED ' + stamp + ' (YOUR TIME) · WINDOW ' + OB.start + ' TO TODAY', { live: true });
      // Say how the live figure relates to the graded one, so the two totals on the page never
      // sit side by side unexplained. They differ for two reasons: the live window runs to today,
      // and USASpending revises past awards after the snapshot was taken.
      const rec = document.getElementById('money-reconcile');
      rec.textContent =
        'Graded snapshot [D]: ' + fmtUSD(OB.total) + ' for ' + OB.start + ' to ' + OB.end + ', queried ' + OB.as_of +
        '. This live pull runs to today and is not graded; it differs by ' + (live.total >= OB.total ? '+' : '') + fmtUSD(live.total - OB.total) +
        ', from awards added since and from USASpending revising past ones.';
      rec.hidden = false;
    })
    .catch(() => {
      /* offline or API down: the dated snapshot stays, labelled as such */
    });
}
