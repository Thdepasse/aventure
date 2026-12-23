// ══════════════════════════════════════════════════════════════
//  ACTIVITÉS — une petite fiche par activité :
//  photo, nom, description, prix et liens.
//  Les anciennes activités (un simple nom) restent valables.
// ══════════════════════════════════════════════════════════════

const activityName = a => typeof a === 'string' ? a : a?.nom || '';
const activityData = a => typeof a === 'string' ? { nom: a } : a || {};
let activityEdit = null;   // { id de l'étape, position ou -1, photo en cours }

const linkLabel = url => {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return 'Lien'; }
};

// le jour est compté à partir du début de l'étape : il la suit si on la déplace (0 = pas encore choisi)
const stageDays = s => Math.max(1, s.e.duree || 0);

function dayOptions(stageId, day) {
  return stageList().map(s => {
    const options = Array.from({ length: stageDays(s) }, (_, i) =>
      `<option value="${s.e.id}:${i + 1}" ${s.e.id === stageId && day === i + 1 ? 'selected' : ''}>Jour ${s.from + i}, ${esc(s.e.ville)}</option>`).join('');
    const none = s.e.id === stageId && !day ? `<option value="${s.e.id}:0" selected>Jour à choisir</option>` : '';
    return none + options;
  }).join('');
}

function activitiesHtml(e) {
  const here = stageList().find(s => s.e.id === e.id);
  const dayOf = raw => {
    const day = Number(activityData(raw).jour) || 0;
    return here && day <= stageDays(here) ? day : 0;
  };
  // triées par jour, celles sans jour à la fin
  const sorted = (e.activites || []).map((raw, n) => ({ raw, n }))
    .sort((a, b) => (dayOf(a.raw) || 999) - (dayOf(b.raw) || 999) || a.n - b.n);
  return `
  <ul class="act-list">${sorted.map(({ raw, n }) => {
    const a = activityData(raw);
    const liens = (a.liens || []).filter(l => l.url);
    return `
    <li class="act-card">
      ${a.photo ? `<img class="act-photo" src="${a.photo}" alt="" onclick="openLightbox(this.src, event)">` : ''}
      <div class="act-body">
        <div class="act-head"><strong>${esc(a.nom || '')}</strong>${a.prix ? `<span class="act-price">${Number(a.prix).toLocaleString('fr-BE')} €</span>` : ''}</div>
        ${a.description ? `<p>${esc(a.description)}</p>` : ''}
        <select class="act-day" aria-label="Jour de ${esc(a.nom || '')}" onchange="moveActivity('${e.id}', ${n}, this.value)">${dayOptions(e.id, dayOf(raw))}</select>
        ${liens.length ? `<div class="act-links">${liens.map(l => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${esc(linkLabel(l.url))}</a>`).join('')}</div>` : ''}
      </div>
      <div class="act-tools">
        <button onclick="openActivity('${e.id}', ${n})">Modifier</button>
        <button class="act-remove" onclick="removeActivity('${e.id}', ${n})" aria-label="Retirer ${esc(a.nom || '')}">×</button>
      </div>
    </li>`;
  }).join('')}</ul>
  <form class="act-add" onsubmit="startActivity(event, '${e.id}')">
    <input id="act-new" maxlength="80" placeholder="Ajouter une activité" aria-label="Nouvelle activité" autocomplete="off">
    <button type="submit">Ajouter</button>
  </form>`;
}

function redrawKeepingPlace() {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

function startActivity(ev, id) {
  ev.preventDefault();
  openActivity(id, -1, document.getElementById('act-new').value.trim());
}

function activityModal() {
  let overlay = document.getElementById('activity-overlay');
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.id = 'activity-overlay';
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <form class="modal" onsubmit="saveActivity(event)">
      <h3 class="act-title" id="af-title"></h3>
      <div class="form-row"><label class="form-label" for="af-nom">Nom</label><input class="form-input" id="af-nom" maxlength="80" required></div>
      <div class="form-row"><label class="form-label" for="af-desc">Description</label><textarea class="form-input" id="af-desc" rows="3" maxlength="600"></textarea></div>
      <div class="form-row"><label class="form-label" for="af-prix">Prix (€)</label><input class="form-input" id="af-prix" type="number" min="0" step="0.01" inputmode="decimal"></div>
      <div class="form-row"><label class="form-label" for="af-liens">Liens, un par ligne</label><textarea class="form-input" id="af-liens" rows="3" placeholder="https://…"></textarea></div>
      <div class="form-row">
        <label class="form-label" for="af-file">Photo</label>
        <div class="act-photo-field">
          <img id="af-preview" alt="">
          <input id="af-file" type="file" accept="image/*" onchange="pickActivityPhoto(this)">
          <button type="button" id="af-nophoto" onclick="setActivityPhoto('')">Retirer la photo</button>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-cancel" onclick="closeActivity()">Annuler</button>
        <button type="submit" class="btn-save">Enregistrer</button>
      </div>
    </form>`;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', ev => { if (ev.target === overlay) closeActivity(); });
  return overlay;
}

