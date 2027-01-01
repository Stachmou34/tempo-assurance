#!/usr/bin/env node
'use strict';
/* Erreurs trouvées par l'audit du 01/01/2027 : elles ne doivent pas revenir. */
const assert = require('assert');
process.env.ENABLE_PREFILL_SESSION = '1';
const d = require('./lib/devis'), p = require('./lib/prefill'), j = require('./lib/jlassureApi');
let n = 0; function ok(c, t) { assert.ok(c, t); n++; console.log('  ✓ ' + t); }
const B = { puissance: 'inf30', age_vehicule: 'plus10', pays_immatriculation: 'FRANCE METROPOLITAINE', pays_residence: 'FRANCE METROPOLITAINE', age_conducteur: 38, duree: 1 };
const A = function (o) { return Object.assign({}, B, o); };
const api = { apiKey: 'k', fetchImpl: async function () { return { ok: true, json: async function () { return { prix_vente: 92.56 }; } }; } };
(async function () {
  const t = await d.devisAssuranceTemporaire(A({ genre_carte_grise: 'TRR' }), api);
  ok(/Camion/.test(t.categorie), 'TRR = tracteur routier, pas une remorque');
  const jour = new Date(2027, 0, 1);
  ok(d.moinsDe10Ans('31/12/2017', jour) === true && d.moinsDe10Ans('2016-12-31', jour) === false && d.moinsDe10Ans('2017-01-02', jour) === true, 'âge du véhicule calculé au jour près');
  ok((await d.devisAssuranceTemporaire(A({ categorie_vehi: 'VL-VL', age_conducteur: 19 }), {})).source === 'refus', '19 ans : pas de prix, même sans API');
  ok((await d.devisAssuranceTemporaire(A({ categorie_vehi: 'CAM-CAM3', duree: 30 }), {})).source === 'refus', 'camion 30 jours refusé');
  const g = await d.devisAssuranceTemporaire(A({ categorie_vehi: 'VL-VL', age_vehicule: 'moins10' }), api);
  ok(/assistance/.test(g.tarif.garanties), 'la carte reçoit les garanties réelles du prix');
  const c = { nom: 'X', prenom: 'Y', date_naissance: '1970-01-01', date_permis: '2000-01-01' }, v = { immatriculation: 'AA-000-AA' };
  const s = function (genre, plus) { return p.preparerSessionSouscription({ conducteur: Object.assign({}, c, plus), vehicule: Object.assign({ genre: genre }, v) }, { apiKey: 'k', fetchImpl: async function (u, o) { s.corps = JSON.parse(o.body); return { ok: true, status: 200, json: async function () { return { success: true, session_url: 'https://x.fr/a', token: 't' }; } }; } }); };
  ok((await s('VSP-VSP')).success === true, 'voiturette : conducteur sans permis accepté');
  ok((await s('VSP-VSP', { num_permis: '1', type_permis: 'AM' })).success === true, 'permis AM reconnu');
  ok((await s('VL-VL')).besoin_confirmation.some(function (x) { return /numéro de permis/.test(x.champ); }), 'voiture : numéro de permis toujours demandé');
  await s('REM-REM2', { num_permis: '1' }); ok(s.corps.profil_tarifaire.puissance === '0', 'remorque : puissance 0');
  const pub = async function () { return [{ address: '93.184.216.34' }]; }, priv = async function () { return [{ address: '10.0.0.5' }]; };
  ok(await j.adresseAutorisee('https://files.exemple.com/a.jpg', pub), 'pièce : adresse HTTPS publique acceptée');
  for (const u of ['http://files.exemple.com/a', 'https://127.0.0.1/a', 'https://[::1]/a', 'https://localhost/a', 'https://a.internal/x', 'https://files.exemple.com:8443/a', 'file:///etc/passwd']) ok(!(await j.adresseAutorisee(u, pub)), 'refusée : ' + u);
  ok(!(await j.adresseAutorisee('https://piege.exemple.com/a', priv)), 'refusée : nom public qui mène à une adresse interne');
  let lu = false; const r = await j.downloadDocument('https://127.0.0.1/meta', { lookup: pub, fetchImpl: async function () { lu = true; } });
  ok(r.reason === 'adresse_refusee' && !lu, 'aucune lecture d\'une adresse interne');
  const gros = await j.downloadDocument('https://f.exemple.com/a', { lookup: pub, fetchImpl: async function () { return new Response(new Uint8Array(11 * 1024 * 1024)); } });
  ok(gros.reason === 'file_too_large', 'pièce de plus de 10 Mo arrêtée');
  console.log('\n==== ' + n + ' règles OK ====');
})().catch(function (e) { console.error(e); process.exit(1); });
