/* UTM Link Builder — popup logic. No network, no analytics. */

const I18N = {
  en: {
    title: 'UTM Link Builder',
    url: 'Page URL',
    source: 'Source',
    medium: 'Medium',
    campaign: 'Campaign',
    build: 'Build link',
    copy: 'Copy',
    copied: 'Copied',
    result: 'Your tagged link',
    recent: 'Recent links',
    clear: 'Clear',
    empty: 'No links yet.',
    errUrl: 'Enter a valid page URL.',
    custom: 'Custom…',
    foot: 'Runs offline. Nothing leaves your browser.',
    langBtn: 'ع',
    src: {
      facebook: 'Facebook', instagram: 'Instagram', google: 'Google', linkedin: 'LinkedIn',
      tiktok: 'TikTok', youtube: 'YouTube', x: 'X (Twitter)', whatsapp: 'WhatsApp',
      telegram: 'Telegram', email: 'Email', newsletter: 'Newsletter', referral: 'Referral',
      affiliate: 'Affiliate', qr: 'QR code'
    },
    med: {
      cpc: 'CPC', ppc: 'PPC', social: 'Social', email: 'Email', newsletter: 'Newsletter',
      organic: 'Organic', referral: 'Referral', display: 'Display', banner: 'Banner',
      qr: 'QR', affiliate: 'Affiliate'
    }
  },
  ar: {
    title: 'منشئ روابط UTM',
    url: 'رابط الصفحة',
    source: 'المصدر',
    medium: 'الوسيط',
    campaign: 'اسم الحملة',
    build: 'أنشئ الرابط',
    copy: 'نسخ',
    copied: 'تم النسخ',
    result: 'الرابط الجاهز',
    recent: 'آخر الروابط',
    clear: 'مسح',
    empty: 'لا توجد روابط بعد.',
    errUrl: 'أدخل رابط صفحة صحيح.',
    custom: 'مخصص…',
    foot: 'يعمل بدون إنترنت. لا شيء يخرج من متصفحك.',
    langBtn: 'EN',
    src: {
      facebook: 'فيسبوك', instagram: 'إنستجرام', google: 'جوجل', linkedin: 'لينكدإن',
      tiktok: 'تيك توك', youtube: 'يوتيوب', x: 'إكس (تويتر)', whatsapp: 'واتساب',
      telegram: 'تليجرام', email: 'بريد إلكتروني', newsletter: 'نشرة بريدية', referral: 'إحالة',
      affiliate: 'تسويق بالعمولة', qr: 'كود QR'
    },
    med: {
      cpc: 'تكلفة النقرة', ppc: 'الدفع بالنقرة', social: 'سوشيال', email: 'بريد', newsletter: 'نشرة',
      organic: 'عضوي', referral: 'إحالة', display: 'بانر شبكي', banner: 'بانر',
      qr: 'كود QR', affiliate: 'عمولة'
    }
  }
};

const SOURCES = ['facebook', 'instagram', 'google', 'linkedin', 'tiktok', 'youtube', 'x', 'whatsapp', 'telegram', 'email', 'newsletter', 'referral', 'affiliate', 'qr'];
const MEDIUMS = ['cpc', 'ppc', 'social', 'email', 'newsletter', 'organic', 'referral', 'display', 'banner', 'qr', 'affiliate'];
const LS = { lang: 'utm.lang', history: 'utm.history', source: 'utm.source', medium: 'utm.medium' };
const MAX_HISTORY = 6;

const $ = (id) => document.getElementById(id);
const el = {
  url: $('url'), source: $('source'), sourceCustom: $('sourceCustom'),
  medium: $('medium'), mediumCustom: $('mediumCustom'), campaign: $('campaign'),
  campaignList: $('campaignList'), build: $('buildBtn'), error: $('error'),
  resultBox: $('resultBox'), out: $('out'), copy: $('copyBtn'),
  histList: $('histList'), histEmpty: $('histEmpty'), clear: $('clearBtn'),
  langBtn: $('langBtn')
};

let lang = 'en';
let lastBuilt = '';

