// SEC 04 — contract radar, award ledger, the NASIC visibility panel, the
// digital-asset panel, buying offices and public records (data/contracts.json),
// and the optional live pull from the public USASpending API.
import { CONTRACTS } from '../lib/data.js';
import { esc, sourcesHTML } from '../lib/sources.js';
import { selectOrg } from './inspector.js';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function fmtUSD(x) {
  if (x == null || isNaN(x)) return '—';
  const a = Math.abs(x);
  const s = x < 0 ? '−' : '';
  if (a >= 1e9) return s + '$' + (a / 1e9).toFixed(2) + 'B';
  if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(1) + 'M';
  if (a >= 1e3) return s + '$' + (a / 1e3).toFixed(0) + 'K';
  return s + '$' + Math.round(a).toLocaleString('en-US');
}

const pct = (n, d) => (d > 0 ? (100 * n) / d : 0);
const fmtPct = (p) => (p === 0 ? '0%' : p < 0.01 ? '<0.01%' : p < 1 ? p.toFixed(1) + '%' : Math.round(p) + '%');

function buildRadar() {
  const cap = document.getElementById('radar-checked');
  if (cap && CONTRACTS.checked) {
    const [y, m] = CONTRACTS.checked.split('-');
    cap.textContent = 'STATUS AS OF ' + MONTHS[Number(m) - 1] + ' ' + y;
  }
  const radar = document.getElementById('radar-list');
  for (const r of CONTRACTS.radar) {
    const d = document.createElement('div');
    d.className = 'radar-card ' + r.status;
    d.innerHTML =
      '<div class="rc-top"><div><h3>' + r.title + '</h3><div class="rc-sub">' + r.sub + '</div></div><span class="rc-chip">' + r.chip + '</span></div>' +
      '<div class="rc-grid">' +
      r.cells.map((c) => '<div class="rc-cell"><span class="ck">' + c.label + '</span>' + c.html + '</div>').join('') +
      '</div>' +
      '<div class="rc-src"><span class="badge ' + r.grade + '">[' + r.grade + ']</span> ' + sourcesHTML(r.sources) + '</div>';
    radar.appendChild(d);
  }
}

function buildLedger() {
  document.getElementById('ledger-table').innerHTML =
    '<thead><tr><th>Vehicle / award</th><th>Prime(s)</th><th>Amount</th><th>Date</th><th>Notes</th><th>Grade</th><th>Source</th></tr></thead><tbody>' +
    CONTRACTS.ledger
      .map((r) =>
        '<tr><td><b>' + r.vehicle + '</b></td><td>' + r.primes + '</td><td class="amt">' + r.amount + '</td><td>' + r.date + '</td><td>' + r.notes +
        '</td><td><span class="badge ' + r.grade + '">[' + r.grade + ']</span></td><td class="src">' +
        r.sources.map((s, i) => '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" title="' + esc(s.title + ' · ' + s.publisher + ' · checked ' + s.accessed) + '">' + (i + 1) + '</a>').join(' ') +
        '</td></tr>')
      .join('') +
    '</tbody>';
}

