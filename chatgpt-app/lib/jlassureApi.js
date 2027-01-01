'use strict';
/* Client de l'API tarif jlassure (server-to-server).
   POST https://www.jlassure.com/sousfiche/api_tarif_tempo.php
   Header : Authorization: Bearer <CLÉ_API>  (clé via env JLASSURE_API_KEY)
   Entrée (sans données perso) : categorie_vehi, age_vehicule, puissance,
     pays_immatriculation, pays_residence, age_conducteur|date_naissance, duree?
   Sortie : prix_vente, durees, prefill_url, hors_perimetre */

const ENDPOINT = 'https://www.jlassure.com/sousfiche/api_tarif_tempo.php';
const SESSION_ENDPOINT = 'https://www.jlassure.com/sousfiche/api_prefill_session.php';
const API_KEYS = ['categorie_vehi', 'age_vehicule', 'puissance',
  'pays_immatriculation', 'pays_residence', 'age_conducteur', 'date_naissance', 'duree'];

function apiInput(profil) {
  const o = {};
  API_KEYS.forEach(function (k) {
    const v = profil[k];
    if (v !== undefined && v !== null && v !== '') o[k] = v;
  });
  return o;
}

/* Renvoie { ok, data } ou { ok:false, reason }. Jamais d'exception : l'appelant
   bascule sur la grille indicative en cas d'échec. fetchImpl/apiKey injectables
   pour les tests. */
async function fetchTarif(profil, opts) {
  opts = opts || {};
  const apiKey = opts.apiKey || process.env.JLASSURE_API_KEY;
  if (!apiKey) return { ok: false, reason: 'no_api_key' };
  const f = opts.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!f) return { ok: false, reason: 'no_fetch' };
  /* Timeout anti-blocage : si l'API ne répond pas à temps, on bascule en
     indicatif plutôt que de faire patienter ChatGPT. */
  const controller = (typeof AbortController === 'function') ? new AbortController() : null;
  const timer = controller ? setTimeout(function () { controller.abort(); }, opts.timeoutMs || 8000) : null;
  try {
    const res = await f(ENDPOINT, {
      method: 'POST',
      /* JL Assure recommande X-Api-Key ; on envoie aussi Authorization: Bearer
         en doublon pour rester compatible avec les deux schémas. */
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify(apiInput(profil)),
      signal: controller ? controller.signal : undefined
    });
    if (!res.ok) return { ok: false, reason: 'http_' + res.status };
    const data = await res.json();
    return { ok: true, data: data };
  } catch (e) {
    return { ok: false, reason: 'exception:' + e.message };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/* Crée une session de pré-remplissage sécurisée (données personnelles).
   POST api_prefill_session.php (X-Api-Key). Renvoie token + session_url.
   Aucune donnée perso dans l'URL renvoyée (seulement cd/id/adrsite/prefill_token). */
async function createPrefillSession(payload, opts) {
  opts = opts || {};
  const apiKey = opts.apiKey || process.env.JLASSURE_API_KEY;
  if (!apiKey) return { ok: false, reason: 'no_api_key' };
  const f = opts.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!f) return { ok: false, reason: 'no_fetch' };
  const controller = (typeof AbortController === 'function') ? new AbortController() : null;
  const timer = controller ? setTimeout(function () { controller.abort(); }, opts.timeoutMs || 10000) : null;
  try {
    const res = await f(SESSION_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    });
    let data = null;
    try { data = await res.json(); } catch (_) {}
    return { ok: res.ok, status: res.status, data: data };
  } catch (e) {
    return { ok: false, reason: 'exception:' + e.message };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/* --- Phase 2bis : transmission des pièces (permis / carte grise) --- */

const DOCS_ENDPOINT = 'https://www.jlassure.com/sousfiche/api_prefill_docs.php';
const MAX_DOC_BYTES = 10 * 1024 * 1024; /* 10 Mo max par fichier (limite JL Assure) */

/* L'adresse de la pièce vient de l'appelant, et l'outil est public : sans contrôle, notre serveur pourrait être
   utilisé pour lire des adresses internes. HTTPS seulement, nom de domaine public, aucune redirection. */
function ipPrivee(ip) {
  const v = String(ip).toLowerCase().replace(/^::ffff:/, '');
  if (v.indexOf(':') !== -1) return /^(::1?$|f[cd]|fe[89ab])/.test(v);
  const p = v.split('.').map(Number);
  return p[0] === 0 || p[0] === 10 || p[0] === 127 || p[0] >= 224 || (p[0] === 100 && p[1] >= 64 && p[1] < 128) ||
    (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] < 32) || (p[0] === 192 && p[1] === 168);
}
async function adresseAutorisee(url, lookup) {
  let u; try { u = new URL(url); } catch (_) { return false; }
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return false;
  if (require('net').isIP(u.hostname.replace(/^\[|\]$/g, '')) || !/\./.test(u.hostname) || /\.(local|internal|localhost)$/i.test(u.hostname)) return false;
  try {
    const r = await (lookup || function (h) { return require('dns').promises.lookup(h, { all: true }); })(u.hostname);
    return r.length > 0 && r.every(function (a) { return !ipPrivee(a.address); });
  } catch (_) { return false; }
}

