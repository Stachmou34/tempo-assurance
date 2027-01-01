#!/usr/bin/env node
/* Controle qualite du site statique tempo-assurance.com.
   Sortie non nulle = au moins une erreur bloquante. */
import { readFileSync, readdirSync, existsSync } from 'fs';
import { Script } from 'vm';
const R = process.cwd();
const pages = readdirSync(R).filter(f => f.endsWith('.html'));
const err = [], warn = [];
const APO = String.fromCharCode(8217);   // apostrophe typographique
const EM  = String.fromCharCode(8212);   // tiret cadratin
// Pages ou « carte verte » reste legitime : pays hors reconnaissance automatique
// (le document existe toujours sous le nom de carte internationale d'assurance)
// et archives de la veille, qui relatent justement sa suppression.
const CV_AUTORISEES = new Set([
  'assurance-temporaire-maroc.html', 'assurance-temporaire-tunisie.html',
  'assurance-temporaire-algerie.html', 'assurance-temporaire-frontiere.html',
  'assurance-temporaire-espagne.html', 'faq-assurance-temporaire.html',
  'veille-auto.html', 'veille-auto-2026-07-19.html', 'veille-auto-2026-07-26.html',
]);

for (const f of pages) {
  const h = readFileSync(`${R}/${f}`, 'utf8');
  const main = (h.split('<main')[1] || '').split('</main>')[0];

  // 1. JSON-LD valide
  [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].forEach((m, i) => {
    try { JSON.parse(m[1]); } catch (e) { err.push(`${f} : JSON-LD #${i} invalide (${e.message})`); }
  });

  // 1bis. scripts integres compilables : une seule apostrophe non echappee dans une
  //       chaine JS casse tout le script de la page (diagnostic.html, 26/09 au 27/10/2026).
  [...h.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)].forEach(m => {
    const attrs = m[1] || '', code = m[2];
    if (/\bsrc=/.test(attrs) || /ld\+json/.test(attrs) || !code.trim()) return;
    try { new Script(code); } catch (e) {
      const ligne = h.slice(0, m.index).split('\n').length;
      err.push(`${f} : script ligne ${ligne} en erreur de syntaxe (${e.message}), la fonction de la page ne marche plus`);
    }
  });

  // 1ter. archives de la veille : chacune est une page a part entiere. Copiee depuis veille-auto.html,
  //       elle garde sinon le titre et l'adresse canonique de l'edition courante (12 archives le 23/12/2026).
  if (/^veille-auto-\d{4}-\d\d-\d\d\.html$/.test(f)) {
    const u = `https://www.tempo-assurance.com/${f}`;
    if (!h.includes(`rel="canonical" href="${u}"`)) err.push(`${f} : l'adresse canonique doit etre ${u}`);
    if (!h.includes(`property="og:url" content="${u}"`)) err.push(`${f} : og:url doit etre ${u}`);
    const t = (h.match(/<title>(.*?)<\/title>/) || [])[1] || '';
    if (!/n°\d+/.test(t)) err.push(`${f} : titre propre a l'edition attendu (« Veille auto n°15 (13 decembre 2026) : ... »)`);
  }

  // 2. apostrophes typographiques dans le contenu
  const nApo = (main.match(new RegExp(APO, 'g')) || []).length;
  if (nApo) err.push(`${f} : ${nApo} apostrophe(s) typographique(s) dans le contenu`);

  // 3. tirets cadratins en prose
  const prose = [...main.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => m[1]).join(' ');
  const nEm = (prose.match(new RegExp(EM, 'g')) || []).length;
  if (nEm) err.push(`${f} : ${nEm} tiret(s) cadratin(s) en prose`);

  // 4. equilibre des balises
  for (const t of ['div', 'p', 'ul', 'li', 'h2', 'h3', 'article', 'section']) {
    const o = (main.match(new RegExp(`<${t}[\\s>]`, 'g')) || []).length;
    const c = (main.match(new RegExp(`</${t}>`, 'g')) || []).length;
    if (o !== c) err.push(`${f} : balise <${t}> desequilibree (${o} ouvertes / ${c} fermees)`);
  }

  // 4bis. « carte verte » : supprimee en France depuis le 01/04/2024
  //      (decret n° 2023-1152 du 08/12/2023, preuve par le FVA).
  //      Elle ne subsiste que sous son vrai nom, carte internationale d'assurance,
  //      pour les pays hors reconnaissance automatique. Toute autre page qui la
  //      promet fait une promesse produit fausse.
  if (!CV_AUTORISEES.has(f)) {
    const nCV = (main.match(/[Cc]arte(?:&nbsp;| )verte/g) || []).length;
    if (nCV) err.push(`${f} : ${nCV} mention(s) de « carte verte » (supprimee en France le 01/04/2024, utiliser « attestation d'assurance » ou « memo vehicule assure »)`);
  }

  // 5. liens internes casses
  [...main.matchAll(/href="(?!https?:|tel:|mailto:|#|\/)([^"#?]+\.html)"/g)]
    .map(m => m[1]).filter((v, i, a) => a.indexOf(v) === i)
    .forEach(l => { if (!existsSync(`${R}/${l}`)) err.push(`${f} : lien interne casse vers ${l}`); });

  // 6. un seul H1
  const nH1 = (main.match(/<h1[\s>]/g) || []).length;
  if (nH1 !== 1 && !/^(404|confirmation-mail|google)/.test(f)) warn.push(`${f} : ${nH1} balise(s) H1`);

  // 7. title et meta description presents
  if (!/<title>[^<]{10,}<\/title>/.test(h) && !/^google/.test(f)) warn.push(`${f} : title absent ou trop court`);
}

// 7bis. fichiers JS du site compilables
if (existsSync(`${R}/assets`)) {
  readdirSync(`${R}/assets`).filter(f => f.endsWith('.js')).forEach(f => {
    try { new Script(readFileSync(`${R}/assets/${f}`, 'utf8')); }
    catch (e) { err.push(`assets/${f} : erreur de syntaxe (${e.message})`); }
  });
}

// 8. le sitemap ne pointe que vers des pages existantes
if (existsSync(`${R}/sitemap.xml`)) {
  const sm = readFileSync(`${R}/sitemap.xml`, 'utf8');
  [...sm.matchAll(/<loc>https:\/\/www\.tempo-assurance\.com\/([^<]*)<\/loc>/g)]
    .map(m => m[1]).filter(u => u && u.endsWith('.html'))
    .forEach(u => { if (!existsSync(`${R}/${u}`)) err.push(`sitemap.xml : reference une page absente (${u})`); });
}

// 9. erreurs trouvees par l'audit du 01/01/2027 (docs/audit-2027-01-01.md) : elles ne doivent pas revenir
const nu = t => t.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;|\u00a0/g, ' ')
  .replace(/&#x27;|&#39;|’/g, "'").replace(/&amp;/g, '&').replace(/&euro;/g, '€').replace(/\s+/g, ' ');
const PERIME = [
  [/matemporaire\.com/, 'ancienne adresse e-mail'], [/paiement[^.]{0,40}\bCIC\b/i, 'la banque est le Credit Mutuel (Monetico)'],
  [/420,21 ?€|4,67 ?€/, 'ancien prix de 90 jours'], [/dur[ée]e minimale[^.]{0,80}(?:[ée]tranger|hors de France|fronti[èe]re)/i, 'aucune duree minimale a l\'etranger'],
  [/avec l'assistance selon la formule|assistance selon la formule/i, 'assistance : option, voiture et utilitaire seulement'],
  [/v[ée]hicule de soci[ée]t[ée] immobilis/i, 'vehicules de societe exclus (conditions generales, 3.1)'],
  [/sous 24 (?:à|-|–) ?72 ?h/i, 'delai de carte grise non garanti'], [/plaques? (?:d'exportation|export)[^.]{0,20}jaunes?/i, 'les plaques d\'exportation allemandes ont une bande rouge'],
];
const versions = new Set();
for (const f of pages) {
  const h = readFileSync(`${R}/${f}`, 'utf8'), t = nu(h);
  for (const [re, raison] of PERIME) if (re.test(t)) err.push(`${f} : ${raison} (« ${t.match(re)[0].slice(0, 70)} »)`);
  if (f !== 'documentation-assurance-tempo.html' && /\bHDI\b/.test(t)) err.push(`${f} : HDI n'est plus l'assureur depuis octobre 2026`);
  (h.match(/assets\/site\.js\?v=\d+/g) || []).forEach(v => versions.add(v));
  const compact = x => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let d; try { d = JSON.parse(m[1]); } catch (_) { err.push(`${f} : donnees JSON-LD illisibles`); continue; }
    if (d['@type'] !== 'FAQPage') continue;
    for (const q of d.mainEntity) if (!compact(t).includes(compact(nu(q.name)))) err.push(`${f} : question envoyee aux robots mais absente de la page (« ${q.name.slice(0, 70)} »)`);
  }
}
if (versions.size > 1) err.push(`versions de site.js differentes selon les pages : ${[...versions].join(', ')}`);

// 9bis. prix : chaque prix de tarifs.md present dans llms.txt ne doit pas diverger
if (existsSync(`${R}/tarifs.md`) && existsSync(`${R}/llms.txt`)) {
  const grille = new Set(readFileSync(`${R}/tarifs.md`, 'utf8').match(/\d+,\d\d/g));
  const bloc = (readFileSync(`${R}/llms.txt`, 'utf8').match(/## Tarifs indicatifs par cat[\s\S]*?\nNotes/) || [''])[0];
  for (const x of new Set(bloc.match(/\d+,\d\d(?= €)/g) || [])) if (!grille.has(x)) err.push(`llms.txt : prix ${x} € absent de tarifs.md`);
}

// 9ter. rien de personnel dans les releves, et dossiers internes fermes au public
for (const d of ['donnees/clarity']) if (existsSync(`${R}/${d}`))
  readdirSync(`${R}/${d}`).forEach(f => { if (/date_naissance=\d/.test(readFileSync(`${R}/${d}/${f}`, 'utf8'))) err.push(`${d}/${f} : date de naissance dans une adresse`); });
if (!/RedirectMatch 404 .*docs\|donnees\|scripts\|chatgpt-app\|design/.test(readFileSync(`${R}/.htaccess`, 'utf8'))) err.push('.htaccess : les dossiers internes ne sont plus fermes au public');

console.log(`Pages analysees : ${pages.length}`);
if (warn.length) { console.log(`\nAvertissements (${warn.length}) :`); warn.forEach(w => console.log('  - ' + w)); }
if (err.length) { console.log(`\nERREURS BLOQUANTES (${err.length}) :`); err.forEach(e => console.log('  - ' + e)); process.exit(1); }
console.log('\nTous les controles bloquants sont au vert.');