function setActivityPhoto(src) {
  activityEdit.photo = src;
  const img = document.getElementById('af-preview');
  img.hidden = !src;
  if (src) img.src = src;
  document.getElementById('af-nophoto').hidden = !src;
}

function openActivity(id, n, name) {
  const e = DATA.etapes.find(x => x.id === id);
  if (!e) return;
  const a = activityData(n >= 0 ? e.activites[n] : { nom: name });
  const overlay = activityModal();
  activityEdit = { id, n, original: n >= 0 ? JSON.stringify(e.activites[n]) : null, photo: '' };
  document.getElementById('af-title').textContent = n >= 0 ? 'Modifier l’activité' : 'Nouvelle activité';
  document.getElementById('af-nom').value = a.nom || '';
  document.getElementById('af-desc').value = a.description || '';
  document.getElementById('af-prix').value = a.prix || '';
  document.getElementById('af-liens').value = (a.liens || []).map(l => l.url).join('\n');
  document.getElementById('af-file').value = '';
  setActivityPhoto(a.photo || '');
  overlay.classList.add('open');
  document.getElementById('af-nom').focus();
}

function closeActivity() {
  activityEdit = null;
  document.getElementById('activity-overlay')?.classList.remove('open');
}

// petite photo : 480 px suffisent pour la vignette et l'agrandissement
async function pickActivityPhoto(input) {
  const file = input.files[0];
  if (!file) return;
  const big = await readFileAsDataUrl(file);
  const img = new Image();
  img.src = big;
  await img.decode();
  const k = Math.min(1, 480 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * k);
  canvas.height = Math.round(img.height * k);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  if (activityEdit) setActivityPhoto(canvas.toDataURL('image/jpeg', 0.75));
}

function saveActivity(ev) {
  ev.preventDefault();
  const val = id => document.getElementById(id).value.trim();
  const e = DATA.etapes.find(x => x.id === activityEdit?.id);
  // la virgule sépare les activités dans le formulaire d'étape
  const nom = val('af-nom').replace(/,/g, ' ·');
  if (!e || !nom) return;
  const liens = val('af-liens').split(/\s+/).filter(Boolean)
    .map(u => ({ url: /^https?:\/\//i.test(u) ? u : 'https://' + u }));
  const activity = { nom, description: val('af-desc'), prix: Number(val('af-prix')) || 0, liens, photo: activityEdit.photo,
    jour: Number(activityData(activityEdit.original === null ? null : JSON.parse(activityEdit.original)).jour) || 0 };

  const list = [...(e.activites || [])];
  // le programme a pu être rechargé entre-temps : on retrouve la même activité
  const at = activityEdit.original === null ? -1 : list.findIndex(x => JSON.stringify(x) === activityEdit.original);
  if (at >= 0) list[at] = activity; else list.push(activity);

  if (JSON.stringify(DATA).length + activity.photo.length > PHOTO_LIMIT) {
    alert('Plus assez de place pour les photos. Retirez la photo ou supprimez-en une autre.');
    return;
  }
  e.activites = list;
  closeActivity();
  saveLocal();
  redrawKeepingPlace();
}

function removeActivity(id, n) {
  const e = DATA.etapes.find(x => x.id === id);
  if (!e || !confirm(`Retirer « ${activityName(e.activites[n])} » ?`)) return;
  e.activites.splice(n, 1);
  saveLocal();
  redrawKeepingPlace();
}

function moveActivity(id, n, target) {
  const [toId, day] = target.split(':');
  const from = DATA.etapes.find(x => x.id === id);
  const to = DATA.etapes.find(x => x.id === toId);
  if (!from || !to || from.activites?.[n] === undefined) return;
  const activity = { ...activityData(from.activites[n]), jour: Number(day) };
  if (from === to) from.activites[n] = activity;
  else {
    from.activites.splice(n, 1);
    to.activites = [...(to.activites || []), activity];
  }
  saveLocal();
  redrawKeepingPlace();
  if (from !== to) showSyncStatus(`Déplacée vers ${to.ville}`, false);
}
