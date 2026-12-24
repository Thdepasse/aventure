// ══════════════════════════════════════════════════════════════
//  BUDGET — ce qui est prévu, ce qui est payé, qui doit quoi
//  Tout est pour deux : un prix à l'unité, compté ×1 ou ×2.
//  Les dépenses sont les montants réellement payés.
// ══════════════════════════════════════════════════════════════

const VOYAGEURS = { theo: 'Théo', valentine: 'Valentine' };
const POSTES = [
  ['vol_ar', 'Vol Bruxelles ⇄ Kuala Lumpur', 'Aller-retour'],
  ['vols_internes', 'Vols internes', 'Entre les îles et les pays'],
  ['activites_phares', 'Activités phares', 'Mantas, requins-baleines, excursions'],
  ['assurance', 'Assurance voyage', 'Rapatriement inclus'],
  ['vaccins', 'Vaccins', 'Hépatite A, typhoïde, rage'],
  ['visas', 'Visas', ''],
  ['imprevu', 'Imprévus', 'Marge de sécurité']
];
let budgetStagesOpen = false;
let editingExpense = null;

// les postes sont modifiables : la liste de départ ne sert que tant que rien n'a été changé
const postes = () => Array.isArray(DATA.postes) ? DATA.postes : POSTES.map(([id, label, sub]) => ({ id, label, sub }));

const fmtEur = n => Math.round(n).toLocaleString('fr-BE') + ' €';
const expenses = () => Array.isArray(DATA.depenses) ? DATA.depenses : (DATA.depenses = []);
const amountOf = d => Number(d.montant) || 0;
const sum = list => list.reduce((s, d) => s + amountOf(d), 0);

function departureDate() {
  return /^\d{4}-\d{2}-\d{2}$/.test(DATA.meta.depart || '') ? DATA.meta.depart : '2027-07-01';
}

// étape détaillée : les montants se modifient sur sa fiche
function detailRow(e, paid) {
  const planned = stageCost(e);
  const share = planned ? Math.min(100, paid / planned * 100) : (paid ? 100 : 0);
  return `
  <li class="bud-row ${paid > planned ? 'over' : ''}">
    <div class="bud-name">${esc(e.ville)}<small>${e.duree} jour${e.duree > 1 ? 's' : ''}</small></div>
    <div class="bud-detail">Logement ${e.cout_logement || 0} € par nuit<br>Nourriture ${e.cout_nourriture || 0} € par jour et par personne</div>
    <div class="bud-figures"><b>${fmtEur(planned)}</b><small>${paid ? fmtEur(paid) + ' payés' : 'rien de payé'}</small></div>
    <span></span>
    <div class="bud-bar"><span style="width:${share}%"></span></div>
  </li>`;
}

function budgetRow(id, label, sub, value, unit, planned, paid, handler, isPost) {
  const share = planned ? Math.min(100, paid / planned * 100) : (paid ? 100 : 0);
  return `
  <li class="bud-row ${paid > planned ? 'over' : ''}">
    <div class="bud-name">${isPost
      ? `<input id="name-${id}" class="bud-rename" value="${esc(label)}" maxlength="60" aria-label="Nom du poste" onchange="renamePost(this.dataset.key, this.value)" data-key="${id}">`
      : esc(label)}${sub ? `<small>${esc(sub)}</small>` : ''}</div>
    <div class="bud-input">
      <input id="bud-${id}" type="number" min="0" inputmode="numeric" aria-label="${esc(label)}, prix à l'unité" value="${value}" onchange="${handler}(this.dataset.key, this.value)" data-key="${id}"><span>${unit}</span>
      <select id="qty-${id}" aria-label="${esc(label)}, quantité" onchange="setBudgetQty(this.dataset.key, this.value)" data-key="${id}">
        <option value="1" ${qty(id) === 1 ? 'selected' : ''}>×1</option><option value="2" ${qty(id) === 2 ? 'selected' : ''}>×2</option>
      </select>
    </div>
    <div class="bud-figures"><b>${fmtEur(planned)}</b><small>${paid ? fmtEur(paid) + ' payés' : 'rien de payé'}</small></div>
    ${isPost ? `<button class="bud-del" onclick="removePost('${id}')" aria-label="Supprimer le poste ${esc(label)}">×</button>` : '<span></span>'}
    <div class="bud-bar"><span style="width:${share}%"></span></div>
  </li>`;
}

