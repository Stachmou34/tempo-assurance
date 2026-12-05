/* Animation des fêtes en préversion : ce visiteur n'est pas sur une IP du propriétaire (voir .htaccess).
   Version 2026-12-05b (sert aussi à vérifier depuis l'extérieur que le site est bien déployé).
   Ouverture à tout le monde le samedi 5 décembre 2026 à 9 h, heure de Paris (8 h UTC) : à partir de là,
   on charge la vraie animation ; le .htaccess la laisse passer quand l'adresse contient « ouvert ». */
(function () {
  window.tempoNoelVide = "2026-12-05b";
  if (Date.now() >= Date.UTC(2026, 11, 5, 8, 0, 0)) {
    var s = document.createElement("script");
    s.src = "/assets/noel.js?v=1&ouvert";
    s.async = true;
    document.head.appendChild(s);
    return;
  }
  // Le propriétaire teste avec ?lutin mais le serveur ne reconnaît pas son adresse IP : on le lui dit.
  if (!/[?&]lutin\b/.test(location.search)) return;
  var d = document.createElement("div");
  d.setAttribute("role", "status");
  d.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;background:#7F1D1D;color:#fff;font:600 15px/1.45 system-ui,sans-serif;padding:14px 16px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.35)";
  d.textContent = "Préversion des fêtes : cette connexion n'est pas reconnue, le lutin n'est montré qu'aux adresses IP du propriétaire " +
    "jusqu'au samedi 5 décembre à 9 h. Tape « quelle est mon IP » dans Google et envoie le résultat à ton webmaster. " +
    "Sur un téléphone en 4G ou 5G, l'adresse n'est pas celle de ta box.";
  document.body.appendChild(d);
})();
