// ══════════════════════════════════════════════════════════════
//  ÉQUIPEMENT — une liste à cocher par sac
//  Chargé après le script principal de index.html.
// ══════════════════════════════════════════════════════════════

let equipTab = null;          // racine affichée (Théo, Valentine, le sac…)
let equipFilter = 'tout';     // tout | manque | ok
let equipQuery = '';

const isGroup = n => (n.items || []).length > 0 || n.type === 'sac';

// on ne compte que les objets, pas les personnes ni les contenants
function isLeafItem(n) {
  return !isGroup(n) && n.type !== 'personne';
}

const searchKey = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function equipRoot() {
  let root = DATA.equip.find(n => n.id === equipTab);
  if (!root) {
    // par défaut, la liste la plus remplie
    root = [...DATA.equip].sort((a, b) => equipCount(b) - equipCount(a))[0];
    equipTab = root?.id;
  }
  return root;
}

function equipVisible(n) {
  if (equipQuery && !searchKey(n.nom).includes(searchKey(equipQuery))) return false;
  if (equipFilter === 'manque') return !n.possede;
  if (equipFilter === 'ok') return !!n.possede;
  return true;
}

const pct = s => s.need ? Math.round(s.have / s.need * 100) : 0;
const euros = v => v.toLocaleString('fr-BE', { maximumFractionDigits: 2 }) + ' €';

function equipMeta(n) {
  const bits = [];
  if (+n.prix) bits.push(`<span>${euros(+n.prix)}</span>`);
  if (+n.poids) bits.push(`<span>${fmtWeight(+n.poids)}</span>`);
  (n.liens || []).slice(0, 2).forEach(l => bits.push(
    `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(linkHost(l.url))}</a>`));
  return bits.join('');
}

function equipThumb(n) {
  if (n.photo) return `<img class="eq-thumb" src="${esc(n.photo)}" alt="" onclick="openLightbox(this.src, event)">`;
  return n.emoji ? `<span class="eq-thumb">${esc(n.emoji)}</span>` : '';
}

function equipRow(n) {
  return `
  <li class="eq-row ${n.possede ? 'ok' : ''}">
    <label class="eq-check">
      <input type="checkbox" ${n.possede ? 'checked' : ''} onchange="togglePossede('${n.id}')">
      ${equipThumb(n)}
      <span class="eq-name">${esc(n.nom)}${n.note ? `<small>${esc(n.note)}</small>` : ''}</span>
    </label>
    <span class="eq-meta">${equipMeta(n)}</span>
    <button class="eq-edit" onclick="openEquipModal('${n.id}')" aria-label="Modifier ${esc(n.nom)}">Modifier</button>
  </li>`;
}

function equipQuickAdd(parent) {
  return `
  <form class="eq-add" onsubmit="equipAdd(event, '${parent.id}')">
    <input data-add="${parent.id}" maxlength="80" autocomplete="off" placeholder="Ajouter dans ${esc(parent.nom)}" aria-label="Nom de l'objet à ajouter dans ${esc(parent.nom)}">
    <button>Ajouter</button>
  </form>`;
}

// un contenant et ses objets ; les contenants imbriqués sont dépliés dedans
function equipRows(node) {
  const searching = equipQuery || equipFilter !== 'tout';
  return (node.items || []).map(n => {
    if (!isGroup(n)) return equipVisible(n) ? equipRow(n) : '';
    const inner = equipRows(n);
    if (searching && !inner) return '';
    return `<li class="eq-sub">
      <button onclick="openEquipModal('${n.id}')">${esc(n.nom)}</button>
      <ul>${inner}</ul>${searching ? '' : equipQuickAdd(n)}
    </li>`;
  }).join('');
}

function equipSection(node, title, rows, stats, editable) {
  const searching = equipQuery || equipFilter !== 'tout';
  if (searching && !rows) return '';
  const done = stats.need && stats.have === stats.need;
  return `
  <section class="eq-section ${done ? 'done' : ''}">
    <header>
      ${equipThumb(node)}
      <h3>${esc(title)}</h3>
      <span class="eq-count">${stats.need ? `${stats.have} / ${stats.need}` : ''}</span>
      ${editable ? `<button class="eq-edit" onclick="openEquipModal('${node.id}')" aria-label="Modifier ${esc(title)}">Modifier</button>` : ''}
    </header>
    <div class="eq-bar"><span style="width:${pct(stats)}%"></span></div>
    <ul>${rows}</ul>
    ${searching ? '' : equipQuickAdd(node)}
  </section>`;
}

function equipLists() {
  const root = equipRoot();
  if (!root) return '';
  const loose = root.items.filter(n => !isGroup(n));
  const looseStats = { need: loose.length, have: loose.filter(n => n.possede).length };
  const searching = equipQuery || equipFilter !== 'tout';

  let html = equipSection(root, 'À l’unité', loose.filter(equipVisible).map(equipRow).join(''), looseStats, false);
  html += root.items.filter(isGroup)
    .map(g => equipSection(g, g.nom, equipRows(g), equipOwnStats(g), true)).join('');

  if (!html) return `<p class="eq-none">Aucun objet ne correspond.</p>`;
  if (!searching) html += `
  <form class="eq-section eq-newgroup" onsubmit="equipAdd(event, '${root.id}', 'sac')">
    <h3>Nouveau rangement</h3>
    <div class="eq-add"><input data-add="group" maxlength="80" autocomplete="off" placeholder="Trousse, pochette…" aria-label="Nom du rangement"><button>Créer</button></div>
  </form>`;
  return html;
}

