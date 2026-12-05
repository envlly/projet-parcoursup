/* ===== Cap Ingé – logique du site (routeur par hash, aucune dépendance) ===== */
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const VERIFY = '<span class="verify">Information à vérifier</span>';
const LEVEL = {yes:['yes','Accessible'], cond:['cond','Accessible sous conditions'], no:['no',"Ne recrute pas directement ce profil"], verify:['verify','Information à vérifier']};
let compare = JSON.parse(sessionStorage.getItem('cmp') || '[]');
const val = v => (v == null || v === 'verify') ? VERIFY : v;
const lvl = k => `<span class="${LEVEL[k][0]}">${LEVEL[k][1]}</span>`;
const initials = n => n.replace(/[^A-Za-zÉ]/g, ' ').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('');
const statusBadge = s => s === 'public' ? '<span class="badge pub">Public</span>' : '<span class="badge priv">Privé</span>';
const doms = s => s.domains.map(d => `<span class="badge">${DOMAINS[d]}</span>`).join('');
const bacKey = b => ({general:'general', sti2d:'sti2d', stl:'stl', stmg:'stmg'}[b]);

function schoolCard(s) {
  const inCmp = compare.includes(s.id);
  return `<article class="card"><div class="ini">${initials(s.name)}</div><h3>${s.name}</h3>
  <p>${statusBadge(s.status)}<span class="badge">${s.city.split(',')[0]}</span></p><p>${doms(s)}</p>
  <div class="row"><a class="btn btn-p" href="#/ecole/${s.id}">Voir la fiche</a>
  <button class="btn btn-s" data-cmp="${s.id}">${inCmp ? 'Retirer' : 'Comparer'}</button></div></article>`;
}