/* Lit la réponse en s'arrêtant à la taille maximale. */
async function lireBorne(res) {
  const annonce = Number(res.headers && res.headers.get ? res.headers.get('content-length') : 0);
  if (annonce > MAX_DOC_BYTES) return null;
  if (!res.body || !res.body.getReader) { const b = await res.arrayBuffer(); return b.byteLength > MAX_DOC_BYTES ? null : b; }
  const lecteur = res.body.getReader(), morceaux = []; let n = 0;
  for (;;) {
    const x = await lecteur.read(); if (x.done) break;
    n += x.value.byteLength; if (n > MAX_DOC_BYTES) { try { await lecteur.cancel(); } catch (_) {} return null; }
    morceaux.push(Buffer.from(x.value));
  }
  const b = Buffer.concat(morceaux); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
}

/* Télécharge une pièce depuis l'URL temporaire fournie par ChatGPT (openai/fileParams).
   Renvoie { ok, bytes, mimeType } ou { ok:false, reason }. Transit éphémère : rien n'est
   écrit sur disque, le buffer est transmis puis abandonné. */
async function downloadDocument(url, opts) {
  opts = opts || {};
  const f = opts.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!f) return { ok: false, reason: 'no_fetch' };
  /* fetchImpl injecté = test sans réseau : on ne résout le nom que si une résolution est fournie */
  if ((!opts.fetchImpl || opts.lookup) && !(await adresseAutorisee(url, opts.lookup))) return { ok: false, reason: 'adresse_refusee' };
  const controller = (typeof AbortController === 'function') ? new AbortController() : null;
  const timer = controller ? setTimeout(function () { controller.abort(); }, opts.timeoutMs || 20000) : null;
  try {
    const res = await f(url, { redirect: 'error', signal: controller ? controller.signal : undefined });
    if (!res.ok) return { ok: false, reason: 'http_' + res.status };
    const buf = await lireBorne(res);
    if (buf === null) return { ok: false, reason: 'file_too_large' };
    if (buf.byteLength === 0) return { ok: false, reason: 'empty_file' };
    return { ok: true, bytes: buf, mimeType: res.headers && res.headers.get ? (res.headers.get('content-type') || null) : null };
  } catch (e) {
    return { ok: false, reason: 'exception:' + e.message };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/* Joint les pièces au dossier de la session (multipart/form-data).
   files : [{ field: 'permis'|'carte_grise'|'permis_verso'|'carte_grise_verso',
              bytes: ArrayBuffer, filename, mimeType }]
   Renvoie { ok, status, data } (200 succès, 207 partiel, 4xx/5xx erreurs — voir doc JL Assure). */
async function uploadPrefillDocs(prefillToken, files, opts) {
  opts = opts || {};
  const apiKey = opts.apiKey || process.env.JLASSURE_API_KEY;
  if (!apiKey) return { ok: false, reason: 'no_api_key' };
  const f = opts.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!f) return { ok: false, reason: 'no_fetch' };
  if (typeof FormData !== 'function' || typeof Blob !== 'function') return { ok: false, reason: 'no_formdata' };
  const fd = new FormData();
  fd.append('prefill_token', prefillToken);
  files.forEach(function (doc) {
    fd.append(doc.field, new Blob([doc.bytes], { type: doc.mimeType || 'application/octet-stream' }),
      doc.filename || (doc.field + '.jpg'));
  });
  const controller = (typeof AbortController === 'function') ? new AbortController() : null;
  const timer = controller ? setTimeout(function () { controller.abort(); }, opts.timeoutMs || 30000) : null;
  try {
    const res = await f(DOCS_ENDPOINT, {
      method: 'POST',
      /* Pas de Content-Type manuel : fetch pose le boundary multipart lui-même */
      headers: { 'X-Api-Key': apiKey, 'Authorization': 'Bearer ' + apiKey },
      body: fd,
      signal: controller ? controller.signal : undefined
    });
    let data = null;
    try { data = await res.json(); } catch (_) {}
    return { ok: res.ok, status: res.status, data: data };
  } catch (e) {
    return { ok: false, reason: 'exception:' + e.message };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

module.exports = { adresseAutorisee, ipPrivee, ENDPOINT, SESSION_ENDPOINT, DOCS_ENDPOINT, MAX_DOC_BYTES,
  apiInput, fetchTarif, createPrefillSession, downloadDocument, uploadPrefillDocs };
