// ══════════════════════════════════════════════════════════════
//  CARTE — étapes en photos, liste des lieux à côté de la carte
//  Chargé après le script principal de index.html et journey.js.
// ══════════════════════════════════════════════════════════════

const PIN_FONT = "'Figtree', system-ui, sans-serif";
const ROUTE_COLORS = { PH: '#0d6fb8', MY: '#e08a12', ID: '#23875a', SG: '#7a4fb0' };
const pinImages = new Map();
let mapMoreOpen = false;
let pinSpots = new Map();

const stageCode = e => e.pays_code || COUNTRY_CODES[e.pays] || '??';

function buildCarte() {
  const pois = allPois();
  const stages = stageList();

  const themes = Object.entries(TAXONOMY).map(([k, t]) => {
    const n = pois.filter(p => p.theme === k).length;
    if (!n && filterTheme !== k) return '';
    return `<button class="chip ${filterTheme === k ? 'on' : ''}" style="--c:${t.color}" onclick="setFilterTheme('${k}')">${t.emoji} ${esc(t.label)}</button>`;
  }).join('');

  const subs = filterTheme ? Object.entries(TAXONOMY[filterTheme].sub).map(([k, s]) =>
    pois.some(p => p.theme === filterTheme && p.sub === k)
      ? `<button class="chip sm ${filterSub === k ? 'on' : ''}" style="--c:${TAXONOMY[filterTheme].color}" onclick="setFilterSub('${k}')">${s.emoji} ${esc(s.label)}</button>`
      : '').join('') : '';

  const tagCounts = {};
  pois.filter(p => (!filterTheme || p.theme === filterTheme) && (!filterSub || p.sub === filterSub))
    .forEach(p => (p.tags || []).forEach(t => tagCounts[t] = (tagCounts[t] || 0) + 1));
  const tags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).map(([k]) => TAGS[k]
    ? `<button class="chip tag ${filterTags.has(k) ? 'on' : ''}" onclick="toggleFilterTag('${k}')">${TAGS[k].emoji} ${esc(TAGS[k].label)}</button>` : '').join('');

  const active = filterTheme || filterSub || filterTags.size || filterEtape || filterText;

  return `
  <div class="carte">
    <nav class="map-stages" id="map-stages" aria-label="Étapes">
      <button class="map-stage all ${filterEtape ? '' : 'on'}" data-id="" onclick="mapStage('')">Tout le voyage</button>
      ${stages.map((s, i) => `
        <button class="map-stage ${filterEtape === s.e.id ? 'on' : ''}" data-id="${s.e.id}" onclick="mapStage('${s.e.id}')">
          ${photoTag(s.e, 500, 'map-stage-img')}
          <span><small>${i + 1}. ${dayLabel(s)}</small>${esc(s.e.ville)}</span>
        </button>`).join('')}
    </nav>

    <div class="map-body">
      <aside class="map-panel">
        <div class="map-panel-head">
          <input class="filter-search" id="poi-search" type="search" placeholder="Chercher un lieu" aria-label="Chercher un lieu" value="${esc(filterText)}" oninput="setFilterText(this.value)">
          <div class="filter-row">${themes}</div>
          ${subs ? `<div class="filter-row">${subs}</div>` : ''}
          <details ${mapMoreOpen || filterTags.size ? 'open' : ''} ontoggle="mapMoreOpen = this.open">
            <summary>Envies : tortues, cascades, coucher de soleil…</summary>
            <div class="filter-row">${tags}</div>
          </details>
          <div class="map-panel-count">
            <span><b id="poi-count">${filteredPois().length}</b> lieux</span>
            ${active ? `<button class="eq-edit" onclick="resetFilters()">Effacer les filtres</button>` : ''}
            <button class="map-add" onclick="openPoiModal()">Ajouter un lieu</button>
          </div>
        </div>
        <div class="poi-list" id="poi-list"></div>
        <button class="eq-edit map-trace" onclick="toggleTraceMode()">${traceMode ? 'Fermer le traçage de côte' : 'Tracer une côte à la main'}</button>
      </aside>
      <div class="map-stage-area">
        ${traceMode ? tracePanelHtml() : ''}
        <div id="map"></div>
      </div>
    </div>
  </div>`;
}

