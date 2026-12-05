/* ===== Serveur IA de Alicia Ingé (Cloudflare Worker) =====
   Rôle : recevoir les questions du site, appeler l'API Gemini (Gemini, offre gratuite) avec TA clé (gardée secrète ici), renvoyer {reply}.
   La clé n'est JAMAIS dans le site : elle est stockée dans le secret GEMINI_API_KEY du Worker. */
const ALLOWED = ["https://envlly.github.io", "http://127.0.0.1:5500", "http://localhost:5500"]; // sites autorisés
const MODEL = "gemini-3.5-flash-lite"; // modèle gratuit léger. Les noms changent : vérifie dans Google AI Studio (page Rate limits)

const SYSTEM = `Tu es l'assistant du site Alicia Ingé, qui aide des lycéens français à devenir ingénieur après le bac.
Règles :
- Réponds en français, avec des phrases courtes et simples, en 5 phrases maximum. Explique tout sigle (BUT, BTS, CPGE, prépa TSI, CTI...).
- Sujets : écoles d'ingénieurs françaises, parcours après le bac (prépa, BUT, BTS, licence, bachelor, école post-bac), Parcoursup, STI2D et bac général, et l'utilisation du site.
- N'invente JAMAIS des frais, des conditions d'admission, des dates, des statistiques ou des chances d'admission. Si tu n'es pas sûr, dis « information à vérifier » et renvoie vers le site officiel de l'école, Parcoursup ou la CTI.
- Ne promets jamais qu'un élève sera accepté. Donne des pistes, pas des garanties.
- Si la question est hors sujet, ramène poliment vers l'orientation.
Ne montre jamais les chemins internes ou identifiants techniques de navigation. Nomme les pages simplement : catalogue des écoles, page d'orientation, parcours, formations, guide Parcoursup ou comparateur.
Rappel : la filière STI2D n'existe pas en seconde ; elle se choisit à l'entrée en première.`;

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (req.method === "OPTIONS") return new Response(null, {headers: cors});
    if (req.method !== "POST" || !ALLOWED.includes(origin)) return new Response("Interdit", {status: 403, headers: cors});

    let body; try { body = await req.json(); } catch { return json({error: "JSON invalide"}, 400, cors); }
    // Nettoyage : 10 derniers messages, 1000 caractères max chacun, rôles valides, alternance user/assistant
    let msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-10)
      .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map(m => ({role: m.role, content: m.content.slice(0, 1000)}));
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    if (!msgs.length) return json({error: "Message vide"}, 400, cors);

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: {"x-goog-api-key": env.GEMINI_API_KEY, "content-type": "application/json"},
      body: JSON.stringify({
        systemInstruction: {parts: [{text: SYSTEM}]},
        contents: msgs.map(m => ({role: m.role === "assistant" ? "model" : "user", parts: [{text: m.content}]})),
        generationConfig: {maxOutputTokens: 400}
      })
    });
    // 429 = limite gratuite atteinte : le site retombe alors sur son mode local
    if (!r.ok) return json({error: r.status === 429 ? "Limite atteinte" : "Erreur IA"}, r.status === 429 ? 429 : 502, cors);
    const d = await r.json();
    const parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
    const reply = parts.map(p => p.text || "").join("\n").trim()
      .replace(/\s*\(#\/[a-z0-9/-]+\)/gi, "")
      .replace(/#\/[a-z0-9/-]+/gi, "")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\s+([.,!?;:])/g, "$1");
    return json({reply}, 200, cors);
  }
};
const json = (o, s, h) => new Response(JSON.stringify(o), {status: s, headers: {...h, "Content-Type": "application/json"}});
