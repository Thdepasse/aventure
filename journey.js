// ══════════════════════════════════════════════════════════════
//  ITINÉRAIRE — grande photo, cartes à faire défiler, fiche d'étape
//  Chargé après le script principal de index.html.
// ══════════════════════════════════════════════════════════════

// Photos Wikimedia Commons, avec auteur et licence affichés sur la page.
// Une photo ajoutée par vous sur une étape passe toujours devant.
const STAGE_PHOTOS = {
  'kl-arrivee': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Petronas_twin_towers_at_night.jpg/1920px-Petronas_twin_towers_at_night.jpg', by: 'Bruce Poon', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Petronas_twin_towers_at_night.jpg' },
  'manille': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Fort_Santiago%2C_Intramuros%2C_Manila.jpg/1920px-Fort_Santiago%2C_Intramuros%2C_Manila.jpg', by: 'Markadan', lic: 'CC BY 4.0', page: 'https://commons.wikimedia.org/wiki/File:Fort_Santiago,_Intramuros,_Manila.jpg' },
  'cebu-moalboal': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Badian_Kawasan_Falls_Cebu.jpg/1920px-Badian_Kawasan_Falls_Cebu.jpg', by: 'Shemlongakit', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Badian_Kawasan_Falls_Cebu.jpg' },
  'bohol': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Chocolate_Hills_overview.JPG/1920px-Chocolate_Hills_overview.JPG', by: 'P199', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Chocolate_Hills_overview.JPG' },
  'puerto-princesa': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Puerto_Princesa_Underground_River.jpg/1920px-Puerto_Princesa_Underground_River.jpg', by: 'Mike Gonzalez', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Puerto_Princesa_Underground_River.jpg' },
  'el-nido': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Big_Lagoon_at_El_Nido%2C_Palawan%2C_Philippines.jpg/1920px-Big_Lagoon_at_El_Nido%2C_Palawan%2C_Philippines.jpg', by: 'Marciano Villavito', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Big_Lagoon_at_El_Nido%2C_Palawan%2C_Philippines.jpg' },
  'croisiere': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Traditional_Philippines_fishing_boat%2C_bangka%2C_banca%2C_El_Nido_Bay%2C_Palawan.jpg/1920px-Traditional_Philippines_fishing_boat%2C_bangka%2C_banca%2C_El_Nido_Bay%2C_Palawan.jpg', by: 'Vyacheslav Argenberg', lic: 'CC BY 4.0', page: 'https://commons.wikimedia.org/wiki/File:Traditional_Philippines_fishing_boat%2C_bangka%2C_banca%2C_El_Nido_Bay%2C_Palawan.jpg' },
  'coron': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Coron_Kayangan_Lake_Entrance_%2873005283%29.jpeg/1920px-Coron_Kayangan_Lake_Entrance_%2873005283%29.jpeg', by: 'Myles Kadusale', lic: 'CC BY 3.0', page: 'https://commons.wikimedia.org/wiki/File:Coron_Kayangan_Lake_Entrance_%2873005283%29.jpeg' },
  'ubud': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Rice_terraces%2C_Bali.jpg/1920px-Rice_terraces%2C_Bali.jpg', by: 'Vyacheslav Argenberg', lic: 'CC BY 4.0', page: 'https://commons.wikimedia.org/wiki/File:Rice_terraces%2C_Bali.jpg' },
  'seminyak-canggu': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Canggu_beach_4.jpg/1920px-Canggu_beach_4.jpg', by: 'Mx. Granger', lic: 'CC0', page: 'https://commons.wikimedia.org/wiki/File:Canggu_beach_4.jpg' },
  'nusa-penida': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Wonderfull_Nusa_Penida.jpg/1920px-Wonderfull_Nusa_Penida.jpg', by: 'Dini Rosyadah Tridya', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Wonderfull_Nusa_Penida.jpg' },
  'singapour': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Supertree_Grove%2C_Gardens_by_the_Bay%2C_Singapore1.jpg/1920px-Supertree_Grove%2C_Gardens_by_the_Bay%2C_Singapore1.jpg', by: 'Mustang Joe', lic: 'CC0', page: 'https://commons.wikimedia.org/wiki/File:Supertree_Grove%2C_Gardens_by_the_Bay%2C_Singapore1.jpg' },
  'penang': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Penang_Malaysia-_House-in-Leith-Street-01.jpg/1920px-Penang_Malaysia-_House-in-Leith-Street-01.jpg', by: 'CEphoto, Uwe Aranas', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Penang_Malaysia-_House-in-Leith-Street-01.jpg' },
  'kl-retour': { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Kuala_Lumpur_Malaysia_Skyline-01.jpg/1920px-Kuala_Lumpur_Malaysia_Skyline-01.jpg', by: 'CEphoto, Uwe Aranas', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_Malaysia_Skyline-01.jpg' },
};

