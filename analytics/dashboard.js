const numberFormat = new Intl.NumberFormat('sq-AL');
const rangeSelect = document.getElementById('rangeSelect');
const dateControl = document.getElementById('dateControl');
const dateSelect = document.getElementById('dateSelect');
const stateTitle = document.getElementById('stateTitle');
const stateText = document.getElementById('stateText');
const retryButton = document.getElementById('retryButton');
const onlineCard = document.getElementById('onlineCard');
const liveOnline = document.getElementById('liveOnline');
let currentStats = null;

function showOnlineCount(count) {
  const formatted = numberFormat.format(count);
  document.getElementById('activeVisitors').textContent = formatted;
  document.getElementById('activeVisitorsTop').textContent = formatted;
  const active = count > 0;
  onlineCard.classList.toggle('is-online', active);
  liveOnline.classList.toggle('is-active', active);
}

dateSelect.max = new Date().toISOString().slice(0, 10);
dateSelect.value = dateSelect.max;

function showNotice(message) {
  const notice = document.getElementById('notice');
  notice.textContent = message;
  notice.hidden = false;
}

function hideNotice() {
  document.getElementById('notice').hidden = true;
}

function setLoading() {
  stateTitle.textContent = 'Duke ngarkuar të dhënat…';
  stateText.textContent = 'Po mbledhim vizitat e faqes suaj.';
  retryButton.hidden = true;
  document.getElementById('dataState').hidden = false;
}

function setError(title, message) {
  stateTitle.textContent = title;
  stateText.textContent = message;
  retryButton.hidden = false;
  document.getElementById('dataState').hidden = false;
}

function renderReport(id, rows, valueKey) {
  const container = document.getElementById(id);
  container.replaceChildren();
  const max = Math.max(1, ...rows.map(row => Number(row[valueKey]) || 0));
  if (!rows.length) {
    const empty = document.createElement('span');
    empty.className = 'report-name';
    empty.textContent = 'Nuk ka ende të dhëna';
    container.append(empty);
    return;
  }
  for (const row of rows) {
    const item = document.createElement('div');
    item.className = 'report-row';
    const name = document.createElement('span');
    name.className = 'report-name';
    name.textContent = row.name;
    const bar = document.createElement('progress');
    bar.className = 'report-bar';
    bar.max = max;
    bar.value = Number(row[valueKey]) || 0;
    bar.setAttribute('aria-label', `${row.name}: ${bar.value}`);
    const count = document.createElement('strong');
    count.className = 'report-count';
    count.textContent = numberFormat.format(Number(row[valueKey]) || 0);
    item.append(name, bar, count);
    container.append(item);
  }
}

function drawChart(daily) {
  const canvas = document.getElementById('trafficChart');
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  const pad = { top: 16, right: 12, bottom: 28, left: 38 };
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const maxValue = Math.max(4, ...daily.flatMap(item => [item.pageviews, item.visitors]));
  const step = Math.pow(10, Math.floor(Math.log10(maxValue)));
  const ceiling = Math.ceil(maxValue / step) * step;
  ctx.clearRect(0, 0, width, height);
  ctx.font = '9px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let index = 0; index <= 4; index++) {
    const y = pad.top + plotHeight * index / 4;
    const label = Math.round(ceiling * (4 - index) / 4);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.strokeStyle = '#eeedeb';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#a1a1a8';
    ctx.fillText(numberFormat.format(label), pad.left - 7, y);
  }

  const pointFor = (value, index) => ({
    x: pad.left + (daily.length <= 1 ? plotWidth / 2 : plotWidth * index / (daily.length - 1)),
    y: pad.top + plotHeight * (1 - value / ceiling)
  });
  const series = [
    { key: 'visitors', color: '#7772d8', fill: 'rgba(119,114,216,.06)' },
    { key: 'pageviews', color: '#e11d24', fill: 'rgba(225,29,36,.07)' }
  ];

  for (const line of series) {
    const points = daily.map((item, index) => pointFor(item[line.key], index));
    if (!points.length) continue;
    ctx.beginPath();
    ctx.moveTo(points[0].x, pad.top + plotHeight);
    for (const point of points) ctx.lineTo(point.x, point.y);
    ctx.lineTo(points[points.length - 1].x, pad.top + plotHeight);
    ctx.closePath();
    ctx.fillStyle = line.fill;
    ctx.fill();

    ctx.beginPath();
    points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    ctx.strokeStyle = line.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    points.forEach(point => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = line.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }

  const labelInterval = daily.length > 14 ? 5 : daily.length > 7 ? 3 : 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  daily.forEach((item, index) => {
    if (index % labelInterval !== 0 && index !== daily.length - 1) return;
    const point = pointFor(0, index);
    ctx.fillStyle = '#a1a1a8';
    ctx.fillText(new Intl.DateTimeFormat('sq-AL', { day: '2-digit', month: 'short' }).format(new Date(`${item.day}T12:00:00Z`)), point.x, height - 19);
  });
}

