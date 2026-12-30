#!/usr/bin/env node
/* Surveillance quotidienne de tempo-assurance.com.
 *
 *   node scripts/surveillance.mjs
 *
 * Silencieux quand tout va bien : n'affiche que l'essentiel.
 * Sortie en code 1 s'il y a au moins une ALERTE.
 *
 * Trois controles :
 *   1. Disponibilite et temps de reponse des pages cles
 *   2. Ecart entre le depot (origin/main) et ce qui est reellement en ligne
 *   3. Expiration du certificat SSL
 */
import { createHash } from 'crypto';
import { connect } from 'tls';
import { request as requeteHttp } from 'http';
import { existsSync } from 'node:fs';
import { execSync } from 'child_process';

const SITE = 'https://www.tempo-assurance.com';
const HOTE = 'www.tempo-assurance.com';

/* Pages surveillees : l'accueil et les pages qui convertissent le mieux. */
const PAGES = [
  '', 'devis-ou-souscription.html', 'tarif-assurance-temporaire.html',
  'assurance-temporaire-auto.html', 'assurance-temporaire-camping-car.html',
  'sitemap.xml', 'robots.txt',
];
/* Seuils : au-dela, on alerte. */
const SEUIL_LENT = 2.0;        // secondes
const SEUIL_SSL  = 30;         // jours restants

const alertes = [], infos = [];
const md5 = s => createHash('md5').update(s).digest('hex').slice(0, 12);

/* ---------- 1. Disponibilite ---------- */
let pire = 0;
for (const p of PAGES) {
  const t0 = Date.now();
  let code = 0, corps = '';
  try {
    const r = await fetch(`${SITE}/${p}`, { redirect: 'follow' });
    code = r.status;
    corps = await r.text();
  } catch (e) {
    alertes.push(`/${p} injoignable : ${e.message}`);
    continue;
  }
  const s = (Date.now() - t0) / 1000;
  pire = Math.max(pire, s);
  if (code !== 200) alertes.push(`/${p} repond HTTP ${code}`);
  if (s > SEUIL_LENT) alertes.push(`/${p} lente : ${s.toFixed(2)} s`);
  if (code === 200 && p.endsWith('.html') && corps.length < 2000)
    alertes.push(`/${p} suspecte : seulement ${corps.length} octets`);
}
infos.push(`Disponibilite : ${PAGES.length} URLs verifiees, plus lente ${pire.toFixed(2)} s`);

/* ---------- 1 bis. PHP s'execute (formulaires) ---------- */
/* Un GET sur le script du formulaire de contact doit renvoyer une redirection (302) vers sa page.
   Un 500 veut dire que PHP ne s'execute plus : le 04/11/2026, un « git pull » lance en root
   avait rendu les fichiers PHP proprietes de root, et suPHP refusait de les executer
   (« UID of script is smaller than min_uid »). */
for (const [script, page] of [['contact-form.php', 'contact.html']]) {
  try {
    const r = await fetch(`${SITE}/${script}`, { redirect: 'manual' });
    if (r.status !== 302) alertes.push(`PHP : /${script} repond HTTP ${r.status} au lieu de 302 (formulaire en panne ; si 500, verifier que les fichiers appartiennent a tempoass et non a root)`);
    else if (!(r.headers.get('location') || '').includes(page)) alertes.push(`PHP : /${script} redirige vers ${r.headers.get('location')} au lieu de ${page}`);
  } catch (e) { alertes.push(`PHP : /${script} injoignable : ${e.message}`); }
}
infos.push('PHP : formulaire de contact verifie');

