/* ===== Alicia Ingé v2 – routeur par hash, aucune dépendance ===== */
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const VERIFY = '<span class="verify">Information à vérifier</span>';
const tip = t => `<abbr class="tip" tabindex="0" data-tip="${GLOS[t] || ''}">${t}</abbr>`;
/* remplace les termes du glossaire par des infobulles dans un texte */
const gl = txt => Object.keys(GLOS).sort((a, b) => b.length - a.length).reduce((t, k) => t.replace(new RegExp(`(?<![\\w>"])${k}(?![\\w<"])`, ''), tip(k)), txt);
let compare = JSON.parse(sessionStorage.getItem('cmp') || '[]');
const initials = n => n.replace(/[^A-Za-zÉ ]/g, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('');
const status = s => s.status === 'public' ? '<span class="badge pub">Public</span>' : '<span class="badge">Privé</span>';
const doms = s => s.domains.map(d => `<span class="badge">${DOMAINS[d]}</span>`).join('');
const ctiTxt = s => s.cti === 'y' ? 'Diplôme d\'ingénieur habilité ' + tip('CTI') + ' (à confirmer sur le site CTI)' : '<span class="verify">Habilitation CTI non confirmée — ne pas la supposer</span>';
const flow = steps => `<div class="flow">${steps.map(x => `<span class="s">${x}</span>`).join('<i>→</i>')}</div>`;
const pathFlow = (p, bac) => flow(['Bac ' + bac, ...p]);
const normalizeSearch = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function card(s) {
  return `<article class="card"><div class="ini">${initials(s.name)}</div><h3>${s.name}</h3><p>${status(s)}<span class="badge">${s.city.split(',')[0]}</span></p><p>${doms(s)}</p>
  <div class="row"><a class="btn btn-p" href="#/ecole/${s.id}">Voir la fiche</a><button class="btn btn-s" data-cmp="${s.id}">${compare.includes(s.id) ? 'Retirer' : 'Comparer'}</button></div></article>`;
}
/* voies d'accès d'une école, avec niveau de confiance */
function routes(s) {
  const r = [];
  r.push(s.postbac === 'y' ? ['Directement après le bac', 'Cycle de 5 ans avec ' + tip('prépa intégrée') + ', via Parcoursup.', 'yes'] : ['Directement après le bac', 'Non confirmé pour cette école.', 'verify']);
  r.push(s.concours === 'y' ? ['Prépa externe puis concours', 'Après une ' + tip('CPGE') + ' (2 ans), via un ' + tip('concours') + '. Pour un STI2D : ' + tip('prépa TSI') + '.', 'yes'] : ['Prépa externe puis concours', 'Non confirmé pour cette école.', 'verify']);
  r.push(['BUT puis ' + tip('admission parallèle'), 'Voie à confirmer : conditions propres à chaque école.', 'verify']);
  r.push(['BTS, licence ou bachelor puis admission', 'Voie à confirmer : conditions propres à chaque école.', 'verify']);
  return r;
}
const LV = {yes: ['yes', 'Confirmé'], cond: ['cond', 'Sous conditions'], verify: ['verify', 'À vérifier']};

const pages = {
  home() {
    return `<section class="hero"><div><h1>Devenir ingénieur : trouve ton chemin.</h1><p>Il n'y a pas une seule porte. Réponds à quelques questions simples, on te montre les parcours possibles.</p>
    <div class="row"><a class="btn btn-p" href="#/orientation">Trouver mon parcours</a><a class="btn btn-s" href="#/ecoles">Découvrir les écoles</a></div></div>
    <div class="hero-art" aria-hidden="true"><i class="ti">⚙</i></div></section>
    <section class="sec"><h2>Comment ça marche</h2><div class="grid"><div class="card"><h3>1. Réponds</h3><p>Ta classe, ton bac, tes spécialités.</p></div><div class="card"><h3>2. Découvre</h3><p>Les parcours qui mènent au diplôme d'ingénieur.</p></div><div class="card"><h3>3. Vérifie</h3><p>Les conditions officielles de chaque école.</p></div></div></section>
    <section class="sec"><h2>Un exemple de parcours</h2>${pathFlow(PATHS.sti2d[0], 'STI2D')}<a href="#/parcours">Voir tous les parcours</a></section>
    <section class="sec"><h2>Quelques écoles</h2><div class="grid">${['insa', 'esme', 'utbm', 'epita'].map(i => card(SCHOOLS.find(s => s.id === i))).join('')}</div></section>`;
  },
  ecoles() {
    const opts = o => Object.entries(o).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    const regs = [...new Set(SCHOOLS.map(s => s.region))].map(r => `<option>${r}</option>`).join('');
    return `<h1>Les écoles</h1><div class="filters"><input id="q" type="search" placeholder="Nom, ville ou spécialité…" aria-label="Rechercher">
    <select id="fDom"><option value="">Tous les domaines</option>${opts(DOMAINS)}</select><select id="fReg"><option value="">Toutes les régions</option>${regs}</select>
    <select id="fSta"><option value="">Public et privé</option><option value="public">Public</option><option value="prive">Privé</option></select>
    <select id="fVoie"><option value="">Toutes les voies</option><option value="postbac">Entrée après le bac</option><option value="concours">Entrée après prépa</option></select>
    <select id="fCti"><option value="">Tous les diplômes</option><option value="y">Diplôme CTI confirmé</option></select></div><p id="count"></p><div class="grid" id="list"></div>`;
  },
  ecole(id) {
    const s = SCHOOLS.find(x => x.id === id); if (!s) return '<p>École introuvable.</p>';
    const rt = routes(s), sti = s.postbac === 'y' || s.concours === 'y';
    return `<a href="#/ecoles">← Toutes les écoles</a><h1>${s.name}</h1><p>${status(s)}${doms(s)}</p>
    <h2>Présentation</h2><div class="card"><p><b>Ville :</b> ${s.city}<br><b>Région :</b> ${s.region}<br><b>Diplôme :</b> ${ctiTxt(s)}<br><b>Durée :</b> ${VERIFY}<br><b>Frais de scolarité :</b> ${VERIFY}<br><b>Alternance :</b> ${VERIFY}</p>${s.note ? `<p class="note">${s.note}</p>` : ''}</div>
    <h2 class="sec">Comment intégrer cette école ?</h2><div class="grid">${rt.map(([t, d, l]) => `<div class="card"><h3>${t}</h3><p>${d}</p><span class="${LV[l][0]}">${LV[l][1]}</span></div>`).join('')}</div>
    <h2 class="sec">Mon bac est-il accepté ?</h2><div class="card"><p><b>Bac général :</b> ${VERIFY}<br><b>STI2D :</b> ${VERIFY}<br><b>STL et autres :</b> ${VERIFY}</p><p>Les bacs acceptés se confirment sur la fiche Parcoursup et le site de l'école.</p></div>
    ${sti ? `<h2 class="sec">Exemples concrets</h2><div class="card"><p><b>Élève de STI2D</b> (si ton bac est accepté) :</p>${flow(['Bac STI2D', s.postbac === 'y' ? 'Cycle post-bac' : 'Prépa TSI', s.postbac === 'y' ? 'Prépa intégrée' : 'Concours', 'Cycle ingénieur'])}<p><b>Élève de bac général :</b></p>${flow(['Bac général', s.postbac === 'y' ? 'Cycle post-bac' : 'Prépa MPSI/PCSI/PTSI', s.postbac === 'y' ? 'Prépa intégrée' : 'Concours', 'Cycle ingénieur'])}</div>` : ''}
    <div class="row"><a class="btn btn-p" href="https://www.google.com/search?q=${encodeURIComponent(s.name + ' admission')}" target="_blank" rel="noopener">Chercher le site officiel</a><a class="btn btn-s" href="${s.ps}" target="_blank" rel="noopener">Parcoursup</a><button class="btn btn-s" data-cmp="${s.id}">${compare.includes(s.id) ? 'Retirer du comparateur' : 'Comparer'}</button></div>
    <p class="note">Référence ${REF_YEAR}. Sources à consulter : site officiel de l'école, fiche Parcoursup, <a href="https://www.cti-commission.fr" target="_blank" rel="noopener">CTI</a>.</p>`;
  },
  orientation() { return `<h1>Mon orientation</h1><div id="wiz"></div>`; },
  parcours() {
    const blk = (k, t) => `<h2 class="sec">${t}</h2>${PATHS[k].map((p, i) => `<div class="card" style="margin-bottom:12px"><b>Parcours ${i + 1}</b>${pathFlow(p, k === 'sti2d' ? 'STI2D' : 'général')}</div>`).join('')}`;
    return `<h1>Les parcours</h1><p class="note">Ces parcours existent en général, mais <b>pas dans toutes les écoles</b> : vérifie chaque fiche école.</p>${blk('sti2d', 'Après un bac STI2D')}${blk('general', 'Après un bac général')}
    <h2 class="sec">Les différences en bref</h2><div class="grid">${['CPGE', 'prépa intégrée', 'BUT', 'BTS', 'licence', 'bachelor', 'concours', 'admission parallèle'].map(k => `<div class="card"><h3>${k}</h3><p>${GLOS[k]}</p></div>`).join('')}</div>`;
  },
  formations() {
    return `<h1>Comprendre les formations après le bac</h1><div class="grid">${FORMS.map(f => `<div class="card"><h3>${f[0]}</h3><span class="badge">${f[1]} · ${f[2]}</span><p><b>Pour qui :</b> ${f[3]}<br><b>On y étudie :</b> ${f[4]}<br><b>Ensuite :</b> ${gl(f[5])}</p></div>`).join('')}</div>
    <p class="note">Une poursuite vers une école d'ingénieurs dépend de chaque école : vérifie ses conditions.</p>`;
  },
  parcoursup() {
    return `<h1>Guide Parcoursup</h1><div class="flow"><span class="s">Créer son dossier</span><i>→</i><span class="s">Chercher</span><i>→</i><span class="s">Faire ses vœux</span><i>→</i><span class="s">Projet motivé</span><i>→</i><span class="s">Réponses</span></div>
    <div class="grid"><div class="card"><h3>Dossier</h3><p>Bulletins, projet de formation motivé : sois concret.</p></div><div class="card"><h3>Vœux</h3><p>Mélange écoles sélectives et voies plus accessibles (BUT, prépa).</p></div><div class="card"><h3>Liste d'attente</h3><p>Elle bouge chaque jour : reste attentif aux réponses.</p></div></div>
    <p class="note">Les dates changent chaque année : consulte <a href="https://www.parcoursup.gouv.fr" target="_blank" rel="noopener">parcoursup.gouv.fr</a>.</p>`;
  },
  comparateur() {
    const l = compare.map(id => SCHOOLS.find(s => s.id === id));
    if (l.length < 2) return `<h1>Comparateur</h1><p>Choisis au moins 2 écoles avec « Comparer ».</p><a class="btn btn-p" href="#/ecoles">Choisir</a>`;
    const rows = [['Statut', s => s.status === 'public' ? 'Public' : 'Privé'], ['Ville', s => s.city], ['Domaines', s => s.domains.map(d => DOMAINS[d]).join(', ')], ['Diplôme CTI', s => s.cti === 'y' ? 'Oui (à confirmer)' : VERIFY], ['Après le bac', s => s.postbac === 'y' ? 'Oui' : VERIFY], ['Après prépa', s => s.concours === 'y' ? 'Oui' : VERIFY], ['Frais', () => VERIFY], ['Alternance', () => VERIFY]];
    return `<h1>Comparateur</h1><div class="scroll"><table><tr><th></th>${l.map(s => `<th>${s.name}</th>`).join('')}</tr>${rows.map(([n, f]) => `<tr><th>${n}</th>${l.map(s => `<td>${f(s)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
};

/* ---------- Routeur ---------- */
function route() {
  const [path, qs] = (location.hash.slice(1) || '/').split('?'), [, p = '', arg] = path.split('/');
  const key = p || 'home';
  app.innerHTML = (pages[key] || pages.home)(arg);
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === (key === 'home' ? '#/' : '#/' + key)));
  window.scrollTo(0, 0); $('#menu').classList.remove('open'); $('#cmpCount').textContent = compare.length;
  if (key === 'ecoles') initList(new URLSearchParams(qs || ''));
  if (key === 'orientation') wizard();
}
function initList(pr) {
  if (pr.get('q')) $('#q').value = pr.get('q');
  const run = () => {
    const q = $('#q').value.toLowerCase(), d = $('#fDom').value, r = $('#fReg').value, st = $('#fSta').value, v = $('#fVoie').value, c = $('#fCti').value;
    const res = SCHOOLS.filter(s => (!q || (s.name + s.city + s.domains.map(x => DOMAINS[x]).join(' ')).toLowerCase().includes(q)) && (!d || s.domains.includes(d)) && (!r || s.region === r) && (!st || s.status === st) && (!v || s[v] === 'y') && (!c || s.cti === 'y'));
    $('#count').textContent = res.length + ' école(s)'; $('#list').innerHTML = res.map(card).join('') || '<p>Aucun résultat : élargis tes filtres.</p>';
  };
  app.querySelectorAll('.filters input,.filters select').forEach(e => e.addEventListener('input', run)); run();
}

/* ---------- Simulateur par étapes (une question par écran) ---------- */
function wizard() {
  const A = {}, hist = [];
  const mk = (k, q, help, opts) => ({k, q, help, opts});
  const steps = () => {
    const s = [mk('cls', 'Dans quelle classe es-tu ?', '', [['Seconde'], ['Première'], ['Terminale'], ['Études supérieures']])];
    if (A.cls === 'Seconde') s.push(mk('par', 'Quel est ton parcours ?', 'En seconde, tu ne choisis pas encore STI2D : tu le feras en fin de seconde.', [['Seconde générale et technologique'], ['Seconde professionnelle'], ['Autre parcours']]));
    else if (A.cls) s.push(mk('bac', 'Quel bac prépares-tu ?', '', [['Bac général'], ['Bac STI2D'], ['Bac STL'], ['Autre bac']]));
    if (A.bac === 'Bac STI2D') s.push(mk('opt', 'Quelle spécialité STI2D ?', '', [['AC', 'Architecture et construction'], ['EE', 'Énergies et environnement'], ['ITEC', 'Innovation technologique et éco-conception'], ['SIN', 'Systèmes d\'information et numérique']]));
    if (A.bac === 'Bac général') s.push(mk('spe', 'Quelles spécialités suis-tu ?', 'Choisis celle qui compte le plus pour toi.', [['Mathématiques'], ['Physique-chimie'], ['NSI', 'Numérique et sciences informatiques'], ['SI', 'Sciences de l\'ingénieur'], ['SVT'], ['Autres']]));
    if (A.cls) s.push(mk('dom', 'Quel domaine te plaît ?', '', Object.values(DOMAINS).map(d => [d])), mk('pub', 'École publique ou privée ?', 'Les écoles publiques sont en général moins chères : vérifie les frais.', [['Public'], ['Privé'], ['Peu importe']]));
    return s;
  };
  const show = () => {
    const st = steps(), i = hist.length;
    if (i >= st.length) return result();
    const c = st[i];
    $('#wiz').innerHTML = `<p>Étape ${i + 1} sur ${st.length}</p><div class="bar"><div style="width:${(i / st.length) * 100}%"></div></div><h2>${c.q}</h2><p>${c.help}</p>
    <div class="opts">${c.opts.map(([v, d]) => `<button class="opt ${A[c.k] === v ? 'sel' : ''}" data-v="${v}">${v}${d ? `<small>${d}</small>` : ''}</button>`).join('')}</div>
    <div class="row">${i ? '<button class="btn btn-s" id="back">← Retour</button>' : ''}</div>`;
    document.querySelectorAll('.opt').forEach(b => b.onclick = () => { A[c.k] = b.dataset.v; hist.push(c.k); show(); });
    const bk = $('#back'); if (bk) bk.onclick = () => { hist.pop(); show(); };
  };
  const result = () => {
    const sti = A.bac === 'Bac STI2D', gen = A.bac === 'Bac général' || A.par === 'Seconde générale et technologique';
    const dom = Object.keys(DOMAINS).find(k => DOMAINS[k] === A.dom), pub = A.pub === 'Public' ? 'public' : A.pub === 'Privé' ? 'prive' : '';
    const ok = s => (!dom || s.domains.includes(dom) || s.domains.includes('gen')) && (!pub || s.status === pub);
    const direct = SCHOOLS.filter(s => s.postbac === 'y' && ok(s)), prep = SCHOOLS.filter(s => s.concours === 'y' && ok(s));
    const list = a => a.map(s => `<div class="card"><h3>${s.name}</h3><p>${status(s)}</p><p><a href="#/ecole/${s.id}">Voir la fiche</a></p></div>`).join('') || '<p>Aucune école avec ces critères.</p>';
    const p1 = sti ? PATHS.sti2d[0] : PATHS.general[0];
    $('#wiz').innerHTML = `<div class="bar"><div style="width:100%"></div></div><h2>Voici les parcours qui peuvent te permettre de devenir ingénieur.</h2>
    <p class="note">Ce sont des pistes, pas des garanties d'admission. Ton bac est à confirmer école par école.</p>
    <h3>1. Parcours directement envisageables</h3><p>Pourquoi : ces écoles recrutent après le bac dans un cycle de 5 ans${dom ? ' et touchent à ' + A.dom : ''}.</p><div class="grid">${list(direct)}</div>
    <h3 class="sec">2. Sous certaines conditions</h3><p>Pourquoi : il faut d'abord une ${tip(sti ? 'prépa TSI' : 'CPGE')}, puis réussir un ${tip('concours')}.</p>${pathFlow(p1, sti ? 'STI2D' : 'général')}<div class="grid">${list(prep)}</div>
    <h3 class="sec">3. Parcours alternatifs</h3><p>Pourquoi : ils laissent d'autres portes ouvertes (voir <a href="#/formations">le guide des formations</a>).</p>${PATHS[sti ? 'sti2d' : 'general'].slice(1).map(p => pathFlow(p, sti ? 'STI2D' : 'général')).join('')}
    <div class="row"><button class="btn btn-s" id="again">Recommencer</button></div>`;
    $('#again').onclick = () => route();
  };
  show();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-cmp]'); if (!b) return; const id = b.dataset.cmp;
  if (compare.includes(id)) compare = compare.filter(x => x !== id); else if (compare.length < 3) compare.push(id); else return alert('3 écoles maximum.');
  sessionStorage.setItem('cmp', JSON.stringify(compare)); $('#cmpCount').textContent = compare.length; b.textContent = compare.includes(id) ? 'Retirer' : 'Comparer';
});
const gsearch = $('#gsearch'), searchSuggestions = $('#searchSuggestions');
const closeSuggestions = () => {
  searchSuggestions.hidden = true;
  gsearch.setAttribute('aria-expanded', 'false');
};
const updateSuggestions = () => {
  const terms = normalizeSearch(gsearch.value).split(/\s+/).filter(Boolean);
  if (!terms.length) { closeSuggestions(); return; }
  const matches = SCHOOLS.filter(s => {
    const text = normalizeSearch([s.name, s.city, ...s.domains.map(d => DOMAINS[d])].join(' '));
    return terms.every(term => text.includes(term));
  });
  searchSuggestions.innerHTML = matches.length
    ? matches.slice(0, 6).map(s => `<a class="search-result" role="option" href="#/ecole/${s.id}"><strong>${s.name}</strong><span>${s.city}</span></a>`).join('') +
      (matches.length > 6 ? `<a class="search-more" href="#/ecoles?q=${encodeURIComponent(gsearch.value.trim())}">Afficher les ${matches.length} résultats</a>` : '')
    : '<p class="search-empty" role="option">Aucune école trouvée</p>';
  searchSuggestions.hidden = false;
  gsearch.setAttribute('aria-expanded', 'true');
};
gsearch.addEventListener('input', updateSuggestions);
gsearch.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSuggestions();
  if (e.key === 'ArrowDown' && !searchSuggestions.hidden) {
    const first = searchSuggestions.querySelector('.search-result');
    if (first) { e.preventDefault(); first.focus(); }
  }
  if (e.key === 'Enter' && gsearch.value.trim()) {
    e.preventDefault();
    closeSuggestions();
    location.hash = '#/ecoles?q=' + encodeURIComponent(gsearch.value.trim());
  }
});
searchSuggestions.addEventListener('click', e => { if (e.target.closest('a')) closeSuggestions(); });
document.addEventListener('click', e => { if (!e.target.closest('.search-wrap')) closeSuggestions(); });
$('.burger').addEventListener('click', e => { const o = $('#menu').classList.toggle('open'); e.target.setAttribute('aria-expanded', o); });
window.addEventListener('hashchange', route); route();