function buildBudget() {
  const stages = stageList().filter(x => x.e.duree || x.e.cout_fixe);
  const list = expenses();
  const perStage = stages.reduce((s, x) => s + stageCost(x.e), 0);
  const planned = perStage + postes().reduce((s, p) => s + (DATA.budget[p.id] || 0) * qty(p.id), 0);
  const budget = budgetMax();
  const paid = sum(list);
  const left = Math.max(0, planned - paid);
  const margin = budget - Math.max(planned, paid);
  const saved = Number(DATA.meta.epargne) || 0;
  const months = Math.max(1, Math.ceil((new Date(departureDate()) - new Date()) / (30.44 * 864e5)));
  const monthly = Math.max(0, left - saved) / months;

  const theo = sum(list.filter(d => d.qui === 'theo'));
  const vale = sum(list.filter(d => d.qui === 'valentine'));
  const owed = list.reduce((s, d) => s + (d.pour === 'seul' ? 0 : (d.qui === 'theo' ? 1 : -1) * amountOf(d) / 2), 0);
  const balance = Math.abs(owed) < .5 ? 'Vous êtes quittes'
    : owed > 0 ? `Valentine doit ${fmtEur(owed)} à Théo` : `Théo doit ${fmtEur(-owed)} à Valentine`;

  const known = new Map([...postes().map(p => [p.id, p.label]), ...stages.map(x => [x.e.id, x.e.ville])]);
  const paidFor = key => sum(list.filter(d => d.cat === key));
  const edit = list.find(d => d.id === editingExpense);
  const option = (value, label, current) => `<option value="${value}" ${value === current ? 'selected' : ''}>${label}</option>`;
  const options = `<optgroup label="Postes">${postes().map(p => option(p.id, esc(p.label), edit?.cat)).join('')}</optgroup>
    <optgroup label="Sur place">${stages.map(x => option(x.e.id, esc(x.e.ville), edit?.cat)).join('')}</optgroup>
    ${edit && !known.has(edit.cat) ? option(esc(edit.cat), 'Autre', edit.cat) : ''}`;

  return `
  <div class="bud">
    <section class="bud-summary">
      <div class="bud-total">
        <span>Voyage prévu</span>
        <strong>${fmtEur(planned)}</strong>
        <span>pour vous deux</span>
      </div>
      <div class="bud-progress">
        <div class="bud-bar"><span style="width:${planned ? Math.min(100, paid / planned * 100) : 0}%"></span></div>
        <p><b>${fmtEur(paid)}</b> déjà payés, <b>${fmtEur(left)}</b> restent à payer</p>
        <p class="${margin < 0 ? 'bad' : 'good'}">${margin < 0 ? `Dépasse le budget de ${fmtEur(-margin)}` : `${fmtEur(margin)} de marge sur le budget`}</p>
      </div>
      <div class="bud-settings">
        <label>Budget max pour deux<input id="bud-max" type="number" min="0" inputmode="numeric" value="${budget}" onchange="setBudgetMeta('budget_deux', this.value)"></label>
        <label>Déjà mis de côté<input id="bud-saved" type="number" min="0" inputmode="numeric" value="${saved}" onchange="setBudgetMeta('epargne', this.value)"></label>
        <label>Date de départ<input id="bud-date" type="date" value="${departureDate()}" onchange="setBudgetMeta('depart', this.value)"></label>
        <p>${monthly ? `Mettez de côté <b>${fmtEur(monthly)} par mois</b> (${months} mois avant le départ)` : '<b>Le reste à payer est couvert.</b>'}</p>
      </div>
    </section>

    <div class="bud-cols">
      <section class="bud-card">
        <h2>${edit ? 'Modifier la dépense' : 'Nouvelle dépense'}</h2>
        <form class="bud-form" onsubmit="addExpense(event)">
          <input id="exp-label" placeholder="Ex. billets d'avion" aria-label="Dépense" required maxlength="80" value="${esc(edit?.label || '')}">
          <input id="exp-amount" type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="Montant €" aria-label="Montant en euros" required value="${edit ? amountOf(edit) : ''}">
          <select id="exp-cat" aria-label="Poste">${options}</select>
          <select id="exp-who" aria-label="Payé par">${Object.entries(VOYAGEURS).map(([k, n]) => option(k, 'Payé par ' + n, edit?.qui)).join('')}</select>
          <select id="exp-for" aria-label="Pour qui">${option('deux', 'Pour nous deux', edit?.pour)}${option('seul', 'Pour soi seulement', edit?.pour)}</select>
          <button type="submit">${edit ? 'Enregistrer' : 'Ajouter'}</button>
          ${edit ? '<button type="button" class="secondary" onclick="editExpense(null)">Annuler</button>' : ''}
        </form>

        <div class="bud-balance"><strong>${balance}</strong><span>Théo a payé ${fmtEur(theo)}, Valentine ${fmtEur(vale)}</span></div>

        <ul class="bud-expenses">
          ${[...list].reverse().map(d => `
            <li>
              <div>${esc(d.label || 'Dépense')}<small>${esc(known.get(d.cat) || 'Autre')}, ${VOYAGEURS[d.qui] || '?'}${d.pour === 'seul' ? ' pour soi' : ''}, ${esc(String(d.date || '').split('-').reverse().join('/'))}</small></div>
              <b>${fmtEur(amountOf(d))}</b>
              <button class="bud-edit" onclick="editExpense('${d.id}')">Modifier</button>
              <button onclick="removeExpense('${d.id}')" aria-label="Supprimer ${esc(d.label || 'la dépense')}">×</button>
            </li>`).join('') || '<li class="empty">Aucune dépense pour l\'instant. Ajoutez la première dès que vous réservez quelque chose.</li>'}
        </ul>
      </section>

      <section class="bud-card">
        <h2>Prévisions par poste</h2>
        <p class="bud-hint">Indiquez le prix à l'unité, puis ×2 si vous le payez chacun. Le total à droite est pour vous deux.</p>
        <ul class="bud-rows">
          ${postes().map(p => budgetRow(p.id, p.label, p.sub, DATA.budget[p.id] || 0, '€', (DATA.budget[p.id] || 0) * qty(p.id), paidFor(p.id), 'setBudgetPost', true)).join('')}
        </ul>
        <button class="bud-add" onclick="addPost()">+ Ajouter un poste</button>
        <details ${budgetStagesOpen ? 'open' : ''} ontoggle="budgetStagesOpen = this.open">
          <summary><span>Sur place, étape par étape</span><b>${fmtEur(perStage)}</b></summary>
          <ul class="bud-rows">
            ${stages.map(x => hasDetail(x.e) ? detailRow(x.e, paidFor(x.e.id)) : budgetRow(x.e.id, x.e.ville, `${x.e.duree} jour${x.e.duree > 1 ? 's' : ''}`,
              x.e.cout_fixe ? x.e.cout_fixe : x.e.budget_jour || 0, x.e.cout_fixe ? '€ forfait' : '€/jour',
              stageCost(x.e), paidFor(x.e.id), 'setStageBudget')).join('')}
          </ul>
        </details>
      </section>
    </div>
  </div>`;
}

