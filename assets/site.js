/* tempo-assurance.com — JS du site (vanilla, sans dépendance) */
(function () {
  'use strict';

  /* ---------- Pré-remplissage du tarificateur via paramètres d'URL ---------- */
  /* Les paramètres sont validés côté JL Assure ; ici on se contente de relayer
     une liste blanche vers le tarificateur (page devis + modale). */
  var PREFILL_KEYS = ['categorie_vehi', 'age_vehicule', 'puissance',
    'pays_immatriculation', 'pays_residence', 'date_naissance',
    'duree', 'date_debut', 'heure_debut'];
  function prefillQuery() {
    var sp;
    try { sp = new URLSearchParams(location.search); } catch (_) { return ''; }
    var out = [];
    PREFILL_KEYS.forEach(function (k) {
      var v = sp.get(k);
      /* v peut valoir "0" (ex. puissance=0 pour une remorque) : ne rejeter que null/vide */
      if (v !== null && v !== '') out.push(k + '=' + encodeURIComponent(v));
    });
    /* Heure de début par défaut : si une date de début est fournie sans heure,
       on propose l'heure courante + 15 min (le client peut la modifier). */
    if (sp.get('date_debut') && !sp.get('heure_debut')) {
      var d = new Date(Date.now() + 15 * 60000);
      var hh = ('0' + d.getHours()).slice(-2), mm = ('0' + d.getMinutes()).slice(-2);
      out.push('heure_debut=' + encodeURIComponent(hh + ':' + mm));
    }
    return out.join('&');
  }
  function withPrefill(url) {
    var q = prefillQuery();
    if (!q || !url) return url;
    return url + (url.indexOf('?') > -1 ? '&' : '?') + q;
  }

  /* ---------- Menu mobile : bottom sheet (#msheet) ---------- */
  /* Le tiroir latéral est remplacé par une feuille qui monte du bas (navy/or),
     avec raccourcis d'action, accordéons et CTA fixe. Ouverture/fermeture
     animées (désactivées si prefers-reduced-motion), Échap, piège de focus,
     focus rendu au bouton déclencheur. */
  var toggle = document.querySelector('.menu-toggle');
  var sheet = document.getElementById('msheet');
  var sheetPanel = sheet ? sheet.querySelector('.msheet-panel') : null;
  var sheetClose = sheet ? sheet.querySelector('.msheet-close') : null;
  var sheetScrim = sheet ? sheet.querySelector('.msheet-scrim') : null;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var navOpen = false;

  function openNav() {
    if (!sheet) return;
    sheet.hidden = false;
    if (reduceMotion) sheet.classList.add('open');
    else requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('open'); }); });
    document.body.classList.add('no-scroll');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    navOpen = true;
    if (sheetClose) sheetClose.focus();
  }
  function closeNav() {
    if (!sheet || !navOpen) return;
    sheet.classList.remove('open');
    document.body.classList.remove('no-scroll');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    navOpen = false;
    var hide = function () { sheet.hidden = true; };
    if (reduceMotion) hide(); else setTimeout(hide, 260);
    /* rendre le focus au bouton déclencheur (accessibilité clavier) */
    if (toggle && toggle.focus) toggle.focus();
  }
  if (toggle && sheet) {
    toggle.addEventListener('click', openNav);
    if (sheetClose) sheetClose.addEventListener('click', closeNav);
    if (sheetScrim) sheetScrim.addEventListener('click', closeNav);
    /* Échap ferme la feuille sur toutes les pages. */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navOpen) closeNav();
    });
    /* Piège du focus : Tab/Shift+Tab bouclent dans la feuille. */
    sheetPanel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !navOpen) return;
      var f = sheetPanel.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])');
      f = Array.prototype.filter.call(f, function (el) { return el.offsetParent !== null || el === document.activeElement; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    /* Accordéons (Nos assurances, Guides & FAQ). */
    sheetPanel.querySelectorAll('.mrow[aria-controls]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
        if (panel) panel.hidden = open;
      });
    });
    /* Naviguer depuis la feuille (lien ou CTA modale) la referme. */
    sheetPanel.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a) closeNav();
    });
  }

  /* ---------- Modale tarificateur ---------- */
  var modal = document.getElementById('modal-souscription');
  var modalClose = document.getElementById('btn-fermer-modal');
  var lastModalFocus = null;

  function openModal(extra) {
    if (!modal) return;
    lastModalFocus = document.activeElement;
    var frame = modal.querySelector('iframe[data-src]');
    if (frame && !frame.src) {
      var url = withPrefill(frame.getAttribute('data-src'));
      /* pré-remplissage propre à un bouton (ex. data-prefill="categorie_vehi=VL-VU") */
      if (extra) url += (url.indexOf('?') > -1 ? '&' : '?') + extra;
      frame.src = url;
    }
    /* Démarrer l'iframe COMPACTE (avant que jlassure mesure sa hauteur) :
       le contenu remplit l'iframe, donc une iframe petite => hauteur compacte
       postée par jlassure, puis ça grandit selon l'étape. */
    if (frame) {
      var c = modal.querySelector('.modal-content');
      var bd = modal.querySelector('.modal-body');
      if (c) { c.style.height = 'auto'; c.style.maxHeight = '92vh'; }
      if (bd) { bd.style.overflow = 'auto'; bd.style.minHeight = '0'; }
      frame.style.transition = 'height .25s ease';
      frame.style.height = '420px';
    }
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    if (modalClose) modalClose.focus(); /* focus initial dans la modale */
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    if (lastModalFocus && lastModalFocus.focus) { lastModalFocus.focus(); lastModalFocus = null; } /* restaure le focus sur le déclencheur */
  }
  if (modal) {
    if (modalClose) modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    /* piège du focus : Tab/Shift+Tab bouclent dans la modale */
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !modal.classList.contains('show')) return;
      var f = modal.querySelectorAll('button, a[href], iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeModal(); closeNav(); }
    });
  }

  /* ---------- Tarificateur inline (page devis) : relaie les paramètres d'URL ---------- */
  (function () {
    var inline = document.querySelector('iframe.quote-frame');
    if (!inline) return;
    if (!prefillQuery()) return; /* aucun pré-remplissage demandé : on garde le chargement initial */
    inline.setAttribute('src', withPrefill(inline.getAttribute('src')));
  })();

  /* ---------- Tarificateur inline : redimensionnement dynamique ---------- */
  /* jlassure poste sa hauteur via postMessage ; on l'applique (transition douce).
     PAS de hauteur de départ imposée + anti-rebond → aucun "saut" à l'ouverture. */
  (function () {
    var f = document.querySelector('iframe.quote-frame');
    if (!f) return;
    f.style.transition = 'height .25s ease';
    var t;
    window.addEventListener('message', function (e) {
      if (e.origin !== 'https://www.jlassure.com') return;
      var h = Number(e.data);
      if (isNaN(h) || h < 200) return;
      clearTimeout(t);
      t = setTimeout(function () { f.style.height = h + 'px'; }, 250);
    }, false);
  })();

  /* ---------- Tarificateur en modale : redimensionnement dynamique ---------- */
  /* Même principe pour la modale : on ajuste sa hauteur à celle postée par
     jlassure, plafonnée à 92vh (scroll au-delà) pour ne pas déborder. */
  (function () {
    var modalEl = document.getElementById('modal-souscription');
    if (!modalEl) return;
    var content = modalEl.querySelector('.modal-content');
    var body = modalEl.querySelector('.modal-body');
    var frame = modalEl.querySelector('iframe');
    if (!content || !frame) return;
    frame.style.transition = 'height .25s ease';
    if (body) { body.style.overflow = 'auto'; body.style.minHeight = '0'; }
    var t;
    window.addEventListener('message', function (e) {
      if (e.origin !== 'https://www.jlassure.com') return;
      if (!modalEl.classList.contains('show')) return; /* seulement modale ouverte */
      var h = Number(e.data);
      if (isNaN(h) || h < 200) return;
      clearTimeout(t);
      t = setTimeout(function () {
        content.style.height = 'auto';
        content.style.maxHeight = '92vh';
        frame.style.height = h + 'px';
      }, 250);
    }, false);
  })();

  /* ---------- Clic souscription : ouverture + mesure ---------- */
  /* Deux cas, mesures par le meme evenement et distingues par « mode » :
     - page AVEC fenetre de devis : on ouvre la fenetre sur place (mode « fenetre ») ;
     - page SANS fenetre : le bouton est un simple lien vers la page devis, on le laisse
       naviguer et on enregistre le clic avant le depart (mode « lien »).
     Jusqu'au 03/10/2026, le second cas n'etait pas mesure du tout : 28 pages, dont les
     articles de blog et la FAQ, envoyaient des visiteurs au devis sans que le clic soit
     compte. transport_type « beacon » garantit l'envoi meme si la page se ferme. */
  /* Conversion Google Ads « ouverture du tarificateur » (campagne des fêtes, 04/12/2026) : à l'ouverture
     de la fenêtre du tarificateur, ou à l'arrivée sur la page devis-ou-souscription (lien d'une annonce,
     ou bouton en mode « lien » : on ne la compte qu'à l'arrivée, pour ne pas la compter deux fois).
     Google n'attribue une conversion qu'aux visiteurs venus d'une annonce. */
  function conversionAds() {
    if (typeof window.gtag === 'function')
      window.gtag('event', 'conversion', { send_to: 'AW-16944006773/2-TiCL39t8UdEPWMxI8_', value: 1.0, currency: 'EUR' });
  }
  if (/devis-ou-souscription/.test(location.pathname)) conversionAds();

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.cta-btn-modal') : null;
    if (!b) return;
    var label = (b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!modal) {
      /* sur la page devis elle-meme, le tarificateur est deja affiche : rien a compter */
      if (/devis-ou-souscription/.test(location.pathname)) return;
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'ouverture_tarificateur', { bouton: label, page_path: location.pathname, mode: 'lien', transport_type: 'beacon' });
      }
      if (typeof window.clarity === 'function') {
        try { window.clarity('event', 'ouverture_tarificateur'); } catch (_) {}
      }
      return; /* pas de preventDefault : le lien navigue normalement */
    }
    e.preventDefault();
    openModal(b.getAttribute('data-prefill'));
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'ouverture_tarificateur', { bouton: label, page_path: location.pathname, mode: 'fenetre' });
    }
    conversionAds();
    if (typeof window.clarity === 'function') {
      try { window.clarity('event', 'ouverture_tarificateur'); window.clarity('set', 'tarificateur', 'ouvert'); } catch (_) {}
    }
  }, true);

  /* Clic sur un numero de telephone (tel:). Ajoute le 03/10/2026 : aucun appel lance
     depuis le site n'etait mesure. Evenement GA4 « clic_telephone », avec l'endroit du
     lien (en-tete, pied de page, corps) pour savoir lequel sert. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="tel:"]') : null;
    if (!a) return;
    var zone = a.closest('.site-footer') ? 'pied' : (a.closest('main') ? 'corps' : (a.closest('.msheet') ? 'menu' : 'autre'));
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'clic_telephone', { zone: zone, page_path: location.pathname, transport_type: 'beacon' });
    }
    if (typeof window.clarity === 'function') {
      try { window.clarity('event', 'clic_telephone'); } catch (_) {}
    }
  }, true);

  /* ---------- WebMCP : outils pour agents IA (expérimental) ---------- */
  /* Expose des « outils » que les agents IA compatibles WebMCP peuvent appeler
     directement via navigator.modelContext (équivalent de MCP, mais dans le
     navigateur). L'API est encore expérimentale et son contour peut évoluer :
     tout est encapsulé dans des gardes (feature-detection + try/catch) pour ne
     JAMAIS casser la page si l'API est absente ou différente.
     Conformité : ces outils ne font que préparer (lien de devis, pré-remplissage
     du formulaire). Aucune souscription, aucun paiement, aucun envoi n'est
     effectué sans l'action explicite du visiteur. */
  (function registerWebMCP() {
    var mc = navigator.modelContext;
    if (!mc || typeof mc.registerTool !== 'function') return;

    var DEVIS_URL = 'https://www.tempo-assurance.com/devis-ou-souscription.html';
    function txt(s) { return { content: [{ type: 'text', text: s }] }; }

    /* Construit l'URL de devis pré-rempli à partir d'un objet de paramètres
       (même liste blanche que le relais d'URL ci-dessus). */
    function buildDevisUrl(params) {
      params = params || {};
      var out = [];
      PREFILL_KEYS.forEach(function (k) {
        var v = params[k];
        if (v === undefined || v === null || v === '') return;
        out.push(k + '=' + encodeURIComponent(String(v)));
      });
      return out.length ? DEVIS_URL + '?' + out.join('&') : DEVIS_URL;
    }

    /* Outil 1 — préparer un devis pré-rempli (disponible sur toutes les pages). */
    try {
      mc.registerTool({
        name: 'preparer_devis_temporaire',
        description: "Prépare un devis d'assurance auto temporaire (1 à 90 jours) sur " +
          "tempo-assurance.com. Renvoie une URL de devis pré-remplie d'après le profil " +
          "fourni (tous les champs sont optionnels ; pour afficher un tarif, fournir au " +
          "minimum categorie_vehi, age_vehicule, puissance, pays_immatriculation, " +
          "pays_residence et date_naissance). Le visiteur vérifie les informations, " +
          "consulte l'IPID, confirme et règle lui-même : aucune souscription n'est finalisée par l'outil.",
        inputSchema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            categorie_vehi: { type: 'string',
              enum: ['VL-VL', 'VL-VU', 'VSP-VSP', 'QM-QM', 'QMQLEM-QMQLEM', 'CC-Cap', 'CAM-Fou', 'CAM-CAM3', 'TRA-TRA', 'TCP-TCP', 'REM-REM2', 'REM-REM3'],
              description: 'Catégorie : VL-VL voiture · VL-VU utilitaire · VSP-VSP voiturette sans permis · QM-QM quad · QMQLEM-QMQLEM buggy sans permis · CC-Cap camping-car ≤3,5 t · CAM-Fou camping-car >3,5 t · CAM-CAM3 camion/poids lourd >3,5 t · TRA-TRA tracteur agricole · TCP-TCP bus/car · REM-REM2 remorque/semi-remorque · REM-REM3 caravane' },
            age_vehicule: { type: 'string', enum: ['moins10', 'plus10'], description: 'Âge du véhicule : moins10 (<10 ans) ou plus10' },
            puissance: { type: 'string', enum: ['inf30', 'sup30', '0'], description: 'Puissance : inf30 (≤30 CV) · sup30 (>30 CV) · 0 (remorque/caravane)' },
            pays_immatriculation: { type: 'string', description: "Pays d'immatriculation en MAJUSCULES (ex. FRANCE METROPOLITAINE, FRANCE REUNION). Pologne, Roumanie et Italie exclues." },
            pays_residence: { type: 'string', description: 'Pays de résidence du conducteur, en MAJUSCULES' },
            date_naissance: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: 'Date de naissance AAAA-MM-JJ (conducteur de 21 à 90 ans)' },
            duree: { type: 'integer', minimum: 1, maximum: 90, description: 'Durée en jours (1 à 90) ; doit exister dans la grille du profil, sinon ignorée' },
            date_debut: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: "Date de début AAAA-MM-JJ (≥ aujourd'hui)" },
            heure_debut: { type: 'string', pattern: '^\\d{2}:\\d{2}$', description: 'Heure de début HH:MM' }
          }
        },
        execute: function (params) {
          var url = buildDevisUrl(params);
          return Promise.resolve(txt(
            'Devis pré-rempli prêt : ' + url + '\n' +
            "Ouvrir cette URL affiche le tarificateur déjà rempli. Le visiteur vérifie les " +
            "informations, consulte l'IPID, confirme et règle par carte bancaire — aucune " +
            "souscription n'est finalisée sans son action."
          ));
        }
      });
    } catch (_) {}

    /* Outil 2 — pré-remplir le formulaire de contact (seulement si présent). */
    var form = document.getElementById('form-contact');
    if (form) {
      try {
        mc.registerTool({
          name: 'preparer_message_contact',
          description: "Pré-remplit le formulaire de contact de tempo-assurance.com. " +
            "N'envoie PAS le message : le visiteur doit répondre à la question anti-spam et " +
            "cliquer sur « Envoyer » lui-même.",
          inputSchema: {
            type: 'object',
            additionalProperties: false,
            properties: {
              nom: { type: 'string', maxLength: 120, description: 'Nom du visiteur' },
              email: { type: 'string', format: 'email', maxLength: 160, description: 'Adresse e-mail' },
              telephone: { type: 'string', maxLength: 30, description: 'Numéro de téléphone (optionnel)' },
              message: { type: 'string', maxLength: 5000, description: 'Contenu du message' }
            }
          },
          execute: function (p) {
            p = p || {};
            function set(name, val) {
              var el = form.elements[name];
              if (el && val !== undefined && val !== null) el.value = String(val);
            }
            set('nom', p.nom); set('email', p.email);
            set('telephone', p.telephone); set('message', p.message);
            return Promise.resolve(txt(
              'Formulaire de contact pré-rempli. Le visiteur doit répondre à la question ' +
              'anti-spam puis cliquer sur « Envoyer » pour transmettre le message.'
            ));
          }
        });
      } catch (_) {}
    }
  })();
})();

