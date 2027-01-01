'use strict';
/* Connecteur Muse (Meta), servi sur /muse, distinct de /mcp (ChatGPT, Claude).
   Règles Meta (platform.muse.ai/docs, 01/2027) : descriptions factuelles, sans consigne
   commerciale ; données minimales ; prix et limites annoncés honnêtement.
   Donc ici : 2 outils en LECTURE seule, âge du conducteur seulement (jamais de date de
   naissance ni de pièce), aucun appel au pré-remplissage de souscription. */

const { LABELS, CATEGORIES } = require('./tarifs');
const { fetchTarif } = require('./jlassureApi');

const SITE = 'https://www.tempo-assurance.com/';
const CG = 'https://www.jlassure.com/jladownload/VPASS/Conditions_G%C3%A9nrales_ACL.pdf';
const SERVER_INFO = { name: 'tempo-assurance-muse', version: '1.0.0' };
const READONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const MAX_DUREES = 5;

/* Durée maximale par catégorie (voiturettes : 10 à 30 jours) */
function bornes(cat) {
  if (cat === 'VSP-VSP' || cat === 'QMQLEM-QMQLEM') return [10, 30];
  if (['VL-VL', 'VL-VU', 'QM-QM', 'CC-Cap'].indexOf(cat) !== -1) return [1, 90];
  return [1, 15];
}
/* L'API tarif renvoie, pour ces catégories, un prix qui inclut l'assistance (constaté le 01/01/2027). */
function avecAssistance(cat, age) { return (cat === 'VL-VL' || cat === 'VL-VU') && age === 'moins10'; }
function assistanceIncertaine(cat, age) { return (cat === 'VL-VL' || cat === 'VL-VU') && age !== 'moins10'; }

/* Voiturette et buggy sans permis : aucune ancienneté de permis exigée (confirmé par le propriétaire le 27/12/2026). */
function sansPermis(cat) { return cat === 'VSP-VSP' || cat === 'QMQLEM-QMQLEM'; }
function critereConducteur(cat) {
  return sansPermis(cat) ? '21 ans minimum, sans ancienneté de permis ; la loi demande le permis AM aux personnes nées à partir du 1er janvier 1988'
    : '21 ans minimum et 2 ans de permis';
}

/* Lien vers le devis : aucune donnée sur le conducteur dans l'adresse. */
function lien(p, duree) {
  const q = { categorie_vehi: p.categorie_vehi, age_vehicule: p.age_vehicule, puissance: p.puissance,
    pays_immatriculation: p.pays_immatriculation, pays_residence: p.pays_residence, duree: duree,
    date_debut: p.date_debut, utm_source: 'muse', utm_medium: 'assistant' };
  return SITE + 'devis-ou-souscription.html?' + Object.keys(q)
    .filter(function (k) { return q[k] !== undefined && q[k] !== null && q[k] !== ''; })
    .map(function (k) { return k + '=' + encodeURIComponent(String(q[k])); }).join('&');
}

const REQUIS = ['categorie_vehi', 'age_vehicule', 'pays_immatriculation', 'pays_residence', 'age_conducteur', 'durees'];

