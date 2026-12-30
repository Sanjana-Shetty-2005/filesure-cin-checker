'use strict';

const CURRENT_YEAR = new Date().getFullYear();
const MAX_LINES = 500;
const STATE_CODES = {
  AN:'Andaman and Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh', AS:'Assam', BR:'Bihar', CH:'Chandigarh',
  CG:'Chhattisgarh', DD:'Daman and Diu (legacy)', DL:'Delhi', DN:'Dadra and Nagar Haveli (legacy)', GA:'Goa', GJ:'Gujarat',
  HR:'Haryana', HP:'Himachal Pradesh', JK:'Jammu and Kashmir', JH:'Jharkhand', KA:'Karnataka', KL:'Kerala', LA:'Ladakh',
  LD:'Lakshadweep', MP:'Madhya Pradesh', MH:'Maharashtra', MN:'Manipur', ML:'Meghalaya', MZ:'Mizoram', NL:'Nagaland',
  OD:'Odisha', OR:'Odisha (legacy)', PB:'Punjab', PY:'Puducherry', RJ:'Rajasthan', SK:'Sikkim', TN:'Tamil Nadu',
  TS:'Telangana', TR:'Tripura', UP:'Uttar Pradesh', UT:'Uttarakhand', UK:'Uttarakhand (legacy)', WB:'West Bengal'
};
const COMPANY_TYPES = {
  PLC:'Public limited company', PTC:'Private limited company', GOI:'Union government company', SGC:'State government company',
  FLC:'Foreign public company', FTC:'Foreign private company', NPL:'Section 8 / non-profit company',
  ULL:'Unlimited liability public company', ULT:'Unlimited liability private company',
  GAP:'Guarantee and association — public', GAT:'Guarantee and association — private'
};

const input = document.getElementById('identifiers');
const lineCount = document.getElementById('line-count');
const message = document.getElementById('message');
const results = document.getElementById('results');
const resultsBody = document.getElementById('results-body');
const stats = document.getElementById('stats');
let latestResults = [];

function normalise(value) { return value.trim().toUpperCase().replace(/[\s-]/g, ''); }
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function validateIdentifier(raw) {
  const value = normalise(raw);
  const result = { raw: raw.trim(), identifier: value, valid: false, kind: 'Unknown', listing: '—', state: '—', year: '—', companyType: '—', errors: [] };
  if (!value) { result.errors.push('The identifier is empty.'); return result; }

  // LLPIN is a seven-character identifier: three letters followed by four digits.
  if (/^[A-Z]{3}\d{4}$/.test(value)) {
    result.kind = 'LLP'; result.valid = true; result.companyType = 'Limited Liability Partnership';
    result.explanation = 'LLPIN structure is valid. State, incorporation year and listing status are not encoded in an LLPIN.';
    return result;
  }
  if (/^[A-Z]{3}/.test(value) && !/^[A-Z]{3}\d{4}$/.test(value)) {
    result.kind = 'LLP';
    if (value.length !== 7) result.errors.push(`LLPIN must contain 7 characters (3 letters followed by 4 digits); received ${value.length}.`);
    else result.errors.push('LLPIN must contain exactly 3 letters followed by 4 digits.');
    return result;
  }

  result.kind = 'Company';
  if (value.length !== 21) result.errors.push(`CIN must contain exactly 21 characters; received ${value.length}.`);
  if (!/^[LU]/.test(value)) result.errors.push('The first character must be L (listed) or U (unlisted).');
  if (!/^.[0-9]{5}/.test(value)) result.errors.push('Characters 2–6 must be a five-digit industry code.');
  const stateCode = value.slice(6, 8);
  if (!/^[A-Z]{2}$/.test(stateCode)) result.errors.push('Characters 7–8 must be a two-letter state or territory code.');
  else if (!STATE_CODES[stateCode]) result.errors.push(`Unrecognised state / territory code: ${stateCode}.`);
  const yearText = value.slice(8, 12);
  if (!/^\d{4}$/.test(yearText)) result.errors.push('Characters 9–12 must be a four-digit incorporation year.');
  else if (Number(yearText) < 1850 || Number(yearText) > CURRENT_YEAR) result.errors.push(`Incorporation year must be between 1850 and ${CURRENT_YEAR}.`);
  const typeCode = value.slice(12, 15);
  if (!/^[A-Z]{3}$/.test(typeCode)) result.errors.push('Characters 13–15 must be a three-letter company type code.');
  else if (!COMPANY_TYPES[typeCode]) result.errors.push(`Unrecognised company type code: ${typeCode}.`);
  if (!/^\d{6}$/.test(value.slice(15, 21))) result.errors.push('Characters 16–21 must be a six-digit ROC registration number.');
  else if (value.slice(15, 21) === '000000') result.errors.push('The ROC registration number cannot be 000000.');

  if (/^[LU]/.test(value)) result.listing = value[0] === 'L' ? 'Listed' : 'Unlisted';
  if (STATE_CODES[stateCode]) result.state = STATE_CODES[stateCode];
  if (/^\d{4}$/.test(yearText)) result.year = yearText;
  if (COMPANY_TYPES[typeCode]) result.companyType = COMPANY_TYPES[typeCode];
  result.valid = result.errors.length === 0;
  return result;
}