function mapStage(id) {
  filterEtape = id || null;
  hidePopup();
  refreshMap(true);
  document.querySelectorAll('.map-stage').forEach(b => b.classList.toggle('on', b.dataset.id === (id || '')));
  const select = document.querySelector('.map-stage.on');
  const rail = document.getElementById('map-stages');
  if (select && rail) rail.scrollTo({ left: select.offsetLeft - rail.offsetLeft - 80, behavior: 'smooth' });
}

function mapControlsHtml() {
  return `
  <div class="map-mode">
    <button class="map-mode-btn ${mapMode === 'villes' ? 'on' : ''}" data-mode="villes" onclick="setMapMode('villes')">Étapes</button>
    <button class="map-mode-btn ${mapMode === 'both' ? 'on' : ''}" data-mode="both" onclick="setMapMode('both')">Tout</button>
    <button class="map-mode-btn ${mapMode === 'activites' ? 'on' : ''}" data-mode="activites" onclick="setMapMode('activites')">Lieux</button>
  </div>
  <div class="map-ctrl">
    <button onclick="MAP.zoomBy(1)" aria-label="Zoomer">+</button>
    <button onclick="MAP.zoomBy(-1)" aria-label="Dézoomer">−</button>
    <button onclick="fitAllPois()" aria-label="Tout voir">⤢</button>
  </div>
  <div class="map-attrib">Fond : Natural Earth (domaine public)</div>
  <div id="map-popup" class="map-popup"></div>`;
}

const initBaseMap = initMap;
initMap = function () {
  initBaseMap();
  if (!MAP) return;
  Object.assign(MAP.theme, { sea: '#bfdfe4', land: '#fbfaf4', coast: '#8fb9b4', landBase: '#f4f6ee', coastBase: '#a5c6c0' });
  MAP.draw();
};

