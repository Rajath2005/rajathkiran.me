const { BLOCK_LABELS, PROJECT_SLUGS, TABS, LINKS, buildSystemPrompt } = require('./knowledge');

const MAX_QUESTION = 600;
const MAX_TURNS = 8;
const MODELS = () => [process.env.GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'].filter(Boolean);

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body)
});

/** Last MAX_TURNS turns, alternating roles, each under the length cap. Returns null if the last turn is not a user turn. */
function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const m of raw.slice(-MAX_TURNS * 2)) {
    if (!m || typeof m.text !== 'string') continue;
    const role = m.role === 'bot' || m.role === 'model' ? 'model' : 'user';
    const text = m.text.trim().slice(0, role === 'user' ? MAX_QUESTION : 1500);
    if (!text) continue;
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].parts[0].text += '\n' + text;
    else out.push({ role, parts: [{ text }] });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  if (!out.length || out[out.length - 1].role !== 'user') return null;
  return out;
}

/** Turn whatever the model returned into a safe, whitelisted reply. */
function sanitize(rawText) {
  let data = null;
  const text = String(rawText || '').trim();
  try {
    data = JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) { try { data = JSON.parse(m[0]); } catch { data = null; } }
  }
  if (!data || typeof data !== 'object') data = { answer: text };

  const answer = typeof data.answer === 'string' ? data.answer.trim().slice(0, 1800) : '';
  const followups = (Array.isArray(data.followups) ? data.followups : [])
    .filter((f) => typeof f === 'string' && f.trim()).map((f) => f.trim().slice(0, 70)).slice(0, 3);
  const sources = [...new Set((Array.isArray(data.sources) ? data.sources : []).filter((s) => BLOCK_LABELS[s]))]
    .slice(0, 3).map((s) => ({ id: s, label: BLOCK_LABELS[s] }));

  const actions = [];
  for (const a of Array.isArray(data.actions) ? data.actions : []) {
    if (!a || typeof a.type !== 'string' || actions.length >= 2) continue;
    if (a.type === 'go_tab' && TABS.includes(a.tab)) actions.push({ type: 'go_tab', tab: a.tab });
    else if (a.type === 'open_project' && PROJECT_SLUGS[a.slug]) actions.push({ type: 'open_project', slug: a.slug, label: PROJECT_SLUGS[a.slug] });
    else if (a.type === 'open_link' && LINKS[a.link]) actions.push({ type: 'open_link', link: a.link, url: LINKS[a.link] });
    else if (['open_resume_pdf', 'copy_email', 'copy_summary', 'toggle_theme'].includes(a.type)) actions.push({ type: a.type });
  }
  return { answer, followups, sources, actions };
}

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    answer: { type: 'STRING' },
    followups: { type: 'ARRAY', items: { type: 'STRING' } },
    sources: { type: 'ARRAY', items: { type: 'STRING' } },
    actions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          type: { type: 'STRING' }, tab: { type: 'STRING' }, slug: { type: 'STRING' }, link: { type: 'STRING' }
        },
        required: ['type']
      }
    }
  },
  required: ['answer']
};

async function callGemini(apiKey, systemText, contents) {
  let lastStatus = 500;
  for (const model of MODELS()) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemText }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 800, responseMimeType: 'application/json', responseSchema: SCHEMA }
      })
    });
    lastStatus = res.status;
    if (res.ok) {
      const data = await res.json();
      const part = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
      return { ok: true, text: part && part[0] ? part[0].text : '' };
    }
    console.warn(`Gemini ${model} returned ${res.status}`);
    if (![404, 429, 500, 503].includes(res.status)) break; // bad key or bad request: other models will not help
  }
  return { ok: false, status: lastStatus };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method_not_allowed' });

  let payload;
  try { payload = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'bad_request', message: 'Invalid request.' }); }

  // Accept the old shape { question } too.
  const raw = payload.messages || (payload.question ? [{ role: 'user', text: String(payload.question) }] : []);
  const rawLast = Array.isArray(raw) && raw.length ? raw[raw.length - 1] : null;
  if (rawLast && typeof rawLast.text === 'string' && rawLast.text.trim().length > MAX_QUESTION) {
    return json(400, { error: 'too_long', message: `Keep it under ${MAX_QUESTION} characters.` });
  }
  const messages = cleanMessages(raw);
  if (!messages) return json(400, { error: 'no_question', message: 'Ask a question first.' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return json(503, { error: 'unavailable', message: 'The chat is not set up right now.' });

  try {
    const page = TABS.includes(payload.page) ? payload.page : 'about';
    const result = await callGemini(apiKey, buildSystemPrompt(new Date(), page), messages);
    if (!result.ok) {
      const busy = result.status === 429;
      return json(busy ? 429 : 502, { error: busy ? 'busy' : 'upstream', message: busy ? 'The chat is busy. Try again in a minute.' : 'The chat could not answer just now.' });
    }
    const reply = sanitize(result.text);
    if (!reply.answer) return json(200, { answer: 'I could not form an answer to that. Try rephrasing, or use the Contact tab.', followups: [], sources: [], actions: [] });
    return json(200, reply);
  } catch (err) {
    console.error('ask-rajath error:', err);
    return json(500, { error: 'server', message: 'The chat hit a problem. Try again in a moment.' });
  }
};

exports._test = { cleanMessages, sanitize };
