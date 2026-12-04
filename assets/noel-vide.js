/* Animation de Noël en préversion : rien à charger pour ce visiteur (voir .htaccess).
   Version 2026-12-04t (sert aussi à vérifier depuis l'extérieur que le site est bien déployé). */
(function () {
  window.tempoNoelVide = "2026-12-04t";
  // Le propriétaire teste avec ?lutin mais le serveur ne reconnaît pas son adresse IP : on le lui dit.
  if (!/[?&]lutin\b/.test(location.search)) return;
  var d = document.createElement("div");
  d.setAttribute("role", "status");
  d.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;background:#7F1D1D;color:#fff;font:600 15px/1.45 system-ui,sans-serif;padding:14px 16px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.35)";
  d.textContent = "Préversion de Noël : cette connexion n'est pas reconnue, le lutin n'est montré qu'à une seule adresse IP. " +
    "Tape « quelle est mon IP » dans Google et envoie le résultat à ton webmaster. " +
    "Sur un téléphone en 4G ou 5G, l'adresse n'est pas celle de ta box.";
  document.body.appendChild(d);
})();