let selectedStage = null;

STAGE_PHOTOS['vol-aller'] = {
  url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Leaving_O%CA%BBahu_%28a0004449%29_-_panoramio.jpg/1920px-Leaving_O%CA%BBahu_%28a0004449%29_-_panoramio.jpg',
  page: 'https://commons.wikimedia.org/wiki/File:Leaving_O%CA%BBahu_(a0004449)_-_panoramio.jpg',
  by: 'Thomas Tunsch', lic: 'CC BY-SA 4.0'
};

function stageList() {
  let day = 1;
  return [...DATA.etapes].sort((a, b) => a.ordre - b.ordre).map(e => {
    // une étape de 0 jour (le vol aller) ne décale pas les suivantes
    const from = e.duree ? day : day - 1;
    day += e.duree || 0;
    const code = e.pays_code || COUNTRY_CODES[e.pays] || '??';
    return { e, from, to: Math.max(from, day - 1), code };
  });
}

const dayLabel = s => s.from === s.to ? `Jour ${s.from}` : `Jours ${s.from} à ${s.to}`;
const durationLabel = n => n ? `${n} jour${n > 1 ? 's' : ''}` : 'jour du vol';
// Tout est compté pour deux : chaque montant est un prix à l'unité, multiplié par 1 ou 2 (2 par défaut).
const qty = key => Number(DATA.meta['x_' + key]) === 1 ? 1 : 2;
const budgetMax = () => DATA.meta.budget_deux ?? (DATA.meta.budget_total || 0) * 2;
// logement (par nuit, pour deux) et nourriture (par jour et par personne) remplacent l'ancien forfait dès qu'un des deux est rempli
const hasDetail = e => [e.cout_logement, e.cout_nourriture].some(v => v !== undefined && v !== null && v !== '');
const stageCost = e => hasDetail(e)
  ? ((e.cout_logement || 0) + (e.cout_nourriture || 0) * 2) * (e.duree || 0)
  : (e.cout_fixe || (e.budget_jour || 0) * (e.duree || 0)) * qty(e.id);

function setStageDetail(id, key, v) {
  const e = DATA.etapes.find(x => x.id === id);
  if (!e) return;
  if (v === '') delete e[key];
  else e[key] = positive(v);
  budgetChanged();
}

function costHtml(e) {
  const forfait = e.cout_fixe
    ? `forfait de ${e.cout_fixe} € ×${qty(e.id)}`
    : `${e.budget_jour || 0} € par jour ×${qty(e.id)}`;
  const field = (key, unit, label) => `
    <span class="cost-field"><input id="${key}-${e.id}" type="number" min="0" inputmode="numeric" placeholder="0" aria-label="${label}" value="${e[key] ?? ''}" onchange="setStageDetail('${e.id}', '${key}', this.value)"> ${unit}</span>`;
  return `${e.duree ? `
      <dt>Logement</dt><dd>${field('cout_logement', '€ par nuit', 'Logement, par nuit pour vous deux')}<small>pour vous deux</small></dd>
      <dt>Nourriture</dt><dd>${field('cout_nourriture', '€ par jour', 'Nourriture, par jour et par personne')}<small>par personne</small></dd>` : ''}
      <dt>Coût</dt><dd>${stageCost(e)} € <small>${hasDetail(e) ? `logement et nourriture, ${e.duree} jour${e.duree > 1 ? 's' : ''}, à deux` : forfait}</small></dd>`;
}

function stagePhoto(e, size) {
  if (e.images && e.images.length) return e.images[0];
  const p = STAGE_PHOTOS[e.id];
  return p ? p.url.replace('1920px', size + 'px') : '';
}

function photoTag(e, size, cls) {
  const src = stagePhoto(e, size);
  return src ? `<img class="${cls}" src="${src}" alt="" loading="lazy" onerror="this.remove()">` : '';
}

function currentStage(list) {
  return list.find(s => s.e.id === selectedStage) || list[0];
}