function showMessage(text, type='info') {
  message.textContent = text; message.className = `message ${type}`; message.hidden = false;
}
function updateLineCount() {
  const lines = input.value.split(/\r?\n/).filter(line => line.trim()).length;
  lineCount.textContent = `${lines} / ${MAX_LINES} lines`;
  lineCount.style.color = lines > MAX_LINES ? 'var(--red)' : '';
}
function renderResults(items) {
  const validCount = items.filter(item => item.valid).length;
  const invalidCount = items.length - validCount;
  stats.innerHTML = `
    <div class="stat-card"><div class="stat-label">TOTAL CHECKED</div><div class="stat-value">${items.length}</div></div>
    <div class="stat-card good"><div class="stat-label">FORMAT VALID</div><div class="stat-value">${validCount}</div></div>
    <div class="stat-card bad"><div class="stat-label">NEEDS ATTENTION</div><div class="stat-value">${invalidCount}</div></div>`;
  resultsBody.innerHTML = items.map(item => {
    const errorText = item.errors.length ? item.errors.join(' ') : (item.explanation || 'Structure matches the expected format.');
    const status = (item.valid ? '<span class="status valid">Valid format</span>' : '<span class="status invalid">Invalid</span>') + (item.duplicate ? '<span class="status duplicate">Duplicate</span>' : '');
    return `<tr><td>${escapeHTML(item.raw)}${item.identifier !== item.raw ? `<span class="cell-sub">Normalised: ${escapeHTML(item.identifier)}</span>` : ''}</td><td>${escapeHTML(item.kind)}</td><td>${status}<span class="cell-sub">${escapeHTML(errorText)}</span></td><td>${escapeHTML(item.listing)}</td><td>${escapeHTML(item.state)}</td><td>${escapeHTML(item.year)}</td><td>${escapeHTML(item.companyType)}</td></tr>`;
  }).join('');
  results.hidden = false;
}
function validateAll() {
  const rawLines = input.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!rawLines.length) { results.hidden = true; showMessage('Add at least one CIN or LLPIN to get started.', 'error'); input.focus(); return; }
  if (rawLines.length > MAX_LINES) { results.hidden = true; showMessage(`You entered ${rawLines.length} non-empty lines. Please check no more than ${MAX_LINES} identifiers at a time.`, 'error'); return; }
  const seen = new Set();
  latestResults = rawLines.map(raw => {
    const item = validateIdentifier(raw); const key = item.identifier;
    if (seen.has(key)) item.duplicate = true;
    seen.add(key); return item;
  });
  message.hidden = true;
  renderResults(latestResults);
  results.scrollIntoView({behavior:'smooth', block:'start'});
}
function toCSV(items) {
  const headers = ['Input','Normalised identifier','Entity type','Format valid','Listing status','State','Incorporation year','Company type','Errors / notes','Duplicate'];
  const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const rows = items.map(item => [item.raw,item.identifier,item.kind,item.valid?'Yes':'No',item.listing,item.state,item.year,item.companyType,[...item.errors, item.explanation || ''].filter(Boolean).join(' '),item.duplicate?'Yes':'No']);
  return [headers,...rows].map(row => row.map(quote).join(',')).join('\r\n');
}
function downloadCSV() {
  const blob = new Blob(['\uFEFF',toCSV(latestResults)], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
  anchor.href = url; anchor.download = 'filesure-cin-check-results.csv'; anchor.click(); URL.revokeObjectURL(url);
}
async function copyResults() {
  const text = latestResults.map(item => `${item.raw}\t${item.kind}\t${item.valid?'Valid format':'Invalid'}\t${item.listing}\t${item.state}\t${item.year}\t${item.companyType}\t${[...item.errors, item.explanation||''].filter(Boolean).join(' ')}`).join('\n');
  try { await navigator.clipboard.writeText(text); showMessage('Results copied to clipboard.', 'info'); }
  catch { showMessage('Clipboard access is unavailable in this browser. Use Export CSV instead.', 'error'); }
}

document.getElementById('validate-button').addEventListener('click', validateAll);
document.getElementById('clear-input').addEventListener('click', () => { input.value=''; updateLineCount(); results.hidden=true; message.hidden=true; latestResults=[]; input.focus(); });
document.getElementById('load-sample').addEventListener('click', () => {
  input.value = 'L17110MH1973PLC019786\nAAA-1234\nU72900KA2020PTC134567\nU12345XX2020PTC123456\nINVALID-CIN';
  updateLineCount(); validateAll();
});
document.getElementById('download-results').addEventListener('click', downloadCSV);
document.getElementById('copy-results').addEventListener('click', copyResults);
input.addEventListener('input', updateLineCount);
input.addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') validateAll(); });
updateLineCount();

// Expose pure functions for the lightweight browser-based test suite.
window.FileSureValidator = { validateIdentifier, STATE_CODES, COMPANY_TYPES, normalise };