// NASIC's two analytic-support vehicles, and where their awardees' DoD work is recorded.
function buildVisibility() {
  const V = CONTRACTS.visibility;
  const host = document.getElementById('vis-panel');
  if (!V || !host) return;
  const veh =
    '<div class="ledger-wrap"><table class="ledger vis-veh"><thead><tr><th>Vehicle</th><th>Awarded</th><th>Ceiling</th><th>Awardees</th><th>Orders</th><th>Obligated on orders</th></tr></thead><tbody>' +
    V.vehicles.map((v) => '<tr><td><b>' + v.name + '</b></td><td>' + v.awarded + '</td><td class="amt">' + v.ceiling + '</td><td>' + v.awardees + '</td><td>' + v.orders +
      '</td><td class="amt">' + fmtUSD(v.obligated) + '</td></tr>').join('') +
    '</tbody></table></div>';
  const rows = V.firms
    .map((f) => {
      const p = pct(f.local, f.all);
      return (
        '<tr><td><button class="org-link" data-org="' + f.org + '">' + esc(f.name) + '</button></td><td>' + f.vehicle + '</td>' +
        '<td class="amt">' + fmtUSD(f.local) + '</td><td class="amt">' + fmtUSD(f.all) + '</td>' +
        '<td class="share"><span class="bar-track" title="' + fmtPct(p) + ' of ' + esc(f.name) + "'s DoD obligations recorded in Greene or Montgomery County" + '"><span class="bar-fill" style="width:' + p.toFixed(2) + '%"></span></span><span class="bar-num">' + fmtPct(p) + '</span></td></tr>'
      );
    })
    .join('');
  host.innerHTML =
    veh +
    '<div class="vis-sub">Where each awardee\'s DoD obligations are recorded, ' + V.window + '</div>' +
    '<div class="ledger-wrap"><table class="ledger vis-firms"><thead><tr><th>Firm</th><th>Vehicle</th><th>Greene + Montgomery Co.</th><th>All places</th><th>Share recorded locally (0–100%)</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="panel-note"><span class="badge D">[D]</span> ' + V.fact + '</div>' +
    '<div class="panel-note"><span class="badge I">[I]</span> ' + V.inference + '</div>' +
    '<div class="rc-src">USASpending, queried ' + V.as_of + ' · ' + sourcesHTML(V.sources) + '</div>';
  host.querySelectorAll('[data-org]').forEach((b) => b.addEventListener('click', () => {
    selectOrg(b.dataset.org);
    document.getElementById('atlas').scrollIntoView({ behavior: 'smooth' });
  }));
}

// Digital-asset analytics: DoD's recorded buys, with two civilian awards for scale.
function buildCrypto() {
  const X = CONTRACTS.crypto;
  const host = document.getElementById('crypto-panel');
  if (!X || !host) return;
  const all = [...X.dod, ...X.civilian];
  const max = Math.max(...all.map((r) => r.obligated));
  const row = (r) =>
    '<tr><td><b>' + esc(r.vendor) + '</b></td><td><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.award) + '</a></td><td>' + r.year + '</td><td>' + esc(r.buyer) +
    '</td><td>' + esc(r.place) + '</td><td class="share"><span class="bar-track wide" title="' + fmtUSD(r.obligated) + '"><span class="bar-fill" style="width:' + (100 * r.obligated / max).toFixed(2) +
    '%"></span></span><span class="bar-num">' + fmtUSD(r.obligated) + '</span></td></tr>';
  const head = '<thead><tr><th>Vendor</th><th>Award</th><th>Year</th><th>Buyer</th><th>Place of performance</th><th>Obligated (bars share one scale)</th></tr></thead>';
  const total = X.dod.reduce((s, r) => s + r.obligated, 0);
  host.innerHTML =
    '<div class="crypto-head"><div class="stat"><div class="v">0 of ' + X.dod.length + '</div><div class="l">DoD awards performed in the Dayton area</div></div>' +
    '<div class="stat teal"><div class="v">' + fmtUSD(total) + '</div><div class="l">All ' + X.dod.length + ' DoD awards combined</div></div>' +
    '<p class="crypto-lede">' + X.headline + '</p></div>' +
    '<div class="ledger-wrap"><table class="ledger crypto-tbl">' + head + '<tbody><tr class="grp"><td colspan="6">DEPARTMENT OF DEFENSE</td></tr>' + X.dod.map(row).join('') +
    '<tr class="grp"><td colspan="6">FOR SCALE: TWO CIVILIAN AWARDS</td></tr>' + X.civilian.map(row).join('') + '</tbody></table></div>' +
    '<div class="panel-note">' + X.note + '</div>' +
    '<div class="rc-src">USASpending award records, queried ' + X.as_of + ' · ' + sourcesHTML(X.sources) + '</div>';
}

function buildOffices() {
  const host = document.getElementById('offices-list');
  for (const o of CONTRACTS.offices) {
    const d = document.createElement('div');
    d.className = 'door';
    d.innerHTML =
      '<span class="dk">' + o.key + '</span><h4>' + o.name + '</h4><p>' + o.body + '</p>' +
      '<p style="margin-top:7px"><a href="' + esc(o.link) + '" target="_blank" rel="noopener">' + o.link_text + '</a></p>';
    host.appendChild(d);
  }
}