function heroText(s) {
  const e = s.e;
  const meteo = e.saisons?.[currentSeason]?.meteo || '';
  return `
    <p class="hero-where">${esc(e.pays)}, ${dayLabel(s).toLowerCase()}</p>
    <h1 class="hero-city">${esc(e.ville)}</h1>
    <p class="hero-desc">${esc(e.description)}</p>
    <div class="hero-row">
      <button class="hero-cta" onclick="document.getElementById('stage-detail').scrollIntoView({behavior:'smooth'})">Voir l'étape</button>
      <label class="hero-photo">${e.images?.length ? 'Changer la photo' : 'Ajouter une photo'}
        <input type="file" accept="image/*" class="image-upload-input" data-etape="${e.id}"></label>
      ${meteo ? `<span class="hero-meteo">${esc(meteo)}</span>` : ''}
    </div>`;
}

function heroCredit(e) {
  const p = STAGE_PHOTOS[e.id];
  if (!p || (e.images && e.images.length)) return '';
  return `Photo : <a href="${p.page}" target="_blank" rel="noopener">${esc(p.by)}, ${p.lic}</a>`;
}

function stageDetail(s, list) {
  const e = s.e;
  const i = list.indexOf(s);
  const prev = list[i - 1], next = list[i + 1];
  const season = e.saisons?.[currentSeason] || {};
  const tr = TRANSPORTS[e.transport];
  const arrive = [tr ? `${tr.emoji} ${tr.label}` : '', esc(e.transport_arrivee || '')].filter(Boolean).join('<br>');
  const images = e.images || [];

  return `
  <div class="detail-main">
    <h2>${esc(e.emoji || '')} ${esc(e.ville)}</h2>
    <p class="detail-desc">${esc(e.description)}</p>
    ${e.highlight ? `<p class="detail-highlight"><strong>${esc(e.highlight)}</strong> ${esc(e.cout_activite || '')}</p>` : ''}
    ${activitiesHtml(e)}
    <div class="card-images">
      ${images.map((img, n) => `
        <figure class="photo-item">
          <img class="card-image-thumb" src="${img}" alt="Photo ${n + 1}" onclick="openLightbox(this.src, event)">
          <button class="photo-del" onclick="removePhoto('${e.id}', ${n})" aria-label="Supprimer la photo ${n + 1}">×</button>
          ${n ? `<button class="photo-cover" onclick="coverPhoto('${e.id}', ${n})">Mettre en grand</button>` : ''}
        </figure>`).join('')}
      <label class="add-image-btn">
        <input type="file" accept="image/*" style="display:none" data-etape="${e.id}" class="image-upload-input" multiple>
        <span>+ Photo</span>
      </label>
    </div>
    <textarea class="card-notes" data-etape="${e.id}" aria-label="Notes" placeholder="Vos notes, conseils, contacts…">${esc(e.notes || '')}</textarea>
  </div>
  <aside class="detail-side">
    <dl>
      <dt>Quand</dt><dd>${dayLabel(s)} <small>${durationLabel(e.duree)}</small></dd>
      ${arrive ? `<dt>Y aller</dt><dd>${arrive}</dd>` : ''}
      <dt>Dormir</dt><dd>${esc(e.logement || 'À définir')}</dd>
      ${costHtml(e)}
      ${season.meteo ? `<dt>Météo</dt><dd>${esc(season.meteo)}<br><span class="card-season-badge ${seasonBadgeClass(season.conseil || '')}">${esc(season.conseil || '')}</span></dd>` : ''}
    </dl>
    <div class="card-actions">
      <button class="card-action-btn primary" onclick="editEtape('${e.id}', event)">Modifier</button>
      <button class="card-action-btn" onclick="moveEtape('${e.id}', -1, event)">Placer plus tôt</button>
      <button class="card-action-btn" onclick="moveEtape('${e.id}', 1, event)">Placer plus tard</button>
      <button class="card-action-btn" onclick="openInsertModal('${prev ? prev.e.id : ''}')">Intercaler avant</button>
      <button class="card-action-btn" onclick="openInsertModal('${e.id}')">Intercaler après</button>
      <button class="card-action-btn danger" onclick="deleteEtape('${e.id}', event)">Supprimer</button>
    </div>
  </aside>
  <nav class="detail-nav">
    ${prev ? `<button onclick="selectStage('${prev.e.id}')"><small>Étape précédente</small>${esc(prev.e.ville)}</button>` : '<span></span>'}
    ${next ? `<button class="next" onclick="selectStage('${next.e.id}')"><small>Étape suivante</small>${esc(next.e.ville)}</button>` : ''}
  </nav>`;
}