async function comparerPrix(args, opts) {
  const p = Object.assign({}, args);
  if (p.categorie_vehi && !LABELS[p.categorie_vehi]) return { status: 'invalid_input', message: 'categorie_vehi inconnue : ' + p.categorie_vehi, valid_values: CATEGORIES };
  const remorque = p.categorie_vehi === 'REM-REM2' || p.categorie_vehi === 'REM-REM3';
  if (remorque) p.puissance = '0';
  const manque = REQUIS.concat(remorque ? [] : ['puissance']).filter(function (k) { return p[k] === undefined || p[k] === null || p[k] === ''; });
  if (manque.length) return { status: 'missing_input', missing: manque, message: 'Informations manquantes pour calculer un prix : ' + manque.join(', ') + '.' };
  const age = Number(p.age_conducteur);
  if (!(age >= 21 && age <= 90)) return { status: 'not_eligible', message: 'Conducteur non accepté. Condition pour ce véhicule : ' + critereConducteur(p.categorie_vehi) + '.' };
  const b = bornes(p.categorie_vehi);
  const voulu = (Array.isArray(p.durees) ? p.durees : [p.durees]).map(Number)
    .filter(function (d, i, a) { return Number.isInteger(d) && a.indexOf(d) === i; }).slice(0, MAX_DUREES);
  if (!voulu.length) return { status: 'invalid_input', message: 'Indiquer de 1 à ' + MAX_DUREES + ' durées, en jours entiers.' };

  const prix = await Promise.all(voulu.map(async function (d) {
    if (d < b[0] || d > b[1]) return { days: d, status: 'not_offered', note: 'Durée possible pour ce véhicule : ' + b[0] + ' à ' + b[1] + ' jours.' };
    const r = await fetchTarif(Object.assign({}, p, { duree: d, date_naissance: undefined }), opts);
    if (!r.ok || !r.data) return { days: d, status: 'unavailable' };
    if (r.data.hors_perimetre) return { days: d, status: 'not_offered', note: 'Ce profil ne peut pas être tarifé en ligne.' };
    const n = Number(r.data.prix_vente);
    if (r.data.prix_vente === null || r.data.prix_vente === undefined || !(n > 0)) return { days: d, status: 'not_offered', note: 'Durée non proposée.', offered_durations: r.data.durees || undefined };
    return { days: d, status: 'quoted', total_price: n, currency: 'EUR', quote_url: lien(p, d) };
  }));
  const ok = prix.filter(function (x) { return x.status === 'quoted'; });
  const euro = function (n) { return n.toFixed(2).replace('.', ',') + ' €'; };
  const garanties = avecAssistance(p.categorie_vehi, p.age_vehicule) ? 'Responsabilité civile, défense et recours, assistance au véhicule.'
    : assistanceIncertaine(p.categorie_vehi, p.age_vehicule) ? 'Responsabilité civile, défense et recours. Une éventuelle assistance est indiquée sur le tarificateur.'
    : 'Responsabilité civile, défense et recours.';
  const L = ['Assurance temporaire, ' + LABELS[p.categorie_vehi] + ', conducteur de ' + age + ' ans.'];
  prix.forEach(function (x) {
    L.push('- ' + x.days + ' jour(s) : ' + (x.status === 'quoted' ? euro(x.total_price) + ' TTC au total' : x.status === 'unavailable' ? 'prix indisponible pour le moment' : x.note));
  });
  if (ok.length) {
    L.push('Garanties : ' + garanties + ' Les dommages au véhicule assuré ne sont pas couverts.');
    L.push('Prix estimé à partir des réponses données. Le prix définitif, les garanties et l\'IPID s\'affichent avant le paiement. Aucun contrat n\'est souscrit ici.');
    L.push('Poursuivre sur le site : ' + ok[0].quote_url);
  } else if (prix.some(function (x) { return x.status === 'unavailable'; })) {
    L.push('Le service de tarif ne répond pas. Réessayer plus tard, ou consulter ' + SITE);
  }
  return { status: ok.length ? 'quoted' : 'no_price', vehicle: LABELS[p.categorie_vehi], prices: prix,
    coverage: ok.length ? garanties : undefined, not_covered: ok.length ? 'Dommages au véhicule assuré (ni vol, ni incendie, ni bris de glace, ni tous risques).' : undefined,
    seller: 'MCJ COURTAGE (Tempo Assurance), courtier en assurance, ORIAS 26008651', contract_status: 'quote_only', message: L.join('\n') };
}

