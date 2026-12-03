/* Noël 2026 sur tempo-assurance.com
   - neige qui tombe sur les pages (canvas, ne bloque aucun clic, s'arrête quand l'onglet est caché) ;
   - neige qui pend sous l'en-tête et bonnet de Noël sur le logo ;
   - un lutin arrive en tirant un cadeau sur sa luge ; au clic, le cadeau s'ouvre (confettis)
     et une carte annonce « 5 € offerts » avec le code ;
   - le cadeau ouvert reste accessible sur tout le site par un petit badge.
   Chargé par site.js pendant les fêtes. Préversion : le .htaccess ne sert ce fichier qu'à l'IP du
   propriétaire, les autres visiteurs reçoivent noel-vide.js.
   Tout est en position fixe ou absolue : aucun décalage de mise en page (CLS). */
(function () {
  "use strict";
  if (window.__tempoNoel) return;
  window.__tempoNoel = true;

  var CONFIG = {
    fin: new Date(2027, 0, 7),            // plus rien à partir du 7 janvier 2027
    // Fin de l'offre : 25 décembre 2026 inclus, heure de Paris (26/12 à 00 h = 25/12 à 23 h UTC).
    // Après cette date, il reste la neige et la guirlande jusqu'au 6 janvier, sans lutin ni offre.
    finOffre: Date.UTC(2026, 11, 25, 23, 0, 0),
    montant: "5 €",
    apparitionLutin: 2500,                // délai avant l'arrivée du lutin (ms)
    lienDevis: "/devis-ou-souscription.html",
    email: "contact@matemporaire.com",
    // Conditions fixées par le propriétaire le 03/12/2026 : sans code, tous les contrats, jusqu'à Noël.
    conditionsValidees: true,
    conditions: "Offre de Noël : 5 € offerts sur chaque contrat d'assurance temporaire souscrit sur " +
      "tempo-assurance.com jusqu'au 25 décembre 2026 inclus. Sans code, rien à saisir."
  };
  if (new Date() >= CONFIG.fin) return;

  var reduit = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = window.matchMedia && window.matchMedia("(max-width: 768px)").matches;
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

  /* ------------------------------------------------------------------ styles */
  var css = [
    ".tn-neige,.tn-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}",
    ".tn-invisible{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    ".tn-neige{z-index:140}.tn-fx{z-index:460}",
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
    ".tn-bonnet{position:absolute;left:-6px;top:-9px;width:40px;height:auto;pointer-events:none;transform:rotate(-24deg);z-index:3;filter:drop-shadow(0 2px 2px rgba(0,0,0,.28))}",
    "@media (max-width:959.9px){.tn-bonnet{width:30px;left:-5px;top:-11px}}",

    /* scène du lutin */
    ".tn-lutin{position:fixed;left:10px;bottom:10px;z-index:150;width:250px;height:150px;transform:translateX(-320px);pointer-events:none}",
    ".tn-lutin.tn-entre{animation:tn-entree 4.6s cubic-bezier(.33,.05,.3,1) forwards}",
    ".tn-lutin.tn-pose{transform:none}",
    ".tn-lutin.tn-sort{animation:tn-sortie 2.4s ease-in forwards}",
    "@keyframes tn-entree{from{transform:translateX(-320px)}to{transform:translateX(0)}}",
    "@keyframes tn-sortie{from{transform:translateX(0)}to{transform:translateX(-340px)}}",
    ".tn-echelle{position:absolute;inset:0;transform-origin:0 100%}",
    "@media (max-width:768px){.tn-lutin{bottom:calc(78px + env(safe-area-inset-bottom));left:4px}.tn-echelle{transform:scale(.74)}}",
    ".tn-scene{position:absolute;inset:0;border:0;background:none;padding:0;margin:0;cursor:pointer;pointer-events:none;-webkit-tap-highlight-color:transparent;font:inherit}",
    ".tn-scene:focus-visible{outline:3px solid #F5B942;outline-offset:4px;border-radius:14px}",
    ".tn-scene svg{width:100%;height:100%;overflow:visible;display:block}",
    ".tn-scene svg *{pointer-events:visiblePainted}",
    ".tn-scene .tn-poudre,.tn-scene .tn-etincelle{pointer-events:none}",
    "@media (min-width:1280px){.tn-echelle{transform:scale(1.12)}}",
    ".tn-sens{transform-box:view-box;transform-origin:125px 75px}",
    ".tn-sort .tn-sens{transform:scaleX(-1)}",

    /* mouvements du lutin (transform-origin en unités du dessin) */
    ".tn-jambe-a,.tn-jambe-b{transform-box:view-box}",
    ".tn-jambe-a{transform-origin:177px 104px}.tn-jambe-b{transform-origin:167px 104px}",
    ".tn-marche .tn-jambe-a{animation:tn-pas .42s ease-in-out infinite alternate}",
    ".tn-marche .tn-jambe-b{animation:tn-pas .42s ease-in-out infinite alternate-reverse}",
    "@keyframes tn-pas{from{transform:rotate(24deg)}to{transform:rotate(-24deg)}}",
    ".tn-haut{transform-box:view-box;transform-origin:172px 104px}",
    ".tn-marche .tn-haut{animation:tn-balance .42s ease-in-out infinite alternate}",
    "@keyframes tn-balance{from{transform:translateY(0) rotate(-2deg)}to{transform:translateY(-3px) rotate(1deg)}}",
    ".tn-bras-a{transform-box:view-box;transform-origin:183px 73px}",
    ".tn-marche .tn-bras-a{animation:tn-bras .42s ease-in-out infinite alternate}",
    "@keyframes tn-bras{from{transform:rotate(-26deg)}to{transform:rotate(18deg)}}",
    ".tn-arrive .tn-bras-a{animation:tn-salut 1.1s ease-in-out 3}",
    "@keyframes tn-salut{0%,100%{transform:rotate(0)}25%,75%{transform:rotate(-150deg)}50%{transform:rotate(-125deg)}}",
    ".tn-pompon{transform-box:view-box;transform-origin:147px 19px;animation:tn-pompon 1.6s ease-in-out infinite alternate}",
    "@keyframes tn-pompon{from{transform:rotate(-9deg)}to{transform:rotate(12deg)}}",
    ".tn-oeil{transform-box:fill-box;transform-origin:center;animation:tn-cligne 4.2s infinite}",
    "@keyframes tn-cligne{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}",
    ".tn-luge{transform-box:view-box;transform-origin:60px 134px}",
    ".tn-marche .tn-luge{animation:tn-glisse .84s ease-in-out infinite}",
    "@keyframes tn-glisse{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-1.5px) rotate(-1.2deg)}}",
    ".tn-poudre{opacity:0}",
    ".tn-marche .tn-poudre{animation:tn-poudre .84s ease-out infinite}",
    ".tn-marche .tn-poudre.p2{animation-delay:.28s}.tn-marche .tn-poudre.p3{animation-delay:.56s}",
    "@keyframes tn-poudre{0%{opacity:.9;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(-16px,-10px) scale(1.4)}}",
    ".tn-poudre{transform-box:fill-box;transform-origin:center}",
    ".tn-halo{opacity:0;transform-box:fill-box;transform-origin:center}",
    ".tn-arrive .tn-halo{animation:tn-halo 1.8s ease-in-out infinite}",
    "@keyframes tn-halo{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:.85;transform:scale(1.08)}}",
    ".tn-cadeau{transform-box:view-box;transform-origin:56px 118px}",
    ".tn-arrive .tn-cadeau{animation:tn-tremble 2.6s ease-in-out 1s infinite}",
    "@keyframes tn-tremble{0%,82%,100%{transform:rotate(0)}85%{transform:rotate(-5deg)}88%{transform:rotate(5deg)}91%{transform:rotate(-4deg)}94%{transform:rotate(3deg)}}",
    ".tn-scene:hover .tn-cadeau{animation:tn-tremble .9s ease-in-out infinite}",
    ".tn-etincelle{opacity:0;transform-box:fill-box;transform-origin:center}",
    ".tn-arrive .tn-etincelle{animation:tn-etincelle 2.2s ease-in-out infinite}",
    ".tn-arrive .tn-etincelle.e2{animation-delay:.7s}.tn-arrive .tn-etincelle.e3{animation-delay:1.4s}",
    "@keyframes tn-etincelle{0%,100%{opacity:0;transform:scale(.2) rotate(0)}50%{opacity:1;transform:scale(1) rotate(90deg)}}",
    ".tn-couvercle{transform-box:view-box;transform-origin:56px 80px;transition:transform .9s cubic-bezier(.2,.7,.2,1),opacity .9s}",
    ".tn-ouvert .tn-couvercle{transform:translate(-26px,-70px) rotate(-38deg);opacity:0}",
    ".tn-ouvert .tn-cadeau{animation:tn-secoue .35s linear}",
    "@keyframes tn-secoue{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}",
    ".tn-ouvert .tn-haut{animation:tn-saut .6s ease-out .25s}",
    "@keyframes tn-saut{0%,100%{transform:translateY(0)}45%{transform:translateY(-14px)}}",

    /* bulle */
    ".tn-bulle-zone{position:absolute;left:118px;bottom:150px}",
    ".tn-bulle{position:relative;display:block;width:max-content;max-width:190px;cursor:pointer;background:#fff;color:#0F172A;border-radius:14px;padding:8px 12px;font:700 13.5px/1.3 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;box-shadow:0 10px 30px rgba(15,23,42,.25);border:2px solid #F5B942;opacity:0;transform:translateY(8px) scale(.9);transform-origin:20% 100%;transition:opacity .35s,transform .35s cubic-bezier(.3,1.6,.5,1);text-align:left}",
    ".tn-bulle::after{content:'';position:absolute;left:34px;bottom:-9px;width:14px;height:14px;background:#fff;border-right:2px solid #F5B942;border-bottom:2px solid #F5B942;transform:rotate(45deg)}",
    ".tn-bulle small{display:block;font-weight:600;color:#B45309;font-size:12px;margin-top:2px}",
    ".tn-arrive .tn-bulle{opacity:1;transform:none;pointer-events:auto}",
    ".tn-ouvert .tn-bulle{opacity:0}",
    ".tn-fermer{position:absolute;right:-13px;top:-13px;width:28px;height:28px;padding:0;border-radius:50%;border:1px solid #CBD5E1;background:#fff;color:#334155;font:700 16px/1 system-ui,sans-serif;cursor:pointer;pointer-events:auto;opacity:0;transition:opacity .3s;box-shadow:0 4px 12px rgba(15,23,42,.18)}",
    ".tn-arrive .tn-fermer{opacity:1}",
    ".tn-ouvert .tn-fermer{display:none}",
    "@media (max-width:768px){.tn-fermer{width:38px;height:38px;right:-17px;top:-17px}}",

    /* carte du cadeau */
    ".tn-voile{position:fixed;inset:0;z-index:450;background:rgba(7,11,20,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;transition:opacity .35s}",
    ".tn-voile.tn-vu{opacity:1}",
    ".tn-voile[hidden]{display:none}",
    ".tn-carte{position:relative;overflow-x:hidden;overflow-y:auto;max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);width:100%;max-width:420px;border-radius:24px;padding:34px 26px 22px;color:#fff;text-align:center;background:radial-gradient(120% 90% at 80% 0%,#2563EB 0%,#16265c 45%,#0B1226 80%);border:2px solid rgba(245,185,66,.85);box-shadow:0 30px 90px rgba(0,0,0,.55),0 0 0 6px rgba(245,185,66,.12);transform:scale(.6) translateY(30px);transition:transform .6s cubic-bezier(.2,1.5,.4,1);font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}",
    ".tn-vu .tn-carte{transform:none}",
    ".tn-fond{position:absolute;left:0;top:0;right:0;height:100%;min-height:420px;overflow:hidden;border-radius:22px;pointer-events:none}",
    ".tn-rayons{position:absolute;left:50%;top:180px;width:760px;height:760px;margin:-380px 0 0 -380px;background:repeating-conic-gradient(from 0deg,rgba(255,226,140,.16) 0 9deg,transparent 9deg 24deg);border-radius:50%;animation:tn-tourne 26s linear infinite;pointer-events:none;-webkit-mask:radial-gradient(circle,#000 20%,transparent 62%);mask:radial-gradient(circle,#000 20%,transparent 62%)}",
    "@keyframes tn-tourne{to{transform:rotate(360deg)}}",
    ".tn-ruban{position:absolute;top:22px;right:-46px;width:180px;padding:5px 0;background:linear-gradient(90deg,#B91C1C,#EF4444,#B91C1C);transform:rotate(38deg);font:800 11px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;box-shadow:0 4px 12px rgba(0,0,0,.35)}",
    ".tn-contenu{position:relative}",
    ".tn-sur{margin:0 0 4px;font:italic 700 26px/1.1 Georgia,'Times New Roman',serif;color:#FDE68A;text-shadow:0 2px 10px rgba(245,185,66,.45)}",
    ".tn-carte h2{margin:6px 0 2px;color:#fff;font-size:22px;font-weight:800;letter-spacing:-.01em;line-height:1.1}",
    ".tn-montant{display:block;font-size:76px;font-weight:900;line-height:1;letter-spacing:-.03em;background:linear-gradient(100deg,#B7791F 0%,#FDE68A 25%,#F5B942 45%,#FFF7D1 55%,#D69E2E 75%,#B7791F 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:tn-brille 3.2s linear infinite;filter:drop-shadow(0 6px 18px rgba(245,185,66,.35))}",
    "@keyframes tn-brille{from{background-position:120% 0}to{background-position:-100% 0}}",
    ".tn-txt{margin:6px 0 16px;color:#CBD5E1;font-size:15px;line-height:1.45}",
    /* compte à rebours */
    ".tn-cd-titre{margin:0 0 7px;font-size:12px;font-weight:700;color:#FDE68A;text-transform:uppercase;letter-spacing:.1em}",
    ".tn-cd{display:flex;justify-content:center;gap:8px;margin:0 auto 18px}",
    ".tn-cd-b{min-width:60px;padding:9px 4px 7px;border-radius:11px;background:rgba(255,255,255,.08);border:1px solid rgba(253,230,138,.45);overflow:hidden}",
    ".tn-cd-b b{display:inline-block;font:800 26px/1 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#fff;font-variant-numeric:tabular-nums}",
    ".tn-cd-b small{display:block;margin-top:5px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#93A7C9}",
    ".tn-tic{animation:tn-tic .38s cubic-bezier(.2,1.4,.4,1)}",
    "@keyframes tn-tic{from{transform:translateY(-55%);opacity:0}to{transform:none;opacity:1}}",
    "@media (max-width:380px){.tn-cd{gap:6px}.tn-cd-b{min-width:52px}.tn-cd-b b{font-size:22px}}",

    /* ticket de l'accueil, au-dessus ou en haut du simulateur */
    "#simulateur{position:relative}",
    ".tn-promo{position:relative;border-radius:16px;padding:16px 14px 13px;background:linear-gradient(135deg,#991B1B 0%,#DC2626 55%,#B91C1C 100%);color:#fff;text-align:center;box-shadow:0 14px 34px rgba(0,0,0,.32),inset 0 0 0 2px rgba(253,230,138,.6);font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}",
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
    ".tn-sceau{position:absolute;top:-24px;right:-18px;z-index:2;width:80px;height:80px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#FFF3C4 0%,#F5B942 55%,#C9861A 100%);color:#7C2D12;box-shadow:0 10px 24px rgba(0,0,0,.35),inset 0 0 0 3px rgba(255,255,255,.55);transform:rotate(12deg);animation:tn-sceau 3.2s ease-in-out infinite;pointer-events:none;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}",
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
    ".tn-badge{position:fixed;left:12px;bottom:12px;z-index:150;display:inline-flex;align-items:center;gap:8px;border:2px solid #F5B942;border-radius:999px;padding:7px 14px 7px 8px;background:linear-gradient(180deg,#16265c,#0F172A);color:#fff;font:700 13.5px/1.2 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;cursor:pointer;box-shadow:0 10px 26px rgba(15,23,42,.35);transform:translateY(120px);transition:transform .5s cubic-bezier(.2,1.4,.4,1)}",
    ".tn-badge.tn-vu{transform:none}",
    ".tn-badge svg{width:26px;height:26px;flex:0 0 auto}",
    ".tn-badge b{color:#FDE68A}",
    "@media (max-width:768px){.tn-badge{bottom:calc(80px + env(safe-area-inset-bottom));left:8px;font-size:13px}}",

    "@media (prefers-reduced-motion:reduce){.tn-lutin,.tn-lutin *,.tn-carte,.tn-rayons,.tn-montant,.tn-badge,.tn-sceau,.tn-tic{animation:none !important;transition:none !important}.tn-lutin{transform:none}}"
  ].join("");
  var style = el("style");
  style.textContent = css;
  document.head.appendChild(style);

  /* ------------------------------------------------------------------ neige */
  function neige() {
    if (reduit) return;
    var c = el("canvas", "tn-neige");
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    var ctx = c.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, flocons = [], vent = 0, cibleVent = 0, souris = { x: -999, y: -999 };

    // Flocons pré-dessinés : un liseré gris très doux les rend visibles sur fond clair comme sur fond foncé.
    function lutinFlocon(r, cristal) {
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
    [1.3, 1.8, 2.4, 3].forEach(function (r) { formes.push({ img: lutinFlocon(r, false), r: r }); });
    [4.5, 6].forEach(function (r) { formes.push({ img: lutinFlocon(r, true), r: r, cristal: true }); });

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
    function taille() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(W * H / (mobile ? 15000 : 9500), mobile ? 70 : 170));
      while (flocons.length < n) flocons.push(nouveau());
      flocons.length = n;
    }
    taille();
    var tAttente;
    window.addEventListener("resize", function () { clearTimeout(tAttente); tAttente = setTimeout(taille, 150); }, { passive: true });
    if (!mobile) window.addEventListener("pointermove", function (e) { souris.x = e.clientX; souris.y = e.clientY; }, { passive: true });

    var der = 0, actif = true, t = 0;
    function image(now) {
      if (!actif) return;
      var dt = Math.min(.05, der ? (now - der) / 1000 : .016);
      der = now; t += dt;
      if (Math.random() < dt * .25) cibleVent = (Math.random() - .45) * 38;   // rafales douces
      vent += (cibleVent - vent) * dt * .6;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flocons.length; i++) {
        var p = flocons[i];
        p.y += p.vy * dt;
        p.x += (vent * p.prof + Math.sin(t * p.freq + p.ph) * p.amp * .9) * dt;
        var dx = p.x - souris.x, dy = p.y - souris.y, d2 = dx * dx + dy * dy;
        if (d2 < 6400) { var d = Math.sqrt(d2) || 1, k = (80 - d) / 80 * 140 * dt; p.x += dx / d * k; p.y += dy / d * k * .4; }
        if (p.y > H + 12) { flocons[i] = nouveau(-12); continue; }
        if (p.x > W + 12) p.x = -12; else if (p.x < -12) p.x = W + 12;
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

  /* ------------------------------------------------------------------ confettis */
  function confettis(x, y, n) {
    if (reduit) return;
    var c = el("canvas", "tn-fx");
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    var ctx = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var couleurs = ["#F5B942", "#FDE68A", "#DC2626", "#16A34A", "#ffffff", "#60A5FA"];
    var parts = [];
    for (var i = 0; i < n; i++) {
      var ang = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 260 + Math.random() * 520;
      parts.push({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: 3 + Math.random() * 5,
        rot: Math.random() * 6.28, vr: (Math.random() - .5) * 14, c: couleurs[i % couleurs.length],
        f: Math.random() < .25 ? "e" : (Math.random() < .5 ? "r" : "o"), vie: 1.6 + Math.random() * 1.2 });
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
        if (p.f === "e") etoile(p.r * 1.3);
        else if (p.f === "r") ctx.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9);
        else { ctx.beginPath(); ctx.arc(0, 0, p.r * .7, 0, 6.2832); ctx.fill(); }
        ctx.restore();
      });
      if (vivants) requestAnimationFrame(image); else c.remove();
    }
    requestAnimationFrame(image);
  }

  /* ------------------------------------------------------------------ dessin du lutin */
  var SCENE_SVG =
    '<svg viewBox="0 0 250 150" aria-hidden="true">' +
    '<defs>' +
    '<pattern id="tn-rayures" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="3" fill="#DC2626"/><rect y="3" width="8" height="3" fill="#fff"/></pattern>' +
    '<radialGradient id="tn-lueur"><stop offset="0" stop-color="#FDE68A" stop-opacity=".95"/><stop offset=".55" stop-color="#F5B942" stop-opacity=".35"/><stop offset="1" stop-color="#F5B942" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="tn-boite" x1="0" x2="1"><stop offset="0" stop-color="#EF4444"/><stop offset=".7" stop-color="#DC2626"/><stop offset="1" stop-color="#B91C1C"/></linearGradient>' +
    '</defs>' +
    '<g class="tn-sens">' +
    '<ellipse cx="60" cy="141" rx="54" ry="5" fill="rgba(15,23,42,.16)"/><ellipse cx="172" cy="141" rx="24" ry="4" fill="rgba(15,23,42,.18)"/>' +
    // halo et étincelles autour du cadeau
    '<circle class="tn-halo" cx="56" cy="96" r="50" fill="url(#tn-lueur)"/>' +
    '<path class="tn-etincelle" d="M18 70l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" fill="#FDE68A"/>' +
    '<path class="tn-etincelle e2" d="M96 58l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff"/>' +
    '<path class="tn-etincelle e3" d="M88 104l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#FDE68A"/>' +
    // poudre de neige derrière la luge
    '<circle class="tn-poudre" cx="10" cy="134" r="5" fill="#fff" stroke="#E2E8F0"/><circle class="tn-poudre p2" cx="14" cy="136" r="4" fill="#fff" stroke="#E2E8F0"/><circle class="tn-poudre p3" cx="8" cy="137" r="3.5" fill="#fff" stroke="#E2E8F0"/>' +
    // luge et cadeaux
    '<g class="tn-luge">' +
    '<path d="M12 137 H98 Q110 137 108 125" fill="none" stroke="#7C2D12" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M24 127 V137 M84 127 V137" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="14" y="120" width="84" height="8" rx="3" fill="#B45309" stroke="#7C2D12" stroke-width="1.5"/>' +
    '<rect x="78" y="96" width="20" height="24" rx="2" fill="#16A34A"/><rect x="86" y="96" width="4" height="24" fill="#F5B942"/><rect x="78" y="105" width="20" height="4" fill="#F5B942"/>' +
    '<g class="tn-cadeau">' +
    '<rect x="26" y="82" width="60" height="39" rx="3" fill="url(#tn-boite)"/>' +
    '<rect x="51" y="82" width="10" height="39" fill="#F5B942"/><rect x="51" y="82" width="3" height="39" fill="#FDE68A" opacity=".7"/>' +
    '<g class="tn-couvercle">' +
    '<rect x="22" y="72" width="68" height="13" rx="3" fill="#EF4444" stroke="#B91C1C" stroke-width="1"/>' +
    '<rect x="51" y="72" width="10" height="13" fill="#F5B942"/>' +
    '<path d="M56 70 C44 52 30 58 40 68 C44 72 50 71 56 70 Z" fill="#F5B942" stroke="#D69E2E" stroke-width="1.2"/>' +
    '<path d="M56 70 C68 52 82 58 72 68 C68 72 62 71 56 70 Z" fill="#F5B942" stroke="#D69E2E" stroke-width="1.2"/>' +
    '<circle cx="56" cy="70" r="4.4" fill="#FDE68A" stroke="#D69E2E" stroke-width="1.2"/>' +
    '</g></g></g>' +
    // corde
    '<path d="M106 126 Q124 128 143 99" fill="none" stroke="#A16207" stroke-width="2.2" stroke-linecap="round"/>' +
    // jambes
    '<g class="tn-jambe-b"><rect x="163" y="103" width="9" height="26" rx="3" fill="url(#tn-rayures)"/><path d="M162 126h11c7 0 10-4 13-8 3 2 3 6-1 9-4 4-9 5-14 5h-9z" fill="#15803D"/></g>' +
    '<g class="tn-haut">' +
    // bras arrière qui tient la corde
    '<path d="M163 73 L146 95" stroke="#15803D" stroke-width="8" stroke-linecap="round"/><circle cx="143" cy="98" r="5" fill="#F8D1AC"/>' +
    // tunique
    '<path d="M160 66 Q172 59 184 66 L196 105 L190 100 L184 107 L178 100 L172 107 L166 100 L160 107 L154 100 L148 105 Z" fill="#16A34A"/>' +
    '<path d="M184 66 L196 105 L190 100 L186 104 Z" fill="#15803D"/>' +
    '<path d="M160 66 Q172 74 184 66 L181 72 Q172 78 163 72 Z" fill="#DC2626"/>' +
    '<rect x="151" y="88" width="42" height="6" rx="2" fill="#1F2937"/><rect x="168" y="86.5" width="9" height="9" rx="1.5" fill="none" stroke="#F5B942" stroke-width="2.2"/>' +
    // tête
    '<g class="tn-tete">' +
    '<path d="M160 49 L146 41 L159 56 Z" fill="#F4C09A"/><path d="M158 50 L150 45 L158 54 Z" fill="#F9A8A8" opacity=".7"/>' +
    '<circle cx="173" cy="51" r="15.5" fill="#F8D1AC"/>' +
    '<path d="M159 44 Q157 54 162 58 Q160 50 164 46 Z" fill="#C2410C"/>' +
    '<ellipse class="tn-oeil" cx="175" cy="49" rx="2" ry="2.6" fill="#1F2937"/><ellipse class="tn-oeil" cx="183.5" cy="48.5" rx="1.9" ry="2.5" fill="#1F2937"/>' +
    '<circle cx="176" cy="48" r=".7" fill="#fff"/><circle cx="184.4" cy="47.5" r=".6" fill="#fff"/>' +
    '<circle cx="186" cy="56" r="3.6" fill="#FCA5A5" opacity=".75"/><circle cx="169" cy="57" r="3.4" fill="#FCA5A5" opacity=".6"/>' +
    '<circle cx="188.5" cy="52.5" r="2.4" fill="#F4A58A"/>' +
    '<path d="M175 58 Q180.5 62.5 186 58" fill="none" stroke="#7C2D12" stroke-width="1.6" stroke-linecap="round"/>' +
    // bonnet
    '<path d="M156 40 C153 28 149 20 142 18 C157 15 175 25 190 40 Z" fill="#DC2626"/>' +
    '<path d="M147 18.5 C160 19 174 28 186 40 L176 40 C167 30 158 23 147 18.5 Z" fill="#B91C1C" opacity=".45"/>' +
    '<rect x="155" y="36" width="37" height="8" rx="4" fill="#fff" stroke="#E2E8F0"/>' +
    '<circle class="tn-pompon" cx="141" cy="17.5" r="6" fill="#fff" stroke="#E2E8F0"/>' +
    '</g>' +
    // bras avant (balancier, puis salut)
    '<g class="tn-bras-a"><path d="M183 73 L194 92" stroke="#16A34A" stroke-width="8" stroke-linecap="round"/><circle cx="195.5" cy="94.5" r="5" fill="#F8D1AC"/></g>' +
    '</g>' +
    '<g class="tn-jambe-a"><rect x="173" y="103" width="9" height="26" rx="3" fill="url(#tn-rayures)"/><path d="M172 126h11c7 0 10-4 13-8 3 2 3 6-1 9-4 4-9 5-14 5h-9z" fill="#16A34A"/></g>' +
    '</g></svg>';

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
      '<p class="tn-sur">Joyeux Noël !</p>' +
      '<h2 id="tn-titre"><span class="tn-montant">' + CONFIG.montant + '</span>offerts sur votre assurance</h2>' +
      '<p class="tn-txt">Voiture, utilitaire, camping-car, remorque…<br>Sur tous les contrats, sans code.</p>' +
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
    if (leBadge) { leBadge.innerHTML = contenuBadge(ouvert); majBadge(reste()); return; }
    leBadge = el("button", "tn-badge");
    leBadge.type = "button";
    leBadge.setAttribute("aria-label", "Voir mon cadeau de Noël : " + CONFIG.montant + " offerts jusqu'au 25 décembre inclus");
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

  /* ------------------------------------------------------------------ le lutin */
  var scene;
  function lutin() {
    scene = el("div", "tn-lutin");
    scene.innerHTML =
      '<div class="tn-echelle">' +
      '<button type="button" class="tn-scene" aria-label="Le lutin vous apporte un cadeau de Noël : cliquez pour l\'ouvrir">' +
      SCENE_SVG +
      '</button>' +
      '<div class="tn-bulle-zone"><span class="tn-bulle" aria-hidden="true">Un cadeau pour vous ! <small>Cliquez pour l\'ouvrir \u{1F381}</small></span>' +
      '<button type="button" class="tn-fermer" aria-label="Plus tard">✕</button></div>' +
      '</div>';
    document.body.appendChild(scene);
    var bouton = scene.querySelector(".tn-scene");
    bouton.addEventListener("click", ouvrir);
    scene.querySelector(".tn-bulle").addEventListener("click", ouvrir);
    scene.querySelector(".tn-fermer").addEventListener("click", function () {
      ecrire(CLE + "-plus-tard", "1", true);
      suivre("noel_lutin_ferme");
      partir();
      badge(false);
    });
    if (reduit) { scene.classList.add("tn-pose", "tn-arrive"); suivre("noel_lutin_vu"); return; }
    scene.classList.add("tn-marche");
    requestAnimationFrame(function () { scene.classList.add("tn-entre"); });
    setTimeout(function () {
      scene.classList.remove("tn-marche");
      scene.classList.add("tn-arrive");
      suivre("noel_lutin_vu");
    }, 4600);
  }
  function ouvrir() {
    if (scene.classList.contains("tn-ouvert")) { ouvrirCarte(); return; }
    scene.classList.remove("tn-marche");
    scene.classList.add("tn-arrive", "tn-ouvert");
    ecrire(CLE, "ouvert");
    suivre("noel_cadeau_ouvert", { origine: "lutin" });
    var r = scene.querySelector(".tn-cadeau").getBoundingClientRect();
    setTimeout(function () { confettis(r.left + r.width / 2, r.top + r.height * .3, mobile ? 110 : 170); }, reduit ? 0 : 320);
    setTimeout(ouvrirCarte, reduit ? 0 : 820);
  }
  function partir() {
    if (!scene) return;
    if (reduit) { scene.remove(); scene = null; return; }
    scene.classList.remove("tn-arrive", "tn-entre", "tn-pose");
    scene.style.transform = "translateX(0)";
    void scene.offsetWidth;
    scene.style.transform = "";
    scene.classList.add("tn-marche", "tn-sort");
    var s = scene;
    setTimeout(function () { s.remove(); }, 2500);
    scene = null;
  }

  /* ------------------------------------------------------------------ offre sur l'accueil */
  // Ordinateur : ticket posé dans l'espace libre au-dessus du simulateur + sceau « 5 € » sur son coin.
  // Mobile : le simulateur est sous la ligne de flottaison, le ticket entre en haut de la carte
  // sans rien décaler de visible (si le simulateur est déjà à l'écran, on s'abstient).
  function promoAccueil() {
    var sim = document.getElementById("simulateur");
    if (!sim) return;
    var p = el("div", "tn-promo",
      '<p class="tn-promo-titre"><span aria-hidden="true">\u{1F381}</span> Noël : <b>' + CONFIG.montant + ' offerts</b> sur tous les contrats</p>' +
      '<p class="tn-promo-sous">Sans code, jusqu\'au 25 décembre inclus</p>' + compteurHTML());
    if (window.matchMedia("(min-width: 881px)").matches) {
      p.classList.add("tn-promo-flottant");
      sim.appendChild(p);
      // place réelle au-dessus du simulateur (dépend de la hauteur du texte à gauche)
      var hero = sim.closest(".hero"), hautHero = hero ? hero.getBoundingClientRect().top + 12 : -1e9;
      if (p.getBoundingClientRect().top < hautHero) p.style.bottom = "calc(100% + 12px)";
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
    neige();
    if (Date.now() >= CONFIG.finOffre) return;   // après Noël : la neige seule
    promoAccueil();
    var etat = lire(CLE);
    if (etat === "ouvert") { badge(true); return; }
    if (lire(CLE + "-plus-tard", true)) { badge(false); return; }
    setTimeout(lutin, reduit ? 400 : CONFIG.apparitionLutin);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();

  // Pour la préversion : window.tempoNoel.reset() fait revenir le lutin.
  window.tempoNoel = { reset: function () { try { localStorage.removeItem(CLE); sessionStorage.removeItem(CLE + "-plus-tard"); } catch (e) {} location.reload(); } };
})();
