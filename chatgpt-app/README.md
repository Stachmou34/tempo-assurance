# Tempo-Assurance — serveur MCP (app ChatGPT + connecteur Claude)

Serveur **MCP** (le socle de l'**Apps SDK** d'OpenAI) qui aide à préparer
un devis d'assurance temporaire dans une conversation IA.

> **Multi-LLM** : MCP est un protocole standard. Ce même serveur sert d'**app ChatGPT**
> *et* de **connecteur Claude** (même URL `/mcp`, aucun code spécifique). Le widget visuel
> est propre à ChatGPT ; Claude l'ignore et affiche le `structuredContent`/texte.
> Procédure Claude : `../docs/guide-connecteur-claude.md`.

> **Tarif réel** via l'**API jlassure** si la clé `JLASSURE_API_KEY` est configurée,
> sinon **repli automatique** sur la grille (`lib/tarifs.js`, copie de `tarifs.md`). Dans tous les cas,
> souscription et paiement restent sur le tarificateur jlassure (conformité DDA/ACPR —
> modèle de redirection identique à APRIL Moto). Voir `../docs/cadrage-app-chatgpt.md`.

## Configuration
```bash
export JLASSURE_API_KEY="<clé fournie par JL Assure>"   # tarif réel ; sinon mode indicatif
export ENABLE_PREFILL_SESSION=1                          # Phase 2 (données perso) : OFF par défaut
```
⚠️ `ENABLE_PREFILL_SESSION` active l'outil `preparer_session_souscription` (pré-remplissage
des pages identité/véhicule). **À n'activer qu'après validation RGPD** (consentement client) —
voir `../docs/rgpd-checklist-ocr.md`. OFF par défaut dans le code, **activé en production**.
Endpoint : `POST https://www.jlassure.com/sousfiche/api_tarif_tempo.php`
(`Authorization: Bearer <clé>`). Sans clé, l'app fonctionne en tarif indicatif.

## Outils exposés
| Adresse | Outil | Rôle | Lecture seule |
|---|---|---|---|
| `/mcp` (ChatGPT, Claude) | `devis_assurance_temporaire` | Tarif en direct (repli : grille) et lien pré-rempli | oui |
| `/mcp` | `tarifs_par_categorie` | Grille par durée | oui |
| `/mcp` | `preparer_session_souscription` | Dossier pré-rempli et pièces jointes, avec accord du client | **non** |
| `/muse` (Meta) | `comparer_prix_assurance_temporaire` | Prix en direct pour 1 à 5 durées | oui |
| `/muse` | `conditions_assurance_temporaire` | Durées, critères, exclusions | oui |

Aucune souscription ni aucun paiement n'est effectué par le serveur : il **prépare**, le client finalise.
Pour une voiture ou un utilitaire de moins de 10 ans, le prix de l'API **inclut l'assistance** (constaté le 01/01/2027).

## Lancer / tester
```bash
cd chatgpt-app
npm test              # logique, API simulée, repli, transports, /muse, règles de l'audit
node server.js        # transport stdio (MCP Inspector / client local)
node server-http.js   # transport HTTP Apps SDK -> http://localhost:8788/mcp
```

## Deux transports
- **stdio** (`server.js`) : pour tester avec le **MCP Inspector** ou un client MCP local.
- **HTTP** (`server-http.js`) : transport « Streamable HTTP » attendu par l'**Apps SDK
  OpenAI**. Endpoint unique **`POST /mcp`** (JSON-RPC), `GET /` = health-check.
  Les deux partagent le même dispatch (`lib/rpc.js`) et les mêmes outils.

Essai manuel (stdio) :
```bash
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' \
  '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"devis_assurance_temporaire","arguments":{"categorie_vehi":"VL-VL","puissance":"inf30","duree":15,"date_debut":"2026-07-01"}}}' \
  | node server.js
```

## Architecture
```
Utilisateur <-> ChatGPT <-> [ce serveur MCP] -> tarif indicatif
                                  |
                                  +-> lien jlassure pré-rempli -> souscription + paiement (client)
```

Fichiers :
- `lib/tarifs.js` — grille de prix indicatifs + mapping catégorie → grille.
- `lib/devis.js` — construction du lien pré-rempli + calcul du devis.
- `lib/jlassureApi.js` — client de l'API tarif jlassure (tarif réel).
- `lib/tools.js` — déclaration des outils de `/mcp` (schémas + annotations + `_meta` widget).
- `lib/resources.js` — ressource widget UI (Apps SDK).
- `lib/rpc.js` — dispatch MCP partagé (tools + resources).
- `server.js` / `server-http.js` — transports stdio / HTTP.
- `web/devis.html` — widget UI (carte de devis) affiché dans ChatGPT.
- `lib/muse.js` — les 2 outils de `/muse`. `lib/prefill.js` — pré-remplissage et pièces.
- `test.js`, `test-muse.js`, `test-regles.js` — tests, lancés aussi par GitHub à chaque PR.

### Aperçu du widget
Ouvrir `web/devis.html` dans un navigateur affiche la **carte de devis** avec des
données d'exemple (en ChatGPT, les données réelles arrivent via `ui/notifications/tool-result`).

## Conformité Apps SDK (déjà en place)
- Transport **HTTP `/mcp`** (`server-http.js`).
- Outils avec **`inputSchema` + `outputSchema`** et **annotations** requises
  (`readOnlyHint: true`, `openWorldHint: false`, `destructiveHint: false` — outils de
  préparation, lecture seule, cible bornée).
- Tarif **réel** via l'API jlassure (validé en réel : HTTP 200, prix + durées + prefill_url).

## Conformité
L'app n'effectue **aucune** souscription ni paiement. Elle fournit un tarif indicatif et
un lien pré-rempli ; le client vérifie, consulte l'IPID, signe et paie sur le tarificateur.