function buildTimeline() {
  const list = stageList();
  if (!list.length) return `<div class="journey-empty"><p>Aucune étape pour l'instant.</p><button class="btn-save" onclick="openAddModal()">Ajouter une étape</button></div>`;
  const s = currentStage(list);
  selectedStage = s.e.id;

  const countries = [];
  list.forEach(x => {
    const last = countries[countries.length - 1];
    if (last && last.pays === x.e.pays) last.items.push(x);
    else countries.push({ pays: x.e.pays, items: [x] });
  });

  return `
  <section class="hero" aria-label="Étape choisie">
    <div class="hero-bg" id="hero-bg">${photoTag(s.e, 1920, 'hero-img')}</div>
    <div class="hero-text" id="hero-text" aria-live="polite">${heroText(s)}</div>
    <div class="rail-wrap">
      <div class="rail" id="rail">
        ${list.map((x, i) => `
          ${i ? `<button class="rail-insert" onclick="openInsertModal('${list[i - 1].e.id}')" aria-label="Intercaler une étape entre ${esc(list[i - 1].e.ville)} et ${esc(x.e.ville)}">+</button>` : ''}
          <button class="rail-card ${x === s ? 'on' : ''}" data-id="${x.e.id}" onclick="selectStage('${x.e.id}')">
            ${photoTag(x.e, 500, 'rail-img')}
            <span class="rail-info"><small>${dayLabel(x)}</small>${esc(x.e.ville)}</span>
          </button>`).join('')}
      </div>
      <div class="rail-ctrl">
        <button onclick="stepStage(-1)" aria-label="Étape précédente">‹</button>
        <button onclick="stepStage(1)" aria-label="Étape suivante">›</button>
        <span class="rail-progress"><span id="rail-progress-fill"></span></span>
        <span id="rail-count">${list.indexOf(s) + 1} / ${list.length}</span>
      </div>
    </div>
    <p class="hero-credit" id="hero-credit">${heroCredit(s.e)}</p>
  </section>

  <div class="route" aria-label="Répartition des jours">
    ${countries.map(c => {
      const days = c.items.reduce((n, x) => n + (x.e.duree || 0), 0);
      return `
      <div class="route-country" style="flex-grow:${days}">
        <span class="route-name">${esc(c.pays)} <small>${days} j</small></span>
        <div class="route-bar">
          ${c.items.map(x => `<button class="route-seg c-${x.code} ${x === s ? 'on' : ''}" data-id="${x.e.id}" style="flex-grow:${x.e.duree || 1}" onclick="selectStage('${x.e.id}')" title="${esc(x.e.ville)}, ${dayLabel(x).toLowerCase()}" aria-label="${esc(x.e.ville)}"></button>`).join('')}
        </div>
      </div>`;
    }).join('')}
  </div>

  <section class="detail" id="stage-detail">${stageDetail(s, list)}</section>

  <section class="mosaic">
    <div class="mosaic-head">
      <h2>Tout le voyage</h2>
      <button class="card-action-btn" onclick="openAddModal()">Ajouter une étape</button>
    </div>
    <div class="mosaic-grid">
      ${list.map(x => `
        <button class="tile" onclick="selectStage('${x.e.id}', true)">
          ${photoTag(x.e, 960, 'tile-img')}
          <span class="tile-info">${esc(x.e.ville)}<small>${esc(x.e.pays)}, ${durationLabel(x.e.duree)}</small></span>
        </button>`).join('')}
    </div>
  </section>`;
}