/* ---------- Mesure terrain du CLS (décalages de mise en page) ---------- */
/* Search Console signale le 23/11/2026 un CLS mobile de 0,38 sur 52 pages, impossible à
   reproduire en laboratoire. On mesure donc chez les vrais visiteurs : à la fermeture de la
   page, web-vitals envoie à GA4 le CLS et l'élément qui a le plus bougé (debug_target). */
(function () {
  function go() {
    var s = document.createElement('script');
    s.src = '/assets/web-vitals.js?v=1';
    s.async = true;
    s.onload = function () {
      if (!window.webVitals || typeof window.gtag !== 'function') return;
      window.webVitals.onCLS(function (m) {
        var a = m.attribution || {};
        window.gtag('event', 'web_vitals', {
          metric_name: 'CLS',
          value: Math.round(m.value * 1000),
          metric_rating: m.rating,
          debug_target: String(a.largestShiftTarget || '(aucun)').slice(0, 100),
          debug_time: Math.round(a.largestShiftTime || 0),
          debug_load_state: a.loadState || '',
          page_path: location.pathname,
          transport_type: 'beacon',
          non_interaction: true
        });
      });
    };
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();

/* Noël : la neige et le lutin (assets/noel.js) du 1er décembre au 6 janvier.
   Pendant la préversion, le .htaccess sert un fichier vide aux autres visiteurs. */
(function () {
  var d = new Date();
  if (d < new Date(2026, 11, 1) || d >= new Date(2027, 0, 7)) return;
  var s = document.createElement('script');
  s.src = '/assets/noel.js?v=1';
  s.async = true;
  document.head.appendChild(s);
})();

/* Bandeau cookies et Consent Mode v2 (04/12/2026, avec la campagne Google Ads des fêtes).
   Le choix est lu dans le <head> de chaque page avant le chargement de Google : tant que le visiteur
   n'a pas accepté, Google Analytics et Google Ads ne déposent aucun cookie (Google ne reçoit que des
   signaux techniques sans identifiant) et Microsoft Clarity fonctionne sans cookie (choix du propriétaire,
   04/12/2026 : il ne relie pas les visites entre elles).
   « Tout refuser » est aussi simple que « Tout accepter » (CNIL). Choix gardé 6 mois, modifiable
   via « Gérer les cookies » en pied de page ; retirer son accord efface les cookies déjà déposés. */
(function () {
  if (!('tempoCookies' in window) || typeof window.gtag !== 'function') return;   // page sans mesure d'audience
  var CLE = 'tempo-cookies', boite = null;
  function etat(v) { return v ? 'granted' : 'denied'; }
  function chargerClarity(mesure, pub) {
    if (window.__tempoClarity) { try { window.clarity('consentv2', { ad_Storage: etat(pub), analytics_Storage: etat(mesure) }); } catch (e) {} return; }
    window.__tempoClarity = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'x4dk3rudiz');
    window.clarity('consentv2', { ad_Storage: etat(pub), analytics_Storage: etat(mesure) });
  }
  function effacerCookies() {
    var base = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!/^(_ga|_gcl|_clck|_clsk|_cltk)/.test(n)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + base].forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }
  function enregistrer(mesure, pub) {
    var avant = window.tempoCookies, c = { v: 1, t: Date.now(), mesure: !!mesure, pub: !!pub };
    try { localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) {}
    window.tempoCookies = c;
    window.gtag('consent', 'update', { analytics_storage: etat(mesure), ad_storage: etat(pub), ad_user_data: etat(pub), ad_personalization: etat(pub) });
    fermer();
    if (avant && ((avant.mesure && !mesure) || (avant.pub && !pub))) {   // accord retiré : on efface et on recharge
      effacerCookies();
      location.reload();
      return;
    }
    chargerClarity(mesure, pub);
  }
  function fermer() { if (boite) { boite.remove(); boite = null; } }
  function style() {
    if (document.getElementById('ck-style')) return;
    var st = document.createElement('style');
    st.id = 'ck-style';
    st.textContent =
      '.ck{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;background:#fff;color:#0F172A;border:1px solid #CBD5E1;border-radius:14px;box-shadow:0 12px 36px rgba(15,23,42,.28);padding:16px 18px;font:14px/1.5 Inter,system-ui,-apple-system,sans-serif}' +
      '.ck-titre{font-weight:800;font-size:16px;margin:0 0 4px}' +
      '.ck p{margin:0}' +
      '.ck a{color:#1D4ED8;text-decoration:underline}' +
      '.ck-choix{display:grid;gap:10px;margin:12px 0 2px}.ck-choix[hidden]{display:none}' +
      '.ck-choix label{display:flex;gap:10px;align-items:flex-start;cursor:pointer;font-weight:400;margin:0}' +
      '.ck-choix input{width:20px;height:20px;margin:1px 0 0;flex:0 0 auto;accent-color:#0F172A}' +
      '.ck-boutons{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}' +
      '.ck-boutons button{flex:1 1 140px;min-height:44px;border-radius:10px;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;padding:10px 12px;border:2px solid #0F172A;background:#0F172A;color:#fff}' +
      '.ck-boutons button[data-ck=perso]{background:#fff;color:#0F172A}' +
      '.ck-boutons button:focus-visible{outline:3px solid #F5B942;outline-offset:2px}' +
      '@media (max-width:480px){.ck{left:8px;right:8px;bottom:8px;padding:14px;font-size:13.5px}.ck-boutons{gap:6px}.ck-boutons button{flex:1 1 0;padding:8px 4px;font-size:13px;min-width:0}}' +
      '.ck-lien{background:none;border:0;padding:0;margin:0;color:inherit;font:inherit;text-decoration:inherit;cursor:pointer;text-align:left}';
    document.head.appendChild(st);
  }
  function ouvrir(detail) {
    fermer();
    style();
    var c = window.tempoCookies || {};
    boite = document.createElement('div');
    boite.className = 'ck';
    boite.setAttribute('role', 'dialog');
    boite.setAttribute('aria-labelledby', 'ck-titre');
    boite.setAttribute('aria-describedby', 'ck-texte');
    boite.innerHTML =
      '<p class="ck-titre" id="ck-titre">Cookies</p>' +
      '<p id="ck-texte">Avec votre accord, nous mesurons la fréquentation du site (Google Analytics, Microsoft Clarity) et l’efficacité de nos annonces Google. Vous pouvez changer d’avis à tout moment avec « Gérer les cookies » en bas de page. <a href="/mentions-legales.html#cookies">En savoir plus</a></p>' +
      '<div class="ck-choix"' + (detail ? '' : ' hidden') + '>' +
        '<label><input type="checkbox" name="mesure"' + (c.mesure ? ' checked' : '') + '><span><b>Mesure d’audience</b> : statistiques de visite et relevé des clics et du défilement pour améliorer les pages (Google Analytics, Microsoft Clarity).</span></label>' +
        '<label><input type="checkbox" name="pub"' + (c.pub ? ' checked' : '') + '><span><b>Publicité</b> : mesure de l’efficacité de nos annonces Google, et affichage de nos annonces aux personnes qui ont déjà visité le site (Google Ads).</span></label>' +
      '</div>' +
      '<div class="ck-boutons">' +
        '<button type="button" data-ck="refuser">Tout refuser</button>' +
        '<button type="button" data-ck="perso">' + (detail ? 'Enregistrer mes choix' : 'Personnaliser') + '</button>' +
        '<button type="button" data-ck="accepter">Tout accepter</button>' +
      '</div>';
    boite.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-ck]') : null;
      if (!b) return;
      var a = b.getAttribute('data-ck');
      if (a === 'accepter') enregistrer(true, true);
      else if (a === 'refuser') enregistrer(false, false);
      else if (boite.querySelector('.ck-choix').hidden) {
        boite.querySelector('.ck-choix').hidden = false;
        b.textContent = 'Enregistrer mes choix';
        boite.querySelector('.ck-choix input').focus();
      } else enregistrer(boite.querySelector('input[name=mesure]').checked, boite.querySelector('input[name=pub]').checked);
    });
    document.body.appendChild(boite);
    if (detail) boite.querySelector('.ck-choix input').focus();
  }
  // lien « Gérer les cookies » dans le pied de page, après « Mentions légales »
  function lienPied() {
    var ml = document.querySelector('.site-footer a[href$="mentions-legales.html"]');
    var li = ml && ml.closest('li');
    if (!li || document.querySelector('.ck-lien')) return;
    var n = document.createElement('li');
    n.innerHTML = '<button type="button" class="ck-lien">Gérer les cookies</button>';
    li.parentNode.insertBefore(n, li.nextSibling);
    n.firstChild.addEventListener('click', function () { ouvrir(true); });
    style();
  }
  function demarrer() {
    lienPied();
    // bouton « Modifier mes choix » de la page Mentions légales (section Cookies)
    [].forEach.call(document.querySelectorAll('[data-ck-ouvrir]'), function (x) {
      x.hidden = false;
      x.addEventListener('click', function () { ouvrir(true); });
    });
    if (!window.tempoCookies) ouvrir(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
