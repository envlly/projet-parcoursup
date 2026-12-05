/* ===== Gemini API AI (bas à droite) =====
   Mode 1 (par défaut) : fonctionne seul, il répond à partir des données du site (data.js).
   Mode 2 (IA générative) : renseigne AI_ENDPOINT avec l'adresse de TON serveur, qui appelle l'API Claude.
   Ne mets JAMAIS de clé API dans ce fichier : tout visiteur pourrait la lire. */
const AI_ENDPOINT = "https://orientation-ia.pinkymoodle.workers.dev";   // colle ici l'adresse de ton Worker, ex. "https://cap-inge-ia.TON-COMPTE.workers.dev" -> reçoit {messages:[{role,content}]}, renvoie {reply:"..."}

(() => {
  const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const has = (q, w) => new RegExp('\\b' + norm(w) + '\\b').test(q);
  const link = (h, t) => `<a href="${h}">${t}</a>`;
  const history = [];

  /* Réponse locale à partir des données du site */
  function local(raw) {
    const q = norm(raw);
    if (/^(bonjour|salut|hello|coucou|bonsoir)/.test(q)) return 'Bonjour ! Pose-moi une question sur les écoles, les parcours ou le site.';
    const f = FORMS.find(x => has(q, x[0]));
    if (f) return `<b>${f[0]}</b> (${f[1]}, ${f[2]}).<br>Pour qui : ${f[3]}<br>On y étudie : ${f[4]}<br>Ensuite : ${f[5]}<br>${link('#/formations', 'Voir le guide des formations')}`;
    const s = SCHOOLS.find(x => [norm(x.name.split(' (')[0]), norm(x.id.replace(/-/g, ' ')), /^[A-Z]{3,}/.test(x.name) ? norm(x.name.split(' ')[0]) : '~'].some(n => n.length > 2 && has(q, n)));
    if (s) {
      const v = s.postbac === 'y' ? 'recrute après le bac' : s.concours === 'y' ? 'recrute après une prépa (concours)' : 'voies d\'accès à vérifier';
      return `<b>${s.name}</b> : école ${s.status === 'public' ? 'publique' : 'privée'} à ${s.city}. Elle ${v}. Frais, bacs acceptés et alternance : information à vérifier sur son site officiel.<br>${link('#/ecole/' + s.id, 'Voir la fiche')}`;
    }
    const g = Object.keys(GLOS).find(k => has(q, k) || (k.startsWith('prépa ') && has(q, k.slice(6))));
    if (g) return `<b>${g}</b> : ${GLOS[g]}`;
    if (has(q, 'sti2d')) return 'Après un STI2D, tu peux passer par une prépa TSI, un BUT, un BTS ou une école avec prépa intégrée (selon l\'école). ' + link('#/parcours', 'Voir les parcours');
    if (/\bbac (general|gen)\b/.test(q) || has(q, 'general')) return 'Après un bac général : prépa scientifique, école post-bac, BUT, licence ou bachelor. ' + link('#/parcours', 'Voir les parcours');
    if (has(q, 'parcoursup')) return 'Parcoursup sert à candidater après le bac. ' + link('#/parcoursup', 'Lire le guide') + ' — les dates sont sur parcoursup.gouv.fr.';
    if (/(simulateur|orientation|trouver|quelle ecole|que faire)/.test(q)) return 'Réponds à quelques questions simples : ' + link('#/orientation', 'Mon orientation') + '.';
    if (/(compar)/.test(q)) return 'Ajoute 2 ou 3 écoles avec « Comparer », puis ouvre ' + link('#/comparateur', 'le comparateur') + '.';
    if (/(frais|prix|cout|tarif|cher|gratuit)/.test(q)) return 'Les frais changent selon l\'école (en général plus bas dans le public). Je ne donne pas de chiffre non vérifié : consulte le site officiel de l\'école.';
    if (/(ingenieur|devenir|comment)/.test(q)) return 'Il y a plusieurs chemins : directement après le bac, après une prépa, un BUT, un BTS ou une licence. ' + link('#/parcours', 'Voir les parcours');
    if (/(ecole|liste|catalogue)/.test(q)) return `Le site compte ${SCHOOLS.length} écoles. ` + link('#/ecoles', 'Parcourir les écoles');
    return 'Je n\'ai pas la réponse. Essaie : « C\'est quoi une prépa TSI ? », « ESME », « Parcours après STI2D » ou ' + link('#/orientation', 'le simulateur') + '.';
  }

  async function answer(text) {
    if (AI_ENDPOINT) {
      try {
        const r = await fetch(AI_ENDPOINT, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({messages: history.slice(-10)})});
        const d = await r.json(); if (d.reply) return d.reply.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>');
      } catch (e) { /* repli sur le mode local */ }
    }
    return local(text);
  }

  /* Interface */
  const box = document.createElement('div');
  box.id = 'chat';
  box.innerHTML = `<button id="chatBtn" aria-expanded="false" aria-controls="chatWin" aria-label="Ouvrir l'assistant">💬</button>
  <section id="chatWin" hidden aria-label="Alicia"><header><span class="chat-title">Alicia <span class="chat-heart" aria-hidden="true">♥</span></span><button id="chatX" aria-label="Fermer">✕</button></header>
  <div id="chatLog" aria-live="polite"></div>
  <div id="chatChips"></div>
  <form id="chatForm"><input id="chatIn" placeholder="Pose ta question…" aria-label="Ta question" autocomplete="off"><button class="btn btn-p">Envoyer</button></form></section>`;
  document.body.appendChild(box);
  const $c = s => box.querySelector(s), log = $c('#chatLog');
  const add = (html, me) => { const m = document.createElement('div'); m.className = 'msg ' + (me ? 'me' : 'bot'); if (me) m.textContent = html; else m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; };
  const toggle = o => { $c('#chatWin').hidden = !o; $c('#chatBtn').setAttribute('aria-expanded', o); if (o) $c('#chatIn').focus(); };
  async function send(t) {
    t = t.trim(); if (!t) return;
    add(t, true); history.push({role: 'user', content: t});
    const a = await answer(t); history.push({role: 'assistant', content: a.replace(/<[^>]+>/g, '')}); add(a);
  }
  $c('#chatBtn').onclick = () => toggle($c('#chatWin').hidden);
  $c('#chatX').onclick = () => toggle(false);
  $c('#chatForm').onsubmit = e => { e.preventDefault(); const i = $c('#chatIn'); send(i.value); i.value = ''; };
  $c('#chatChips').innerHTML = ['C\'est quoi une prépa TSI ?', 'Parcours après STI2D', 'Parle-moi de l\'ESME'].map(t => `<button type="button">${t}</button>`).join('');
  $c('#chatChips').onclick = e => { if (e.target.tagName === 'BUTTON') send(e.target.textContent); };
  box.addEventListener('click', e => { if (e.target.closest('#chatLog a')) toggle(window.innerWidth > 600); });
  add('Bonjour ! Je réponds à tes questions sur les écoles, les parcours et le site. Je ne garantis aucune admission.');
})();