function selectStage(id, goTop) {
  const list = stageList();
  const s = list.find(x => x.e.id === id);
  if (!s || !document.getElementById('hero-bg')) return;
  selectedStage = id;

  const bg = document.getElementById('hero-bg');
  bg.insertAdjacentHTML('beforeend', photoTag(s.e, 1920, 'hero-img').replace('loading="lazy"', ''));
  // on garde au plus deux couches pour le fondu
  while (bg.children.length > 2) bg.firstElementChild.remove();
  if (!stagePhoto(s.e, 1920)) bg.innerHTML = '';

  document.getElementById('hero-text').innerHTML = heroText(s);
  document.getElementById('hero-credit').innerHTML = heroCredit(s.e);
  document.getElementById('stage-detail').innerHTML = stageDetail(s, list);
  bindImageUploads();
  bindNotesSave();
  markSelected(list);
  if (goTop) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function markSelected(list) {
  document.querySelectorAll('.rail-card, .route-seg').forEach(el => {
    el.classList.toggle('on', el.dataset.id === selectedStage);
  });
  const i = list.findIndex(x => x.e.id === selectedStage);
  const rail = document.getElementById('rail');
  const card = rail?.querySelector('.rail-card.on');
  // défilement horizontal uniquement, sans déplacer la page
  if (card) rail.scrollTo({ left: card.offsetLeft - rail.offsetLeft, behavior: 'smooth' });
  const fill = document.getElementById('rail-progress-fill');
  if (fill) fill.style.width = ((i + 1) / list.length * 100) + '%';
  const count = document.getElementById('rail-count');
  if (count) count.textContent = `${i + 1} / ${list.length}`;
}

function stepStage(dir) {
  const list = stageList();
  const i = list.findIndex(x => x.e.id === selectedStage);
  const next = list[(i + dir + list.length) % list.length];
  if (next) selectStage(next.e.id);
}

function scrollToCard(id) {
  selectedStage = id;
  setView('timeline');
}

document.addEventListener('keydown', ev => {
  if (currentView !== 'timeline' || !DATA) return;
  if (ev.target.closest('input, textarea, select') || document.querySelector('.modal-overlay.open, #lightbox.open')) return;
  if (ev.key === 'ArrowRight') stepStage(1);
  if (ev.key === 'ArrowLeft') stepStage(-1);
});

window.addEventListener('scroll', () => {
  document.body.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ── Intercaler une étape ──
// Le formulaire propose l'endroit de l'itinéraire où la placer ('' = tout au début).
const openStageForm = openAddModal;
openAddModal = function (afterId) {
  openStageForm();
  const list = stageList();
  if (typeof afterId !== 'string') afterId = list.length ? list[list.length - 1].e.id : '';
  const select = document.getElementById('f-position');
  select.innerHTML = '<option value="">Au tout début</option>' +
    list.map(s => `<option value="${s.e.id}">Après ${esc(s.e.ville)}</option>`).join('');
  select.value = afterId;
  document.getElementById('f-position-row').hidden = false;
  // on reprend le pays de l'étape voisine
  const near = list.find(s => s.e.id === afterId) || list[0];
  if (near) document.getElementById('f-pays').value = near.e.pays;
};

function openInsertModal(afterId) { openAddModal(afterId); }

const editStageForm = editEtape;
editEtape = function (id, event) {
  editStageForm(id, event);
  document.getElementById('f-position-row').hidden = true;
};

const saveStageForm = saveEtape;
saveEtape = function () {
  if (editingId) return saveStageForm();
  if (!document.getElementById('f-ville').value.trim()) {
    document.getElementById('f-ville').focus();
    return;
  }
  const afterId = document.getElementById('f-position').value;
  const before = new Set(DATA.etapes.map(e => e.id));
  saveStageForm();
  const added = DATA.etapes.find(e => !before.has(e.id));
  if (!added) return;
  const order = DATA.etapes.filter(e => e !== added).sort((a, b) => a.ordre - b.ordre);
  order.splice(order.findIndex(e => e.id === afterId) + 1, 0, added);
  order.forEach((e, i) => e.ordre = i + 1);
  selectedStage = added.id;
  saveLocal();
  render();
};

// ── Photos ajoutées par vous ──
// La première photo d'une étape est celle affichée en grand et sur les cartes.
// Les photos sont enregistrées avec le programme : on en limite le poids total.
const PHOTO_LIMIT = 5e6;

// un seul écouteur pour tous les boutons, y compris ceux redessinés
bindImageUploads = function () {};
document.addEventListener('change', async ev => {
  const input = ev.target.closest?.('.image-upload-input');
  if (!input) return;
  const id = input.dataset.etape;
  const added = [];
  for (const file of Array.from(input.files)) added.push(await readFileAsDataUrl(file));
  input.value = '';
  const e = DATA.etapes.find(x => x.id === id);
  if (!e || !added.length) return;
  const size = JSON.stringify(DATA).length + added.join('').length;
  if (size > PHOTO_LIMIT) {
    alert('Plus assez de place pour les photos. Supprimez-en une avant d\u2019en ajouter.');
    return;
  }
  e.images = [...added, ...(e.images || [])];
  saveLocal();
  render();
});

function removePhoto(id, n) {
  const e = DATA.etapes.find(x => x.id === id);
  if (!e || !confirm('Supprimer cette photo ?')) return;
  e.images.splice(n, 1);
  saveLocal();
  render();
}

function coverPhoto(id, n) {
  const e = DATA.etapes.find(x => x.id === id);
  if (!e) return;
  e.images.unshift(...e.images.splice(n, 1));
  saveLocal();
  render();
}