function t() { return I18N[lang]; }

function store(key, value) {
  try { localStorage.setItem(key, value); } catch (_) { /* storage disabled */ }
}

function load(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; }
}

function readHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS.history) || '[]');
    return Array.isArray(raw) ? raw.filter((x) => x && typeof x.url === 'string').slice(0, MAX_HISTORY) : [];
  } catch (_) { return []; }
}

function writeHistory(list) { store(LS.history, JSON.stringify(list.slice(0, MAX_HISTORY))); }

/** Append UTM parameters to a URL, replacing any existing utm_* values. */
function buildTaggedUrl(rawUrl, { source, medium, campaign }) {
  let value = String(rawUrl || '').trim();
  if (!value) throw new Error('url');
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = 'https://' + value;
  let parsed;
  try { parsed = new URL(value); } catch (_) { throw new Error('url'); }
  if (!parsed.hostname || !parsed.hostname.includes('.')) throw new Error('url');
  if (!/^https?:$/.test(parsed.protocol)) throw new Error('url');
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content']
    .forEach((key) => parsed.searchParams.delete(key));
  if (source) parsed.searchParams.set('utm_source', source);
  if (medium) parsed.searchParams.set('utm_medium', medium);
  if (campaign) parsed.searchParams.set('utm_campaign', campaign);
  return parsed.toString();
}

function fillSelect(select, keys, labels) {
  select.innerHTML = '';
  keys.forEach((key) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = labels[key] || key;
    select.appendChild(opt);
  });
  const custom = document.createElement('option');
  custom.value = '__custom';
  custom.textContent = t().custom;
  select.appendChild(custom);
}

function applyLanguage() {
  const dict = t();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';

  $('appTitle').textContent = dict.title;
  $('lblUrl').textContent = dict.url;
  $('lblSource').textContent = dict.source;
  $('lblMedium').textContent = dict.medium;
  $('lblCampaign').textContent = dict.campaign;
  $('lblResult').textContent = dict.result;
  $('lblRecent').textContent = dict.recent;
  $('footNote').textContent = dict.foot;
  el.build.textContent = dict.build;
  el.copy.textContent = dict.copy;
  el.clear.textContent = dict.clear;
  el.histEmpty.textContent = dict.empty;
  el.langBtn.textContent = dict.langBtn;
  document.title = dict.title;

  const keepSource = el.source.value;
  const keepMedium = el.medium.value;
  fillSelect(el.source, SOURCES, dict.src);
  fillSelect(el.medium, MEDIUMS, dict.med);
  if (keepSource) el.source.value = keepSource;
  if (keepMedium) el.medium.value = keepMedium;
  syncCustomFields();
  renderHistory();
}

function syncCustomFields() {
  el.sourceCustom.hidden = el.source.value !== '__custom';
  el.mediumCustom.hidden = el.medium.value !== '__custom';
}

function currentValue(select, custom) {
  return select.value === '__custom' ? custom.value.trim().replace(/\s+/g, '_').toLowerCase() : select.value;
}

function showError(message) {
  el.error.textContent = message;
  el.error.hidden = !message;
}

function campaignFromUrl(url) {
  try { return new URL(url).searchParams.get('utm_campaign') || ''; } catch (_) { return ''; }
}

function shortLink(url) {
  try {
    const parsed = new URL(url);
    return parsed.host + parsed.pathname;
  } catch (_) { return url; }
}

/** "facebook/cpc · shop.example.com" — enough to tell two links apart at a glance. */
function summaryOf(url) {
  try {
    const parsed = new URL(url);
    const source = parsed.searchParams.get('utm_source') || '';
    const medium = parsed.searchParams.get('utm_medium') || '';
    const channel = [source, medium].filter(Boolean).join('/');
    return channel ? channel + ' · ' + parsed.host : shortLink(url);
  } catch (_) { return url; }
}