/* ---------- Pages ---------- */
const pages = {
  home() {
    return `<section class="hero"><div><h1>Ton école d'ingénieurs commence ici.</h1>
    <p>Cap Ingé t'explique comment intégrer une école d'ingénieurs après le bac, selon ton bac, tes spécialités et tes envies — STI2D, général ou autre.</p>
    <div class="row"><a class="btn btn-p" href="#/simulateur">Trouver mon école</a><a class="btn btn-s" href="#/ecoles">Découvrir les écoles</a></div></div>
    <div class="hero-art"><svg viewBox="0 0 200 140" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><circle cx="70" cy="70" r="26"/><circle cx="70" cy="70" r="9"/><path d="M70 36v-10M70 114v10M36 70H26M104 70h10M46 46l-7-7M94 94l7 7M94 46l7-7M46 94l-7 7"/><path d="M130 100l20-50 20 50M138 82h24"/></svg></div></section>
    <section class="sec"><h2>Quel est ton bac ?</h2><div class="grid">
    <div class="card"><h3>STI2D</h3><p>AC, EE, ITEC, SIN : découvre les écoles à étudier selon ta spécialité.</p><a href="#/ecoles?bac=sti2d">Voir les écoles</a></div>
    <div class="card"><h3>Bac général</h3><p>Maths, physique-chimie, NSI, SI : les combinaisons qui ouvrent le plus de portes.</p><a href="#/ecoles?bac=general">Voir les écoles</a></div>
    <div class="card"><h3>STL, STMG, autres</h3><p>Certaines voies existent, souvent sous conditions : on te montre ce qui est vérifié.</p><a href="#/ecoles?bac=stl">Voir les écoles</a></div></div></section>
    <section class="sec"><h2>Écoles à découvrir</h2><div class="grid">${SCHOOLS.slice(0, 4).map(schoolCard).join('')}</div></section>
    <section class="sec"><h2>Comment fonctionne le simulateur ?</h2><ol class="steps"><li>Tu indiques ton bac, tes spécialités et tes moyennes.</li><li>Tu précises tes préférences : public ou privé, région, domaines.</li><li>Tu reçois des pistes d'orientation expliquées, sans pourcentage ni promesse d'admission.</li></ol></section>`;
  },
  ecoles(q) {
    const opts = o => Object.entries(o).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    const regions = [...new Set(SCHOOLS.map(s => s.region))].map(r => `<option>${r}</option>`).join('');
    return `<h1>Les écoles</h1><div class="filters">
    <input id="q" type="search" placeholder="Nom, ville ou spécialité…" aria-label="Rechercher">
    <select id="fBac"><option value="">Tous les bacs</option><option value="general">Bac général</option><option value="sti2d">STI2D</option><option value="stl">STL</option><option value="stmg">STMG</option></select>
    <select id="fDom"><option value="">Tous les domaines</option>${opts(DOMAINS)}</select>
    <select id="fReg"><option value="">Toutes les régions</option>${regions}</select>
    <select id="fSta"><option value="">Public et privé</option><option value="public">Public</option><option value="prive">Privé</option></select>
    <select id="fAlt"><option value="">Alternance : peu importe</option><option value="yes">Alternance confirmée</option></select></div>
    <p id="count"></p><div class="grid" id="list"></div>`;
  },
  ecole(id) {
    const s = SCHOOLS.find(x => x.id === id); if (!s) return '<p>École introuvable.</p>';
    return `<a href="#/ecoles">← Toutes les écoles</a><h1>${s.name}</h1><p>${statusBadge(s.status)}${doms(s)}</p>
    <div class="grid"><div class="card"><h3>Infos clés</h3><p><b>Ville :</b> ${s.city}<br><b>Région :</b> ${s.region}<br><b>Durée :</b> ${s.duration}<br><b>Diplôme :</b> ${s.diploma}<br><b>Frais de scolarité :</b> ${val(s.fees)}<br><b>Alternance :</b> ${val(s.alternance === true ? 'Oui' : s.alternance)}<br><b>International :</b> ${val(s.intl)}<br><b>Sélectivité :</b> ${VERIFY}</p></div>
    <div class="card"><h3>Comment intégrer cette école ?</h3><p><b>Bac général :</b> ${lvl(s.access.general)}<br><b>STI2D :</b> ${lvl(s.access.sti2d)}<br><b>STL :</b> ${lvl(s.access.stl)}<br><b>STMG :</b> ${lvl(s.access.stmg)}</p></div></div>
    <div class="card" style="margin-top:18px"><h3>Détails d'admission</h3><p><b>Spécialités recommandées :</b> ${val(s.tips.recommended)}</p><p><b>Voie d'admission :</b> ${val(s.tips.admission)}</p><p><b>Après un bac STI2D :</b> ${val(s.tips.sti2d)}</p>
    <p><b>Matières clés du dossier, notes attendues, concours, entretien, passerelles :</b> ${VERIFY} — à confirmer sur le site officiel.</p></div>
    <div class="row"><a class="btn btn-p" href="${s.url}" target="_blank" rel="noopener">Site officiel</a><a class="btn btn-s" href="${s.ps}" target="_blank" rel="noopener">Parcoursup</a><button class="btn btn-s" data-cmp="${s.id}">${compare.includes(s.id) ? 'Retirer du comparateur' : 'Comparer'}</button></div>
    <p class="note">Données de référence ${REF_YEAR}. Source à consulter : site officiel de l'école, fiche Parcoursup et annuaire de la <a href="https://www.cti-commission.fr" target="_blank" rel="noopener">CTI</a>.</p>`;
  },
  simulateur() {
    const chk = (n, o) => `<div class="chk">${Object.entries(o).map(([k, v]) => `<label><input type="checkbox" name="${n}" value="${k}">${v}</label>`).join('')}</div>`;
    const num = (id, l) => `<div><label for="${id}">${l}</label><input type="number" id="${id}" min="0" max="20" step="0.1" placeholder="/20"></div>`;
    return `<h1>Trouver mon école</h1><form id="sim" class="card"><div class="filters">
    <div><label for="bac">Mon bac</label><select id="bac"><option value="general">Général</option><option value="sti2d">STI2D</option><option value="stl">STL</option><option value="stmg">STMG</option></select></div>
    <div><label for="cls">Classe actuelle</label><select id="cls"><option>Seconde</option><option>Première</option><option>Terminale</option></select></div>
    <div id="optBox"><label for="opt">Option STI2D</label><select id="opt"><option>AC</option><option>EE</option><option>ITEC</option><option>SIN</option></select></div>
    <div><label for="pub">Préférence</label><select id="pub"><option value="">Public ou privé</option><option value="public">Public</option><option value="prive">Privé</option></select></div>
    ${num('mMath', 'Moyenne maths')}${num('mPC', 'Moyenne physique-chimie')}${num('mTech', 'Moyenne enseignements techno')}${num('mAut', 'Autres matières')}${num('mGen', 'Moyenne générale')}</div>
    <div id="speBox"><label>Spécialités (bac général)</label>${chk('spe', {maths:'Mathématiques', pc:'Physique-chimie', nsi:'NSI', si:"Sciences de l'ingénieur", svt:'SVT', ses:'SES'})}</div>
    <label style="margin-top:12px">Domaines qui m'intéressent</label>${chk('dom', DOMAINS)}
    <div class="row"><button class="btn btn-p" type="submit">Voir mes pistes</button></div></form><div id="res"></div>`;
  },
  comparateur() {
    const list = compare.map(id => SCHOOLS.find(s => s.id === id));
    if (list.length < 2) return `<h1>Comparateur</h1><p>Sélectionne au moins 2 écoles (bouton « Comparer » sur les fiches).</p><a class="btn btn-p" href="#/ecoles">Choisir des écoles</a>`;
    const rows = [['Statut', s => s.status === 'public' ? 'Public' : 'Privé'], ['Ville', s => s.city], ['Durée', s => s.duration], ['Diplôme', s => s.diploma], ['Frais de scolarité', s => val(s.fees)], ['Spécialités', s => s.domains.map(d => DOMAINS[d]).join(', ')], ['Alternance', s => val(s.alternance)], ['Bac général', s => lvl(s.access.general)], ['STI2D', s => lvl(s.access.sti2d)], ['Admission', s => val(s.tips.admission)]];
    return `<h1>Comparateur</h1><div class="scroll"><table><tr><th></th>${list.map(s => `<th>${s.name}</th>`).join('')}</tr>${rows.map(([l, f]) => `<tr><th>${l}</th>${list.map(s => `<td>${f(s)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  },
  parcoursup() {
    return `<h1>Guide Parcoursup</h1><ol class="steps"><li><b>Créer son dossier :</b> inscription sur parcoursup.gouv.fr avec une adresse mail et le numéro INE.</li><li><b>Chercher les formations :</b> filtre « ingénieur » et lis les attendus de chaque fiche.</li><li><b>Formuler ses vœux :</b> mélange formations très sélectives et plus accessibles.</li><li><b>Constituer son dossier :</b> bulletins, fiche Avenir, éventuelles pièces demandées.</li><li><b>Projet de formation motivé :</b> sois concret, cite des expériences précises (projet, stage, portes ouvertes).</li><li><b>Phase d'admission :</b> réponds dans les délais indiqués ; la liste d'attente évolue chaque jour.</li></ol>
    <p class="note">Les dates changent chaque année : consulte le calendrier officiel sur <a href="https://www.parcoursup.gouv.fr" target="_blank" rel="noopener">parcoursup.gouv.fr</a>.</p>
    <div class="grid"><div class="card"><h3>Exemple : élève de STI2D (SIN)</h3><p>Vœux mêlant écoles ouvertes aux STI2D (à vérifier fiche par fiche), BUT et classes préparatoires ATS/TSI selon le projet. Mettre en avant les projets techniques.</p></div>
    <div class="card"><h3>Exemple : bac général maths + physique-chimie</h3><p>Vœux sur cycles intégrés publics et privés, plus une CPGE en secours. Mettre en avant la régularité en maths et en sciences.</p></div></div>`;
  },
  metiers() {
    return `<h1>Métiers de l'ingénierie</h1><div class="grid">${JOBS.map(j => `<div class="card"><h3>${j.t}</h3><p>${j.p}</p><span class="badge">${DOMAINS[j.d]}</span></div>`).join('')}</div>`;
  },
  conseils() {
    return `<h1>Conseils et orientation</h1><div class="grid"><div class="card"><h3>Soigne tes bulletins</h3><p>La régularité en mathématiques et en matières scientifiques est rassurante pour les jurys.</p></div><div class="card"><h3>Rencontre les écoles</h3><p>Portes ouvertes, salons et échanges avec des étudiants valent plus qu'une brochure.</p></div><div class="card"><h3>Prépare des plans B</h3><p>BUT, CPGE, prépas intégrées : plusieurs chemins mènent au diplôme d'ingénieur.</p></div><div class="card"><h3>Vérifie à la source</h3><p>Conditions et tarifs changent : confirme sur les sites officiels.</p></div></div>`;
  }
};

/* ---------- Routeur ---------- */
function route() {
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const [, page = 'home', arg] = path.split('/');
  const key = page === '' ? 'home' : page;
  app.innerHTML = (pages[key] || pages.home)(arg);
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/' + key));
  window.scrollTo(0, 0);
  if (key === 'ecoles') initList(new URLSearchParams(qs || ''));
  if (key === 'simulateur') initSim();
  $('#menu').classList.remove('open');
  updateCmp();
}

/* ---------- Liste + filtres ---------- */
function initList(params) {
  if (params.get('bac')) $('#fBac').value = params.get('bac');
  const run = () => {
    const q = $('#q').value.toLowerCase(), b = $('#fBac').value, d = $('#fDom').value, r = $('#fReg').value, st = $('#fSta').value, alt = $('#fAlt').value;
    const res = SCHOOLS.filter(s =>
      (!q || (s.name + s.city + s.domains.map(x => DOMAINS[x]).join(' ')).toLowerCase().includes(q)) &&
      (!b || ['yes', 'cond'].includes(s.access[b]) || s.access[b] === 'verify') && (!d || s.domains.includes(d)) &&
      (!r || s.region === r) && (!st || s.status === st) && (!alt || s.alternance === true));
    $('#count').textContent = res.length + ' école(s)';
    $('#list').innerHTML = res.map(schoolCard).join('') || '<p>Aucun résultat : élargis tes filtres.</p>';
  };
  app.querySelectorAll('.filters input,.filters select').forEach(e => e.addEventListener('input', run));
  run();
}

/* ---------- Simulateur (pistes, sans pourcentage) ---------- */
function initSim() {
  const bac = $('#bac'), toggle = () => { $('#optBox').hidden = bac.value !== 'sti2d'; $('#speBox').hidden = bac.value !== 'general'; };
  bac.addEventListener('change', toggle); toggle();
  $('#sim').addEventListener('submit', e => {
    e.preventDefault();
    const g = n => [...document.querySelectorAll(`[name=${n}]:checked`)].map(x => x.value);
    const doms = g('dom'), pub = $('#pub').value, b = bac.value, math = parseFloat($('#mMath').value);
    let out = SCHOOLS.filter(s => (!pub || s.status === pub) && (!doms.length || s.domains.some(d => doms.includes(d))) && s.access[b] !== 'no');
    out.sort((a, c) => c.domains.filter(d => doms.includes(d)).length - a.domains.filter(d => doms.includes(d)).length);
    const tips = [];
    if (math < 12) tips.push('Les mathématiques pèsent beaucoup dans les cycles ingénieurs : travailler cette matière renforcera ton dossier.');
    if (b === 'general' && !g('spe').includes('maths')) tips.push('Sans spécialité mathématiques, certaines voies seront plus difficiles : vérifie les attendus de chaque fiche.');
    if (b === 'sti2d') tips.push('Mets en avant tes projets techniques et pense aux voies complémentaires (BUT, CPGE TSI, ATS).');
    $('#res').innerHTML = `<h2 class="sec">Tes pistes</h2><p class="note">Ce sont des pistes d'orientation, pas des garanties d'admission.</p>${tips.map(t => `<p>💡 ${t}</p>`).join('')}
    <div class="grid">${out.map(s => `<article class="card"><h3>${s.name}</h3>${statusBadge(s.status)}
    <p><b>Pourquoi :</b> domaines communs — ${s.domains.filter(d => !doms.length || doms.includes(d)).map(d => DOMAINS[d]).join(', ')}.</p>
    <p><b>Ton bac :</b> ${lvl(s.access[b])}</p><p><b>Matières importantes :</b> ${val(s.tips.recommended)}</p><p><b>Voies :</b> ${val(s.tips.admission)}</p>
    <a href="#/ecole/${s.id}">Voir la fiche</a></article>`).join('') || '<p>Aucune piste avec ces critères : élargis tes choix.</p>'}</div>`;
    $('#res').scrollIntoView({behavior: 'smooth'});
  });
}

/* ---------- Comparateur : état global ---------- */
function updateCmp() { $('#cmpCount').textContent = compare.length; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cmp]'); if (!b) return;
  const id = b.dataset.cmp;
  if (compare.includes(id)) compare = compare.filter(x => x !== id);
  else if (compare.length < 3) compare.push(id);
  else return alert('3 écoles maximum dans le comparateur.');
  sessionStorage.setItem('cmp', JSON.stringify(compare));
  b.textContent = compare.includes(id) ? (b.textContent.includes('comparateur') ? 'Retirer du comparateur' : 'Retirer') : (b.textContent.includes('comparateur') ? 'Comparer' : 'Comparer');
  updateCmp();
});
$('.burger').addEventListener('click', e => { const o = $('#menu').classList.toggle('open'); e.target.setAttribute('aria-expanded', o); });
window.addEventListener('hashchange', route);
route();
