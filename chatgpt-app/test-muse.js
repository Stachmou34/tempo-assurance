#!/usr/bin/env node
'use strict';
/* Tests du connecteur Muse (/muse) : node test-muse.js */
const assert = require('assert');
const { dispatch } = require('./lib/rpc');
const m = require('./lib/muse');
const P = { tools: m.TOOLS, serverInfo: m.SERVER_INFO };
let n = 0; function ok(c, t) { assert.ok(c, t); n++; console.log('  ✓ ' + t); }
const BASE = { categorie_vehi: 'VL-VL', age_vehicule: 'moins10', puissance: 'inf30', pays_immatriculation: 'FRANCE METROPOLITAINE', pays_residence: 'FRANCE METROPOLITAINE', age_conducteur: 38, durees: [3, 7] };
const envois = [];
const faux = { apiKey: 'k', fetchImpl: async function (u, o) { const b = JSON.parse(o.body); envois.push(b); return { ok: true, json: async function () { return b.duree === 4 ? { prix_vente: null, durees: [1, 3] } : { prix_vente: b.duree * 10 + 0.5 }; } }; } };
(async function () {
  const l = (await dispatch({ id: 1, method: 'tools/list' }, P)).result.tools;
  ok(l.length === 2 && l.every(function (t) { return t.annotations.readOnlyHint === true; }), '/muse : 2 outils, lecture seule');
  ok(!/photo|permis \+|proposer|rappeler|d'emblée/i.test(JSON.stringify(l)), 'descriptions sans consigne commerciale ni demande de document');
  ok((await dispatch({ id: 1, method: 'tools/call', params: { name: 'preparer_session_souscription', arguments: {} } }, P)).error, 'souscription inaccessible depuis /muse');
  ok((await dispatch({ id: 1, method: 'tools/list' })).result.tools.some(function (t) { return t.name === 'devis_assurance_temporaire'; }), '/mcp inchangé');
  const r = await m.comparerPrix(Object.assign({ date_naissance: '1988-05-12' }, BASE), faux);
  ok(r.status === 'quoted' && r.prices.length === 2 && r.prices[1].total_price === 70.5, 'prix pour 2 durées');
  ok(envois.every(function (b) { return !('date_naissance' in b); }) && !/naissance|age_conducteur/.test(r.prices[0].quote_url), 'aucune date de naissance envoyée ni mise dans le lien');
  ok(/assistance/.test(r.coverage) && /ni vol/.test(r.not_covered) && r.contract_status === 'quote_only', 'garanties et limites annoncées');
  const c = await m.comparerPrix(Object.assign({}, BASE, { categorie_vehi: 'CAM-CAM3', durees: [3, 30] }), faux);
  ok(!/assistance/.test(c.coverage) && c.prices[1].status === 'not_offered', 'camion : pas d\'assistance, 30 jours refusés');
  ok((await m.comparerPrix(Object.assign({}, BASE, { age_conducteur: 20 }), faux)).status === 'not_eligible', 'moins de 21 ans refusé');
  ok((await m.comparerPrix({ categorie_vehi: 'VL-VL' }, faux)).status === 'missing_input', 'données manquantes demandées');
  ok((await m.comparerPrix(Object.assign({}, BASE, { durees: [4] }), faux)).prices[0].status === 'not_offered', 'durée non proposée signalée');
  const ko = await m.comparerPrix(BASE, { apiKey: 'k', fetchImpl: async function () { return { ok: false, status: 500 }; } });
  ok(ko.status === 'no_price' && !/\d,\d\d €/.test(ko.message), 'service en panne : aucun prix inventé');
  ok(m.conditions({}).durations.length === 12 && /acl\.pdf/i.test(m.conditions({}).general_conditions_url), 'conditions : 12 catégories');
  const vsp = m.conditions({ categorie_vehi: 'VSP-VSP' }).message;
  ok(/sans ancienneté de permis/.test(vsp) && /permis AM/.test(vsp) && !/2 ans de permis/.test(vsp) && /2 ans de permis/.test(m.conditions({ categorie_vehi: 'VL-VL' }).message), 'voiturette : pas de condition de 2 ans de permis');
  console.log('\n==== ' + n + ' tests Muse OK ====');
})().catch(function (e) { console.error(e); process.exit(1); });
/* /mcp : le libellé des garanties suit le prix réellement renvoyé */
(async function () {
  const { devisAssuranceTemporaire } = require('./lib/devis');
  const b = { puissance: 'inf30', pays_immatriculation: 'FRANCE METROPOLITAINE', pays_residence: 'FRANCE METROPOLITAINE', age_conducteur: 38, duree: 7 };
  const t = async function (c, a) { return (await devisAssuranceTemporaire(Object.assign({ categorie_vehi: c, age_vehicule: a }, b), faux)).message; };
  assert.ok(/Recours \+ assistance/.test(await t('VL-VL', 'moins10')));
  assert.ok(!/assistance|RC \+/.test((await t('VL-VL', 'plus10')).split('\n')[1]));
  assert.ok(/RC \+ Défense et Recours, frais/.test(await t('CAM-CAM3', 'moins10')));
  console.log('  ✓ /mcp : garanties annoncées selon le véhicule');
})().catch(function (e) { console.error(e); process.exit(1); });

/* Transport HTTP : /muse et découverte OAuth */
(async function () {
  process.env.OPENAI_DOMAIN_VERIFICATION = 'jeton';
  const { server } = require('./server-http');
  await new Promise(function (r) { server.listen(0, '127.0.0.1', r); });
  const B = 'http://127.0.0.1:' + server.address().port;
  const g = await fetch(B + '/muse'); assert.strictEqual(g.status, 405);
  const l = await fetch(B + '/muse', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) });
  const corps = await l.text(); assert.ok(l.status === 200 && Number(l.headers.get('content-length')) === Buffer.byteLength(corps) && /no-transform/.test(l.headers.get('cache-control')));
  for (const u of ['oauth-protected-resource', 'oauth-protected-resource/muse', 'oauth-authorization-server/muse', 'openid-configuration']) assert.strictEqual((await fetch(B + '/.well-known/' + u)).status, 404);
  assert.strictEqual(await (await fetch(B + '/.well-known/openai-apps-challenge')).text(), 'jeton');
  const c = new AbortController(); const m = await fetch(B + '/mcp', { signal: c.signal }); assert.ok(m.status === 200 && /event-stream/.test(m.headers.get('content-type'))); c.abort();
  assert.ok(server.keepAliveTimeout > 100000);
  console.log('  ✓ transport : /muse, longueur annoncée, OAuth absent, /mcp inchangé');
  server.closeAllConnections(); server.close();
})().catch(function (e) { console.error(e); process.exit(1); });