export function buildContracts() {
  buildRadar();
  buildLedger();
  buildVisibility();
  buildCrypto();
  buildOffices();
  document.getElementById('live-awards-btn')?.addEventListener('click', pullLiveAwards);
  document.getElementById('live-recip-btn')?.addEventListener('click', pullLiveRecipients);
}

/* ---- live USASpending pulls (browser-side; fail gracefully, the snapshot stands) ---- */
const API = 'https://api.usaspending.gov/api/v2/search/';

/** The filter set with any end_date of "today" replaced by the visitor's date. */
export function liveFilters(filters = CONTRACTS.usaspending_filters) {
  const today = new Date().toISOString().slice(0, 10);
  return {
    ...filters,
    time_period: filters.time_period.map((t) => ({ ...t, end_date: t.end_date === 'today' ? today : t.end_date })),
  };
}

function liveStatus(msg, cls) {
  const s = document.getElementById('live-status');
  s.textContent = msg;
  s.className = 'live-status' + (cls ? ' ' + cls : '');
}

function liveFail(err) {
  liveStatus(
    'Live pull failed (' + (err && err.message ? err.message : 'network unavailable') +
      '). Expected offline: the curated snapshot stands, or run the same query on USASpending.gov.',
    'err',
  );
}

export async function post(path, body) {
  const res = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return (await res.json()).results || [];
}

async function pullLiveAwards() {
  const btn = document.getElementById('live-awards-btn');
  btn.disabled = true;
  liveStatus('Querying api.usaspending.gov …');
  try {
    const rows = await post('spending_by_award/', {
      filters: liveFilters(),
      fields: ['Award ID', 'Recipient Name', 'Award Amount', 'Description', 'Start Date', 'End Date', 'Awarding Sub Agency'],
      sort: 'Award Amount', order: 'desc', limit: 15, page: 1,
    });
    if (!rows.length) {
      liveStatus('Query succeeded but returned no rows.', 'err');
    } else {
      document.getElementById('live-out').innerHTML =
        '<div class="ledger-wrap"><table class="ledger"><thead><tr><th>Recipient</th><th>Award amount</th><th>Sub-agency</th><th>Dates</th><th>Description</th></tr></thead><tbody>' +
        rows.map((r) =>
          '<tr><td><b>' + esc(r['Recipient Name'] || '—') + '</b></td><td class="amt">' + fmtUSD(r['Award Amount']) + '</td><td>' +
          esc(r['Awarding Sub Agency'] || '—') + '</td><td>' + esc(r['Start Date'] || '') + ' → ' + esc(r['End Date'] || '') + '</td><td>' +
          esc(String(r['Description'] || '—').slice(0, 140)) + '</td></tr>').join('') +
        '</tbody></table></div>';
      liveStatus('Live: the 15 largest DoD awards with activity since Oct 2023 and place of performance in Greene or Montgomery County, OH. ~90-day reporting lag; classified work not shown.', 'ok');
    }
  } catch (e) {
    liveFail(e);
  }
  btn.disabled = false;
}

async function pullLiveRecipients() {
  const btn = document.getElementById('live-recip-btn');
  btn.disabled = true;
  liveStatus('Querying api.usaspending.gov …');
  try {
    const rows = await post('spending_by_category/recipient/', { filters: liveFilters(), limit: 10, page: 1 });
    if (!rows.length) {
      liveStatus('Query succeeded but returned no rows.', 'err');
    } else {
      document.getElementById('live-out').innerHTML =
        '<div class="ledger-wrap"><table class="ledger"><thead><tr><th>#</th><th>Recipient</th><th>Obligations since Oct 2023</th></tr></thead><tbody>' +
        rows.map((r, i) => '<tr><td>' + (i + 1) + '</td><td><b>' + esc(r.name || '—') + '</b></td><td class="amt">' + fmtUSD(r.amount) + '</td></tr>').join('') +
        '</tbody></table></div>';
      liveStatus('Live: top recipients by obligation, same filter set: who actually performs DoD work in the two counties.', 'ok');
    }
  } catch (e) {
    liveFail(e);
  }
  btn.disabled = false;
}