// enregistre puis redessine sans perdre la position ni le champ en cours
function budgetChanged() {
  saveLocal();
  setTimeout(() => {
    const id = document.activeElement?.id, y = window.scrollY;
    render();
    window.scrollTo(0, y);
    if (id) document.getElementById(id)?.focus({ preventScroll: true });
  });
}

const positive = v => Math.max(0, Number(v) || 0);
function setBudgetPost(key, v) { DATA.budget[key] = positive(v); budgetChanged(); }
function setBudgetMeta(key, v) { DATA.meta[key] = key === 'depart' ? v : positive(v); budgetChanged(); }
function setBudgetQty(key, v) { DATA.meta['x_' + key] = Number(v) === 1 ? 1 : 2; budgetChanged(); }
function setStageBudget(id, v) {
  const e = DATA.etapes.find(x => x.id === id);
  if (!e) return;
  e[e.cout_fixe ? 'cout_fixe' : 'budget_jour'] = positive(v);
  budgetChanged();
}

function addExpense(ev) {
  ev.preventDefault();
  const val = id => document.getElementById(id).value;
  const montant = Math.round(positive(val('exp-amount')) * 100) / 100;
  if (!montant || !val('exp-label').trim()) return;
  const values = { label: val('exp-label').trim(), montant, cat: val('exp-cat'), qui: val('exp-who'), pour: val('exp-for') };
  const existing = expenses().find(x => x.id === editingExpense);
  if (existing) Object.assign(existing, values);
  else {
    const now = new Date();
    expenses().push({
      id: 'd' + now.getTime().toString(36), ...values,
      date: [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-')
    });
  }
  editingExpense = null;
  document.activeElement?.blur();
  budgetChanged();
}

function editExpense(id) {
  editingExpense = id;
  render();
  if (id) {
    document.getElementById('exp-amount').focus({ preventScroll: true });
    document.querySelector('.bud-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// ── Postes de prévision ──
function editablePosts() {
  if (!Array.isArray(DATA.postes)) DATA.postes = postes();
  return DATA.postes;
}

function addPost() {
  const id = 'p' + Date.now().toString(36);
  editablePosts().push({ id, label: 'Nouveau poste', sub: '' });
  DATA.budget[id] = 0;
  saveLocal();
  render();
  document.getElementById('name-' + id)?.select();
}

function renamePost(id, name) {
  const p = editablePosts().find(x => x.id === id);
  if (!p || !name.trim()) return budgetChanged();
  p.label = name.trim();
  budgetChanged();
}

function removePost(id) {
  const p = postes().find(x => x.id === id);
  if (!p || !confirm(`Supprimer « ${p.label} » des prévisions ?`)) return;
  DATA.postes = editablePosts().filter(x => x.id !== id);
  delete DATA.budget[id];
  delete DATA.meta['x_' + id];
  budgetChanged();
}

function removeExpense(id) {
  const d = expenses().find(x => x.id === id);
  if (!d || !confirm(`Supprimer « ${d.label} » (${fmtEur(amountOf(d))}) ?`)) return;
  if (editingExpense === id) editingExpense = null;
  DATA.depenses = expenses().filter(x => x.id !== id);
  budgetChanged();
}
