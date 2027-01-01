# Dossier de dépôt : connecteur Muse (Meta)

Préparé le 01/01/2027 d'après les règles de Meta (https://platform.muse.ai/docs, conditions et politiques au 01/12/2026).
Dépôt : https://platform.muse.ai, bouton « Submit a connector ». Le formulaire exact n'est visible qu'une fois connecté.
Réponses en anglais, prêtes à recopier.

## À faire avant de déposer
1. PR fusionnée et site déployé (les deux pages doivent s'ouvrir).
2. Render a redéployé : `https://tempo-assurance-mcp.onrender.com/muse` répond.
3. Render en formule payante, pour que le serveur ne s'endorme pas (Meta teste en continu).
4. Clé `JLASSURE_API_KEY` renouvelée si ce n'est pas encore fait.
5. JL Assure a confirmé par écrit : accord pour Muse, garanties incluses dans le prix de l'API, nombre d'appels permis.

## 1. Présentation
| Champ | Réponse |
|---|---|
| Connector name | Tempo Assurance |
| Short description | Live prices for temporary car insurance in France, from 1 to 90 days. |
| Website | https://www.tempo-assurance.com |
| Category | Insurance / Automotive |
| Region and language | France, French |
| Icon | `favicon-512.png` (512 x 512) |
| Privacy policy | https://www.tempo-assurance.com/confidentialite-ia.html |
| Terms of service | https://www.tempo-assurance.com/conditions-utilisation-ia.html |
| API or MCP documentation | https://www.tempo-assurance.com/documentation-connecteur-ia.html |
| Support contact | contact@mcj-courtage.com |
| Security contact | technique@mcj-courtage.com |

**Long description**
> Tempo Assurance helps people in France find the price of temporary motor insurance: the day they buy a used car, for a borrowed van, a trailer or an imported vehicle. The connector returns live total prices for up to five durations at once, together with the eligibility rules and what is not covered. It is read-only. It does not sell, book or charge anything.

**Who it is for**
> Drivers aged 21 or over, with at least two years of driving licence, who need cover for 1 to 90 days depending on the vehicle. The two-year rule does not apply to licence-free microcars.

**How it improves on the browser**
> On the website, comparing durations means answering a nine-step form and changing the duration each time. The connector compares up to five durations in a single call, from the same live pricing service. It also returns structured limits (minimum and maximum days per vehicle, driver requirements, exclusions), so Muse can rule out an impossible request before the user starts a form.

**Scope, stated openly**
> This is a read-only information connector. Taking out the policy is out of scope: The customer must read the product information document (IPID), provide supporting documents and pay on our partner's secure platform. We do not present the quote link as a completed purchase.

## 2. Exemples de demandes
- Combien coûte une assurance auto pour 3 jours ? Et pour 7 jours ?
- Je récupère une voiture d'occasion samedi, quel prix pour l'assurer le temps de la ramener ?
- Compare 7, 15 et 30 jours d'assurance pour un utilitaire.
- Combien de jours maximum pour assurer une remorque ?
- J'ai 22 ans, est-ce que je peux prendre une assurance temporaire ?

## 3. Entreprise
| Champ | Réponse |
|---|---|
| Legal name | MCJ COURTAGE (SAS) |
| Address | 12 rue Clément Ader, 34290 Abeilhan, France |
| Registration | SIREN 105 669 824, RCS Béziers |
| Licence | Insurance broker (COA), ORIAS no. 26008651, public register: https://www.orias.fr |
| Supervisor | ACPR |
| Developer in charge of maintenance | **à compléter : nom et e-mail** |

## 4. Technique
| Champ | Réponse |
|---|---|
| Type | Existing MCP server |
| Endpoint | https://tempo-assurance-mcp.onrender.com/muse |
| Transport | Streamable HTTP, JSON responses |
| Authentication | None. Public, read-only data |
| Environment | Production |
| Test account | Not needed: no sign-in, no transaction |
| Rate limits | **à compléter après réponse de JL Assure** |

| Tool | Class | Input | Output | Side effects |
|---|---|---|---|---|
| `comparer_prix_assurance_temporaire` | Read | Vehicle type, age and power, countries, driver age, 1 to 5 durations, optional start date | Total price in EUR per duration, coverage, exclusions, seller, quote link | None |
| `conditions_assurance_temporaire` | Read | Vehicle type (optional) | Durations, driver requirements, exclusions, link to the general terms | None |

**Statuses**: `ok`, `quoted`, `no_price`, `not_offered`, `unavailable`, `not_eligible`, `missing_input`, `invalid_input`. If the pricing service is down, the connector returns `unavailable` and never an invented price.

**Test call**
```json
{"categorie_vehi":"VL-VL","age_vehicule":"moins10","puissance":"inf30","pays_immatriculation":"FRANCE METROPOLITAINE","pays_residence":"FRANCE METROPOLITAINE","age_conducteur":38,"durees":[3,7,15]}
```

## 5. Questionnaire sur les données
| Question | Réponse |
|---|---|
| Data accessed | Vehicle type, age and power; registration and residence countries; driver age in years; durations; optional start date |
| Data not requested | Name, date of birth, contact details, plate number, documents, payment data |
| Purpose | Calculate the price requested by the user |
| Shared with | JL Assure (pricing service, France), over TLS. Render (hosting) |
| Retention | None on our server: processed in memory, not written to disk or logged by our application |
| Deletion | Nothing to delete. Requests: contact@mcj-courtage.com |
| Advertising, profiling, model training | No |
| Security | HTTPS only, pricing key kept in the host's environment settings, no secret in tools or responses |

## 6. Risques connus
- **Refus possible** : Meta veut qu'un connecteur aille au bout de l'action. Un connecteur d'information est admis quand l'information est le résultat attendu. C'est notre argument, pas une garantie.
- **Prix** : pour voiture et utilitaire, l'API renvoie un prix proche de notre tarif avec assistance (7 jours : 88,99 € contre 88,98 €). Le connecteur annonce donc l'assistance. À faire confirmer par JL Assure.
- **Camping-car** : l'API n'a pas répondu lors du test du 01/01/2027. Le connecteur affiche alors « prix indisponible ».