function renderHistory() {
  const items = readHistory();
  el.histList.innerHTML = '';
  el.histEmpty.hidden = items.length > 0;
  items.forEach((item) => {
    const li = document.createElement('li');
    li.title = item.url;

    const camp = document.createElement('span');
    camp.className = 'camp';
    camp.textContent = campaignFromUrl(item.url) || shortLink(item.url);

    const link = document.createElement('span');
    link.className = 'link';
    link.textContent = summaryOf(item.url);

    const copy = document.createElement('button');
    copy.className = 'ghost small';
    copy.type = 'button';
    copy.textContent = t().copy;
    copy.addEventListener('click', (event) => {
      event.stopPropagation();
      copyText(item.url, copy);
    });

    li.append(camp, link, copy);
    li.addEventListener('click', () => {
      el.out.value = item.url;
      el.resultBox.hidden = false;
      lastBuilt = item.url;
      copyText(item.url, el.copy);
    });
    el.histList.appendChild(li);
  });

  const seen = new Set();
  el.campaignList.innerHTML = '';
  items.forEach((item) => {
    const name = campaignFromUrl(item.url);
    if (!name || seen.has(name)) return;
    seen.add(name);
    const opt = document.createElement('option');
    opt.value = name;
    el.campaignList.appendChild(opt);
  });
}

function copyText(text, button) {
  const done = () => {
    if (!button) return;
    const original = button.textContent;
    button.textContent = t().copied;
    button.classList.add('done');
    setTimeout(() => {
      button.textContent = original;
      button.classList.remove('done');
    }, 1200);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, done) {
  const helper = document.createElement('textarea');
  helper.value = text;
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  try { document.execCommand('copy'); done(); } catch (_) { /* nothing else to try */ }
  helper.remove();
}

function onBuild() {
  showError('');
  const source = currentValue(el.source, el.sourceCustom);
  const medium = currentValue(el.medium, el.mediumCustom);
  const campaign = el.campaign.value.trim();

  let built;
  try {
    built = buildTaggedUrl(el.url.value, { source, medium, campaign });
  } catch (_) {
    showError(t().errUrl);
    el.url.focus();
    return;
  }

  lastBuilt = built;
  el.out.value = built;
  el.resultBox.hidden = false;
  store(LS.source, el.source.value);
  store(LS.medium, el.medium.value);
  if (el.sourceCustom.value) store('utm.sourceCustom', el.sourceCustom.value);
  if (el.mediumCustom.value) store('utm.mediumCustom', el.mediumCustom.value);

  const history = readHistory().filter((item) => item.url !== built);
  history.unshift({ url: built, ts: Date.now() });
  writeHistory(history);
  renderHistory();
  copyText(built, el.copy);
}

function prefillFromTab() {
  if (!chrome || !chrome.tabs) return;
  try {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (!tab || !tab.url || !/^https?:/i.test(tab.url)) return;
      if (!el.url.value) el.url.value = tab.url;
    });
  } catch (_) { /* no tab access: the user types the URL */ }
}

function init() {
  lang = load(LS.lang, 'en') === 'ar' ? 'ar' : 'en';
  applyLanguage();

  el.source.value = load(LS.source, 'facebook');
  el.medium.value = load(LS.medium, 'cpc');
  el.sourceCustom.value = load('utm.sourceCustom', '');
  el.mediumCustom.value = load('utm.mediumCustom', '');
  if (el.source.value === '__custom') el.sourceCustom.hidden = false;
  if (el.medium.value === '__custom') el.mediumCustom.hidden = false;

  el.langBtn.addEventListener('click', () => {
    lang = lang === 'en' ? 'ar' : 'en';
    store(LS.lang, lang);
    applyLanguage();
  });

  el.source.addEventListener('change', syncCustomFields);
  el.medium.addEventListener('change', syncCustomFields);
  el.build.addEventListener('click', onBuild);
  el.copy.addEventListener('click', () => { if (lastBuilt) copyText(lastBuilt, el.copy); });
  el.clear.addEventListener('click', () => { writeHistory([]); renderHistory(); });

  el.campaign.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') onBuild();
  });
  el.url.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') onBuild();
  });

  renderHistory();
  prefillFromTab();
}

document.addEventListener('DOMContentLoaded', init);
