/* Noël 2026 sur tempo-assurance.com
   - neige qui tombe sur les pages et qui tient sur les boutons et les cartes (la souris la balaie) ;
   - neige et guirlande lumineuse sous l'en-tête, bonnet de Noël sur le logo ;
   - un lutin arrive au volant du véhicule de la page (voiture, utilitaire, camping-car, camion, bus,
     tracteur, quad, scooter, remorque, caravane, voiturette) avec un cadeau ; il est vivant : ses yeux
     suivent la souris, il montre du doigt les boutons de devis, s'endort si on ne bouge plus, rit quand
     on le chatouille et fait un salto au triple clic ;
   - au clic sur le cadeau : confettis, carte « 5 € offerts » avec compte à rebours jusqu'au 25/12 ;
   - sur l'accueil : ticket avec compte à rebours et sceau « 5 € offerts » sur le simulateur.
   Chargé par site.js pendant les fêtes. Préversion : le .htaccess ne sert ce fichier qu'aux IP du
   propriétaire, les autres visiteurs reçoivent noel-vide.js, qui le charge à son tour à partir de
   CONFIG.ouverture (5/12/2026, 9 h, heure de Paris).
   Tout est en position fixe ou absolue : aucun décalage de mise en page (CLS).
   Depuis le 09/12/2026 (choix du propriétaire), CONFIG.offre vaut false : plus d'offre, plus de lutin ni de
   véhicules, plus de rideau. Il reste la décoration : neige, guirlande, bonnet, ciel étoilé, nœuds et boutons
   rouge et or jusqu'au 25/12, puis neige, guirlande et bonnet jusqu'au 6 janvier. */