function pinImage(e) {
  const src = stagePhoto(e, 500);
  if (!src) return null;
  let img = pinImages.get(src);
  if (!img) {
    img = new Image();
    img.onload = () => MAP && MAP.draw();
    img.src = src;
    pinImages.set(src, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

// trajet coloré selon le pays d'arrivée, en pointillés pour les vols
function drawRoute(ctx, map, cities) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 1; i < cities.length; i++) {
    const e = DATA.etapes.find(x => x.id === cities[i].id);
    const [x1, y1] = map.latLngToPx(cities[i - 1].lat, cities[i - 1].lng);
    const [x2, y2] = map.latLngToPx(cities[i].lat, cities[i].lng);
    const length = Math.hypot(x2 - x1, y2 - y1);
    if (length < 4) continue;
    const bend = e?.transport === 'avion' || length > 160 ? .16 : .06;
    const cx = (x1 + x2) / 2 + (y2 - y1) * bend, cy = (y1 + y2) / 2 - (x2 - x1) * bend;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.setLineDash(e?.transport === 'avion' ? [3, 8] : []);
    ctx.lineWidth = 3;
    ctx.strokeStyle = ROUTE_COLORS[e ? stageCode(e) : ''] || '#557';
    ctx.stroke();

    const t = e && TRANSPORTS[e.transport];
    if (t && length > 70) {
      const mx = .25 * x1 + .5 * cx + .25 * x2, my = .25 * y1 + .5 * cy + .25 * y2;
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(mx, my, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.font = `12px ${PIN_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000';
      ctx.fillText(t.emoji, mx, my + .5);
    }
  }
  ctx.restore();
}

// étapes : médaillon photo numéroté, nom seulement s'il a la place
function drawCities(ctx, map, cities) {
  const order = stageList().map(s => s.e.id);
  const taken = [];
  const free = box => !taken.some(b => box.x < b.x + b.w && b.x < box.x + box.w && box.y < b.y + b.h && b.y < box.y + box.h);
  // l'étape choisie est dessinée en dernier, au-dessus des autres
  const sorted = [...cities].sort((a, b) => (a.id === filterEtape) - (b.id === filterEtape));

  // des étapes voisines se recouvrent vues de loin : on écarte les médaillons
  const placed = cities.map(c => {
    const [x, y] = map.latLngToPx(c.lat, c.lng);
    return { id: c.id, x, y };
  });
  for (let pass = 0; pass < 40; pass++) {
    placed.forEach((a, i) => placed.slice(i + 1).forEach(b => {
      const dx = b.x - a.x || .5, dy = b.y - a.y || (i % 2 ? .5 : -.5);
      const d = Math.hypot(dx, dy);
      if (d >= 34) return;
      const push = (34 - d) / 2 / d;
      a.x -= dx * push; a.y -= dy * push;
      b.x += dx * push; b.y += dy * push;
    }));
  }
  // l'étape choisie laisse la place à ses lieux : sa photo passe au-dessus
  if (mapMode !== 'villes') placed.forEach(p => { if (p.id === filterEtape) p.y -= 54; });
  pinSpots = new Map(placed.map(p => [p.id, p]));

  ctx.save();
  sorted.forEach(c => {
    const e = DATA.etapes.find(x => x.id === c.id);
    const { x, y } = pinSpots.get(c.id);
    const big = c.id === filterEtape || openPopupId === 'city-' + c.id;
    const r = big ? 24 : 17;
    const color = ROUTE_COLORS[stageCode(e)] || '#555';

    ctx.save();
    ctx.shadowColor = 'rgba(3,20,26,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill(); ctx.clip();
    const img = pinImage(e);
    if (img) {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();

    const nx = x + r - 3, ny = y - r + 3;
    ctx.beginPath(); ctx.arc(nx, ny, 9, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `700 10px ${PIN_FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(order.indexOf(c.id) + 1, nx, ny + .5);

    ctx.font = `600 12px ${PIN_FONT}`;
    const w = ctx.measureText(c.ville).width + 16;
    const box = { x: x - w / 2, y: y + r + 6, w, h: 21 };
    if (big || free(box)) {
      taken.push(box);
      ctx.fillStyle = big ? '#08232b' : 'rgba(255,255,255,.95)';
      ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 11); ctx.fill();
      ctx.fillStyle = big ? '#fff' : '#08232b';
      ctx.fillText(c.ville, x, box.y + 11);
    }
    taken.push({ x: x - r, y: y - r, w: r * 2, h: r * 2 });
  });
  ctx.restore();
}

// de loin, on ne montre que le trajet ; les lieux apparaissent en zoomant
const drawAllPois = drawPois;
drawPois = function (ctx, map) {
  if (mapMode === 'both' && map.zoom < 6.5 && !filterTheme && !filterTags.size && !filterText) {
    _clusters = [];
    return;
  }
  drawAllPois(ctx, map);
};

const renderCityCard = renderCityPopup;
renderCityPopup = function (city) {
  renderCityCard(city);
  const e = DATA.etapes.find(x => x.id === city.id);
  const popup = document.getElementById('map-popup');
  if (!e || !popup) return;
  popup.insertAdjacentHTML('afterbegin', photoTag(e, 500, 'pop-photo'));
  const sub = popup.querySelector('.pop-sub');
  if (sub) sub.textContent = `${e.pays}, ${e.duree} jour${e.duree > 1 ? 's' : ''}`;
};

const flyToPlace = flyToPoi;
flyToPoi = function (id) {
  if (window.innerWidth <= 960) document.getElementById('map').scrollIntoView({ behavior: 'smooth', block: 'center' });
  flyToPlace(id);
};

hitTestCity = function (ev) {
  if (!MAP) return null;
  const rect = MAP.cv.getBoundingClientRect();
  const mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
  const near = [..._cityHits].map(h => ({ h, d: Math.hypot((pinSpots.get(h.id) || h).x - mx, (pinSpots.get(h.id) || h).y - my) }))
    .sort((a, b) => a.d - b.d)[0];
  return near && near.d < 20 ? near.h : null;
};

// le fond de carte est simplifié : au-delà, on ne voit plus que de la mer
const refreshBaseMap = refreshMap;
refreshMap = function (fit) {
  refreshBaseMap(fit);
  if (fit && MAP && MAP.zoom > 8) { MAP.zoom = 8; MAP.draw(); }
};