/* ---------- 2. Ecart depot / production ---------- */
/* Un ecart signifie presque toujours un « git pull » oublie sur le serveur. */
try {
  execSync('git fetch origin main -q', { stdio: 'ignore' });
  /* Trois pages fixes ne suffisent pas : le 26/09, tout le travail du jour portait sur
     carte-grise-barree.html et le controle annoncait « production conforme ». On verifie
     donc les pages de conversion ET celles reellement modifiees recemment, qui sont
     justement celles dont le deploiement peut manquer. */
  const socle = ['index.html', 'devis-ou-souscription.html', 'tarif-assurance-temporaire.html'];
  const recentes = execSync('git log --name-only --pretty=format: origin/main --since="14 days ago"')
    .toString().split('\n').map(s => s.trim())
    .filter(f => f.endsWith('.html') && existsSync(f));
  const aVerifier = [...new Set([...socle, ...recentes])].slice(0, 25);
  const ecarts = [];
  for (const f of aVerifier) {
    const depot = md5(execSync(`git show origin/main:${f}`, { maxBuffer: 5e7 }).toString());
    const prod = md5(await (await fetch(`${SITE}/${f}`)).text());
    if (depot !== prod) ecarts.push(f);
  }
  if (ecarts.length) {
    const n = execSync('git log --oneline origin/main --since="14 days ago" | wc -l').toString().trim();
    alertes.push(
      `DEPLOIEMENT EN RETARD : ${ecarts.length}/${aVerifier.length} page(s) en ligne different de main ` +
      `(${ecarts.join(', ')}). Un « git pull » sur le serveur est probablement en attente. ` +
      `${n} commit(s) sur main ces 14 derniers jours.`
    );
  } else {
    infos.push(`Deploiement : la production correspond a main (${aVerifier.length} page(s) verifiee(s))`);
  }
} catch (e) {
  infos.push(`Deploiement : controle impossible (${e.message.split('\n')[0]})`);
}

/* ---------- 3. Certificat SSL ----------
 * Dans l'environnement de la routine, une connexion TLS directe tombe sur une passerelle qui
 * presente SON certificat (emetteur « Anthropic »), renouvele chaque jour. Jusqu'au 29/12/2026
 * le script lisait celui-la et annoncait « valide 29 jours » alors que le vrai certificat
 * GlobalSign expirait le 03/01/2027. On passe donc par le proxy quand il existe, et on refuse
 * de conclure si l'emetteur n'est pas une autorite publique. */
const lireCertificat = () => new Promise((res, rej) => {
  const lire = sock => {
    const c = sock.getPeerCertificate();
    sock.destroy();
    c && c.valid_to ? res(c) : rej(new Error('certificat illisible'));
  };
  /* Un certificat expire doit etre lu et signale, pas confondu avec une panne reseau. */
  const tls = opts => {
    const s = connect({ servername: HOTE, rejectUnauthorized: false, ...opts }, () => lire(s));
    s.on('error', rej);
  };
  setTimeout(() => rej(new Error('delai depasse')), 15000).unref();
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  if (!proxy) return tls({ host: HOTE, port: 443 });
  const u = new URL(proxy);
  const headers = u.username ? { 'Proxy-Authorization': 'Basic ' + Buffer.from(
    `${decodeURIComponent(u.username)}:${decodeURIComponent(u.password)}`).toString('base64') } : {};
  const r = requeteHttp({ host: u.hostname, port: u.port || 80, method: 'CONNECT', path: `${HOTE}:443`, headers });
  r.on('connect', (rep, socket) => rep.statusCode === 200
    ? tls({ socket }) : rej(new Error(`proxy HTTP ${rep.statusCode}`)));
  r.on('error', rej);
  r.end();
});
try {
  const c = await lireCertificat();
  const emetteur = `${c.issuer?.O || '?'}, ${c.issuer?.CN || '?'}`;
  const fin = new Date(c.valid_to);
  const jours = Math.floor((fin - Date.now()) / 86400000);
  const d = fin.toISOString().slice(0, 10);
  if (/anthropic|egress|gateway|proxy/i.test(emetteur))
    alertes.push(`SSL NON VERIFIE : certificat de la passerelle reseau (${emetteur}), pas celui du site`);
  else if (jours < 0) alertes.push(`CERTIFICAT SSL EXPIRE depuis le ${d} (${emetteur})`);
  else if (jours <= SEUIL_SSL) alertes.push(`CERTIFICAT SSL : expire dans ${jours} jour(s), le ${d} (${emetteur})`);
  else infos.push(`SSL : valide encore ${jours} jours, jusqu'au ${d} (${emetteur})`);
} catch (e) {
  alertes.push(`SSL NON VERIFIE : ${e.message}`);
}

/* ---------- Rapport ---------- */
infos.forEach(i => console.log('  ' + i));
if (alertes.length) {
  console.log(`\nALERTES (${alertes.length}) :`);
  alertes.forEach(a => console.log('  - ' + a));
  process.exit(1);
}
console.log('\nAucune alerte.');