(function () {
  "use strict";
  if (window.__tempoNoel) return;
  window.__tempoNoel = true;

  var VERSION = "2026-12-16a";
  var CONFIG = {
    // false (09/12/2026) : décoration seule. true remettrait le lutin, les véhicules, le rideau et l'offre de 5 €.
    offre: false,
    fin: new Date(2027, 0, 7),            // plus rien à partir du 7 janvier 2027
    // Fin de l'offre : 25 décembre 2026 inclus, heure de Paris (26/12 à 00 h = 25/12 à 23 h UTC).
    // Après cette date, il reste la neige et la guirlande jusqu'au 6 janvier, sans lutin ni offre.
    finOffre: Date.UTC(2026, 11, 25, 23, 0, 0),
    // Ouverture à tout le monde : samedi 5 décembre 2026 à 9 h, heure de Paris (8 h UTC). Avant, seules les IP
    // du propriétaire reçoivent ce fichier (.htaccess) ; à cette heure-là, noel-vide.js le charge pour tous.
    ouverture: Date.UTC(2026, 11, 5, 8, 0, 0),
    montant: "5 €",
    apparitionLutin: 900,                 // délai avant l'arrivée du lutin (ms), hors rideau
    lenteur: 1.5,                         // allure du lutin et du rideau sur ordinateur : 1 = allure du 04/12 (04r), 1.5 = 1,5 fois plus lent
    lenteurTelephone: 2.5,                // idem sur téléphone (écrans de 768 px et moins)
    dodo: 20000,                          // le lutin s'endort après 20 s sans activité
    lienDevis: "/devis-ou-souscription.html",
    // Conditions fixées par le propriétaire le 03/12/2026 : sans code, tous les contrats,
    // jusqu'à Noël, 5 € déduits au paiement.
    conditionsValidees: true,
    conditions: "Offre des fêtes de fin d'année : 5 € déduits au paiement de chaque contrat d'assurance temporaire " +
      "souscrit sur tempo-assurance.com jusqu'au 25 décembre 2026 inclus. Sans code, rien à saisir."
  };
  if (new Date() >= CONFIG.fin) return;

  // Choix du propriétaire (04/12/2026) : l'animation est jouée même si l'appareil demande de réduire les animations.
  // Chaque visiteur peut la couper avec le bouton pause en bas à droite (choix mémorisé dans ce navigateur).
  var mouvementReduit = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var calme = false;
  try {
    if (/[?&]lutin\b/.test(location.search)) localStorage.removeItem("tempo-noel-calme");   // l'aperçu montre toujours tout
    calme = localStorage.getItem("tempo-noel-calme") === "1";
    // téléphone : plus de bouton pause (choix du propriétaire, 16/12) ; un ancien choix « coupé » n'y compte plus
    if (window.matchMedia && window.matchMedia("(max-width: 768px)").matches) calme = false;
  } catch (e) {}
  var forcerAnimations = mouvementReduit && !calme;
  var reduit = calme;
  var mobile = window.matchMedia && window.matchMedia("(max-width: 768px)").matches;
  var LENTEUR = mobile ? CONFIG.lenteurTelephone : CONFIG.lenteur;
  var survol = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var CLE = "tempo-noel-2026";

  function lire(k, session) { try { return (session ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } }
  function ecrire(k, v, session) { try { (session ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }
  function suivre(nom, p) {
    if (typeof window.gtag !== "function") return;
    var o = { page_path: location.pathname };
    for (var k in p || {}) o[k] = p[k];
    window.gtag("event", nom, o);
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ------------------------------------------------------------------ compte à rebours */
  function reste() {
    var ms = Math.max(0, CONFIG.finOffre - Date.now()), t = Math.floor(ms / 1000);
    return { ms: ms, j: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: t % 60 };
  }
  function deux(n) { return (n < 10 ? "0" : "") + n; }
  var abonnes = [];
  function chaqueSeconde(f) {
    abonnes.push(f);
    f(reste());
    if (abonnes.length === 1) setTimeout(tic, 1000 - Date.now() % 1000 + 5);
  }
  function tic() {
    var r = reste();
    abonnes.forEach(function (f) { f(r); });
    if (r.ms > 0) setTimeout(tic, 1000 - Date.now() % 1000 + 5);
  }
  function compteurHTML() {
    return '<div class="tn-cd" aria-hidden="true">' +
      [["j", "jours"], ["h", "heures"], ["m", "min"], ["s", "sec"]].map(function (u) {
        return '<span class="tn-cd-b"><b data-k="' + u[0] + '">00</b><small>' + u[1] + '</small></span>';
      }).join("") + '</div><span class="tn-invisible">Offre valable jusqu\'au 25 décembre inclus.</span>';
  }
  function brancherCompteur(racine) {
    var b = {};
    [].forEach.call(racine.querySelectorAll("[data-k]"), function (e) { b[e.getAttribute("data-k")] = e; });
    function poser(e, v) {
      if (e.textContent === v) return;
      var premier = e.textContent === "00" && !e.dataset.vu;
      e.textContent = v; e.dataset.vu = "1";
      if (reduit || premier) return;
      e.classList.remove("tn-tic"); void e.offsetWidth; e.classList.add("tn-tic");
    }
    chaqueSeconde(function (r) {
      poser(b.j, String(r.j)); poser(b.h, deux(r.h)); poser(b.m, deux(r.m)); poser(b.s, deux(r.s));
    });
  }

  /* ------------------------------------------------------------------ habit de Noël : motifs */
  function svgUrl(t) { return 'url("data:image/svg+xml,' + encodeURIComponent(t) + '")'; }
  function tuile(w, h, contenu) { return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + contenu + '</svg>'; }
  function etoilesTuile(pts) {
    return tuile(180, 130, pts.map(function (e) { return e[3] ? '<path transform="translate(' + e[0] + ' ' + e[1] + ') scale(' + e[2] + ')" d="M0 -4l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#FDE68A"/>' : '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="' + e[2] + '" fill="#fff"/>'; }).join(""));
  }
  var ETOILES_A = etoilesTuile([[12, 18, 1.1], [96, 12, 1.3], [140, 40, .9], [44, 80, .9], [122, 96, 1.1]]);
  var ETOILES_B = etoilesTuile([[60, 30, 1], [160, 70, .9], [20, 110, 1]]);
  var FOND_NOEL = "radial-gradient(80% 55% at 50% -10%,rgba(220,38,38,.07),transparent 60%),radial-gradient(70% 50% at 100% 100%,rgba(22,163,74,.07),transparent 60%)";
  var CIEL_NOEL = svgUrl(ETOILES_A) + " 0 0/180px 130px," +
    "radial-gradient(55% 45% at 18% 6%,rgba(52,211,153,.32),transparent 70%),radial-gradient(45% 40% at 88% 0%,rgba(239,68,68,.40),transparent 70%),linear-gradient(165deg,#0A1633 0%,#14204C 48%,#0D2B3A 100%)";
  var NOEUD = '<svg class="tn-noeud" viewBox="0 0 44 38" aria-hidden="true"><path d="M22 20 C12 4 0 8 6 18 C9 22 16 22 22 20 Z" fill="#DC2626" stroke="#991B1B" stroke-width="1"/><path d="M22 20 C32 4 44 8 38 18 C35 22 28 22 22 20 Z" fill="#DC2626" stroke="#991B1B" stroke-width="1"/><path d="M20 21 L13 36 L18 33 L21 37 Z M24 21 L31 36 L26 33 L23 37 Z" fill="#B91C1C"/><circle cx="22" cy="20" r="4.5" fill="#F5B942" stroke="#B7791F"/></svg>';

  /* ------------------------------------------------------------------ styles */
  var POLICE = "system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif";
  var regles = [
    ".tn-neige,.tn-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}",
    ".tn-invisible{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    ".tn-neige{z-index:140}.tn-fx{z-index:460}",
    ".tn-tas{position:absolute;pointer-events:none;overflow:visible;z-index:1}",
    ".tn-cap{position:absolute;left:0;right:0;bottom:-12px;height:16px;pointer-events:none;z-index:2;filter:drop-shadow(0 2px 2px rgba(15,23,42,.16))}",
    ".tn-cap svg{display:block;width:100%;height:100%}",
    ".tn-guirlande{position:absolute;left:0;right:0;bottom:-21px;height:21px;pointer-events:none;z-index:3;overflow:hidden}",
    ".tn-guirlande svg{display:block}",
    ".tn-lueur-a{opacity:.18;animation:tn-luit 1.6s ease-in-out infinite alternate}",
    ".tn-verre{animation:tn-verre 1.6s ease-in-out infinite alternate}",
    ".a1 .tn-lueur-a,.a1 .tn-verre{animation-delay:-.55s}.a2 .tn-lueur-a,.a2 .tn-verre{animation-delay:-1.1s}",
    "@keyframes tn-luit{from{opacity:.08}to{opacity:.6}}",
    "@keyframes tn-verre{from{opacity:.55}to{opacity:1}}",
    ".logo{position:relative}",
    ".tn-bonnet{position:absolute;left:-17px;top:-15px;width:64px;height:auto;pointer-events:none;transform:rotate(-24deg);z-index:3;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))}",
    "@media (max-width:959.9px){.tn-bonnet{width:48px;left:-13px;top:-14px}}",

    /* scène du lutin : conteneur, entrée, sortie */
    ".tn-lutin{position:fixed;left:10px;bottom:10px;z-index:150;width:250px;height:150px;pointer-events:none;will-change:transform}",
    ".tn-lutin.tn-pose{transform:none}",
    ".tn-bulle-zone{transform:translate(var(--decal,0px),var(--monte,0px))}",
    ".tn-gauche .tn-bulle-zone{transform:translate(calc(var(--bdx,0px) + var(--decal,0px)),var(--monte,0px))}",
    ".tn-vole .tn-ombre,.tn-vole .tn-poudre{opacity:0}",
    ".tn-echelle{position:absolute;inset:0;transform-origin:0 100%}",
    "@media (max-width:768px){.tn-lutin{bottom:var(--tn-bas,calc(78px + env(safe-area-inset-bottom)));left:4px}.tn-echelle{transform:scale(.74)}}",
    ".tn-scene{position:absolute;inset:0;border:0;background:none;padding:0;margin:0;cursor:pointer;pointer-events:none;transform-origin:50% 75%;-webkit-tap-highlight-color:transparent;font:inherit}",
    ".tn-scene:focus-visible{outline:3px solid #F5B942;outline-offset:4px;border-radius:14px}",
    ".tn-scene svg{width:100%;height:100%;overflow:visible;display:block}",
    ".tn-scene svg *{pointer-events:visiblePainted}",
    ".tn-scene .tn-vitre,.tn-scene .tn-vitre *,.tn-scene .tn-ombre,.tn-scene .tn-poudre,.tn-scene .tn-fumee,.tn-scene .tn-etincelle,.tn-scene .tn-faisceau,.tn-scene .tn-zzz,.tn-scene .tn-zzz *{pointer-events:none}",
    ".tn-sens{transform-box:view-box;transform-origin:125px 75px}",
    ".tn-gauche .tn-sens{transform:scaleX(-1)}",
    /* dessin retourné vers la gauche : les inscriptions (TEMPO, NOËL EXPRESS, PÔLE NORD, les Z du sommeil) restent lisibles */
    ".tn-gauche .tn-sens :not(.tn-zzz) > text,.tn-gauche .tn-zzz{transform-box:fill-box;transform-origin:center;transform:scaleX(-1)}",
    /* étoile de l'offre (ex-ballon), nouée à l'arrière du véhicule (dessiné hors de .tn-sens : jamais retourné) */
    ".tn-ballon{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none}",
    ".tn-ballon-corps{pointer-events:visiblePainted;cursor:pointer}",
    ".tn-etoile-halo,.tn-etoile-brille{pointer-events:none;transform-box:fill-box;transform-origin:center}",
    ".tn-etoile-halo{animation:tn-etoile-luit 2.4s ease-in-out infinite alternate}",
    "@keyframes tn-etoile-luit{from{opacity:.45;transform:scale(.9)}to{opacity:1;transform:scale(1.06)}}",
    ".tn-etoile-brille{opacity:0;animation:tn-etoile-brille 1.9s ease-in-out infinite}.tn-etoile-brille.b2{animation-delay:.95s}",
    "@keyframes tn-etoile-brille{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}",
    ".tn-ballon text{font-family:" + POLICE + ";font-weight:800;text-anchor:middle}",

    /* véhicule : roues, suspension, fumée, neige soulevée, phares */
    ".tn-roue{transform-box:fill-box;transform-origin:center}",
    ".tn-roule .tn-roue{animation:tn-roue " + (.42 * LENTEUR).toFixed(2) + "s linear infinite}",
    "@keyframes tn-roue{to{transform:rotate(360deg)}}",
    ".tn-roule .tn-caisse{animation:tn-cahot " + (.3 * Math.sqrt(LENTEUR)).toFixed(2) + "s ease-in-out infinite alternate}",
    "@keyframes tn-cahot{from{transform:translateY(0)}to{transform:translateY(-1.8px)}}",
    ".tn-arrive .tn-caisse{animation:tn-ralenti .16s ease-in-out infinite alternate}",
    "@keyframes tn-ralenti{to{transform:translateY(-.6px)}}",
    ".tn-dort .tn-caisse,.tn-ouvert .tn-caisse{animation:none}",
    ".tn-fumee{opacity:0;transform-box:fill-box;transform-origin:center}",
    ".tn-roule .tn-fumee,.tn-arrive:not(.tn-dort) .tn-fumee{animation:tn-fumee 1.3s ease-out infinite}",
    ".tn-fumee.f2{animation-delay:.43s !important}.tn-fumee.f3{animation-delay:.86s !important}",
    "@keyframes tn-fumee{0%{opacity:.75;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(-16px,-9px) scale(1.9)}}",
    ".tn-fumee-haut .tn-fumee{animation-name:tn-fumee-h !important}",
    "@keyframes tn-fumee-h{0%{opacity:.75;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(-7px,-20px) scale(2)}}",
    ".tn-poudre{opacity:0;transform-box:fill-box;transform-origin:center}",
    ".tn-roule .tn-poudre{animation:tn-poudre .5s ease-out infinite}",
    ".tn-roule .tn-poudre.p2{animation-delay:.17s}.tn-roule .tn-poudre.p3{animation-delay:.34s}",
    "@keyframes tn-poudre{0%{opacity:.95;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(-18px,-12px) scale(1.5)}}",
    ".tn-faisceau{opacity:.32}",
    ".tn-arrive .tn-faisceau{animation:tn-appel .22s ease-in-out .2s 4 alternate}",
    "@keyframes tn-appel{to{opacity:.85}}",
    ".tn-dort .tn-faisceau{opacity:.08}",

    /* le lutin vivant */
    ".tn-paupieres{transform-box:fill-box;transform-origin:50% 0;transform:scaleY(0);animation:tn-cligne 4.6s infinite}",
    "@keyframes tn-cligne{0%,93%,100%{transform:scaleY(0)}96%{transform:scaleY(1)}}",
    ".tn-dort .tn-paupieres{animation:none;transform:scaleY(1)}",
    ".tn-pompon{animation:tn-pompon 1.6s ease-in-out infinite alternate}",
    ".tn-roule .tn-pompon{animation-duration:.4s}",
    ".tn-dort .tn-pompon{animation:none;transform:rotate(14deg)}",
    "@keyframes tn-pompon{from{transform:rotate(-10deg)}to{transform:rotate(12deg)}}",
    ".tn-rire{opacity:0}.tn-rit .tn-rire{opacity:1}.tn-rit .tn-sourire{opacity:0}",
    ".tn-tete-g{transform-box:fill-box;transform-origin:50% 100%}",
    ".tn-rit .tn-tete-g{animation:tn-hihi .14s ease-in-out 6 alternate}",
    "@keyframes tn-hihi{from{transform:rotate(-5deg)}to{transform:rotate(5deg) translateY(-1px)}}",
    ".tn-dort .tn-tete-g{transform:rotate(8deg) translateY(1.5px)}",
    ".tn-elfe{transform-box:fill-box;transform-origin:50% 100%}",
    ".tn-sursaut .tn-elfe{animation:tn-sursaut .5s cubic-bezier(.3,1.6,.5,1)}",
    "@keyframes tn-sursaut{40%{transform:translateY(-7px)}}",
    ".tn-ouvert .tn-elfe{animation:tn-sursaut .6s cubic-bezier(.3,1.6,.5,1) .2s 2}",
    ".tn-zzz text{opacity:0}",
    ".tn-dort .tn-zzz text{animation:tn-z 2.6s ease-in-out infinite}",
    ".tn-dort .tn-zzz text:nth-child(2){animation-delay:.7s}.tn-dort .tn-zzz text:nth-child(3){animation-delay:1.4s}",
    "@keyframes tn-z{0%{opacity:0;transform:translate(0,4px)}30%{opacity:1}100%{opacity:0;transform:translate(7px,-9px)}}",
    ".tn-bras-v{transform:rotate(var(--repos,0deg));transition:transform .35s cubic-bezier(.3,1.4,.5,1),opacity .2s}",
    ".tn-bras-cache .tn-bras-v{opacity:0}",
    ".tn-bras-cache.tn-montre .tn-bras-v,.tn-bras-cache.tn-salue .tn-bras-v{opacity:1}",
    ".tn-salue .tn-bras-v{animation:tn-salut .45s ease-in-out 4 alternate}",
    "@keyframes tn-salut{from{transform:rotate(-70deg)}to{transform:rotate(-120deg)}}",
    ".tn-vehicule{transform-box:fill-box;transform-origin:50% 60%}",
    ".tn-salto .tn-vehicule{animation:tn-salto 1.1s cubic-bezier(.35,.1,.35,1)}",
    "@keyframes tn-salto{0%{transform:none}12%{transform:translateY(3px) scaleY(.9)}50%{transform:translateY(-78px) rotate(-200deg)}82%{transform:translateY(0) rotate(-360deg)}90%{transform:translateY(2px) rotate(-360deg) scaleY(.93)}100%{transform:rotate(-360deg)}}",

    /* cadeau */
    ".tn-halo{opacity:0;transform-box:fill-box;transform-origin:center}",
    ".tn-arrive .tn-halo{animation:tn-halo 1.8s ease-in-out infinite}",
    ".tn-ouvert .tn-halo{animation:none;opacity:0}",
    "@keyframes tn-halo{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:.85;transform:scale(1.08)}}",
    ".tn-cadeau{transform-box:fill-box;transform-origin:50% 100%}",
    ".tn-arrive .tn-cadeau{animation:tn-tremble 2.6s ease-in-out 1s infinite}",
    "@keyframes tn-tremble{0%,82%,100%{transform:rotate(0)}85%{transform:rotate(-5deg)}88%{transform:rotate(5deg)}91%{transform:rotate(-4deg)}94%{transform:rotate(3deg)}}",
    ".tn-etincelle{opacity:0;transform-box:fill-box;transform-origin:center}",
    ".tn-arrive .tn-etincelle{animation:tn-etincelle 2.2s ease-in-out infinite}",
    ".tn-arrive .tn-etincelle.e2{animation-delay:.7s}.tn-arrive .tn-etincelle.e3{animation-delay:1.4s}",
    "@keyframes tn-etincelle{0%,100%{opacity:0;transform:scale(.2) rotate(0)}50%{opacity:1;transform:scale(1) rotate(90deg)}}",
    ".tn-couvercle{transform-box:fill-box;transform-origin:50% 100%;transition:transform .9s cubic-bezier(.2,.7,.2,1),opacity .9s}",
    ".tn-ouvert .tn-couvercle{transform:translate(-26px,-70px) rotate(-38deg);opacity:0}",
    ".tn-ouvert .tn-cadeau{animation:tn-secoue .35s linear}",
    "@keyframes tn-secoue{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}",

    /* bulle */
    ".tn-bulle-zone{position:absolute;left:80px;bottom:114px}",
    ".tn-bulle{position:relative;display:block;width:max-content;height:56px;box-sizing:border-box;white-space:nowrap;cursor:pointer;background:#fff;color:#0F172A;border-radius:14px;padding:8px 12px;font:700 13.5px/1.3 " + POLICE + ";box-shadow:0 10px 30px rgba(15,23,42,.25);border:2px solid #F5B942;opacity:0;transform:translateY(8px) scale(.9);transform-origin:20% 100%;transition:opacity .35s,transform .35s cubic-bezier(.3,1.6,.5,1);text-align:left}",
    ".tn-bulle::after{content:'';position:absolute;left:34px;bottom:-9px;width:14px;height:14px;background:#fff;border-right:2px solid #F5B942;border-bottom:2px solid #F5B942;transform:rotate(45deg)}",
    ".tn-bulle small{display:block;font-weight:600;color:#B45309;font-size:12px;line-height:16px;margin-top:2px}",
    ".tn-arrive .tn-bulle{opacity:1;transform:none;pointer-events:auto}",
    ".tn-ouvert .tn-bulle,.tn-dort .tn-bulle,.tn-sort .tn-bulle{opacity:0;pointer-events:none}",
    ".tn-fermer{position:absolute;left:-13px;top:-13px;width:28px;height:28px;padding:0;border-radius:50%;border:1px solid #CBD5E1;background:#fff;color:#334155;font:700 16px/1 system-ui,sans-serif;cursor:pointer;pointer-events:auto;opacity:0;transition:opacity .3s;box-shadow:0 4px 12px rgba(15,23,42,.18)}",
    ".tn-arrive .tn-fermer{opacity:1}",
    ".tn-ouvert .tn-fermer,.tn-sort .tn-fermer{display:none}",
    "@media (max-width:768px){.tn-fermer{width:38px;height:38px;left:-17px;top:-17px}}",
    /* taille du lutin : plus grand sur ordinateur (la bulle grandit moins vite que le dessin) */
    "@media (min-width:1024px){.tn-echelle{transform:scale(var(--tn-k,1.3))}.tn-bulle{font-size:12px;height:50px;padding:7px 11px}.tn-bulle small{font-size:11px;line-height:14px}.tn-fermer{width:24px;height:24px;font-size:14px;left:-11px;top:-11px}}",
    "@media (min-width:1280px){.tn-bulle{font-size:11px;height:47px;padding:6px 10px}.tn-bulle small{font-size:10px;line-height:13px}.tn-fermer{width:22px;height:22px;font-size:13px;left:-10px;top:-10px}}",

    /* carte du cadeau */
    ".tn-voile{position:fixed;inset:0;z-index:450;background:rgba(7,11,20,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;transition:opacity .35s}",
    ".tn-voile.tn-vu{opacity:1}",
    ".tn-voile[hidden]{display:none}",
    ".tn-carte{position:relative;overflow-x:hidden;overflow-y:auto;max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);width:100%;max-width:420px;border-radius:24px;padding:34px 26px 22px;color:#fff;text-align:center;background:radial-gradient(120% 90% at 80% 0%,#2563EB 0%,#16265c 45%,#0B1226 80%);border:2px solid rgba(245,185,66,.85);box-shadow:0 30px 90px rgba(0,0,0,.55),0 0 0 6px rgba(245,185,66,.12);transform:scale(.6) translateY(30px);transition:transform .6s cubic-bezier(.2,1.5,.4,1);font-family:" + POLICE + "}",
    ".tn-vu .tn-carte{transform:none}",
    ".tn-fond{position:absolute;left:0;top:0;right:0;height:100%;min-height:420px;overflow:hidden;border-radius:22px;pointer-events:none}",
    ".tn-rayons{position:absolute;left:50%;top:180px;width:760px;height:760px;margin:-380px 0 0 -380px;background:repeating-conic-gradient(from 0deg,rgba(255,226,140,.16) 0 9deg,transparent 9deg 24deg);border-radius:50%;animation:tn-tourne 26s linear infinite;pointer-events:none;-webkit-mask:radial-gradient(circle,#000 20%,transparent 62%);mask:radial-gradient(circle,#000 20%,transparent 62%)}",
    "@keyframes tn-tourne{to{transform:rotate(360deg)}}",
    ".tn-ruban{position:absolute;top:22px;right:-46px;width:180px;padding:5px 0;background:linear-gradient(90deg,#B91C1C,#EF4444,#B91C1C);transform:rotate(38deg);font:800 11px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;box-shadow:0 4px 12px rgba(0,0,0,.35)}",
    ".tn-contenu{position:relative;display:flex;flex-direction:column}",
    ".tn-sur{margin:0 0 4px;font:italic 700 24px/1.15 Georgia,'Times New Roman',serif;color:#FDE68A;text-shadow:0 2px 10px rgba(245,185,66,.45)}",
    "@media (max-width:420px){.tn-sur{font-size:21px}}",
    "@media (max-width:420px),(max-height:700px){.tn-carte{padding:24px 18px 16px}.tn-sur{font-size:19px;padding:0 30px}.tn-montant{font-size:50px}.tn-carte h2{font-size:17px}.tn-mot{padding:9px 12px;margin:8px auto 12px}.tn-mot p{font-size:12.5px;line-height:1.42;margin-bottom:6px}.tn-mot .tn-signe{font-size:13.5px}.tn-cd-titre{margin-bottom:5px;font-size:11px}.tn-cd{margin-bottom:10px;gap:6px}.tn-cd-b{min-width:46px;padding:5px 3px 4px}.tn-cd-b b{font-size:18px}.tn-cd-b small{font-size:9px;margin-top:3px}.tn-cta{padding:13px 16px}.tn-cond{margin-top:10px;font-size:11px}}",
    /* écran peu haut : le bouton passe juste après le petit mot, avant le compte à rebours */
    "@media (max-height:700px){.tn-cta{order:1;margin-bottom:12px}.tn-cd-titre,.tn-cd{order:2}.tn-cond,.tn-alerte{order:3}}",
    ".tn-carte h2{margin:6px 0 2px;color:#fff;font-size:22px;font-weight:800;letter-spacing:-.01em;line-height:1.15}",
    ".tn-montant{display:block;font-size:76px;font-weight:900;line-height:1;letter-spacing:-.03em;background:linear-gradient(100deg,#B7791F 0%,#FDE68A 25%,#F5B942 45%,#FFF7D1 55%,#D69E2E 75%,#B7791F 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:tn-brille 3.2s linear infinite;filter:drop-shadow(0 6px 18px rgba(245,185,66,.35))}",
    "@keyframes tn-brille{from{background-position:120% 0}to{background-position:-100% 0}}",
    ".tn-txt{margin:8px 0 16px;color:#CBD5E1;font-size:15px;line-height:1.45}",
    ".tn-mot{margin:10px auto 16px;max-width:340px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(253,230,138,.25);text-align:left}",
    ".tn-mot p{margin:0 0 8px;color:#E2E8F0;font-size:14px;line-height:1.5}",
    ".tn-mot b{color:#FDE68A}",
    ".tn-mot .tn-signe{margin:0;font:italic 600 15px/1.4 Georgia,'Times New Roman',serif;color:#FDE68A}",
    ".tn-mot .tn-signe span{font:600 12.5px/1.4 " + POLICE + ";color:#93A7C9;font-style:normal}",
    ".tn-txt b{color:#FDE68A}",
    /* compte à rebours */
    ".tn-cd-titre{margin:0 0 7px;font-size:12px;font-weight:700;color:#FDE68A;text-transform:uppercase;letter-spacing:.1em}",
    ".tn-cd{display:flex;justify-content:center;gap:8px;margin:0 auto 18px}",
    ".tn-cd-b{min-width:60px;padding:9px 4px 7px;border-radius:11px;background:rgba(255,255,255,.08);border:1px solid rgba(253,230,138,.45);overflow:hidden}",
    ".tn-cd-b b{display:inline-block;font:800 26px/1 " + POLICE + ";color:#fff;font-variant-numeric:tabular-nums}",
    ".tn-cd-b small{display:block;margin-top:5px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#93A7C9}",
    ".tn-tic{animation:tn-tic .38s cubic-bezier(.2,1.4,.4,1)}",
    "@keyframes tn-tic{from{transform:translateY(-55%);opacity:0}to{transform:none;opacity:1}}",
    "@media (max-width:380px){.tn-cd{gap:6px}.tn-cd-b{min-width:52px}.tn-cd-b b{font-size:22px}}",

    /* ticket de l'accueil, au-dessus ou en haut du simulateur */
    "#simulateur{position:relative}",
    ".tn-promo{position:relative;border-radius:16px;padding:16px 14px 13px;background:linear-gradient(135deg,#991B1B 0%,#DC2626 55%,#B91C1C 100%);color:#fff;text-align:center;box-shadow:0 14px 34px rgba(0,0,0,.32),inset 0 0 0 2px rgba(253,230,138,.6);font-family:" + POLICE + "}",
    ".tn-promo::before{content:'';position:absolute;left:10px;right:10px;top:-7px;height:13px;background:radial-gradient(circle at 9px 13px,#fff 8px,transparent 8.6px) 0 0/18px 13px repeat-x;filter:drop-shadow(0 -1px 0 rgba(15,23,42,.12))}",
    ".tn-promo-titre{margin:0;font-size:18px;font-weight:800;line-height:1.25}",
    ".tn-promo-titre b{color:#FDE68A}",
    ".tn-promo-sous{margin:3px 0 11px;font-size:13px;line-height:1.35;color:#FEE2E2}",
    ".tn-promo .tn-cd{margin:0}",
    ".tn-promo .tn-cd-b{min-width:56px;background:rgba(15,23,42,.38);border-color:rgba(253,230,138,.55)}",
    ".tn-promo .tn-cd-b b{font-size:23px}",
    ".tn-promo .tn-cd-b small{color:#FECACA}",
    ".tn-promo-flottant{position:absolute;left:0;right:0;bottom:calc(100% + 14px);padding:12px 12px 10px}",
    ".tn-promo-flottant .tn-promo-titre{font-size:16px}",
    ".tn-promo-flottant .tn-promo-sous{margin:1px 0 8px;font-size:12px}",
    ".tn-promo-flottant .tn-cd{gap:7px}",
    ".tn-promo-flottant .tn-cd-b{min-width:50px;padding:6px 4px 5px;border-radius:9px}",
    ".tn-promo-flottant .tn-cd-b b{font-size:20px}",
    ".tn-promo-flottant .tn-cd-b small{font-size:9px;margin-top:3px}",
    ".tn-promo-dedans{margin:4px 0 16px}",
    ".tn-sceau{position:absolute;top:-24px;right:-18px;z-index:2;width:80px;height:80px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#FFF3C4 0%,#F5B942 55%,#C9861A 100%);color:#7C2D12;box-shadow:0 10px 24px rgba(0,0,0,.35),inset 0 0 0 3px rgba(255,255,255,.55);transform:rotate(12deg);animation:tn-sceau 3.2s ease-in-out infinite;pointer-events:none;font-family:" + POLICE + "}",
    ".tn-sceau b{font-size:25px;line-height:1;font-weight:900;letter-spacing:-.02em}",
    ".tn-sceau small{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;margin-top:2px}",
    "@keyframes tn-sceau{0%,100%{transform:rotate(12deg) scale(1)}50%{transform:rotate(5deg) scale(1.07)}}",
    ".tn-badge-cd{font-variant-numeric:tabular-nums;color:#CBD5E1;font-weight:600}",
    ".tn-cta{display:block;margin:0 auto;max-width:320px;padding:15px 18px;border-radius:13px;background:#fff;color:#0F172A !important;font-weight:800;text-decoration:none !important;box-shadow:0 12px 30px rgba(0,0,0,.35);transition:transform .15s}",
    ".tn-cta:hover{transform:translateY(-2px)}",
    ".tn-cond{margin:14px 0 0;font-size:11.5px;line-height:1.45;color:#93A7C9}",
    ".tn-alerte{margin:10px 0 0;padding:6px 10px;border-radius:8px;background:#7F1D1D;color:#FECACA;font-size:12px;font-weight:700}",
    ".tn-x{position:absolute;top:12px;left:12px;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:700 18px/1 system-ui,sans-serif;cursor:pointer;z-index:2}",
    ".tn-x:focus-visible,.tn-cta:focus-visible{outline:3px solid #FDE68A;outline-offset:2px}",

    /* badge sur tout le site */
    ".tn-badge{position:fixed;left:12px;bottom:12px;z-index:150;display:inline-flex;align-items:center;gap:8px;border:2px solid #F5B942;border-radius:999px;padding:7px 14px 7px 8px;background:linear-gradient(180deg,#16265c,#0F172A);color:#fff;font:700 13.5px/1.2 " + POLICE + ";cursor:pointer;box-shadow:0 10px 26px rgba(15,23,42,.35);transform:translateY(120px);transition:transform .5s cubic-bezier(.2,1.4,.4,1)}",
    ".tn-badge.tn-vu{transform:none}",
    ".tn-badge svg{width:26px;height:26px;flex:0 0 auto}",
    ".tn-badge b{color:#FDE68A}",
    "@media (max-width:768px){.tn-badge{bottom:calc(80px + env(safe-area-inset-bottom));left:8px;font-size:13px}}",

    /* habit de Noël : fond de page, ciel du bandeau, nœuds sur les cartes, boutons rouge et or */
    ".tn-fond-page{position:fixed;inset:0;z-index:-1;pointer-events:none;background:" + FOND_NOEL + "}",
    ".tn-ciel{position:absolute;inset:0;z-index:0;pointer-events:none;border-radius:inherit;background:" + CIEL_NOEL + "}",
    ".tn-ciel::after{content:'';position:absolute;inset:0;background:" + svgUrl(ETOILES_B) + " 40px 20px/180px 130px;animation:tn-scintille 2.8s ease-in-out infinite alternate}",
    "@keyframes tn-scintille{from{opacity:.1}to{opacity:.7}}",
    ".veh-card,.card{position:relative}",
    ".tn-noeud{position:absolute;top:-13px;right:-7px;width:44px;height:38px;pointer-events:none;transform:rotate(14deg);filter:drop-shadow(0 2px 2px rgba(0,0,0,.2));z-index:2}",
    ".tn-peau{position:relative;isolation:isolate}",
    ".tn-peau::before{content:'';position:absolute;inset:0;border-radius:inherit;z-index:-1;pointer-events:none;background:linear-gradient(180deg,#E53935 0%,#B91C1C 100%);box-shadow:inset 0 0 0 2px rgba(253,230,138,.8),inset 0 -3px 0 rgba(0,0,0,.18);clip-path:inset(0 var(--tn-d,0px) 0 0)}",
    ".tn-peau:hover::before{background:linear-gradient(180deg,#EF4444 0%,#C81E1E 100%)}",
    /* mobile : bandeau rouge de l'offre, posé sur le bouton collant du bas */
    ".tn-bandeau{position:fixed;left:0;right:0;bottom:0;z-index:81;display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0;padding:8px 14px;border:0;border-radius:14px 14px 0 0;background:linear-gradient(90deg,#B91C1C,#DC2626 55%,#B91C1C);color:#fff;font:700 13px/1.2 " + POLICE + ";text-align:left;cursor:pointer;box-shadow:0 -6px 16px rgba(127,29,29,.3);-webkit-tap-highlight-color:transparent}",
    ".tn-bandeau .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".tn-bandeau b{color:#FDE68A}",
    ".tn-bandeau .cd{flex:0 0 auto;font-variant-numeric:tabular-nums;white-space:nowrap;background:rgba(0,0,0,.22);border-radius:7px;padding:4px 7px;font-weight:800}",
    /* bouton pour couper / relancer les animations */
    ".tn-pause{position:fixed;right:12px;bottom:12px;z-index:152;width:38px;height:38px;padding:0;border-radius:50%;border:1px solid #CBD5E1;background:rgba(255,255,255,.94);color:#0F172A;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 14px rgba(15,23,42,.18)}",
    ".tn-pause svg{width:16px;height:16px}",
    "body.no-scroll .tn-pause,body:has(.ea-bande) .tn-pause{display:none}",   // ni sur le menu ou la fenêtre du tarificateur, ni sur la bande « écran d'accueil »
    ".tn-pause:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}",
    "@media (max-width:768px){.tn-pause{right:8px;bottom:var(--tn-bas,calc(78px + env(safe-area-inset-bottom)))}}",
    "html.tn-calme .tn-lutin,html.tn-calme .tn-lutin *,html.tn-calme .tn-carte,html.tn-calme .tn-rayons,html.tn-calme .tn-montant,html.tn-calme .tn-badge,html.tn-calme .tn-sceau,html.tn-calme .tn-tic,html.tn-calme .tn-ciel::after,html.tn-calme .tn-lueur-a,html.tn-calme .tn-verre{animation:none !important;transition:none !important}",
    /* rideau : la page de Noël tirée par le lutin, comme un curseur avant/après */
    ".tn-rideau{position:fixed;top:0;bottom:0;left:0;width:4px;margin-left:-2px;z-index:149;pointer-events:none;background:linear-gradient(180deg,#FFF7D1,#F5B942 40%,#FDE68A);box-shadow:0 0 18px 5px rgba(245,185,66,.75),10px 0 26px rgba(15,23,42,.35)}",
    /* l'ancienne page, à droite de la ligne : juste un peu ternie (couleurs gardées), la page de Noël reste éclatante */
    ".tn-avant{position:fixed;inset:0;z-index:139;pointer-events:none;background:rgba(15,23,42,.04);-webkit-backdrop-filter:saturate(.55) brightness(.94);backdrop-filter:saturate(.55) brightness(.94)}",
    ".tn-avant.sans-filtre{background:rgba(100,116,139,.18)}",
    ".tn-corde{position:fixed;left:0;top:0;width:100px;height:3px;z-index:149;pointer-events:none;background:#92400E;border-radius:2px;transform-origin:0 50%}",

    "@media (prefers-reduced-motion:reduce){.tn-lutin,.tn-lutin *,.tn-carte,.tn-rayons,.tn-montant,.tn-badge,.tn-sceau,.tn-tic,.tn-ciel::after{animation:none !important;transition:none !important}.tn-lutin{transform:none}}"
  ];
  var css = regles.join("");
  // aperçu forcé : les règles du site qui coupent les animations (réglage de l'appareil) sont contrées
  if (forcerAnimations) {
    document.documentElement.classList.add("tn-force");
    regles.forEach(function (r) {
      var m = /^([^@{][^{]*)\{([^}]*)\}$/.exec(r);
      if (!m || !/animation:/.test(m[2])) return;
      var sel = m[1].split(",").map(function (x) { return "html.tn-force " + x.trim(); }).join(",");
      var decl = m[2].split(";").filter(function (d) { return /^\s*animation(-delay)?:/.test(d); }).map(function (d) { return d.replace(/\s*!important/, "") + " !important"; }).join(";");
      css += sel + "{" + decl + "}";
    });
    css += "html.tn-force .tn-lutin *,html.tn-force .tn-voile,html.tn-force .tn-carte,html.tn-force .tn-bulle,html.tn-force .tn-badge{transition-duration:.35s !important}";
  }
  if (calme) document.documentElement.classList.add("tn-calme");
  var style = el("style");
  style.textContent = css;
  document.head.appendChild(style);

  /* ------------------------------------------------------------------ neige */
  // Les éléments sur lesquels la neige tient (elle se dépose sur leur bord haut).
  var semerEtoiles = null;   // fourni par la neige : traînée d'étoiles quand le lutin vole
  var SEL_TAS = ".btn, .cta-btn, .cta-btn-modal, .veh-card, .card, .sim, .reassure-item, .steps li, .callout, .maillage, .tldr, .sticky-cta a, .quote, .hero-pill, .faq-cta a";
  function neige() {
    if (reduit) return;
    var c = el("canvas", "tn-neige");
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    var ctx = c.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, flocons = [], vent = 0, cibleVent = 0, souris = { x: -999, y: -999 };

    // Flocons pré-dessinés : un liseré gris très doux les rend visibles sur fond clair comme sur fond foncé.
    function dessinFlocon(r, cristal) {
      var s = document.createElement("canvas"), t = Math.ceil((r * 2 + 4) * dpr);
      s.width = s.height = t;
      var g = s.getContext("2d");
      g.scale(dpr, dpr);
      var cx = r + 2, cy = r + 2;
      if (!cristal) {
        g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.fillStyle = "rgba(71,85,105,.20)"; g.fill();
        var gr = g.createRadialGradient(cx - r * .25, cy - r * .25, 0, cx, cy, r * .9);
        gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "rgba(241,245,249,.95)");
        g.beginPath(); g.arc(cx, cy, r * .82, 0, 6.2832); g.fillStyle = gr; g.fill();
      } else {
        g.translate(cx, cy);
        [["rgba(71,85,105,.30)", r * .34 + .9], ["#ffffff", r * .2 + .5]].forEach(function (p) {
          g.strokeStyle = p[0]; g.lineWidth = p[1]; g.lineCap = "round";
          for (var i = 0; i < 6; i++) {
            g.save(); g.rotate(i * Math.PI / 3);
            g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * .95);
            g.moveTo(0, -r * .55); g.lineTo(-r * .28, -r * .78);
            g.moveTo(0, -r * .55); g.lineTo(r * .28, -r * .78);
            g.stroke(); g.restore();
          }
        });
      }
      return s;
    }
    var formes = [];
    [1.3, 1.8, 2.4, 3].forEach(function (r) { formes.push({ img: dessinFlocon(r, false), r: r }); });
    [4.5, 6].forEach(function (r) { formes.push({ img: dessinFlocon(r, true), r: r, cristal: true }); });

    function nouveau(y) {
      var proche = Math.random();
      var f = proche > .93 ? formes[4 + (Math.random() < .5 ? 0 : 1)] : formes[Math.floor(proche * 4.3) % 4];
      return {
        x: Math.random() * W, y: y == null ? Math.random() * H : y, f: f,
        prof: .35 + proche * .65,
        vy: 16 + proche * 46, amp: 6 + Math.random() * 18, freq: .4 + Math.random() * 1.1,
        ph: Math.random() * 6.28, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .9,
        a: .55 + proche * .45
      };
    }

    /* --- la neige qui tient : un profil de hauteurs (une colonne tous les 5 px) par élément.
       Chaque tas est dessiné dans un petit SVG posé sur le bord haut de l'élément, à l'intérieur de celui-ci :
       il défile avec la page sans aucun retard et passe naturellement sous les menus et fenêtres. */
    var tas = [], bouffees = [], etoiles = [], NS = "http://www.w3.org/2000/svg";
    semerEtoiles = function (x, y) {
      for (var i = 0; i < 2; i++) etoiles.push({ x: x + (Math.random() - .5) * 12, y: y + (Math.random() - .5) * 10, vx: (Math.random() - .5) * 40,
        vy: 8 + Math.random() * 30, r: 1.6 + Math.random() * 2.6, vie: .9 + Math.random() * .6, c: Math.random() < .55 ? "#FCD34D" : "#ffffff" });
    };
    function creerSvg(T) {
      var e = T.el, cs = getComputedStyle(e), bt = parseFloat(cs.borderTopWidth) || 0, bl = parseFloat(cs.borderLeftWidth) || 0, Hs = Math.ceil(T.max) + 2;
      if (cs.position === "static") e.style.position = "relative";   // sans effet sur la mise en page
      var g = document.createElementNS(NS, "svg");
      g.setAttribute("class", "tn-tas"); g.setAttribute("aria-hidden", "true"); g.setAttribute("focusable", "false");
      g.setAttribute("viewBox", "0 0 " + T.w + " " + Hs); g.setAttribute("preserveAspectRatio", "none");
      g.style.cssText = "left:" + (-bl) + "px;top:" + (-Hs - bt) + "px;width:" + T.w + "px;height:" + Hs + "px";
      var p1 = document.createElementNS(NS, "path"), p2 = document.createElementNS(NS, "path");
      p1.setAttribute("fill", "#fff");
      p2.setAttribute("fill", "none"); p2.setAttribute("stroke", "rgba(100,116,139,.55)"); p2.setAttribute("stroke-width", "1"); p2.setAttribute("vector-effect", "non-scaling-stroke");
      g.appendChild(p1); g.appendChild(p2);
      e.appendChild(g);
      T.svg = g; T.Hs = Hs; T.p1 = p1; T.p2 = p2; T.somme = 0; T.dessine = 0;
    }
    function dessinerTas(T) {
      var h = T.h, n = T.n, pas = T.w / n, Hs = T.Hs, d = "M0 " + Hs, l = "", trait = false;
      for (var m = 0; m <= n; m++) {
        var x = fx(m * pas), y = fx(Hs - h[m]);
        d += "L" + x + " " + y;
        // liseré seulement là où il y a de la neige (pas sur le bord nu de l'élément)
        var neige = h[m] > .3 || (m && h[m - 1] > .3) || (m < n && h[m + 1] > .3);
        if (neige) { l += (trait ? "L" : "M") + x + " " + y; trait = true; } else trait = false;
      }
      T.p1.setAttribute("d", d + "L" + fx(T.w) + " " + Hs + "Z");
      T.p2.setAttribute("d", l);
    }
    function listerTas() {
      var garde = [];
      [].forEach.call(document.querySelectorAll(SEL_TAS), function (e) {
        if (garde.length >= 60 || e.closest(".tn-lutin, .tn-voile, .tn-badge, .msheet, .nav, .modal-overlay, .tn-promo") || (leBandeau && e.closest(".sticky-cta"))) return;
        var w = e.offsetWidth;
        if (w < 40) return;
        var n = Math.max(6, Math.round(w / 5)), ancien = null;
        tas.forEach(function (t) { if (t.el === e && t.n === n) ancien = t; });
        if (ancien) { garde.push(ancien); return; }
        var cs = getComputedStyle(e);
        if (cs.overflowX !== "visible" || cs.overflowY !== "visible") return;   // le tas serait coupé
        var rayon = parseFloat(cs.borderTopLeftRadius) || 0;
        var marge = Math.min(rayon * .75, w * .2), max = Math.min(16, 6 + w / 35);
        var cap = new Float32Array(n + 1);
        for (var m = 0; m <= n; m++) {
          var x = m / n * w;
          if (x < marge || x > w - marge) continue;
          cap[m] = max * Math.pow(Math.sin(Math.PI * (x - marge) / (w - 2 * marge)), .4);
        }
        var T = { el: e, n: n, w: w, h: new Float32Array(n + 1), cap: cap, max: max, r: null };
        creerSvg(T);
        garde.push(T);
      });
      tas.forEach(function (t) { if (garde.indexOf(t) < 0 && t.svg) t.svg.remove(); });
      tas = garde;
    }
    function deposer(T, k, rr) {
      var a = rr * .6, l = Math.max(2, Math.round(rr * 1.4));
      for (var q = -l; q <= l; q++) { var m = k + q; if (m >= 0 && m <= T.n) T.h[m] += a * (1 - Math.abs(q) / (l + 1)); }
    }
    function balayer(x, y, vx) {
      tas.forEach(function (T) {
        var r = T.r;
        if (!r || x < r.left - 6 || x > r.right + 6 || y < r.top - T.max - 18 || y > r.top + 14) return;
        var pas = r.width / T.n, k = Math.round((x - r.left) / pas), l = Math.ceil(16 / pas), total = 0;
        for (var q = -l; q <= l; q++) {
          var m = k + q;
          if (m < 0 || m > T.n) continue;
          var enleve = T.h[m] * .88; T.h[m] -= enleve; total += enleve;
        }
        if (total > .5) { dessinerTas(T); T.dessine = performance.now(); }
        var nb = Math.min(12, Math.round(total * pas / 5));
        for (var b = 0; b < nb; b++) bouffees.push({ x: x + (Math.random() - .5) * 24, y: r.top - Math.random() * 7,
          vx: vx * .35 + (Math.random() - .5) * 130, vy: -50 - Math.random() * 130, r: 1 + Math.random() * 2.2, vie: .6 + Math.random() * .5 });
      });
    }

    function taille() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(W * H / (mobile ? 15000 : 9500), mobile ? 70 : 170));
      while (flocons.length < n) flocons.push(nouveau());
      flocons.length = n;
      listerTas();
    }
    taille();
    var tAttente;
    window.addEventListener("resize", function () { clearTimeout(tAttente); tAttente = setTimeout(taille, 150); }, { passive: true });
    var px = null;
    function suivrePointeur(e) {
      if (e.pointerType === "mouse") { souris.x = e.clientX; souris.y = e.clientY; }
      var vx = px === null ? 0 : (e.clientX - px) * 30;
      px = e.clientX;
      balayer(e.clientX, e.clientY, vx);
    }
    window.addEventListener("pointermove", suivrePointeur, { passive: true });
    window.addEventListener("pointerdown", suivrePointeur, { passive: true });
    setTimeout(listerTas, 2500);   // après l'insertion du ticket de l'accueil et le rendu final

    var der = 0, actif = true, t = 0, image0 = 0;
    function image(now) {
      if (!actif) return;
      var dt = Math.min(.05, der ? (now - der) / 1000 : .016);
      der = now; t += dt; image0++;
      if (Math.random() < dt * .25) cibleVent = (Math.random() - .45) * 38;   // rafales douces
      vent += (cibleVent - vent) * dt * .6;
      ctx.clearRect(0, 0, W, H);

      // éléments enneigés visibles à l'écran : les flocons s'y déposent et leur tas grandit
      var visibles = [];
      for (var j = 0; j < tas.length; j++) {
        var T = tas[j], r = T.el.getBoundingClientRect();
        if (!r.width || r.top < -10 || r.top > H + 10) { T.r = null; continue; }
        T.r = r;
        visibles.push(T);
      }

      for (var i = 0; i < flocons.length; i++) {
        var p = flocons[i];
        p.y += p.vy * dt;
        p.x += (vent * p.prof + Math.sin(t * p.freq + p.ph) * p.amp * .9) * dt;
        var dx = p.x - souris.x, dy = p.y - souris.y, d2 = dx * dx + dy * dy;
        if (d2 < 6400) { var d = Math.sqrt(d2) || 1, k = (80 - d) / 80 * 140 * dt; p.x += dx / d * k; p.y += dy / d * k * .4; }
        if (p.y > H + 12) { flocons[i] = nouveau(-12); continue; }
        if (p.x > W + 12) p.x = -12; else if (p.x < -12) p.x = W + 12;
        // un flocon proche qui touche le haut d'un bouton ou d'une carte s'y dépose
        if (p.prof > .45) {
          var pose = false;
          for (j = 0; j < visibles.length; j++) {
            var V = visibles[j], rv = V.r;
            if (p.x < rv.left || p.x > rv.right) continue;
            var kk = (p.x - rv.left) / rv.width * V.n | 0, haut = rv.top - V.h[kk];
            if (V.cap[kk] > 0 && p.y >= haut && p.y - p.vy * dt * 1.5 <= haut + 2) { deposer(V, kk, p.f.r); pose = true; break; }
          }
          if (pose) { flocons[i] = nouveau(-12); continue; }
        }
        ctx.globalAlpha = p.a;
        if (p.f.cristal) {
          p.rot += p.vr * dt;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.drawImage(p.f.img, -(p.f.r + 2), -(p.f.r + 2), p.f.r * 2 + 4, p.f.r * 2 + 4);
          ctx.restore();
        } else {
          ctx.drawImage(p.f.img, p.x - p.f.r - 2, p.y - p.f.r - 2, p.f.r * 2 + 4, p.f.r * 2 + 4);
        }
      }
      ctx.globalAlpha = 1;

      // tas de neige : croissance douce, lissage, plafond en dôme ; le dessin (SVG dans l'élément) suit toutes les 120 ms
      for (j = 0; j < visibles.length; j++) {
        var Tv = visibles[j], h = Tv.h, n = Tv.n, cap = Tv.cap;
        h[(Math.random() * (n + 1)) | 0] += .35 * (dt * 60);
        for (var m = 1; m < n; m++) h[m] = h[m] * .92 + (h[m - 1] + h[m + 1]) * .04;
        var somme = 0;
        for (m = 0; m <= n; m++) { if (h[m] > cap[m]) h[m] = cap[m]; somme += h[m]; }
        if (Math.abs(somme - Tv.somme) > .05 && now - Tv.dessine > 120) { dessinerTas(Tv); Tv.dessine = now; Tv.somme = somme; }
      }

      // neige balayée par la souris
      if (bouffees.length) {
        ctx.fillStyle = "#fff";
        for (i = bouffees.length - 1; i >= 0; i--) {
          var b = bouffees[i];
          b.vie -= dt;
          if (b.vie <= 0) { bouffees.splice(i, 1); continue; }
          b.vy += 520 * dt; b.vx *= (1 - 2 * dt);
          b.x += b.vx * dt; b.y += b.vy * dt;
          ctx.globalAlpha = Math.min(1, b.vie * 2);
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      // traînée d'étoiles du lutin volant
      for (i = etoiles.length - 1; i >= 0; i--) {
        var st = etoiles[i];
        st.vie -= dt;
        if (st.vie <= 0) { etoiles.splice(i, 1); continue; }
        st.x += st.vx * dt; st.y += st.vy * dt;
        var rs = st.r * Math.min(1, st.vie + .2);
        ctx.globalAlpha = Math.min(1, st.vie);
        ctx.fillStyle = st.c; ctx.strokeStyle = "rgba(180,83,9,.35)"; ctx.lineWidth = .6;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y - rs * 2); ctx.lineTo(st.x + rs * .5, st.y - rs * .5); ctx.lineTo(st.x + rs * 2, st.y); ctx.lineTo(st.x + rs * .5, st.y + rs * .5);
        ctx.lineTo(st.x, st.y + rs * 2); ctx.lineTo(st.x - rs * .5, st.y + rs * .5); ctx.lineTo(st.x - rs * 2, st.y); ctx.lineTo(st.x - rs * .5, st.y - rs * .5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(image);
    }
    document.addEventListener("visibilitychange", function () {
      actif = !document.hidden;
      if (actif) { der = 0; requestAnimationFrame(image); }
    });
    requestAnimationFrame(image);
  }

  /* ------------------------------------------------- neige sous l'en-tête et bonnet */
  function decor() {
    var tete = document.querySelector(".site-header");
    if (tete) {
      var bosses = "M0 0H1200V5";
      for (var x = 1200; x > 0; x -= 40) {
        var h = 6 + ((x * 7919) % 9), g = ((x * 104729) % 13) === 0 ? 7 : 0;   // relief stable, quelques gouttes
        bosses += "C" + (x - 10) + " " + (h + 4) + " " + (x - 30) + " " + (h + 4) + " " + (x - 40) + " 5";
        if (g) bosses += "L" + (x - 36) + " 5 Q" + (x - 33) + " " + (14 + g / 2) + " " + (x - 30) + " 5";
      }
      bosses += "V0Z";
      var cap = el("div", "tn-cap", '<svg viewBox="0 0 1200 16" preserveAspectRatio="none" aria-hidden="true"><path d="' + bosses + '" fill="#fff"/></svg>');
      tete.appendChild(cap);
      guirlande(tete);
    }
    var logo = document.querySelector(".site-header .logo");
    if (logo) {
      logo.insertAdjacentHTML("beforeend",
        '<svg class="tn-bonnet" viewBox="0 0 64 56" aria-hidden="true">' +
        '<path d="M9 40 C14 22 26 8 42 6 C50 5 57 10 58 18 C52 13 45 13 41 18 C38 24 41 33 44 40 Z" fill="#DC2626"/>' +
        '<path d="M41 18 C38 24 41 33 44 40 L37 40 C34 31 35 22 41 18 Z" fill="#B91C1C" opacity=".55"/>' +
        '<rect x="5" y="36" width="44" height="12" rx="6" fill="#fff" stroke="#E2E8F0"/>' +
        '<circle cx="58" cy="19" r="6" fill="#fff" stroke="#E2E8F0"/></svg>');
    }
  }

  function guirlande(tete) {
    var g = el("div", "tn-guirlande");
    g.setAttribute("aria-hidden", "true");
    tete.appendChild(g);
    var couleurs = ["#EF4444", "#F5B942", "#22C55E", "#60A5FA", "#F472B6"];
    var largeur = 0;
    function dessiner() {
      var W = tete.clientWidth;
      if (W === largeur) return;
      largeur = W;
      var pas = W < 600 ? 40 : 54, n = Math.ceil(W / pas) + 1, fil = "M0 1", ampoules = "";
      for (var i = 0; i < n; i++) {
        var x0 = i * pas, mx = x0 + pas / 2, c = couleurs[i % couleurs.length];
        fil += " Q" + mx + " 11 " + (x0 + pas) + " 1";
        // point bas de chaque arc : y = 6 en son milieu (la guirlande reste dans la marge sous l'en-tête)
        ampoules += '<g class="a' + (i % 3) + '" transform="translate(' + mx + ' 5)">' +
          '<circle class="tn-lueur-a" cy="9.5" r="7.5" fill="' + c + '"/>' +
          '<rect x="-2.1" y="0" width="4.2" height="3.8" rx="1" fill="#475569"/>' +
          '<ellipse class="tn-verre" cy="9" rx="3.3" ry="5.2" fill="' + c + '"/>' +
          '<ellipse cx="-1.1" cy="7.4" rx=".9" ry="1.9" fill="#fff" opacity=".65"/></g>';
      }
      g.innerHTML = '<svg width="' + W + '" height="21" viewBox="0 0 ' + W + ' 21"><path d="' + fil + '" fill="none" stroke="#1E293B" stroke-width="1.6"/>' + ampoules + '</svg>';
    }
    dessiner();
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(dessiner, 200); }, { passive: true });
  }

  /* ------------------------------------------------------------------ habit de Noël */
  var peaux = [], noeuds = [];
  function habiller() {
    var fond = el("div", "tn-fond-page");
    fond.setAttribute("aria-hidden", "true");
    document.body.appendChild(fond);
    var hero = document.querySelector(".hero");
    if (hero) { var ciel = el("div", "tn-ciel"); ciel.setAttribute("aria-hidden", "true"); hero.insertBefore(ciel, hero.firstChild); }
    [].forEach.call(document.querySelectorAll(".veh-card, .card"), function (c) {
      if (c.closest(".tn-voile, .msheet, .nav")) return;
      c.insertAdjacentHTML("beforeend", NOEUD);
      noeuds.push(c.lastElementChild);
    });
    // boutons foncés seulement : ils passent au rouge et or (couche sous le texte, sans toucher à la mise en page)
    [].forEach.call(document.querySelectorAll(".btn, .cta-btn, .cta-btn-modal, .sticky-cta a"), function (b) {
      if (b.closest(".tn-voile, .tn-lutin, .msheet, .nav")) return;
      var cs = getComputedStyle(b), m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(cs.backgroundColor);
      if (!m || (m[4] !== undefined && +m[4] < .5) || /absolute|fixed|sticky/.test(cs.position)) return;
      if ((.299 * m[1] + .587 * m[2] + .114 * m[3]) / 255 > .4) return;
      b.classList.add("tn-peau");
      peaux.push(b);
    });
  }

  // Le rideau : à la première page de la visite, le lutin traverse l'écran en tirant la page de Noël.
  // Tout ce qui est « Noël » n'est visible qu'à gauche de la ligne dorée (clip-path : aucun décalage).
  var R = null;
  function preparerRideau() {
    var calques = [].slice.call(document.querySelectorAll(".tn-fond-page, .tn-ciel, .tn-cap, .tn-guirlande, .tn-bonnet, .tn-promo, .tn-sceau, .tn-neige, .tn-bandeau, .tn-tas")).concat(noeuds);
    var ligne = el("div", "tn-rideau"), corde = el("div", "tn-corde");
    var avant = el("div", "tn-avant");
    var filtre = window.CSS && CSS.supports && (CSS.supports("backdrop-filter", "saturate(.5)") || CSS.supports("-webkit-backdrop-filter", "saturate(.5)"));
    if (!filtre) avant.classList.add("sans-filtre");
    [ligne, corde, avant].forEach(function (e) { e.setAttribute("aria-hidden", "true"); document.body.appendChild(e); });
    R = { fini: false, calques: calques, ligne: ligne, corde: corde, avant: avant, prix: [] };
    // accueil : les prix des fêtes (simulateur, tableau) apparaissent quand la ligne dorée les traverse.
    // Le <head> de la page pose promo-rideau s'il prévoit le rideau ; sinon les prix des fêtes sont déjà affichés.
    var racine = document.documentElement;
    if (racine.classList.contains("promo-rideau")) {
      racine.classList.remove("promo-rideau");
      racine.classList.add("promo-passage");
      R.prix = [].slice.call(document.querySelectorAll("#simulateur, .px"));
    }
    ecrire(CLE + "-rideau", "1", true);   // vu pour cette visite dès qu'il commence (l'accueil le rejoue quand même)
    avancerRideau(-20);
  }
  function avancerRideau(X, ax, ay) {
    if (!R || R.fini) return;
    function reste(r) { return fx(Math.max(0, Math.min(r.width, r.right - X))); }
    R.calques.forEach(function (c) { c.style.clipPath = "inset(0 " + reste(c.getBoundingClientRect()) + "px 0 0)"; });
    peaux.forEach(function (b) { b.style.setProperty("--tn-d", reste(b.getBoundingClientRect()) + "px"); });
    R.ligne.style.transform = "translateX(" + fx(X) + "px)";
    if (R.prix.length) R.prix = R.prix.filter(function (e) {
      var r = e.getBoundingClientRect();
      if (X < r.left + r.width / 2) return true;
      revelerPrix(e);
      return false;
    });
    R.avant.style.clipPath = "inset(0 0 0 " + fx(Math.max(0, X)) + "px)";
    if (ax != null) R.corde.style.transform = "translate(" + fx(X) + "px," + fx(ay) + "px) scaleX(" + fx(Math.max(0, ax - X) / 100) + ")";
  }
  function revelerPrix(e) {
    e.classList.add("promo-on", "promo-pop");
    setTimeout(function () { e.classList.remove("promo-pop"); }, 800);
    if (e.id === "simulateur") document.dispatchEvent(new Event("tn-promo"));
  }
  function finirRideau() {
    if (!R || R.fini) return;
    R.fini = true;
    if (document.documentElement.classList.contains("promo-passage")) {   // prix pas encore traversés : on les montre
      R.prix.forEach(revelerPrix); R.prix = [];
      document.documentElement.classList.remove("promo-passage");
      document.documentElement.classList.add("promo-fetes");
      document.dispatchEvent(new Event("tn-promo"));
    }
    R.calques.forEach(function (c) { c.style.clipPath = ""; });
    peaux.forEach(function (b) { b.style.removeProperty("--tn-d"); });
    R.ligne.remove(); R.corde.remove(); R.avant.remove();
    suivre("noel_rideau_vu");
  }

  /* ------------------------------------------------------------------ confettis et poudreuse */
  function confettis(x, y, n, poudreuse) {
    if (reduit) return;
    var c = el("canvas", "tn-fx");
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    var ctx = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var couleurs = poudreuse ? ["#ffffff", "#F1F5F9", "#E2E8F0"] : ["#F5B942", "#FDE68A", "#DC2626", "#16A34A", "#ffffff", "#60A5FA"];
    var parts = [];
    for (var i = 0; i < n; i++) {
      var ang = -Math.PI / 2 + (Math.random() - .5) * (poudreuse ? 3 : 2.2), v = poudreuse ? 70 + Math.random() * 190 : 260 + Math.random() * 520;
      parts.push({ x: x + (poudreuse ? (Math.random() - .5) * 120 : 0), y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v,
        r: poudreuse ? 1.5 + Math.random() * 2.5 : 3 + Math.random() * 5,
        rot: Math.random() * 6.28, vr: (Math.random() - .5) * 14, c: couleurs[i % couleurs.length],
        f: poudreuse ? "o" : (Math.random() < .25 ? "e" : (Math.random() < .5 ? "r" : "o")),
        vie: poudreuse ? .6 + Math.random() * .5 : 1.6 + Math.random() * 1.2 });
    }
    var der = 0;
    function etoile(r) {
      ctx.beginPath();
      for (var k = 0; k < 10; k++) { var a = k * Math.PI / 5, rr = k % 2 ? r * .45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
    }
    function image(now) {
      var dt = Math.min(.04, der ? (now - der) / 1000 : .016); der = now;
      ctx.clearRect(0, 0, W, H);
      var vivants = 0;
      parts.forEach(function (p) {
        p.vie -= dt; if (p.vie <= 0) return; vivants++;
        p.vy += 620 * dt; p.vx *= (1 - 1.4 * dt); p.vy *= (1 - .9 * dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        ctx.save(); ctx.globalAlpha = Math.min(1, p.vie * 1.5); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (poudreuse) { ctx.strokeStyle = "rgba(100,116,139,.35)"; ctx.lineWidth = .8; }
        if (p.f === "e") etoile(p.r * 1.3);
        else if (p.f === "r") ctx.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9);
        else { ctx.beginPath(); ctx.arc(0, 0, p.r * .7, 0, 6.2832); ctx.fill(); if (poudreuse) ctx.stroke(); }
        ctx.restore();
      });
      if (vivants) requestAnimationFrame(image); else c.remove();
    }
    requestAnimationFrame(image);
  }

  /* ------------------------------------------------------------------ dessins : lutin, cadeau, véhicules */
  // Toutes les coordonnées sont dans un dessin de 250 × 150, sol à y = 140, véhicule tourné vers la droite.
  function fx(n) { return Math.round(n * 10) / 10; }
  function roue(cx, cy, r, crampons) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#1F2937"/>' +
      (crampons ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + fx(r - 2) + '" fill="none" stroke="#111827" stroke-width="4" stroke-dasharray="5 4"/>' : '') +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + fx(r * .58) + '" fill="#CBD5E1"/>' +
      '<g class="tn-roue"><path d="M' + fx(cx - r * .5) + ' ' + cy + 'H' + fx(cx + r * .5) + 'M' + cx + ' ' + fx(cy - r * .5) + 'V' + fx(cy + r * .5) + '" stroke="#64748B" stroke-width="' + fx(r * .14) + '" stroke-linecap="round"/>' +
      '<circle cx="' + cx + '" cy="' + fx(cy - r * .36) + '" r="' + fx(r * .1) + '" fill="#fff"/><circle cx="' + cx + '" cy="' + fx(cy + r * .36) + '" r="' + fx(r * .1) + '" fill="#fff"/></g>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + fx(r * .18) + '" fill="#94A3B8"/>';
  }
  function phare(x, y) {
    return '<path class="tn-faisceau" d="M' + (x + 3) + ' ' + (y - 2) + ' L' + (x + 40) + ' ' + (y - 13) + ' L' + (x + 40) + ' ' + (y + 15) + ' L' + (x + 3) + ' ' + (y + 3) + ' Z" fill="url(#tn-faisceau)"/>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="3.5" ry="4.2" fill="#FDE68A" stroke="#F59E0B"/>';
  }
  function neigeToit(x1, x2, y) {
    var d = "M" + x1 + " " + (y + 2), n = Math.max(2, Math.round((x2 - x1) / 18)), pas = (x2 - x1) / n;
    for (var i = 0; i < n; i++) d += " Q" + fx(x1 + pas * (i + .5)) + " " + (y - 7 - (i % 2) * 2) + " " + fx(x1 + pas * (i + 1)) + " " + (y + (i === n - 1 ? 2 : -1));
    return '<path d="' + d + ' Z" fill="#fff" stroke="#E2E8F0" stroke-width=".8"/>';
  }
  function sapin(x, y, k) {   // petit sapin, pied en (x, y)
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M0 0 L-12 0 L-4 -12 L-10 -12 L0 -30 L10 -12 L4 -12 L12 0 Z" fill="#15803D"/><circle cy="-31" r="2.2" fill="#F59E0B"/><circle cx="-4" cy="-8" r="1.4" fill="#EF4444"/><circle cx="5" cy="-15" r="1.4" fill="#60A5FA"/></g>';
  }
  function cadeau(x, y, w, h) {
    var cx = x + w / 2, lh = Math.max(7, h * .3), ly = y - lh * .7, rw = Math.max(5, w * .16), k = w / 60;
    return '<g class="tn-cadeau">' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="url(#tn-boite)"/>' +
      '<rect x="' + fx(cx - rw / 2) + '" y="' + y + '" width="' + fx(rw) + '" height="' + h + '" fill="#F5B942"/>' +
      '<rect x="' + fx(cx - rw / 2) + '" y="' + y + '" width="' + fx(rw * .3) + '" height="' + h + '" fill="#FDE68A" opacity=".7"/>' +
      '<g class="tn-couvercle">' +
      '<rect x="' + (x - 4) + '" y="' + fx(ly) + '" width="' + (w + 8) + '" height="' + fx(lh) + '" rx="3" fill="#EF4444" stroke="#B91C1C" stroke-width="1"/>' +
      '<rect x="' + fx(cx - rw / 2) + '" y="' + fx(ly) + '" width="' + fx(rw) + '" height="' + fx(lh) + '" fill="#F5B942"/>' +
      '<g transform="translate(' + fx(cx) + ' ' + fx(ly) + ') scale(' + fx(k * 100) / 100 + ')">' +
      '<path d="M0 0 C-12 -18 -26 -12 -16 -2 C-12 2 -6 1 0 0 Z" fill="#F5B942" stroke="#D69E2E" stroke-width="1.2"/>' +
      '<path d="M0 0 C12 -18 26 -12 16 -2 C12 2 6 1 0 0 Z" fill="#F5B942" stroke="#D69E2E" stroke-width="1.2"/>' +
      '<circle r="4.4" fill="#FDE68A" stroke="#D69E2E" stroke-width="1.2"/></g>' +
      '</g></g>';
  }
  // Le lutin, tête centrée en (0, 0), tourné vers la droite. jambes : [genou, pied] s'il est assis à découvert.
  function elfe(jambes) {
    var s = '';
    if (jambes) {
      var g = jambes[0], p = jambes[1];
      s += '<path d="M-3 40 L' + g[0] + ' ' + g[1] + '" stroke="url(#tn-rayures)" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M' + g[0] + ' ' + g[1] + ' L' + p[0] + ' ' + p[1] + '" stroke="url(#tn-rayures)" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M' + (p[0] - 5) + ' ' + (p[1] - 1) + 'h9c6 0 8-3 11-6 2 2 2 5-1 7-3 3-7 4-11 4h-9z" fill="#15803D"/>';
    }
    s += '<path d="M-15 44 L-12 17 Q0 10 12 17 L15 44 Z" fill="#16A34A"/>' +
      '<path d="M-11 16 Q0 25 11 16 L9 21.5 Q0 29 -9 21.5 Z" fill="#DC2626"/>' +
      '<rect x="-15" y="34" width="30" height="5" rx="1.5" fill="#1F2937"/><rect x="-3.5" y="33" width="7" height="7" rx="1.2" fill="none" stroke="#F5B942" stroke-width="1.8"/>' +
      '<g class="tn-tete-g">' +
      '<path d="M-12 -3 L-27 -11 L-13 7 Z" fill="#F4C09A"/><path d="M-14 -2 L-22 -7 L-14 4 Z" fill="#F9A8A8" opacity=".7"/>' +
      '<circle class="tn-visage" r="14.5" fill="#F8D1AC"/>' +
      '<path d="M-13 -5 Q-15 5 -9 10 Q-11 2 -7 -3 Z" fill="#C2410C"/>' +
      '<ellipse cx="3.5" cy="-2.5" rx="3.6" ry="4.3" fill="#fff"/><ellipse cx="11.5" cy="-3" rx="3.2" ry="4" fill="#fff"/>' +
      '<g class="tn-pupilles"><circle cx="4.3" cy="-2.2" r="2.1" fill="#1F2937"/><circle cx="12.2" cy="-2.6" r="1.9" fill="#1F2937"/><circle cx="5" cy="-3.1" r=".7" fill="#fff"/><circle cx="12.8" cy="-3.4" r=".6" fill="#fff"/></g>' +
      '<g class="tn-paupieres"><ellipse cx="3.5" cy="-2.5" rx="4" ry="4.7" fill="#F8D1AC"/><ellipse cx="11.5" cy="-3" rx="3.6" ry="4.4" fill="#F8D1AC"/><path d="M-.3 .4 Q3.5 2.4 7.3 .4 M8.2 -.2 Q11.5 1.8 14.8 -.2" stroke="#7C2D12" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>' +
      '<circle cx="14" cy="6" r="3.4" fill="#FCA5A5" opacity=".7"/><circle cx="-3" cy="7" r="3" fill="#FCA5A5" opacity=".5"/>' +
      '<circle cx="16.5" cy="2" r="2.4" fill="#F4A58A"/>' +
      '<path class="tn-sourire" d="M4 8 Q9.5 12.5 15 8" fill="none" stroke="#7C2D12" stroke-width="1.6" stroke-linecap="round"/>' +
      '<ellipse class="tn-rire" cx="9.5" cy="9.5" rx="3.6" ry="2.8" fill="#7C2D12"/>' +
      '<path d="M-17 -10 C-20 -22 -24 -30 -31 -32 C-15 -35 4 -25 18 -10 Z" fill="#DC2626"/>' +
      '<path d="M-26 -31.5 C-12 -31 2 -22 14 -10 L4 -10 C-5 -20 -14 -27 -26 -31.5 Z" fill="#B91C1C" opacity=".45"/>' +
      '<rect x="-19" y="-14" width="38" height="8" rx="4" fill="#fff" stroke="#E2E8F0"/>' +
      '<g transform="translate(-27 -31)"><g class="tn-pompon"><circle cx="-5" cy="-1.5" r="6" fill="#fff" stroke="#E2E8F0"/></g></g>' +
      '</g>';
    return s;
  }
  function brasDessin(l) {
    var L = fx(16 * (l || 1));
    return '<path d="M0 0 L' + L + ' 0" stroke="#16A34A" stroke-width="7.5" stroke-linecap="round"/>' +
      '<circle cx="' + fx(L + 3) + '" cy="0" r="4.6" fill="#F8D1AC"/><rect x="' + fx(L + 5) + '" y="-1.6" width="5.5" height="3.2" rx="1.6" fill="#F8D1AC"/>';
  }
  var ZZZ = '<g class="tn-zzz" fill="#1D4ED8" font-weight="800" font-family="system-ui,sans-serif"><text x="14" y="-26" font-size="9">z</text><text x="21" y="-35" font-size="11">z</text><text x="29" y="-46" font-size="13">Z</text></g>';

  // Chaque véhicule : des « parties » (calques arrière, carrosserie, vitres, avant, roues), la place du
  // lutin, de son bras, du cadeau, et les points d'effets (halo, fumée, neige soulevée, bulle).
  var VEHICULES = {
    voiture: function (o) {
      o = o || {};
      var corps = '<path d="M18 120 L18 108 Q18 99 30 98 L150 97 Q196 98 214 104 Q226 108 226 117 L226 122 Q226 128 220 128 L195 128 A21 21 0 0 0 153 128 L81 128 A21 21 0 0 0 39 128 L24 128 Q18 128 18 120 Z" fill="' + (o.teinte || "#DC2626") + '"/>' +
        '<path d="M32 101.5 L146 100.5" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M22 112 H222" stroke="#F5B942" stroke-width="2"/>' +
        '<path d="M104 100 V122 M146 100 V116" stroke="#7F1D1D" stroke-opacity=".6" stroke-width="1.2" fill="none"/><rect x="132" y="105" width="9" height="2.6" rx="1.3" fill="#7F1D1D"/>' +
        '<rect x="17" y="103" width="4" height="7" rx="1.5" fill="#F87171"/>' +
        '<path d="M158 99.5 Q168 94 182 97 Q200 99.5 212 104 Q196 102 180 101 Q168 100.5 158 99.5 Z" fill="#fff" stroke="#E2E8F0" stroke-width=".8"/>' +
        '<ellipse cx="141" cy="90" rx="2.6" ry="8" transform="rotate(-18 141 90)" fill="none" stroke="#1F2937" stroke-width="2.6"/><path d="M141 94 L149 100" stroke="#1F2937" stroke-width="2"/>';
      var arriere = '<path d="M94 99 L96 76 Q98 70 105 72 L108 99 Z" fill="#7F1D1D"/>' + (o.sapin ? sapin(58, 100, 1.1) : '');
      return {
        parts: [{
          arriere: arriere, corps: corps,
          vitre: '<path d="M138 98 L149 74 L155 75 L146 98 Z" fill="#DBEAFE" fill-opacity=".6" stroke="#94A3B8" stroke-width="1.2"/>',
          avant: phare(221, 109) + '<rect x="14" y="118" width="8" height="7" rx="2" fill="#94A3B8"/><rect x="222" y="118" width="8" height="7" rx="2" fill="#94A3B8"/>',
          roues: roue(60, 124, 16) + roue(174, 124, 16)
        }],
        elfe: { x: 120, y: 72, s: .9 }, bras: { x: 128.1, y: 90, repos: -8 },
        cadeau: o.sansCadeau ? null : { x: 34, y: 66, w: 46, h: 36, couche: "arriere" },
        halo: [57, 80, 44], fumee: [14, 123], poudre: [44, 139], ombre: [[60, 20], [174, 20], [120, 96]], bulle: [120, 42]
      };
    },
    utilitaire: function () {
      return {
        parts: [{
          corps: '<path fill-rule="evenodd" d="M14 122 L14 58 Q14 50 22 50 L170 50 Q182 50 188 58 L208 84 Q226 88 230 100 L230 122 Q230 128 224 128 L203 128 A21 21 0 0 0 161 128 L81 128 A21 21 0 0 0 39 128 L20 128 Q14 128 14 122 Z M156 56 L180 56 Q184 56 186 59 L206 92 L156 92 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>' +
            '<text x="28" y="90" font-family="' + POLICE + '" font-size="22" font-weight="900" font-style="italic" fill="#0F172A">TEMPO</text>' +
            '<text x="30" y="102" font-family="' + POLICE + '" font-size="8.5" font-weight="700" letter-spacing="3" fill="#B7791F">ASSURANCE</text>' +
            '<path d="M22 110 Q90 104 148 110" stroke="#F5B942" stroke-width="3" fill="none" stroke-linecap="round"/>' +
            '<circle cx="128" cy="76" r="9" fill="none" stroke="#15803D" stroke-width="4.5"/><circle cx="122" cy="70" r="1.6" fill="#EF4444"/><circle cx="135" cy="79" r="1.6" fill="#EF4444"/><path d="M124 85 L128 82 L132 85 L128 88 Z" fill="#DC2626"/>' +
            '<path d="M150 54 V122" stroke="#CBD5E1" stroke-width="1.2"/><rect x="160" y="98" width="10" height="2.6" rx="1.3" fill="#94A3B8"/>' +
            '<rect x="12" y="64" width="3" height="8" rx="1" fill="#F87171"/>' + neigeToit(16, 182, 50),
          vitre: '<path d="M156 56 L180 56 Q184 56 186 59 L206 92 L156 92 Z" fill="#DBEAFE" fill-opacity=".35"/><path d="M162 60 L172 60 L162 74 Z" fill="#fff" opacity=".5"/>',
          avant: phare(225, 104) + '<rect x="10" y="118" width="8" height="7" rx="2" fill="#94A3B8"/><rect x="226" y="118" width="8" height="7" rx="2" fill="#94A3B8"/>',
          roues: roue(60, 124, 16) + roue(182, 124, 16)
        }],
        elfe: { x: 182, y: 80, s: .8 }, bras: { x: 192, y: 90, repos: 0 }, cache: true,
        cadeau: { x: 66, y: 24, w: 46, h: 26, couche: "dessus" },
        halo: [89, 36, 40], fumee: [12, 125], poudre: [44, 139], ombre: [[60, 20], [182, 20], [122, 104]], bulle: [182, 56]
      };
    },
    campingcar: function () {
      return {
        parts: [{
          arriere: '<path d="M8 42 V118 M8 52 H13 M8 64 H13 M8 76 H13 M8 88 H13" stroke="#94A3B8" stroke-width="1.5"/>',
          corps: '<path fill-rule="evenodd" d="M12 122 L12 44 Q12 36 20 36 L196 36 Q210 36 210 48 L210 58 Q210 62 205 62 L202 62 L214 88 Q230 92 232 104 L232 122 Q232 128 226 128 L205 128 A21 21 0 0 0 163 128 L83 128 A21 21 0 0 0 41 128 L18 128 Q12 128 12 122 Z M160 64 L196 64 L210 94 L160 94 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>' +
            '<path d="M12 100 H231 V106 H12 Z" fill="#2563EB"/><path d="M12 108 H231 V111 H12 Z" fill="#F5B942"/>' +
            '<rect x="32" y="50" width="48" height="30" rx="5" fill="#FDE68A" stroke="#94A3B8" stroke-width="1.5"/>' + sapin(56, 78, .75) +
            '<rect x="96" y="48" width="28" height="70" rx="4" fill="none" stroke="#CBD5E1" stroke-width="1.5"/><rect x="102" y="54" width="16" height="18" rx="3" fill="#DBEAFE" stroke="#94A3B8"/><circle cx="120" cy="88" r="1.6" fill="#64748B"/>' +
            '<rect x="134" y="50" width="18" height="18" rx="3" fill="#FDE68A" stroke="#94A3B8" stroke-width="1.2"/>' +
            '<rect x="174" y="43" width="24" height="10" rx="3" fill="#DBEAFE" stroke="#94A3B8"/>' + neigeToit(14, 206, 36),
          vitre: '<path d="M160 64 L196 64 L210 94 L160 94 Z" fill="#DBEAFE" fill-opacity=".35"/><path d="M166 67 L176 67 L166 80 Z" fill="#fff" opacity=".5"/>',
          avant: phare(228, 107) + '<rect x="8" y="118" width="8" height="7" rx="2" fill="#94A3B8"/><rect x="228" y="118" width="8" height="7" rx="2" fill="#94A3B8"/>',
          roues: roue(62, 124, 16) + roue(184, 124, 16)
        }],
        elfe: { x: 184, y: 84, s: .74 }, bras: { x: 193, y: 93, repos: 0 }, cache: true,
        cadeau: { x: 44, y: 14, w: 40, h: 22, couche: "dessus" },
        halo: [64, 24, 36], fumee: [10, 125], poudre: [46, 139], ombre: [[62, 20], [184, 20], [122, 108]], bulle: [184, 62]
      };
    },
    camion: function () {
      return {
        parts: [{
          arriere: '<rect x="152" y="28" width="5" height="54" rx="2" fill="#9CA3AF"/>',
          corps: '<rect x="8" y="106" width="166" height="10" rx="2" fill="#374151"/>' +
            '<rect x="6" y="98" width="150" height="9" rx="2" fill="#B45309" stroke="#7C2D12" stroke-width="1.2"/>' +
            '<path d="M10 98 V80 M58 98 V80 M106 98 V80 M152 98 V80" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/><path d="M8 84 H154" stroke="#92400E" stroke-width="3"/>' +
            '<path fill-rule="evenodd" d="M158 108 L158 56 Q158 48 166 48 L204 48 Q212 48 216 56 L228 86 Q236 90 236 100 L236 122 Q236 128 230 128 L213 128 A19 19 0 0 0 179 128 L164 128 Q158 128 158 122 Z M166 56 L202 56 L216 90 L166 90 Z" fill="#1D4ED8"/>' +
            '<path d="M158 101 H236" stroke="#fff" stroke-width="3"/><path d="M158 106 H236" stroke="#F5B942" stroke-width="2"/>' +
            '<rect x="170" y="40" width="34" height="9" rx="2" fill="#F5B942"/><text x="187" y="47" text-anchor="middle" font-size="7" font-weight="900" font-family="system-ui,sans-serif" fill="#0F172A">TEMPO</text>' +
            '<rect x="4" y="100" width="3" height="7" rx="1" fill="#F87171"/>',
          vitre: '<path d="M166 56 L202 56 L216 90 L166 90 Z" fill="#DBEAFE" fill-opacity=".35"/><path d="M171 59 L181 59 L171 72 Z" fill="#fff" opacity=".5"/>',
          avant: phare(232, 110) + '<rect x="232" y="118" width="8" height="7" rx="2" fill="#94A3B8"/>',
          roues: roue(44, 126, 14) + roue(78, 126, 14) + roue(196, 126, 14)
        }],
        elfe: { x: 188, y: 78, s: .8 }, bras: { x: 198, y: 89, repos: 0 }, cache: true,
        cadeau: { x: 36, y: 46, w: 76, h: 52, couche: "arriere" },
        halo: [74, 64, 52], fumee: [154, 28], fumeeHaut: true, poudre: [30, 139], ombre: [[61, 36], [196, 18]], bulle: [188, 54]
      };
    },
    bus: function () {
      var fenetres = '';
      [16, 48, 80, 112, 144].forEach(function (x, i) {
        fenetres += '<rect x="' + x + '" y="54" width="26" height="26" rx="3" fill="#DBEAFE" stroke="#1E3A8A"/>';
        if (i === 1 || i === 3) fenetres += '<circle cx="' + (x + 13) + '" cy="72" r="5" fill="#F8D1AC"/><path d="M' + (x + 7) + ' 69 Q' + (x + 13) + ' 58 ' + (x + 21) + ' 62 L' + (x + 19) + ' 69 Z" fill="#DC2626"/><circle cx="' + (x + 21) + '" cy="62" r="1.8" fill="#fff"/>';
      });
      return {
        parts: [{
          corps: '<path fill-rule="evenodd" d="M8 122 L8 52 Q8 44 16 44 L222 44 Q232 44 233 56 L236 120 Q236 128 228 128 L213 128 A21 21 0 0 0 171 128 L75 128 A21 21 0 0 0 33 128 L14 128 Q8 128 8 122 Z M200 54 L226 54 L229 92 L200 92 Z" fill="#2563EB"/>' +
            fenetres + '<rect x="8" y="86" width="188" height="5" fill="#fff"/>' +
            '<text x="18" y="110" font-size="12" font-weight="900" font-style="italic" font-family="system-ui,sans-serif" fill="#FDE68A">EXPRESS DES FÊTES</text>' +
            '<rect x="176" y="56" width="18" height="64" rx="2" fill="#1E40AF" stroke="#1E3A8A"/><path d="M185 58 V118" stroke="#93C5FD" stroke-width="1"/>' +
            '<rect x="198" y="45.5" width="32" height="7" rx="1.5" fill="#111827"/><text x="214" y="51" text-anchor="middle" font-size="5" font-weight="800" font-family="system-ui,sans-serif" fill="#FBBF24">PÔLE NORD</text>' +
            '<rect x="6" y="60" width="3" height="10" rx="1" fill="#F87171"/>' + neigeToit(10, 196, 44),
          vitre: '<path d="M200 54 L226 54 L229 92 L200 92 Z" fill="#DBEAFE" fill-opacity=".3"/><path d="M204 57 L212 57 L204 70 Z" fill="#fff" opacity=".5"/>',
          avant: phare(232, 110) + '<rect x="4" y="118" width="8" height="7" rx="2" fill="#94A3B8"/><rect x="232" y="118" width="8" height="7" rx="2" fill="#94A3B8"/>',
          roues: roue(54, 124, 16) + roue(192, 124, 16)
        }],
        elfe: { x: 214, y: 78, s: .72 }, bras: { x: 221, y: 91, repos: 0 }, cache: true,
        cadeau: { x: 92, y: 22, w: 42, h: 22, couche: "dessus" },
        halo: [113, 32, 36], fumee: [8, 125], poudre: [38, 139], ombre: [[54, 20], [192, 20], [122, 110]], bulle: [210, 54]
      };
    },
    tracteur: function () {
      return {
        parts: [{
          arriere: '<path d="M68 90 V40 H118 V88" fill="none" stroke="#DC2626" stroke-width="4" stroke-linejoin="round"/><rect x="62" y="34" width="62" height="8" rx="3" fill="#DC2626"/>' + neigeToit(62, 124, 34) +
            '<path d="M70 84 L66 64 L75 64 L79 84 Z" fill="#1F2937"/><path d="M70 90 L98 90 L100 84 L72 84 Z" fill="#1F2937"/>',
          corps: '<path d="M110 118 L110 92 Q110 86 116 86 L206 86 Q216 86 218 96 L220 118 Q220 122 216 122 L202 122 A16 16 0 0 0 170 122 L114 122 Q110 122 110 118 Z" fill="#15803D"/>' +
            '<path d="M118 92 H210" stroke="#FDE68A" stroke-width="2"/><rect x="214" y="96" width="6" height="20" rx="2" fill="#1F2937"/>' +
            '<path d="M26 98 A38 38 0 0 1 102 98 L96 98 A32 32 0 0 0 32 98 Z" fill="#16A34A"/>' +
            '<rect x="196" y="62" width="5" height="26" rx="2" fill="#6B7280"/>' +
            '<path d="M112 88 L106 77" stroke="#1F2937" stroke-width="2.4"/><ellipse cx="105" cy="76" rx="7" ry="2.4" transform="rotate(-30 105 76)" fill="none" stroke="#1F2937" stroke-width="2.4"/>' +
            '<rect x="2" y="98" width="36" height="5" rx="1.5" fill="#374151"/>' + neigeToit(116, 214, 86),
          avant: phare(216, 90),
          roues: roue(64, 110, 30, true) + roue(186, 126, 14)
        }],
        elfe: { x: 90, y: 56, s: .82, jambes: [[16, 42], [20, 58]] }, bras: { x: 97.4, y: 72.4, repos: 6 },
        cadeau: { x: 5, y: 74, w: 30, h: 24, couche: "dessus" },
        halo: [20, 84, 30], fumee: [198, 62], fumeeHaut: true, poudre: [34, 139], ombre: [[64, 30], [186, 18]], bulle: [92, 28]
      };
    },
    quad: function () {
      return {
        parts: [{
          corps: '<rect x="62" y="104" width="100" height="10" rx="3" fill="#374151"/>' +
            '<path d="M80 104 L90 90 L140 90 L150 104 Z" fill="#B91C1C"/>' +
            '<path d="M96 92 Q116 84 140 88 L138 94 L98 96 Z" fill="#1F2937"/>' +
            '<path d="M28 108 Q34 84 58 84 Q80 84 88 104 L88 110 L28 110 Z" fill="#DC2626"/><path d="M146 104 Q154 84 176 84 Q200 84 206 108 L206 110 L146 110 Z" fill="#DC2626"/>' +
            '<path d="M146 90 L154 72" stroke="#1F2937" stroke-width="3"/><path d="M149 72 H160" stroke="#1F2937" stroke-width="3.5" stroke-linecap="round"/>' +
            '<path d="M22 84 H74" stroke="#374151" stroke-width="3"/><path d="M26 84 V100 M70 84 V100" stroke="#374151" stroke-width="2"/>' +
            '<path d="M120 112 H134" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>' + neigeToit(36, 82, 86) + neigeToit(152, 200, 86),
          avant: phare(203, 96),
          roues: roue(56, 122, 18) + roue(176, 122, 18)
        }],
        elfe: { x: 122, y: 54, s: .82, jambes: [[18, 44], [14, 64]] }, bras: { x: 129.4, y: 70.4, repos: 10, l: 1.35 },
        cadeau: { x: 28, y: 60, w: 40, h: 24, couche: "dessus" },
        halo: [48, 72, 32], fumee: [24, 110], poudre: [36, 139], ombre: [[56, 22], [176, 22], [116, 70]], bulle: [122, 26]
      };
    },
    scooter: function () {
      return {
        parts: [{
          corps: '<path d="M30 112 Q28 92 52 88 L118 86 Q130 86 132 98 L134 114 L64 114 Q36 118 30 112 Z" fill="#DC2626"/>' +
            '<path d="M128 114 L160 114 L164 106 L132 106 Z" fill="#991B1B"/>' +
            '<path d="M150 66 Q166 64 168 74 L176 112 Q170 116 160 114 L156 106 Z" fill="#DC2626"/>' +
            '<path d="M162 68 L154 52" stroke="#374151" stroke-width="3.5"/><path d="M146 52 H160" stroke="#1F2937" stroke-width="3.5" stroke-linecap="round"/>' +
            '<path d="M172 100 L182 126" stroke="#374151" stroke-width="3.5"/><path d="M168 116 Q182 106 196 116" stroke="#DC2626" stroke-width="4" fill="none"/>' +
            '<path d="M78 88 Q106 78 140 86 L138 90 L80 92 Z" fill="#1F2937"/>' +
            '<path d="M22 88 H62" stroke="#374151" stroke-width="3"/><rect x="26" y="100" width="4" height="6" rx="1" fill="#F87171"/>' +
            '<path d="M40 112 Q60 108 80 112" stroke="#F5B942" stroke-width="2" fill="none"/>',
          avant: phare(168, 74),
          roues: roue(56, 126, 14) + roue(182, 126, 14)
        }],
        elfe: { x: 122, y: 50, s: .82, jambes: [[18, 42], [24, 64]] }, bras: { x: 129.4, y: 66.4, repos: -36, l: 1.5 },
        cadeau: { x: 24, y: 60, w: 36, h: 28, couche: "dessus" },
        halo: [42, 72, 32], fumee: [28, 116], poudre: [40, 139], ombre: [[56, 18], [182, 18], [118, 60]], bulle: [122, 22]
      };
    },
    remorque: function () {
      var v = VEHICULES.voiture({ sansCadeau: true, sapin: true }), t = "translate(84 47.6) scale(.66)";
      v.parts[0].t = t;
      v.parts.unshift({
        corps: '<rect x="8" y="94" width="70" height="24" rx="3" fill="#475569" stroke="#334155" stroke-width="1.5"/><path d="M12 100 H74" stroke="#94A3B8" stroke-width="1.5"/>' +
          '<path d="M78 112 L98 116" stroke="#334155" stroke-width="3" stroke-linecap="round"/><rect x="6" y="104" width="3" height="6" rx="1" fill="#F87171"/>',
        roues: roue(43, 128, 12)
      });
      v.elfe.part = 1; v.cadeau = { x: 18, y: 60, w: 50, h: 40, couche: "arriere", part: 0 };
      v.halo = [43, 74, 46]; v.fumee = [93, 128]; v.poudre = [30, 139]; v.ombre = [[43, 16], [124, 14], [199, 14], [160, 70]];
      v.bulle = [163, 70];
      return v;
    },
    caravane: function () {
      var v = VEHICULES.voiture({ sansCadeau: true, sapin: true, teinte: "#1D4ED8" }), t = "translate(90 49.6) scale(.64)";
      v.parts[0].t = t;
      v.parts.unshift({
        corps: '<path d="M8 118 L8 74 Q8 56 28 56 L70 56 Q88 56 90 74 L90 118 Q90 122 86 122 L12 122 Q8 122 8 118 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>' +
          '<rect x="8" y="98" width="82" height="5" fill="#16A34A"/><rect x="8" y="104" width="82" height="2.5" fill="#DC2626"/>' +
          '<rect x="18" y="66" width="32" height="20" rx="4" fill="#FDE68A" stroke="#94A3B8"/>' + sapin(34, 85, .5) +
          '<rect x="60" y="66" width="18" height="50" rx="3" fill="none" stroke="#CBD5E1"/><circle cx="74" cy="92" r="1.4" fill="#64748B"/>' +
          '<path d="M90 114 L104 118" stroke="#334155" stroke-width="3" stroke-linecap="round"/>' + neigeToit(12, 86, 56),
        roues: roue(48, 128, 12)
      });
      v.elfe.part = 1; v.cadeau = { x: 28, y: 34, w: 36, h: 22, couche: "dessus", part: 0 };
      v.halo = [46, 42, 34]; v.fumee = [99, 128]; v.poudre = [34, 139]; v.ombre = [[48, 16], [128, 14], [201, 14], [50, 44]];
      v.bulle = [167, 72];
      return v;
    },
    voiturette: function () {
      return {
        parts: [{
          arriere: '<path d="M96 84 L98 62 Q100 58 106 60 L108 84 Z" fill="#0369A1"/>' + sapin(122, 84, .7),
          corps: '<path fill-rule="evenodd" d="M50 122 L50 86 Q50 72 64 70 L80 50 Q84 46 92 46 L144 46 Q154 46 160 54 L180 78 Q198 82 200 98 L200 122 Q200 128 194 128 L187 128 A17 17 0 0 0 153 128 L93 128 A17 17 0 0 0 59 128 L56 128 Q50 128 50 122 Z M88 52 L144 52 Q150 52 154 57 L176 84 L88 84 Z" fill="#38BDF8"/>' +
            '<path d="M54 104 H198" stroke="#fff" stroke-width="3"/><path d="M134 88 V118" stroke="#0369A1" stroke-width="1.2"/><rect x="138" y="94" width="8" height="2.4" rx="1.2" fill="#0369A1"/>' +
            '<rect x="49" y="90" width="3" height="8" rx="1" fill="#F87171"/>' + neigeToit(84, 156, 46),
          vitre: '<path d="M88 52 L144 52 Q150 52 154 57 L176 84 L88 84 Z" fill="#DBEAFE" fill-opacity=".3"/><path d="M150 58 L158 66 L150 66 Z" fill="#fff" opacity=".5"/>',
          avant: phare(196, 100) + '<rect x="46" y="118" width="8" height="7" rx="2" fill="#94A3B8"/><rect x="196" y="118" width="8" height="7" rx="2" fill="#94A3B8"/>',
          roues: roue(76, 126, 14) + roue(170, 126, 14)
        }],
        elfe: { x: 146, y: 72, s: .76 }, bras: { x: 152, y: 83, repos: 0 }, cache: true,
        cadeau: { x: 86, y: 24, w: 34, h: 22, couche: "dessus" },
        halo: [103, 32, 32], fumee: [48, 124], poudre: [62, 139], ombre: [[76, 18], [170, 18], [124, 80]], bulle: [166, 50]
      };
    }
  };
  var NOMS = { voiture: "en voiture", utilitaire: "en utilitaire", campingcar: "en camping-car", camion: "en camion", bus: "en bus",
    tracteur: "en tracteur", quad: "en quad", scooter: "en scooter", remorque: "avec ma remorque", caravane: "avec ma caravane", voiturette: "en voiturette" };
  var SIM_VEH = { "VL-VL": "voiture", "VL-VU": "utilitaire", "CC-Cap": "campingcar", "CAM-CAM3": "camion", "REM-REM2": "remorque",
    "REM-REM3": "caravane", "VSP-VSP": "voiturette", "QM-QM": "quad", "TCP-TCP": "bus", "TRA-TRA": "tracteur" };
  function vehiculeDeLaPage() {
    var p = location.pathname;
    var regles = [[/utilitaire/, "utilitaire"], [/camping-car/, "campingcar"], [/camion/, "camion"], [/-bus/, "bus"], [/tracteur/, "tracteur"],
      [/quad/, "quad"], [/moto/, "scooter"], [/remorque/, "remorque"], [/caravane/, "caravane"], [/voiturette/, "voiturette"]];
    for (var i = 0; i < regles.length; i++) if (regles[i][0].test(p)) return regles[i][1];
    // ailleurs (accueil, durées, pays…) : un véhicule tiré au sort, jamais deux fois de suite le même.
    // Le scooter reste réservé aux pages moto (l'offre de Noël ne porte que sur l'assurance temporaire).
    var HASARD = ["voiture", "utilitaire", "campingcar", "camion", "bus", "tracteur", "quad", "remorque", "caravane", "voiturette"];
    var avant = lire(CLE + "-vehicule", true), choix = HASARD.filter(function (v) { return v !== avant; });
    var nom = choix[Math.floor(Math.random() * choix.length)];
    ecrire(CLE + "-vehicule", nom, true);
    return nom;
  }

  // Chaque dessin a ses propres identifiants de motifs et dégradés : deux lutins à l'écran (changement de
  // véhicule) ou un lutin masqué ne se privent plus mutuellement de leurs couleurs.
  var numeroScene = 0;
  function dessinerScene(v) {
    var n = ++numeroScene;
    return dessinerScene0(v).replace(/(id="|url\(#)(tn-(?:rayures|lueur|boite|faisceau))(?=["\)])/g, "$1$2-" + n);
  }
  function dessinerScene0(v) {
    function dans(i, s) { var t = v.parts[i || 0].t; return s ? (t ? '<g transform="' + t + '">' + s + '</g>' : s) : ''; }
    function calque(nom) { return v.parts.map(function (p, i) { return dans(i, p[nom]); }).join(""); }
    var e = v.elfe, ip = e.part || 0, g = v.cadeau, ig = g ? (g.part || 0) : 0, b = v.bras, h = v.halo;
    var cad = g ? dans(ig, cadeau(g.x, g.y, g.w, g.h)) : "";
    var ombres = v.ombre.map(function (o) { return '<ellipse cx="' + o[0] + '" cy="141" rx="' + o[1] + '" ry="' + (o[1] > 40 ? 5 : 4) + '"/>'; }).join("");
    var fumee = v.fumee, pou = v.poudre;
    return '<svg viewBox="0 0 250 150" aria-hidden="true">' +
      '<defs>' +
      '<pattern id="tn-rayures" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="3" fill="#DC2626"/><rect y="3" width="8" height="3" fill="#fff"/></pattern>' +
      '<radialGradient id="tn-lueur"><stop offset="0" stop-color="#FDE68A" stop-opacity=".95"/><stop offset=".55" stop-color="#F5B942" stop-opacity=".35"/><stop offset="1" stop-color="#F5B942" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tn-boite" x1="0" x2="1"><stop offset="0" stop-color="#EF4444"/><stop offset=".7" stop-color="#DC2626"/><stop offset="1" stop-color="#B91C1C"/></linearGradient>' +
      '<linearGradient id="tn-faisceau" x1="0" x2="1"><stop offset="0" stop-color="#FEF3C7" stop-opacity=".9"/><stop offset="1" stop-color="#FEF3C7" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<g class="tn-sens">' +
      '<g class="tn-ombre" fill="rgba(15,23,42,.16)">' + ombres + '</g>' +
      (g ? '<circle class="tn-halo" cx="' + h[0] + '" cy="' + h[1] + '" r="' + h[2] + '" fill="url(#tn-lueur)"/>' +
        '<path class="tn-etincelle" transform="translate(' + fx(h[0] - h[2] * .85) + ' ' + fx(h[1] - h[2] * .25) + ')" d="M0 -8l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" fill="#FDE68A"/>' +
        '<path class="tn-etincelle e2" transform="translate(' + fx(h[0] + h[2] * .8) + ' ' + fx(h[1] - h[2] * .55) + ')" d="M0 -7l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff"/>' +
        '<path class="tn-etincelle e3" transform="translate(' + fx(h[0] + h[2] * .65) + ' ' + fx(h[1] + h[2] * .3) + ')" d="M0 -5.6l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#FDE68A"/>' : '') +
      '<g fill="#fff" stroke="#E2E8F0"><circle class="tn-poudre" cx="' + pou[0] + '" cy="' + (pou[1] - 5) + '" r="5"/><circle class="tn-poudre p2" cx="' + (pou[0] + 4) + '" cy="' + (pou[1] - 3) + '" r="4"/><circle class="tn-poudre p3" cx="' + (pou[0] - 2) + '" cy="' + (pou[1] - 2) + '" r="3.5"/></g>' +
      '<g class="tn-vehicule"><g class="tn-caisse">' +
      '<g class="' + (v.fumeeHaut ? 'tn-fumee-haut' : '') + '" fill="#E2E8F0"><circle class="tn-fumee" cx="' + fumee[0] + '" cy="' + fumee[1] + '" r="4"/><circle class="tn-fumee f2" cx="' + fumee[0] + '" cy="' + fumee[1] + '" r="4"/><circle class="tn-fumee f3" cx="' + fumee[0] + '" cy="' + fumee[1] + '" r="4"/></g>' +
      calque("arriere") + (g && g.couche === "arriere" ? cad : "") +
      dans(ip, '<g class="tn-elfe"><g transform="translate(' + e.x + ' ' + e.y + ') scale(' + e.s + ')">' + elfe(e.jambes) + '</g></g>') +
      calque("corps") +
      v.parts.map(function (p, i) { return p.vitre ? dans(i, '<g class="tn-vitre">' + p.vitre + '</g>') : ''; }).join("") +
      dans(ip, '<g transform="translate(' + b.x + ' ' + b.y + ') scale(' + e.s + ')"><circle class="tn-epaule" r="1" fill="none"/><g class="tn-bras-v" style="--repos:' + (b.repos || 0) + 'deg">' + brasDessin(b.l) + '</g></g>') +
      dans(ip, '<g transform="translate(' + e.x + ' ' + e.y + ') scale(' + e.s + ')">' + ZZZ + '</g>') +
      (g && g.couche === "dessus" ? cad : "") +
      calque("avant") +
      '</g>' + calque("roues") + '</g>' +
      '</g></svg>';
  }

  var GIFT_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="13" width="24" height="16" rx="2" fill="#DC2626"/><rect x="2.5" y="9" width="27" height="6" rx="2" fill="#EF4444"/><rect x="14" y="9" width="4" height="20" fill="#F5B942"/><path d="M16 9C11 2 6 5 9 8c1.6 1.4 4.6 1 7 1zM16 9c5-7 10-4 7-1-1.6 1.4-4.6 1-7 1z" fill="#F5B942"/></svg>';

  /* ------------------------------------------------------------------ carte du cadeau */
  var voile, derniereCible;
  function carte() {
    if (voile) return voile;
    voile = el("div", "tn-voile");
    voile.hidden = true;
    voile.innerHTML =
      '<div class="tn-carte" role="dialog" aria-modal="true" aria-labelledby="tn-titre">' +
      '<div class="tn-fond" aria-hidden="true"><div class="tn-rayons"></div><div class="tn-ruban">Cadeau</div></div>' +
      '<button type="button" class="tn-x" aria-label="Fermer">✕</button>' +
      '<div class="tn-contenu">' +
      '<p class="tn-sur">Bonnes fêtes de fin d\'année !</p>' +
      '<h2 id="tn-titre"><span class="tn-montant">' + CONFIG.montant + '</span>offerts sur votre assurance temporaire</h2>' +
      '<div class="tn-mot"><p>Pour cette fin d\'année, nous offrons <b>' + CONFIG.montant + ' sur tous les contrats</b> d\'assurance temporaire souscrits sur notre site, sans code\u00a0: la remise est déduite directement au paiement.</p>' +
      '<p>C\'est une première pour nous, et nous sommes vraiment heureux de pouvoir vous faire ce petit cadeau pour vous remercier de votre confiance.</p>' +
      '<p class="tn-signe">Bonnes fêtes et bonne route\u00a0!<br><span>L\'équipe Tempo Assurance</span></p></div>' +
      '<p class="tn-cd-titre">Fin de l\'offre dans</p>' + compteurHTML() +
      '<a class="tn-cta" href="' + CONFIG.lienDevis + '">J\'en profite : je fais mon devis →</a>' +
      '<p class="tn-cond">' + CONFIG.conditions + '</p>' +
      (CONFIG.conditionsValidees ? "" : '<p class="tn-alerte">Préversion (visible par vous seul) : conditions à valider avant la mise en ligne.</p>') +
      '</div></div>';
    document.body.appendChild(voile);
    voile.addEventListener("click", function (e) { if (e.target === voile) fermerCarte(); });
    voile.querySelector(".tn-x").addEventListener("click", fermerCarte);
    brancherCompteur(voile);
    voile.querySelector(".tn-cta").addEventListener("click", function () { suivre("noel_cta_devis"); });
    voile.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { fermerCarte(); return; }
      if (e.key !== "Tab") return;
      var f = voile.querySelectorAll("button, a[href]"), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    return voile;
  }
  function ouvrirCarte() {
    var v = carte();
    derniereCible = document.activeElement;
    v.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { v.classList.add("tn-vu"); }); });
    setTimeout(function () { var b = v.querySelector(".tn-cta"); if (b) b.focus({ preventScroll: true }); }, 50);
  }
  function fermerCarte() {
    if (!voile) return;
    voile.classList.remove("tn-vu");
    setTimeout(function () { voile.hidden = true; }, reduit ? 0 : 350);
    if (derniereCible && derniereCible.focus && document.contains(derniereCible)) derniereCible.focus({ preventScroll: true });
    if (scene && !scene.classList.contains("tn-sort")) partir();
    badge(true);
  }

  /* ------------------------------------------------------------------ badge */
  var leBadge, badgeCd;
  function contenuBadge(ouvert) {
    return GIFT_SVG + (ouvert ? '<span><b>' + CONFIG.montant + ' offerts</b> · <span class="tn-badge-cd"></span></span>' : '<span>Un cadeau vous attend</span>');
  }
  function majBadge(r) {
    var c = leBadge && leBadge.querySelector(".tn-badge-cd");
    if (c) c.textContent = (r.j ? r.j + " j " : "") + deux(r.h) + ":" + deux(r.m) + ":" + deux(r.s);
  }
  function badge(ouvert) {
    if (leBandeau) return;   // sur mobile, le bandeau rouge joue ce rôle
    if (leBadge) { leBadge.innerHTML = contenuBadge(ouvert); majBadge(reste()); return; }
    leBadge = el("button", "tn-badge");
    leBadge.type = "button";
    leBadge.setAttribute("aria-label", "Voir mon cadeau de fin d'année : " + CONFIG.montant + " offerts jusqu'au 25 décembre inclus");
    leBadge.innerHTML = contenuBadge(ouvert);
    if (!badgeCd) { badgeCd = true; chaqueSeconde(majBadge); }
    leBadge.addEventListener("click", function () {
      if (!lire(CLE)) { ecrire(CLE, "ouvert"); suivre("noel_cadeau_ouvert", { origine: "badge" }); badge(true); }
      var r = leBadge.getBoundingClientRect();
      confettis(r.left + 20, r.top, 70);
      ouvrirCarte();
    });
    document.body.appendChild(leBadge);
    setTimeout(function () { leBadge.classList.add("tn-vu"); }, 60);
  }

  function boutonPause() {
    if (mobile) return;   // téléphone : pas de bouton pause (16/12)
    var b = el("button", "tn-pause", calme
      ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5 L13.5 8 L4 13.5 Z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/><rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/></svg>');
    var t = calme ? "Relancer les animations des fêtes" : "Couper les animations des fêtes";
    b.type = "button"; b.title = t; b.setAttribute("aria-label", t);
    b.addEventListener("click", function () {
      try { if (calme) localStorage.removeItem("tempo-noel-calme"); else localStorage.setItem("tempo-noel-calme", "1"); } catch (e) {}
      suivre(calme ? "noel_animations_relancees" : "noel_animations_coupees");
      location.reload();
    });
    document.body.appendChild(b);
  }

  var leBandeau = null;
  function bandeauMobile() {
    if (!window.matchMedia("(max-width: 768px)").matches) return;
    var sticky = document.querySelector(".sticky-cta"), h = 0;
    if (sticky && getComputedStyle(sticky).display !== "none") h = sticky.offsetHeight;
    var b = el("button", "tn-bandeau", '<span class="t"><span aria-hidden="true">\u{1F381}</span> <b>' + CONFIG.montant + ' offerts</b> · tous les contrats</span><span class="cd"></span>');
    b.type = "button";
    b.setAttribute("aria-label", "Offre de fin d'année\u00a0: " + CONFIG.montant + " offerts sur tous les contrats jusqu'au 25 décembre inclus. Voir le détail");
    b.style.bottom = h + "px";
    document.body.appendChild(b);
    leBandeau = b;
    // le lutin roule juste au-dessus du bandeau
    document.documentElement.style.setProperty("--tn-bas", (h + b.offsetHeight + 6) + "px");
    var cd = b.querySelector(".cd");
    chaqueSeconde(function (r) { cd.textContent = (r.j ? r.j + "\u00a0j " : "") + deux(r.h) + ":" + deux(r.m) + ":" + deux(r.s); });
    b.addEventListener("click", function () {
      if (!lire(CLE)) { ecrire(CLE, "ouvert"); suivre("noel_cadeau_ouvert", { origine: "bandeau" }); }
      var r = b.getBoundingClientRect();
      confettis(r.left + r.width / 2, r.top, 80);
      ouvrirCarte();
    });
  }

  /* ------------------------------------------------------------------ le lutin au volant, en balade */
  // Il roule d'un bout à l'autre de l'écran, s'arrête, fait demi-tour, et de temps en temps
  // s'envole en arc au-dessus de la page en semant des étoiles. Tout passe par transform :
  // aucun décalage de mise en page.
  var BULLE = 'Un cadeau pour vous ! <small>Cliquez pour l\'ouvrir \u{1F381}</small>';
  var ESCALES = [BULLE,
    'Psst ! <small>5 € déduits jusqu\'au 25/12 \u2728</small>',
    'Je fais ma tournée ! <small>Ce cadeau est pour vous \u{1F381}</small>',
    'Coucou ! <small>Attrapez le cadeau \u{1F381}</small>',
    'Bonnes fêtes ! <small>Cliquez sur le cadeau \u{1F381}</small>'];
  var scene = null, vehiculeActuel = null, tDire = 0, balade = null;
  function dire(html, ms) {
    if (!scene) return;
    var b = scene.querySelector(".tn-bulle"), s = scene;
    b.innerHTML = html;
    recaler(s);
    clearTimeout(tDire);
    if (ms) tDire = setTimeout(function () { if (s === scene) { b.innerHTML = BULLE; recaler(s); } }, ms);
  }
  function recaler(s) { if (balade && balade.s === s && s.classList.contains("tn-arrive")) placerBulle(balade); }
  // Taille du lutin : 0,74 sur mobile, 1 sur tablette ; sur ordinateur, proportionnelle à la hauteur de l'écran
  // (1,2 environ sur un portable de 768 px de haut, jusqu'à 1,5 sur un grand écran). Variable CSS --tn-k.
  function echelle() {
    if (innerWidth <= 768) return .74;
    if (innerWidth < 1024) return 1;
    return Math.round(Math.max(1.15, Math.min(1.5, innerHeight / 640)) * 100) / 100;
  }
  function majEchelle() { document.documentElement.style.setProperty("--tn-k", echelle()); }
  majEchelle();
  window.addEventListener("resize", majEchelle, { passive: true });
  // abscisse maximale pour que la scène (et sa bulle, d'une largeur « etendue ») reste à l'écran
  function xMax(etendue) { return Math.max(0, innerWidth - (innerWidth <= 768 ? 4 : 10) - (etendue || 250) * echelle() - 10); }
  // Le lutin (et sa bulle) ne se gare jamais sur un bouton de devis visible à l'écran.
  function gene(x) {
    var k = echelle(), mob = innerWidth <= 768;
    var bas = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tn-bas")) || (mob ? 78 : 10);
    var g = (mob ? 4 : 10) + x - 60 * k, d = g + 390 * k, b = innerHeight - bas, h = b - 235 * k;
    var lst = document.querySelectorAll(SEL_CTA);
    for (var i = 0; i < lst.length; i++) {
      var e = lst[i];
      if (e.closest(".tn-lutin, .tn-voile, .msheet, .sticky-cta")) continue;
      var r = e.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      if (r.right > g - 8 && r.left < d + 8 && r.bottom > h - 8 && r.top < b + 8) return true;
    }
    return false;
  }
  // hauteur (au-dessus de la voie du bas) qui place le véhicule au milieu de l'écran
  function milieu() {
    var k = echelle(), bas = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tn-bas")) || (innerWidth <= 768 ? 78 : 10);
    return Math.max(0, innerHeight / 2 - bas - 75 * k);
  }
  function tourner(B, dir) {
    if (dir === B.dir) return;
    B.dir = dir;
    B.s.classList.toggle("tn-gauche", dir < 0);
  }
  function placer(B) {
    var t = "translate3d(" + fx(B.x) + "px," + fx(-B.y) + "px,0)", r = B.rot ? "rotate(" + fx(B.rot) + "deg)" : "";
    if (t !== B.dernierT) { B.s.style.transform = t; B.dernierT = t; }
    if (r !== B.dernierR) { B.sc.style.transform = r; B.dernierR = r; }
  }
  function libre(B) {
    var c = B.s.classList;
    return !c.contains("tn-ouvert") && !c.contains("tn-dort") && !c.contains("tn-montre") && !c.contains("tn-salto") && !B.survol && (!voile || voile.hidden);
  }
  // À chaque arrêt : la bulle reste dans l'écran et passe au-dessus du cadeau si elle le touche.
  function placerBulle(B) {
    var s = B.s, z = s.querySelector(".tn-bulle-zone"), k = echelle();
    s.style.setProperty("--decal", "0px"); s.style.setProperty("--monte", "0px");
    var zr = z.getBoundingClientRect(), dx = 0, dy = 0;
    if (zr.right > innerWidth - 6) dx = innerWidth - 6 - zr.right;
    if (zr.left + dx < 6) dx = 6 - zr.left;
    // la bulle s'écarte du ballon (position de repos prévue, il se balance encore à l'arrivée)
    if (B.ballon && !B.lache && B.base && B.D) {
      var A = ancreBallon(B), cx = B.base.l + A.x - B.dir * B.D * .26, cy = B.base.t + A.y - B.D * .96;
      var bl = cx - DEMI * B.bs - 6, br = cx + DEMI * B.bs + 6, bt = cy - 58 * B.bs, bb = cy + 50 * B.bs;
      if (zr.right + dx > bl && zr.left + dx < br && zr.bottom > bt && zr.top < bb) {
        var nd = cx > (zr.left + zr.right) / 2 ? bl - zr.right : br - zr.left;
        if (zr.left + nd >= 6 && zr.right + nd <= innerWidth - 6) dx = nd;
      }
    }
    var g = s.querySelector(".tn-cadeau"), gr = g && !s.classList.contains("tn-ouvert") ? g.getBoundingClientRect() : null;
    if (gr && zr.left + dx < gr.right + 4 && zr.right + dx > gr.left - 4 && zr.bottom > gr.top - 6) dy = gr.top - 6 - zr.bottom;
    s.style.setProperty("--decal", fx(dx / k) + "px"); s.style.setProperty("--monte", fx(dy / k) + "px");
  }
  function escale(B, now) {
    var s = B.s;
    B.etat = "pause"; B.rot = 0;
    B.fin = now + (mobile ? 4500 : 3500) + Math.random() * 4000;
    s.classList.remove("tn-roule", "tn-vole");
    s.classList.add("tn-arrive");
    if (B.premier) {
      B.premier = false;
      s.classList.add("tn-salue");
      setTimeout(function () { s.classList.remove("tn-salue"); }, 1900);
      if (B.vite) dire('Me voilà ' + NOMS[vehiculeActuel] + ' ! <small>Cliquez sur le cadeau \u{1F381}</small>');
      suivre("noel_lutin_vu", { vehicule: vehiculeActuel });
    } else if (s === scene) {
      B.escale = (B.escale + 1) % ESCALES.length;
      dire(ESCALES[B.escale]);
    }
    placerBulle(B);
  }
  // Prochain arrêt : d'abord une place qui ne gêne aucun bouton de devis, loin si possible, sinon proche ;
  // s'il n'y en a aucune, null (il reste où il est).
  function choisirArret(depuis, distMin, xm) {
    var proche = null;
    for (var i = 0; i < 24; i++) {
      var c = Math.random() * xm;
      if (gene(c)) continue;
      if (Math.abs(c - depuis) >= distMin) return c;
      if (proche === null) proche = c;
    }
    return proche;
  }
  function repartir(B, envol) {
    var s = B.s, k = echelle(), xm = xMax(250);
    var c = choisirArret(B.x, Math.min(220, xm * .35), xm);
    if (c === null) {
      if (!gene(B.x) && !envol) { B.fin = performance.now() + 3000; return; }   // pas de place libre : il attend
      c = Math.random() * xm;
    }
    s.classList.remove("tn-arrive", "tn-salue");
    s.classList.add("tn-roule");
    tourner(B, c < B.x ? -1 : 1);
    var bas = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tn-bas")) || (innerWidth <= 768 ? 78 : 10);
    var haut = innerHeight - 150 * k - bas - 90;
    if (semerEtoiles && haut > 160 && (envol || Math.random() < (mobile ? .2 : .32))) {
      B.etat = "vol"; B.p = 0; B.x0 = B.x; B.x1 = c;
      B.h = haut * (.55 + Math.random() * .4);
      B.duree = (2.1 + Math.abs(c - B.x) / 800) * LENTEUR;
      s.classList.add("tn-vole");
    } else {
      B.etat = "route"; B.cible = c; B.v = (mobile ? 95 : 150) / LENTEUR;
    }
  }
  /* ------------------------------------------------------------------ étoile de l'offre (ex-ballon)
     Une étoile de sapin dorée, avec l'offre dedans, flotte au bout d'une ficelle nouée à l'arrière du véhicule
     (à la place du ballon du 04s : le code garde le nom « ballon » pour l'objet flottant). Petite simulation :
     elle tire vers le haut, l'air la freine (elle traîne derrière quand le lutin file), une brise la pousse
     doucement vers l'arrière, la ficelle a une longueur fixe ; au demi-tour elle passe de l'autre côté.
     Quand le cadeau est ouvert, le lutin la lâche et elle s'envole. */
  var SLOGAN = "Tempo en fête\u00a0!";
  var DEMI = 54;   // demi-largeur de l'étoile dans son dessin (pour les bords de l'écran et la bulle)
  // point d'attache (arrière du véhicule) dans le dessin de 250 × 150, véhicule tourné vers la droite
  var ANCRES = { voiture: [19, 106], utilitaire: [16, 92], campingcar: [14, 96], camion: [10, 82], bus: [9, 92],
    tracteur: [6, 98], quad: [26, 86], scooter: [25, 88], remorque: [9, 100], caravane: [11, 92], voiturette: [52, 96] };
  function ballonHTML(n) {
    var g = "tn-etoile-g-" + n, h = "tn-etoile-h-" + n, a = "tn-etoile-arc-" + n;
    var brille = "M0 -6Q1 -1 6 0Q1 1 0 6Q-1 1 -6 0Q-1 -1 0 -6Z";
    return '<svg class="tn-ballon" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FEF3C7"/><stop offset=".35" stop-color="#FCD34D"/><stop offset=".75" stop-color="#F59E0B"/><stop offset="1" stop-color="#D97706"/></linearGradient>' +
      '<radialGradient id="' + h + '"><stop offset="0" stop-color="#FEF9C3" stop-opacity=".95"/><stop offset=".45" stop-color="#FDE68A" stop-opacity=".5"/><stop offset="1" stop-color="#FDE68A" stop-opacity="0"/></radialGradient>' +
      '<path id="' + a + '" d="M-44 41.5Q0 35.5 44 41.5"/></defs>' +
      '<path class="tn-ficelle" fill="none" stroke="#78350F" stroke-width="1.4" stroke-linecap="round"/>' +
      '<circle class="tn-noeud-ficelle" r="2" fill="#78350F"/>' +
      '<g class="tn-ballon-corps">' +
      '<circle class="tn-etoile-halo" cy="-4" r="68" fill="url(#' + h + ')"/>' +
      // l'étoile : cinq branches, centre (0, -4), pointes à 54, creux à 31 ; une moitié de chaque branche éclairée, l'autre dans l'ombre
      '<path d="M0 -58L18.2 -29.1L51.4 -20.7L29.5 5.6L31.7 39.7L0 27L-31.7 39.7L-29.5 5.6L-51.4 -20.7L-18.2 -29.1Z" fill="url(#' + g + ')" stroke="#B45309" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M0 -4L-18.2 -29.1L0 -58ZM0 -4L18.2 -29.1L51.4 -20.7ZM0 -4L29.5 5.6L31.7 39.7ZM0 -4L0 27L-31.7 39.7ZM0 -4L-29.5 5.6L-51.4 -20.7Z" fill="#fff" fill-opacity=".3"/>' +
      '<path d="M0 -4L0 -58L18.2 -29.1ZM0 -4L51.4 -20.7L29.5 5.6ZM0 -4L31.7 39.7L0 27ZM0 -4L-31.7 39.7L-29.5 5.6ZM0 -4L-51.4 -20.7L-18.2 -29.1Z" fill="#92400E" fill-opacity=".1"/>' +
      '<text y="7" font-size="27" fill="#B91C1C" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke">' + CONFIG.montant + '</text>' +
      '<text y="18.5" font-size="7.5" fill="#7C2D12" letter-spacing=".9">OFFERTS</text>' +
      // ruban rouge en bas, avec le slogan ; petite perle dorée en dessous pour la ficelle
      '<path d="M-45 33L-58 34L-52.5 40L-58 46L-45 45Z" fill="#991B1B"/><path d="M45 33L58 34L52.5 40L58 46L45 45Z" fill="#991B1B"/>' +
      '<path d="M-47 31Q0 23.5 47 31V45Q0 37.5 -47 45Z" fill="#DC2626" stroke="#7F1D1D" stroke-width=".8"/>' +
      '<text font-size="8.5" fill="#fff" letter-spacing=".2"><textPath href="#' + a + '" startOffset="50%">' + SLOGAN + '</textPath></text>' +
      '<circle cy="48" r="3" fill="#F59E0B" stroke="#B45309" stroke-width=".8"/>' +
      '<path class="tn-etoile-brille" transform="translate(-47 -44)" d="' + brille + '" fill="#fff"/>' +
      '<path class="tn-etoile-brille b2" transform="translate(50 12) scale(.8)" d="' + brille + '" fill="#FEF3C7"/>' +
      '</g></svg>';
  }
  // point d'attache en pixels, dans le repère de .tn-lutin non déplacé (ajouter B.x, retirer B.y)
  function ancreBallon(B) {
    var k = echelle(), a = B.ancre, ux = B.dir > 0 ? a[0] : 250 - a[0], uy = a[1];
    if (B.rot) {   // le véhicule penche en vol (rotation autour de 50 % 75 % de la scène)
      var r = B.rot * Math.PI / 180, dx = ux - 125, dy = uy - 112.5;
      ux = 125 + dx * Math.cos(r) - dy * Math.sin(r); uy = 112.5 + dx * Math.sin(r) + dy * Math.cos(r);
    }
    return { x: ux * k + B.x, y: 150 - (150 - uy) * k - B.y };
  }
  function tailleBallon(B) {
    var k = echelle();
    return B.etat === "rideau" ? (mobile ? 1.05 : k * 1.05) : (mobile ? .78 : k * .85);
  }
  function dessinerBallon(B, A, now) {
    var g = B.ballon, bs = B.bs, lx = B.bx - B.x, ly = B.by + B.y;
    var t = Math.atan2(B.bx - A.x, A.y - B.by) * .38, kx = lx - Math.sin(t) * 51 * bs, ky = ly + Math.cos(t) * 51 * bs;
    g.corps.setAttribute("transform", "translate(" + fx(lx) + " " + fx(ly) + ") rotate(" + fx(t * 180 / Math.PI) + ") scale(" + Math.round(bs * 1000) / 1000 + ")");
    var ax, ay, mx, my, dx, dy, l, mou;
    if (B.lache) { ax = kx + 6 * Math.sin(now / 300); ay = ky + 52 * bs; }
    else { ax = A.x - B.x; ay = A.y + B.y; }
    dx = ax - kx; dy = ay - ky; l = Math.sqrt(dx * dx + dy * dy) || 1;
    mou = Math.max(0, B.D - Math.sqrt(Math.pow(B.bx - A.x, 2) + Math.pow(B.by - A.y, 2))) * .5 + 3 * Math.sin(now / 260);
    mx = (kx + ax) / 2 - dy / l * mou; my = (ky + ay) / 2 + dx / l * mou;
    g.fil.setAttribute("d", "M" + fx(kx) + " " + fx(ky) + "Q" + fx(mx) + " " + fx(my) + " " + fx(ax) + " " + fx(ay));
    g.noeud.setAttribute("transform", "translate(" + fx(ax) + " " + fx(ay) + ")");
    g.noeud.style.display = B.lache ? "none" : "";
  }
  function ballon(B, dt, now) {
    var g = B.ballon;
    if (!g || !dt) return;
    var A = ancreBallon(B);
    B.bs += (tailleBallon(B) - B.bs) * Math.min(1, dt * 2.5);
    B.D = 107 * B.bs;   // du centre de l'étoile au point d'attache (perle + ficelle)
    if (B.bx == null) {   // première image : au repos, légèrement en arrière
      B.bx = A.x - B.dir * B.D * .29; B.by = A.y - B.D * .96; B.bvx = 0; B.bvy = 0;
    }
    if (!B.base || now - B.baseT > 400) {   // position de .tn-lutin à l'écran, sans son déplacement
      var r = B.s.getBoundingClientRect(), px = B.lx != null ? B.lx : B.x, py = B.ly != null ? B.ly : B.y;   // r : position de l'image précédente
      B.base = { l: r.left - px, t: r.top + py }; B.baseT = now;
    }
    var amort = Math.exp(-2.6 * dt);
    var fxb = B.lache ? 40 * Math.sin(now / 700) : -B.dir * 380 + 170 * Math.sin(now / 590) + 90 * Math.sin(now / 340 + 1);
    var fyb = B.lache ? -650 : -1400;
    B.bvx = B.bvx * amort + fxb * dt; B.bvy = B.bvy * amort + fyb * dt;
    var nx = B.bx + B.bvx * dt, ny = B.by + B.bvy * dt;
    if (!B.lache) {
      // bords de l'écran, seulement à l'arrêt (en route, il peut traîner hors de l'écran derrière le véhicule)
      var sx = B.base.l + nx, sy = B.base.t + ny, rx = DEMI * B.bs, rh = 58 * B.bs;
      if ((B.etat === "pause" || B.etat === "fini") && B.base.l + A.x > 0 && B.base.l + A.x < innerWidth) {
        if (sx - rx < 4) nx += (4 - (sx - rx)) * .5;
        if (sx + rx > innerWidth - 4) nx -= (sx + rx - innerWidth + 4) * .5;
        if (sy - rh < 4) ny += (4 - (sy - rh)) * .5;
      }
      // la ficelle : jamais plus longue que B.D
      var dx = nx - A.x, dy = ny - A.y, l = Math.sqrt(dx * dx + dy * dy);
      if (l > B.D) { var c = Math.min(l - B.D, 30); nx -= dx / l * c; ny -= dy / l * c; }
    } else if (B.base.t + ny + 60 * B.bs < -30) {   // envolé hors de l'écran
      g.svg.remove(); B.ballon = null; return;
    }
    B.bvx = Math.max(-1400, Math.min(1400, (nx - B.bx) / dt)); B.bvy = Math.max(-1400, Math.min(1400, (ny - B.by) / dt));
    B.bx = nx; B.by = ny; B.lx = B.x; B.ly = B.y;
    dessinerBallon(B, A, now);
  }
  // sans animation (réglage « calme ») : étoile immobile au-dessus de l'arrière
  function ballonFixe(s, nom) {
    var g = s.querySelector(".tn-ballon"), F = { x: 0, y: 0, dir: 1, rot: 0, ancre: ANCRES[nom] || [12, 95], etat: "pose" };
    F.bs = tailleBallon(F); F.D = 130 * F.bs;   // ficelle un peu plus longue : il flotte au-dessus du cadeau
    var A = ancreBallon(F), r = s.getBoundingClientRect();
    // un peu en arrière… sauf s'il sortirait de l'écran (lutin posé contre le bord gauche) : il penche alors vers l'avant
    var cx = Math.max(A.x - F.D * .29, 6 + DEMI * F.bs - r.left), ecart = cx - A.x;
    F.bx = cx; F.by = A.y - Math.sqrt(Math.max(0, F.D * F.D - ecart * ecart));
    F.ballon = { svg: g, corps: g.querySelector(".tn-ballon-corps"), fil: g.querySelector(".tn-ficelle"), noeud: g.querySelector(".tn-noeud-ficelle") };
    dessinerBallon(F, A, 0);
  }
  function animer(B) {
    function image(now) {
      if (!document.contains(B.s)) return;
      var dt = Math.min(.05, Math.max(0, (now - B.t) / 1000)), s = B.s;
      B.t = now;
      if (B.etat === "rideau") {
        // il traverse tout l'écran à mi-hauteur en tirant la page de Noël, la ligne dorée suit son pare-chocs arrière
        B.x += B.v * dt;
        B.y = milieu();
        var sr = s.getBoundingClientRect(), k = echelle(), arr = sr.left + B.arriere * k;
        avancerRideau(arr - 24, arr + 1, sr.bottom - 27 * k);
        if (semerEtoiles && Math.random() < .7) semerEtoiles(arr - 24, Math.random() * innerHeight);
        if (arr - 24 > innerWidth + 2) {
          finirRideau();
          if (lire(CLE) === "ouvert" || lire(CLE + "-plus-tard", true)) {
            s.remove(); if (balade === B) balade = null; if (scene === s) scene = null;
            badge(lire(CLE) === "ouvert");
            return;
          }
          // puis il revient par la droite, en bas, et commence sa tournée
          B.x = innerWidth + 20; B.y = 0; s.classList.remove("tn-vole"); tourner(B, -1);
          B.etat = "route"; B.v = (mobile ? 150 : 260) / LENTEUR;
          // première place libre plutôt dans la moitié droite : il arrive vite
          var c2 = null;
          for (var i2 = 0; i2 < 16 && c2 === null; i2++) { var cc = xMax(250) * (.45 + Math.random() * .45); if (!gene(cc)) c2 = cc; }
          if (c2 === null) c2 = choisirArret(-1e4, 0, xMax(250));
          B.cible = Math.round(c2 !== null ? c2 : xMax(250) * (.45 + Math.random() * .45));
        }
      } else if (B.etat === "route" || B.etat === "sortie") {
        var d = B.cible - B.x, pas = B.v * dt;
        tourner(B, d < 0 ? -1 : 1);
        if (Math.abs(d) <= pas) {
          B.x = B.cible;
          if (B.etat === "sortie") { s.remove(); if (balade === B) balade = null; return; }
          escale(B, now);
        } else B.x += (d < 0 ? -1 : 1) * pas;
      } else if (B.etat === "vol") {
        B.p = Math.min(1, B.p + dt / B.duree);
        var e = B.p * B.p * (3 - 2 * B.p), nx = B.x0 + (B.x1 - B.x0) * e, ny = 4 * B.h * e * (1 - e);
        var vx = Math.abs(nx - B.x), vy = -(ny - B.y);
        if (vx + Math.abs(vy) > .01) B.rot = Math.max(-38, Math.min(38, Math.atan2(vy, vx) * 180 / Math.PI * B.dir));
        B.x = nx; B.y = ny;
        var r = B.veh.getBoundingClientRect();
        if (semerEtoiles) semerEtoiles(B.dir > 0 ? r.left + r.width * .12 : r.right - r.width * .12, r.top + r.height * .75);
        if (B.p >= 1) {
          B.y = 0; B.rot = 0;
          confettis(r.left + r.width / 2, r.bottom - 4, 28, true);
          escale(B, now);
        }
      } else if (B.etat === "chute") {   // cadeau ouvert en plein vol : il redescend doucement
        B.y = Math.max(0, B.y - 520 / LENTEUR * dt); B.rot *= .85;
        if (!B.y) { B.rot = 0; B.etat = "fini"; s.classList.remove("tn-vole"); }
      } else if (B.etat === "pause") {
        if (now > B.fin && libre(B)) repartir(B);
      }
      ballon(B, dt, now);
      placer(B);
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  }
  function lutin(nom, vite, rideau) {
    nom = VEHICULES[nom] ? nom : "voiture";
    vehiculeActuel = nom;
    var v = VEHICULES[nom]();
    var bx = Math.max(0, v.bulle[0] - 40), bb = Math.round(150 - v.bulle[1] + 8), bxG = Math.max(0, 250 - v.bulle[0] - 40);
    scene = el("div", "tn-lutin" + (v.cache ? " tn-bras-cache" : ""));
    scene.setAttribute("data-vehicule", nom);
    // quand il roule vers la gauche, le dessin est retourné : la bulle passe au-dessus de la tête retournée
    scene.style.setProperty("--bdx", (bxG - bx) + "px");
    scene.innerHTML =
      '<div class="tn-echelle">' +
      '<button type="button" class="tn-scene" aria-label="Le lutin vous apporte un cadeau de fin d\'année : cliquez pour l\'ouvrir">' +
      dessinerScene(v) +
      '</button>' +
      '<div class="tn-bulle-zone" style="left:' + bx + 'px;bottom:' + bb + 'px"><span class="tn-bulle" aria-hidden="true">' + BULLE + '</span>' +
      '<button type="button" class="tn-fermer" aria-label="Plus tard">✕</button></div>' +
      '</div>';
    scene.insertAdjacentHTML("afterbegin", ballonHTML(numeroScene));
    var s = scene, bouton = s.querySelector(".tn-scene"), gb = s.querySelector(".tn-ballon");
    var B = reduit ? null : { s: s, sc: bouton, veh: s.querySelector(".tn-vehicule"), x: -250 * echelle() - 40, y: 0, rot: 0, dir: 1, etat: "route",
      t: performance.now(), premier: true, vite: vite, escale: 0,
      ancre: ANCRES[nom] || [12, 95], bs: 0, bx: null,
      ballon: { svg: gb, corps: gb.querySelector(".tn-ballon-corps"), fil: gb.querySelector(".tn-ficelle"), noeud: gb.querySelector(".tn-noeud-ficelle") } };
    if (B) placer(B);
    document.body.appendChild(s);
    bouton.addEventListener("click", function (e) {
      // clic à la souris ou au doigt sur le lutin lui-même : il rit (3 clics rapides : salto)
      if (e.detail > 0 && e.target.closest && e.target.closest(".tn-elfe") && !s.classList.contains("tn-ouvert")) { chatouiller(e.detail); return; }
      ouvrir();
    });
    s.querySelector(".tn-bulle").addEventListener("click", ouvrir);
    gb.querySelector(".tn-ballon-corps").addEventListener("click", function () { suivre("noel_etoile_clic"); ouvrir(); });
    s.querySelector(".tn-fermer").addEventListener("click", function () {
      ecrire(CLE + "-plus-tard", "1", true);
      suivre("noel_lutin_ferme");
      partir();
      badge(false);
    });
    if (!B) { s.classList.add("tn-pose", "tn-arrive"); ballonFixe(s, nom); suivre("noel_lutin_vu", { vehicule: nom }); return; }
    // la souris s'approche : il s'arrête pour qu'on puisse cliquer sur le cadeau
    s.addEventListener("pointerover", function () {
      B.survol = true;
      // il ne s'arrête que s'il est entièrement à l'écran (pas à moitié dehors en entrant)
      if (B.etat === "route" && B.x >= 0 && B.x <= xMax(250)) escale(B, performance.now());
    });
    s.addEventListener("pointerout", function (e) {
      if (e.relatedTarget && s.contains(e.relatedTarget)) return;
      B.survol = false;
      B.fin = Math.max(B.fin || 0, performance.now() + 1500);
    });
    balade = B;
    // position du pare-chocs arrière dans le dessin (pour accrocher la corde du rideau)
    B.arriere = (B.veh.getBoundingClientRect().left - s.getBoundingClientRect().left) / echelle();
    if (rideau) {
      B.etat = "rideau";
      B.y = milieu();
      s.classList.add("tn-vole");   // en l'air : ni ombre ni neige soulevée
      B.v = (innerWidth + 250 * echelle() + 80) / ((mobile ? 3 : 4.8) * LENTEUR);   // traversée en 4,8 s × lenteur (3 s × lenteur sur téléphone)
      B.bs = tailleBallon(B);
    } else {
      var c1 = choisirArret(-1e4, 0, xMax(250) * .6);
      B.cible = Math.round(c1 !== null ? c1 : (choisirArret(-1e4, 0, xMax(250)) || 0));
      B.v = (B.cible - B.x) / ((vite ? 1.9 : 2.9) * LENTEUR);
      B.bs = tailleBallon(B);
    }
    s.classList.add("tn-roule");
    animer(B);
  }
  function ouvrir() {
    if (!scene) return;
    if (scene.classList.contains("tn-ouvert")) { ouvrirCarte(); return; }
    finirRideau();
    if (balade && balade.s === scene) { balade.etat = (balade.etat === "vol" || balade.etat === "rideau") ? "chute" : "fini"; balade.lache = true; }
    else { var gbf = scene.querySelector(".tn-ballon"); if (gbf) gbf.remove(); }
    scene.classList.remove("tn-roule", "tn-dort", "tn-montre");
    scene.classList.add("tn-arrive", "tn-ouvert");
    ecrire(CLE, "ouvert");
    suivre("noel_cadeau_ouvert", { origine: "lutin", vehicule: vehiculeActuel });
    var c = scene.querySelector(".tn-cadeau"), r = c ? c.getBoundingClientRect() : scene.getBoundingClientRect();
    setTimeout(function () { confettis(r.left + r.width / 2, r.top + r.height * .3, mobile ? 110 : 170); }, reduit ? 0 : 320);
    setTimeout(ouvrirCarte, reduit ? 0 : 820);
  }
  function partir(vite) {
    if (!scene) return;
    var s = scene, B = balade && balade.s === s ? balade : null;
    scene = null;
    finirRideau();
    if (!B) { s.remove(); return; }
    s.classList.remove("tn-arrive", "tn-pose", "tn-dort", "tn-montre", "tn-salue", "tn-vole");
    s.classList.add("tn-roule", "tn-sort");
    B.y = 0; B.rot = 0;
    B.cible = B.x < xMax(250) / 2 ? -250 * echelle() - 60 : innerWidth + 20;
    B.v = (vite ? 560 : 320) / LENTEUR;
    B.etat = "sortie";
  }
  function changerVehicule(nom) {
    if (!scene || nom === vehiculeActuel || scene.classList.contains("tn-ouvert")) return;
    partir(true);
    setTimeout(function () { if (!scene) lutin(nom, true); }, reduit ? 0 : 900);
  }
  function chatouiller(n) {
    if (!scene) return;
    if (n >= 3) { salto(); return; }
    var s = scene;
    s.classList.remove("tn-rit"); void s.offsetWidth; s.classList.add("tn-rit");
    setTimeout(function () { s.classList.remove("tn-rit"); }, 900);
    dire('Hihi ! Ça chatouille ! <small>Le cadeau, c\'est juste à côté \u{1F381}</small>', 2600);
    if (n === 1) suivre("noel_lutin_chatouille");
  }
  function salto() {
    var s = scene;
    if (!s || s.classList.contains("tn-salto")) return;
    s.classList.remove("tn-rit");
    s.classList.add("tn-salto");
    dire('Youhouuu ! <small>Salto réussi !</small>', 1800);
    setTimeout(function () {
      s.classList.remove("tn-salto");
      var r = s.querySelector(".tn-vehicule").getBoundingClientRect();
      confettis(r.left + r.width / 2, r.bottom - 6, 40, true);
    }, reduit ? 0 : 1050);
    suivre("noel_lutin_salto");
  }

  // Le lutin vivant : regard, doigt tendu vers les boutons de devis, sommeil, réveil.
  var SEL_CTA = ".btn, .cta-btn, .cta-btn-modal, .sticky-cta a, .veh-cta, .msheet-cta";
  function vivant() {
    var sx = 0, sy = 0, raf = 0, cta = null, activiteA = Date.now();
    function q(sel) { return scene && scene.querySelector(sel); }
    function gare() { return scene && scene.classList.contains("tn-arrive") && !scene.classList.contains("tn-ouvert") && !scene.classList.contains("tn-sort") && !scene.classList.contains("tn-roule"); }
    function regarder(x, y) {
      var v = q(".tn-visage"), p = q(".tn-pupilles");
      if (!v || !p) return;
      var r = v.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), d = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, d / 70);
      var sens = scene.classList.contains("tn-gauche") ? -1 : 1;   // dessin retourné : le regard aussi
      p.setAttribute("transform", "translate(" + fx(sens * dx / d * 2.1 * k) + " " + fx(dy / d * 1.8 * k) + ")");
    }
    function montrer(b) {
      if (!gare() || scene.classList.contains("tn-dort")) return;
      var ep = q(".tn-epaule"), bras = q(".tn-bras-v");
      if (!ep || !bras) return;
      var rb = b.getBoundingClientRect(), tx = rb.left + rb.width / 2, ty = rb.top + rb.height / 2;
      // il se tourne vers le bouton avant de le montrer
      var rs = q(".tn-vehicule").getBoundingClientRect();
      if (balade && balade.s === scene) { tourner(balade, tx < rs.left + rs.width / 2 ? -1 : 1); placerBulle(balade); }
      var r = ep.getBoundingClientRect();
      var a = Math.atan2(ty - (r.top + r.height / 2), tx - (r.left + r.width / 2)) * 180 / Math.PI;
      if (scene.classList.contains("tn-gauche")) { a = 180 - a; if (a > 180) a -= 360; }
      bras.style.transform = "rotate(" + fx(Math.max(-165, Math.min(35, a))) + "deg)";
      scene.classList.add("tn-montre");
      regarder(tx, ty);
      dire('C\'est par là ! <small>Votre devis en 2 minutes \u{1F449}</small>');
    }
    function lacher() {
      var bras = q(".tn-bras-v");
      if (bras) bras.style.transform = "";
      if (scene) { scene.classList.remove("tn-montre"); if (gare()) dire(BULLE); }
      if (balade && balade.s === scene) balade.fin = Math.max(balade.fin || 0, performance.now() + 1500);
    }
    function dormir() { scene.classList.add("tn-dort"); lacher(); suivre("noel_lutin_dort"); }
    function reveil() {
      var s = scene;
      s.classList.remove("tn-dort");
      s.classList.add("tn-sursaut");
      setTimeout(function () { s.classList.remove("tn-sursaut"); }, 700);
      dire('Oh ! Je m\'étais assoupi… <small>Votre cadeau vous attend \u{1F381}</small>', 3200);
      if (balade && balade.s === s) balade.fin = performance.now() + 3000;
    }
    function activite() {
      activiteA = Date.now();
      if (scene && scene.classList.contains("tn-dort")) reveil();
    }
    window.addEventListener("pointermove", function (e) {
      activite();
      if (e.pointerType !== "mouse") return;
      sx = e.clientX; sy = e.clientY;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (gare() && !cta) regarder(sx, sy); });
    }, { passive: true });
    ["pointerdown", "keydown", "scroll", "wheel", "touchstart"].forEach(function (t) { window.addEventListener(t, activite, { passive: true }); });
    document.addEventListener("pointerover", function (e) {
      if (e.pointerType !== "mouse" || !e.target.closest) return;
      var b = e.target.closest(SEL_CTA);
      if (b && b !== cta && !b.closest(".tn-lutin, .tn-voile")) { cta = b; montrer(b); }
    }, true);
    document.addEventListener("pointerout", function (e) {
      if (!cta) return;
      var vers = e.relatedTarget;
      if (vers && cta.contains(vers)) return;
      if (e.target === cta || cta.contains(e.target)) { cta = null; lacher(); }
    }, true);
    setInterval(function () {
      if (!gare() || scene.classList.contains("tn-dort")) return;
      if (Date.now() - activiteA > CONFIG.dodo) { dormir(); return; }
      if (!survol) {   // sur mobile, il regarde un peu partout
        var p = q(".tn-pupilles");
        if (p && Math.random() < .5) p.setAttribute("transform", "translate(" + fx((Math.random() - .5) * 4) + " " + fx((Math.random() - .5) * 3) + ")");
      }
    }, 1000);
    // Accueil : quand on change de véhicule dans le simulateur, le lutin revient avec le bon véhicule.
    var sel = document.getElementById("sim-veh");
    if (sel) sel.addEventListener("change", function () {
      var n = SIM_VEH[sel.value];
      if (n) { changerVehicule(n); suivre("noel_lutin_change", { vehicule: n }); }
    });
  }

  /* ------------------------------------------------------------------ offre sur l'accueil */
  // Ordinateur : ticket posé dans l'espace libre au-dessus du simulateur + sceau « 5 € » sur son coin.
  // Mobile : le simulateur est sous la ligne de flottaison, le ticket entre en haut de la carte
  // sans rien décaler de visible (si le simulateur est déjà à l'écran, on s'abstient).
  function promoAccueil() {
    var sim = document.getElementById("simulateur");
    if (!sim) return;
    var p = el("div", "tn-promo",
      '<p class="tn-promo-titre"><span aria-hidden="true">\u{1F381}</span> Fêtes de fin d\'année : <b>' + CONFIG.montant + ' offerts</b></p>' +
      '<p class="tn-promo-sous">Sur tous les contrats, sans code, jusqu\'au 25/12 inclus</p>' + compteurHTML());
    if (window.matchMedia("(min-width: 881px)").matches) {
      p.classList.add("tn-promo-flottant");
      sim.appendChild(p);
      // place réelle au-dessus du simulateur (dépend de la hauteur du texte à gauche)
      var hero = sim.closest(".hero"), hautHero = hero ? hero.getBoundingClientRect().top + 12 : -1e9;
      if (p.getBoundingClientRect().top < hautHero) p.style.bottom = "calc(100% + 8px)";
      if (p.getBoundingClientRect().top < hautHero) { p.remove(); p = null; }
      var sceau = el("div", "tn-sceau", "<b>" + CONFIG.montant + "</b><small>offerts</small>");
      sceau.setAttribute("aria-hidden", "true");
      sim.appendChild(sceau);
    } else {
      if (sim.getBoundingClientRect().top < window.innerHeight + 40) return;
      p.classList.add("tn-promo-dedans");
      sim.insertBefore(p, sim.firstChild);
    }
    if (p) { brancherCompteur(p); suivre("noel_promo_vue"); }
  }

  /* ------------------------------------------------------------------ démarrage */
  function demarrer() {
    decor();
    var avantNoel = Date.now() < CONFIG.finOffre, offre = CONFIG.offre && avantNoel;
    if (offre) bandeauMobile();
    if (avantNoel) habiller();   // avant la neige, qui pose ses tas dans les boutons
    boutonPause();
    neige();
    // ?lutin dans l'adresse : le lutin revient même si le cadeau a déjà été ouvert ;
    // ?lutin=bus (camion, tracteur...) : il arrive dans ce véhicule. Pratique pour tester.
    // Sans offre, ?lutin affiche seulement la version en ligne (vérification du déploiement).
    var force = /[?&]lutin(=([a-z]+))?(&|$)/.exec(location.search);
    if (force && !offre) {
      var info = el("div", "", "Décoration de Noël seule (sans lutin ni offre) · version " + VERSION);
      info.setAttribute("role", "status");
      info.style.cssText = "position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:9999;background:#14532D;color:#fff;font:600 14px/1.3 system-ui,sans-serif;padding:10px 16px;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.3);text-align:center;width:max-content;max-width:calc(100vw - 24px)";
      document.body.appendChild(info);
      setTimeout(function () { info.remove(); }, 7000);
    }
    if (!offre) return;   // décoration seule (choix du 09/12), et après Noël
    promoAccueil();
    vivant();
    if (force) {
      try { localStorage.removeItem(CLE); sessionStorage.removeItem(CLE + "-plus-tard"); sessionStorage.removeItem(CLE + "-rideau"); } catch (e) {}
      // confirmation visible pour le propriétaire : IP reconnue et version en ligne
      var ok = el("div", "", (Date.now() >= CONFIG.ouverture ? "Fêtes en ligne pour tout le monde \u2713" : "Préversion des fêtes\u00a0: connexion reconnue \u2713") + " · lutin version " + VERSION +
        (mouvementReduit ? "<br>Cet appareil demande de réduire les animations\u00a0: elles sont quand même jouées (bouton pause en bas à droite pour les couper)." : "") +
        (calme ? "<br>Animations coupées dans ce navigateur (bouton lecture en bas à droite pour les relancer)." : ""));
      ok.setAttribute("role", "status");
      ok.style.cssText = "position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:9999;background:#14532D;color:#fff;font:600 14px/1.3 system-ui,sans-serif;padding:10px 16px;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.3);text-align:center;width:max-content;max-width:calc(100vw - 24px)";
      document.body.appendChild(ok);
      setTimeout(function () { ok.remove(); }, mouvementReduit ? 15000 : 7000);
    }
    var etat = lire(CLE), plusTard = lire(CLE + "-plus-tard", true);
    var nom = force && force[2] && VEHICULES[force[2]] ? force[2] : vehiculeDeLaPage();
    // le lutin tire la page de Noël à travers l'écran : à chaque arrivée sur l'accueil (là où arrivent
    // les clients des annonces), et sur les autres pages seulement à la première page de la visite
    var accueil = /^\/(index\.html)?$/.test(location.pathname);
    if (!reduit && !plusTard && (accueil || !lire(CLE + "-rideau", true))) {
      preparerRideau();
      setTimeout(function () { if (!scene) lutin(nom, false, true); else finirRideau(); }, 150);
      return;
    }
    if (etat === "ouvert") { badge(true); return; }
    if (plusTard) { badge(false); return; }
    setTimeout(function () { if (!scene && !lire(CLE)) lutin(nom); }, reduit ? 400 : (force ? 800 : CONFIG.apparitionLutin));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();

  // Retour sur l'accueil avec le bouton « Retour » : le navigateur réaffiche la page telle qu'on l'avait quittée
  // (déjà habillée, sans relancer les scripts). On recache Noël et le lutin repasse en tirant la page.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted || reduit || !CONFIG.offre || Date.now() >= CONFIG.finOffre) return;
    if (!/^\/(index\.html)?$/.test(location.pathname) || lire(CLE + "-plus-tard", true)) return;
    if (voile && !voile.hidden) { voile.classList.remove("tn-vu"); voile.hidden = true; }
    if (scene) { var s = scene; scene = null; s.remove(); }
    balade = null;
    if (leBadge) { leBadge.remove(); leBadge = null; }
    if (R && !R.fini) finirRideau();
    preparerRideau();
    setTimeout(function () { if (!scene) lutin(vehiculeDeLaPage(), false, true); }, 150);
  });

  // Pour la préversion : tempoNoel.reset() fait revenir le lutin, tempoNoel.vehicule("camion") change son véhicule.
  window.tempoNoel = {
    reset: function () { try { localStorage.removeItem(CLE); sessionStorage.removeItem(CLE + "-plus-tard"); } catch (e) {} location.reload(); },
    vehicule: function (nom) { if (!VEHICULES[nom]) return Object.keys(VEHICULES); if (scene) changerVehicule(nom); else lutin(nom, true); return nom; },
    _scene: function (nom) { return dessinerScene(VEHICULES[nom]()); },
    _liste: Object.keys(VEHICULES),
    _envol: function () { if (balade && balade.etat === "pause") repartir(balade, true); },
    _balade: function () { return balade; },
    _xmax: function () { return xMax(250); },
    _placerBulle: function () { if (balade) placerBulle(balade); },
    version: VERSION
  };
})();