function buildEquip() {
  ensureEquip();
  const root = equipRoot();
  const all = equipOwnStatsAll();
  const stats = equipOwnStats(root);
  const price = equipTotal(root), weight = equipWeight(root);

  return `
  <div class="eq">
    <header class="eq-head">
      <div>
        <h1>Équipement</h1>
        <p>${all.need ? `${all.have} objets réunis sur ${all.need}` : 'Aucun objet pour l’instant'}</p>
      </div>
      <div class="eq-gauge"><b>${pct(all)} %</b><div class="eq-bar"><span style="width:${pct(all)}%"></span></div></div>
    </header>

    <nav class="eq-tabs" aria-label="Listes">
      ${DATA.equip.map(n => {
        const s = equipOwnStats(n);
        return `<button class="${n.id === root.id ? 'on' : ''}" onclick="equipShow('${n.id}')">
          <span>${esc(n.emoji || '')} ${esc(n.nom)}</span><small>${s.need ? `${s.have} / ${s.need}` : 'vide'}</small>
        </button>`;
      }).join('')}
      <button class="eq-newtab" onclick="openEquipModal(null, [])">Nouvelle liste</button>
    </nav>

    <div class="eq-tools">
      <input type="search" id="eq-search" value="${esc(equipQuery)}" placeholder="Chercher un objet" aria-label="Chercher un objet" oninput="equipSearch(this.value)">
      <div class="eq-filter" role="group" aria-label="Filtrer">
        ${[['tout', 'Tout'], ['manque', `À réunir (${stats.need - stats.have})`], ['ok', `Réunis (${stats.have})`]]
          .map(([k, label]) => `<button class="${equipFilter === k ? 'on' : ''}" onclick="equipSetFilter('${k}')">${label}</button>`).join('')}
      </div>
      <p class="eq-sum">${price ? euros(price) : ''}${weight ? `, ${fmtWeight(weight)}` : ''}</p>
      <button class="eq-edit" onclick="openEquipModal('${root.id}')">Modifier la liste</button>
    </div>

    <div class="eq-grid" id="eq-grid">${equipLists()}</div>
  </div>`;
}

function equipShow(id) { equipTab = id; equipQuery = ''; renderView(); }
function equipSetFilter(f) { equipFilter = f; renderView(); }
function equipSearch(value) {
  equipQuery = value.trim();
  document.getElementById('eq-grid').innerHTML = equipLists();
}

function equipNewId() {
  return 'eq-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
}

function equipAdd(event, parentId, type = 'objet') {
  event.preventDefault();
  const input = event.target.querySelector('input');
  const nom = input.value.trim();
  const parent = findEquipById(DATA.equip, parentId);
  if (!nom || !parent) return;
  parent.items.push({ id: equipNewId(), nom, type, emoji: '', prix: 0, poids: 0, note: '', photo: '', liens: [], items: [], possede: false, source: 'user' });
  const key = input.dataset.add;
  if (equipFilter === 'ok') equipFilter = 'tout';
  saveLocal();
  renderView();
  // on garde le curseur dans le même champ pour enchaîner
  document.querySelector(`input[data-add="${key}"]`)?.focus({ preventScroll: true });
}

// ── fiche d'un objet : choix du rangement et suppression ──
function equipPathOf(id, list = DATA.equip, path = []) {
  for (const n of list) {
    const here = [...path, n.id];
    if (n.id === id) return here;
    const found = equipPathOf(id, n.items || [], here);
    if (found) return found;
  }
  return null;
}

const openEquipForm = openEquipModal;
openEquipModal = function (id, path) {
  openEquipForm(id, path || []);
  const node = id ? findEquipById(DATA.equip, id) : null;
  const parent = node ? findEquipParent(DATA.equip, id, null) : null;

  const options = ['<option value="">Liste principale</option>'];
  const walk = (list, depth) => list.forEach(n => {
    if (n.id === id) return;   // ni lui-même ni son contenu
    if (depth === 0 || isGroup(n)) options.push(`<option value="${n.id}">${'— '.repeat(depth)}${esc(n.nom)}</option>`);
    walk(n.items || [], depth + 1);
  });
  walk(DATA.equip, 0);

  const select = document.getElementById('ef-parent');
  select.innerHTML = options.join('');
  select.value = parent ? parent.id : (!node && path?.length ? path[path.length - 1] : '');
  document.getElementById('ef-delete').hidden = !node;
};

const saveEquipForm = saveEquip;
saveEquip = function () {
  const parentId = document.getElementById('ef-parent').value;
  const id = editingEquipId;
  equipTargetPath = parentId ? equipPathOf(parentId) : [];
  saveEquipForm();
  if (!id || document.getElementById('equip-modal-overlay').classList.contains('open')) return;

  // déplacement vers un autre rangement
  const node = findEquipById(DATA.equip, id);
  const parent = findEquipParent(DATA.equip, id, null);
  if (!node || (parent?.id || '') === parentId) return;
  const from = parent ? parent.items : DATA.equip;
  from.splice(from.indexOf(node), 1);
  (parentId ? findEquipById(DATA.equip, parentId).items : DATA.equip).push(node);
  saveLocal();
  renderView();
};

function deleteFromModal() {
  const id = editingEquipId;
  deleteEquip(id);
  if (!findEquipById(DATA.equip, id)) closeEquipModal();
}