function renderStats(result) {
  document.getElementById('pageviews').textContent = numberFormat.format(result.pageviews);
  document.getElementById('visitors').textContent = numberFormat.format(result.visitors);
  document.getElementById('visits').textContent = numberFormat.format(result.visits);
  document.getElementById('bounceRate').textContent = `${(result.bounceRate * 100).toFixed(1)}%`;
  showOnlineCount(result.activeVisitors);
  document.getElementById('rangeLabel').textContent = rangeSelect.value === 'date'
    ? `Statistikat për ${new Intl.DateTimeFormat('sq-AL', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${dateSelect.value}T12:00:00Z`))}`
    : rangeSelect.value === '30d' ? '30 ditët e fundit' : '7 ditët e fundit';
  document.getElementById('lastUpdated').textContent = `Përditësuar ${new Intl.DateTimeFormat('sq-AL', { hour: '2-digit', minute: '2-digit' }).format(new Date())}`;
  document.getElementById('dataState').hidden = true;
  renderReport('pagesList', result.pages, 'pageviews');
  renderReport('sourcesList', result.sources, 'pageviews');
  renderReport('countriesList', result.countries, 'pageviews');
  renderReport('devicesList', result.devices, 'pageviews');
  renderReport('browsersList', result.browsers, 'pageviews');
  renderReport('systemsList', result.operatingSystems, 'pageviews');
  currentStats = result;
  drawChart(result.daily);
}

async function loadStats() {
  setLoading();
  hideNotice();
  try {
    const query = rangeSelect.value === 'date'
      ? `date=${encodeURIComponent(dateSelect.value)}`
      : `range=${encodeURIComponent(rangeSelect.value)}`;
    const response = await fetch(`/analytics/api/stats?${query}`, {
      headers: { accept: 'application/json' },
      cache: 'no-store'
    });
    const result = await response.json();
    if (result.error === 'analytics_not_configured') {
      showNotice('Analitika vetjake nuk është gati. Krijo databazën Cloudflare D1 dhe ekzekuto migrimin SQL siç tregohet në ANALYTICS_SETUP.md.');
      setError('Konfiguro databazën e analitikës', 'Pas konfigurimit të D1 dhe publikimit të faqes, të dhënat e vizitave do të mblidhen këtu.');
      return;
    }
    if (!response.ok) throw new Error('Nuk u morën të dhënat analitike. Provo përsëri.');
    renderStats(result);
  } catch (error) {
    showNotice(error.message || 'Ndodhi një gabim gjatë marrjes së statistikave.');
    setError('Të dhënat nuk u ngarkuan', 'Kontrollo lidhjen me databazën analitike dhe provo përsëri.');
  }
}

async function refreshRealtime() {
  try {
    const response = await fetch('/analytics/api/realtime', {
      headers: { accept: 'application/json' },
      cache: 'no-store'
    });
    const result = await response.json();
    if (!response.ok || !Number.isInteger(result.activeVisitors)) {
      throw new Error('Numri i vizitorëve aktivë nuk u rifreskua.');
    }
    showOnlineCount(result.activeVisitors);
    document.getElementById('activeStatus').textContent = 'Online në 5 minutat e fundit · rifreskohet çdo 10 sek.';
  } catch (error) {
    document.getElementById('activeStatus').textContent = error.message || 'Numri i vizitorëve online nuk u rifreskua.';
  }
}

rangeSelect.addEventListener('change', () => {
  dateControl.hidden = rangeSelect.value !== 'date';
  loadStats();
});
dateSelect.addEventListener('change', loadStats);
window.setInterval(() => {
  if (!document.hidden) refreshRealtime();
}, 10000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshRealtime();
});
retryButton.addEventListener('click', loadStats);
window.addEventListener('resize', () => { if (currentStats) drawChart(currentStats.daily); });
loadStats();
refreshRealtime();
