const numberFormat = new Intl.NumberFormat('sq-AL');
const rangeSelect = document.getElementById('rangeSelect');
const dateControl = document.getElementById('dateControl');
const dateSelect = document.getElementById('dateSelect');
const stateTitle = document.getElementById('stateTitle');
const stateText = document.getElementById('stateText');
const retryButton = document.getElementById('retryButton');
const onlineCard = document.getElementById('onlineCard');
const liveOnline = document.getElementById('liveOnline');
const liveModal = document.getElementById('liveModal');
const liveList = document.getElementById('liveList');
const liveClose = document.getElementById('liveClose');
const liveModalCount = document.getElementById('liveModalCount');
let currentStats = null;
let regionNames = null;
try {
  regionNames = new Intl.DisplayNames(['sq'], { type: 'region' });
} catch {}

function showOnlineCount(count) {
  const formatted = numberFormat.format(count);
  document.getElementById('activeVisitors').textContent = formatted;
  document.getElementById('activeVisitorsTop').textContent = formatted;
  const active = count > 0;
  onlineCard.classList.toggle('is-online', active);
  liveOnline.classList.toggle('is-active', active);
}

const COUNTRY_NAMES = {
  XK: 'Kosovë', AL: 'Shqipëri', MK: 'Maqedoni e Veriut', ME: 'Mal i Zi', RS: 'Serbi',
  BA: 'Bosnjë dhe Hercegovinë', HR: 'Kroaci', SI: 'Slloveni', IT: 'Itali', DE: 'Gjermani',
  FR: 'Francë', ES: 'Spanjë', PT: 'Portugali', GB: 'Mbretëria e Bashkuar', IE: 'Irlandë',
  NL: 'Holandë', BE: 'Belgjikë', LU: 'Luksemburg', CH: 'Zvicër', AT: 'Austri',
  SE: 'Suedi', NO: 'Norvegji', DK: 'Danimarkë', FI: 'Finlandë', IS: 'Islandë',
  PL: 'Poloni', CZ: 'Çeki', SK: 'Sllovaki', HU: 'Hungari', RO: 'Rumani',
  BG: 'Bullgari', GR: 'Greqi', TR: 'Turqi', US: 'SHBA', CA: 'Kanada',
  MX: 'Meksikë', BR: 'Brazil', AR: 'Argjentinë', CL: 'Kili', CO: 'Kolumbi',
  PE: 'Peru', VE: 'Venezuelë', EC: 'Ekuador', UY: 'Uruguaj', PY: 'Paraguaj',
  BO: 'Bolivi', CR: 'Kosta Rika', PA: 'Panama', CU: 'Kubë', DO: 'Republika Dominikane',
  PR: 'Porto Riko', JM: 'Xhamajka', TT: 'Trinidad dhe Tobago', AU: 'Australi', NZ: 'Zelandë e Re',
  IN: 'Indi', PK: 'Pakistan', BD: 'Bangladesh', LK: 'Sri Lankë', NP: 'Nepal',
  ID: 'Indonezi', MY: 'Malajzi', SG: 'Singapor', PH: 'Filipine', TH: 'Tajlandë',
  VN: 'Vietnam', CN: 'Kinë', HK: 'Hong Kong', TW: 'Tajvan', JP: 'Japoni',
  KR: 'Koreja e Jugut', KP: 'Koreja e Veriut', MN: 'Mongoli', KZ: 'Kazakistan', UZ: 'Uzbekistan',
  AZ: 'Azerbajxhan', GE: 'Gjeorgji', AM: 'Armeni', RU: 'Rusia', UA: 'Ukrainë',
  BY: 'Bjellorusi', MD: 'Moldavi', EE: 'Estoni', LV: 'Letoni', LT: 'Lituani',
  SA: 'Arabi Saudite', AE: 'Emiratet e Bashkuara Arabe', QA: 'Katar', KW: 'Kuvajt', BH: 'Bahrain',
  OM: 'Oman', YE: 'Jemen', IQ: 'Irak', IR: 'Iran', IL: 'Izrael',
  PS: 'Palestinë', JO: 'Jordani', LB: 'Liban', SY: 'Siri', EG: 'Egjipt',
  MA: 'Marok', DZ: 'Algjeri', TN: 'Tunizi', LY: 'Libi', ZA: 'Afrikë e Jugut',
  NG: 'Nigeri', KE: 'Keni', ET: 'Etiopi', GH: 'Gana', TZ: 'Tanzani',
  UG: 'Uganda', SN: 'Senegal', CI: 'Bregu i Fildishtë', CM: 'Kamerun', ZW: 'Zimbabve',
  ZM: 'Zambi', CD: 'Republika Demokratike e Kongos', CY: 'Qipro', MT: 'Maltë'
};

function countryName(code) {
  if (!/^[A-Z]{2}$/.test(code)) return 'E panjohur';
  if (COUNTRY_NAMES[code]) return COUNTRY_NAMES[code];
  try {
    return (regionNames && regionNames.of(code)) || code;
  } catch {
    return code;
  }
}

function formatAgo(elapsedMs) {
  const seconds = Math.max(0, Math.round(elapsedMs / 1000));
  if (seconds < 15) return 'tani';
  if (seconds < 60) return `para ${seconds} sek.`;
  const minutes = Math.floor(seconds / 60);
  return minutes < 60 ? `para ${minutes} min.` : `para ${Math.floor(minutes / 60)} orësh`;
}