function conditions(args) {
  const cat = (args || {}).categorie_vehi;
  if (cat && !LABELS[cat]) return { status: 'invalid_input', message: 'categorie_vehi inconnue : ' + cat, valid_values: CATEGORIES };
  const d = (cat ? [cat] : CATEGORIES).map(function (c) { const b = bornes(c); return { vehicle: LABELS[c], min_days: b[0], max_days: b[1] }; });
  const driver = [cat ? critereConducteur(cat) : '21 ans minimum et 2 ans de permis (voiturette et buggy sans permis : ' + critereConducteur('VSP-VSP') + ')', 'autres critères de l\'assureur (sinistres, suspension ou annulation du permis, condamnations) détaillés dans les conditions générales'];
  const notCovered = ['dommages au véhicule assuré', 'vol, incendie, bris de glace et tous risques', 'deux-roues et trois-roues motorisés'];
  return { status: 'ok', durations: d, driver_requirements: driver, not_covered: notCovered, renewable: false,
    general_conditions_url: CG, information_url: SITE + 'documentation-assurance-tempo.html',
    seller: 'MCJ COURTAGE (Tempo Assurance), courtier en assurance, ORIAS 26008651',
    message: 'Durées : ' + d.map(function (x) { return x.vehicle + ' ' + x.min_days + ' à ' + x.max_days + ' jours'; }).join(' ; ') +
      '.\nConducteur : ' + driver.join(' ; ') + '.\nNon couvert : ' + notCovered.join(' ; ') +
      '.\nLe contrat ne se renouvelle pas et s\'arrête à la date prévue.\nVéhicule immatriculé hors de l\'Espace économique européen : assurance frontière, 30 ou 90 jours, tarif au devis.\nConditions générales : ' + CG };
}

const categorie = { type: 'string', enum: CATEGORIES, description: 'Catégorie : ' + CATEGORIES.map(function (c) { return c + ' = ' + LABELS[c]; }).join(', ') };
const TOOLS = [
  {
    name: 'comparer_prix_assurance_temporaire',
    title: 'Comparer les prix d\'une assurance auto temporaire',
    description: 'Retourne le prix total TTC, en euros, d\'une assurance temporaire en France pour 1 à 5 durées, calculé en direct par le tarificateur de Tempo Assurance. ' +
      'Lecture seule : aucun contrat, aucune réservation, aucun paiement. Le client souscrit lui-même sur le site. ' +
      'N\'envoyer ni nom, ni date de naissance, ni immatriculation, ni document : ces données ne sont pas utilisées.',
    inputSchema: { type: 'object', additionalProperties: false, required: REQUIS, properties: {
      categorie_vehi: categorie,
      age_vehicule: { type: 'string', enum: ['moins10', 'plus10'], description: 'Véhicule de moins ou de plus de 10 ans' },
      puissance: { type: 'string', enum: ['inf30', 'sup30'], description: 'Puissance fiscale (carte grise, P.6) : inf30 jusqu\'à 30 CV, sup30 au-delà. Obligatoire, sauf remorque et caravane.' },
      pays_immatriculation: { type: 'string', maxLength: 60, description: 'Pays en majuscules, par exemple FRANCE METROPOLITAINE' },
      pays_residence: { type: 'string', maxLength: 60, description: 'Pays de résidence du conducteur, en majuscules' },
      age_conducteur: { type: 'integer', minimum: 18, maximum: 99, description: 'Âge du conducteur en années' },
      durees: { type: 'array', minItems: 1, maxItems: MAX_DUREES, items: { type: 'integer', minimum: 1, maximum: 90 }, description: 'Durées à comparer, en jours' },
      date_debut: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: 'Facultatif : date de début AAAA-MM-JJ, reprise dans le lien' }
    } },
    annotations: READONLY, handler: comparerPrix
  },
  {
    name: 'conditions_assurance_temporaire',
    title: 'Conditions de l\'assurance auto temporaire',
    description: 'Retourne les durées possibles par véhicule, les critères du conducteur, ce qui n\'est pas couvert et le lien vers les conditions générales. Lecture seule, aucune donnée personnelle.',
    inputSchema: { type: 'object', additionalProperties: false, properties: { categorie_vehi: categorie } },
    annotations: READONLY, handler: conditions
  }
];

module.exports = { TOOLS, SERVER_INFO, comparerPrix, conditions, lien, bornes };
