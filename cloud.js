// ══════════════════════════════════════════════════════════════
//  SAUVEGARDE EN LIGNE (Supabase)
//  Chaque modification est enregistrée dans la base et visible par tous.
// ══════════════════════════════════════════════════════════════

// Adresse du projet et clé « publishable » : publiques par conception.
// Les droits sont définis dans supabase/schema.sql.
const SUPABASE_URL = 'https://qiqgfvmxpqkgbhchcgvl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_HLi757bqKwUAS1slJSLAZA_fh7cl1Or';

const CLOUD = { on: !!(SUPABASE_URL && SUPABASE_KEY), version: 0, dirty: false, busy: false, timer: null, ready: false };

// l'ancien jeton GitHub n'a plus d'usage : on l'efface du navigateur
try { localStorage.removeItem('gh_token'); } catch (e) {}

// ── Nettoyage ──
// La base est modifiable par tous : rien de ce qui en vient ne doit
// pouvoir être interprété comme du code par la page.
const ID_KEYS = ['id', 'etape', 'couleur', 'bg', 'pays_code', 'theme', 'sub', 'type', 'transport', 'source'];
const NUM_KEYS = ['duree', 'ordre', 'budget_jour', 'cout_fixe', 'cout_logement', 'cout_nourriture', 'budget_total', 'prix', 'poids', 'lat', 'lng'];
const URL_KEYS = ['photo', 'url'];

function cleanUrl(v) {
  const s = String(v).trim();
  if (/^data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+$/.test(s)) return s;
  if (!/^https?:\/\//i.test(s)) return '';
  return s.replace(/&#/g, '%26%23').replace(/['"<>\\\s`]/g, c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'));
}

function clean(value, key) {
  if (key === 'images') return Array.isArray(value) ? value.map(cleanUrl).filter(Boolean) : [];
  if (Array.isArray(value)) return value.map(v => clean(v, key));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (!/^[\p{L}\p{N}_ .-]{1,60}$/u.test(k) || k === '__proto__') continue;
      out[k] = key === 'budget' ? Number(v) || 0 : clean(v, k);
    }
    return out;
  }
  if (NUM_KEYS.includes(key)) return value === null || value === '' ? value : Number(value) || 0;
  if (typeof value !== 'string') return value;
  if (ID_KEYS.includes(key)) return value.replace(/[^\p{L}\p{N}_ #.-]/gu, '').slice(0, 80);
  if (URL_KEYS.includes(key)) return cleanUrl(value);
  return value.replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”');
}

function cleanData(d) {
  const out = clean(d, '');
  out.meta = out.meta || {};
  out.meta.budget_total = Number(out.meta.budget_total) || 0;
  out.meta.saison_active = 'juil-aout';   // seule période retenue
  out.budget = out.budget || {};
  return out;
}

// ── Accès à la base ──
async function cloudRequest(query, options = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/voyage?${query}`, {
    ...options,
    cache: 'no-store',
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' }
  });
  if (!r.ok) throw new Error('Supabase ' + r.status);
  return r.json();
}

async function cloudRead() {
  const [row] = await cloudRequest('id=eq.asie&select=data,version');
  if (!row) throw new Error('ligne absente');
  return row;
}

async function seedData() {
  try {
    const r = await fetch('data/voyage.json', { cache: 'no-store' });
    if (r.ok) return await r.json();
  } catch (e) {}
  return getDefaultData();
}

async function loadData() {
  if (CLOUD.on) {
    try {
      const row = await cloudRead();
      CLOUD.version = row.version;
      CLOUD.ready = true;
      if (row.data && Array.isArray(row.data.etapes)) return cleanData(row.data);
      // base encore vide : on y place le programme actuel
      CLOUD.dirty = true;
      CLOUD.timer = setTimeout(cloudSave, 1500);
      return cleanData(await seedData());
    } catch (e) {
      setTimeout(() => showSyncStatus('⚠ Base injoignable : modifications non enregistrées', false), 300);
    }
  }
  try {
    const local = JSON.parse(localStorage.getItem('voyage-asie-data'));
    if (local && local.etapes) return cleanData(local);
  } catch (e) {}
  return cleanData(await seedData());
}

// appelée par toutes les actions qui modifient le programme
function saveLocal() {
  if (!CLOUD.on) {
    try { localStorage.setItem('voyage-asie-data', JSON.stringify(cleanData(DATA))); } catch (e) {}
    showSyncStatus('Sauvegardé sur cet appareil', false);
    return;
  }
  if (!CLOUD.ready) { showSyncStatus('⚠ Non enregistré : rechargez la page', false); return; }
  CLOUD.dirty = true;
  showSyncStatus('Enregistrement…', true);
  clearTimeout(CLOUD.timer);
  CLOUD.timer = setTimeout(cloudSave, 800);
}

async function cloudSave() {
  if (CLOUD.busy || !CLOUD.dirty) return;
  CLOUD.busy = true;
  CLOUD.dirty = false;
  try {
    const rows = await cloudRequest(`id=eq.asie&version=eq.${CLOUD.version}&select=version`, {
      method: 'PATCH',
      body: JSON.stringify({ data: cleanData(DATA), version: CLOUD.version + 1 })
    });
    if (rows.length) {
      CLOUD.version = rows[0].version;
      showSyncStatus('✓ Enregistré', false);
    } else {
      // quelqu'un a enregistré avant nous
      await cloudApply(await cloudRead());
      alert('Le programme a été modifié entre-temps. Il vient d’être rechargé : refaites votre dernière modification.');
    }
  } catch (e) {
    CLOUD.dirty = true;
    showSyncStatus('⚠ Échec, nouvel essai dans 10 s', false);
    clearTimeout(CLOUD.timer);
    CLOUD.timer = setTimeout(cloudSave, 10000);
    CLOUD.busy = false;
    return;
  }
  CLOUD.busy = false;
  if (CLOUD.dirty) cloudSave();
}

function cloudApply(row) {
  CLOUD.version = row.version;
  CLOUD.dirty = false;
  if (!row.data) return;
  DATA = cleanData(row.data);
  ensurePois();
  ensurePatches();
  ensureEquip();
  currentSeason = DATA.meta.saison_active;
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

// récupère les changements faits sur un autre appareil
async function cloudRefresh() {
  if (!CLOUD.ready || CLOUD.busy || CLOUD.dirty || document.hidden) return;
  if (document.activeElement?.closest('input, textarea, select')) return;
  if (document.querySelector('.modal-overlay.open, #lightbox.open')) return;
  try {
    const [head] = await cloudRequest('id=eq.asie&select=version');
    if (head && head.version !== CLOUD.version) cloudApply(await cloudRead());
  } catch (e) {}
}
setInterval(cloudRefresh, 20000);
window.addEventListener('focus', cloudRefresh);
window.addEventListener('beforeunload', ev => {
  if (CLOUD.on && (CLOUD.dirty || CLOUD.busy)) ev.preventDefault();
});

// photos réduites avant envoi, pour que la base reste légère
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const src = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1300 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(src);
      resolve(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => { URL.revokeObjectURL(src); alert('Image illisible.'); reject(new Error('image')); };
    img.src = src;
  });
}