function liveDetail(text) {
  const line = document.createElement('div');
  line.className = 'live-detail';
  line.textContent = text;
  return line;
}

function renderOnlineVisitors(data) {
  const visitors = Array.isArray(data.visitors) ? data.visitors : [];
  const count = Number.isInteger(data.onlineVisitors) ? data.onlineVisitors : visitors.length;
  liveModalCount.textContent = numberFormat.format(count);
  showOnlineCount(count);
  liveList.replaceChildren();
  if (!visitors.length) {
    const empty = document.createElement('div');
    empty.className = 'live-empty';
    const icon = document.createElement('span');
    icon.className = 'chart-mark';
    icon.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>';
    const title = document.createElement('strong');
    title.textContent = 'Asnjë vizitor online tani';
    const hint = document.createElement('span');
    hint.textContent = 'Hap vidridge.com në një tab tjetër ose në telefon dhe brenda pak sekondash do ta shohësh veten këtu.';
    empty.append(icon, title, hint);
    liveList.append(empty);
    return;
  }
  const now = Number.isFinite(data.now) ? data.now : Date.now();
  for (const visitor of visitors) {
    const item = document.createElement('article');
    item.className = 'live-item';

    const code = String(visitor.country || '').toUpperCase();
    let flag;
    if (/^[A-Z]{2}$/.test(code)) {
      flag = document.createElement('img');
      flag.className = 'flag';
      flag.src = `https://flagcdn.com/24x18/${code.toLowerCase()}.png`;
      flag.width = 24;
      flag.height = 18;
      flag.loading = 'lazy';
      flag.alt = '';
      flag.title = code;
    } else {
      flag = document.createElement('span');
      flag.className = 'flag flag-unknown';
      flag.textContent = '?';
      flag.setAttribute('aria-hidden', 'true');
    }

    const info = document.createElement('div');
    info.className = 'live-info';

    const top = document.createElement('div');
    top.className = 'live-item-top';
    const country = document.createElement('span');
    country.className = 'live-country';
    country.textContent = /^[A-Z]{2}$/.test(code) ? `${countryName(code)} · ${code}` : countryName(code);
    const ago = document.createElement('span');
    ago.className = 'live-ago';
    ago.textContent = formatAgo(now - Number(visitor.lastSeen || now));
    top.append(country, ago);

    const path = typeof visitor.path === 'string' && visitor.path ? visitor.path : '/';
    let page;
    if (path.startsWith('/') && !path.startsWith('//')) {
      page = document.createElement('a');
      page.className = 'live-page';
      page.href = path;
      page.target = '_blank';
      page.rel = 'noopener';
    } else {
      page = document.createElement('span');
      page.className = 'live-page';
    }
    page.textContent = path;

    const entry = typeof visitor.entryPath === 'string' && visitor.entryPath ? visitor.entryPath : path;
    const source = visitor.referrer ? visitor.referrer : 'Direct';
    const hits = Number(visitor.pageviews) || 1;
    const meta = [visitor.device, visitor.browser, visitor.operatingSystem].filter(Boolean).join(' · ');
    const hitsLabel = hits === 1 ? '1 shikim' : `${numberFormat.format(hits)} shikime`;
    info.append(top, page, liveDetail(`Hyrja: ${entry} · Nga: ${source}`), liveDetail(`${meta} · ${hitsLabel}`));
    item.append(flag, info);
    liveList.append(item);
  }
}

async function loadOnlineVisitors() {
  try {
    const response = await fetch('/analytics/api/online', {
      headers: { accept: 'application/json' },
      cache: 'no-store'
    });
    const result = await response.json();
    if (!response.ok || !Array.isArray(result.visitors)) {
      throw new Error('Lista e vizitorëve online nuk u ngarkua.');
    }
    renderOnlineVisitors(result);
  } catch (error) {
    liveList.replaceChildren();
    const empty = document.createElement('div');
    empty.className = 'live-empty';
    const title = document.createElement('strong');
    title.textContent = 'Lista nuk u ngarkua';
    const hint = document.createElement('span');
    hint.textContent = error.message || 'Provo përsëri pas pak.';
    empty.append(title, hint);
    liveList.append(empty);
  }
}

function openLive() {
  if (!liveModal.hidden) return;
  liveModal.hidden = false;
  liveOnline.setAttribute('aria-expanded', 'true');
  loadOnlineVisitors();
  liveClose.focus();
}

function closeLive() {
  if (liveModal.hidden) return;
  liveModal.hidden = true;
  liveOnline.setAttribute('aria-expanded', 'false');
  liveOnline.focus();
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
  if (!document.hidden) {
    refreshRealtime();
    if (!liveModal.hidden) loadOnlineVisitors();
  }
}, 10000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    refreshRealtime();
    if (!liveModal.hidden) loadOnlineVisitors();
  }
});
liveOnline.addEventListener('click', openLive);
onlineCard.addEventListener('click', openLive);
onlineCard.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    openLive();
  }
});
liveClose.addEventListener('click', closeLive);
liveModal.addEventListener('click', (event) => {
  if (event.target.closest('[data-close-live]')) closeLive();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !liveModal.hidden) closeLive();
});
retryButton.addEventListener('click', loadStats);
window.addEventListener('resize', () => { if (currentStats) drawChart(currentStats.daily); });
loadStats();
refreshRealtime();
