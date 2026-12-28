# Template — ontwikkelstandaard en historisch demo-bewijs

WP4-kandidaat. [AGENTS](../AGENTS.md) is de ontwikkelingang; [centrale normen](https://github.com/Gertjun/PWA-Core/blob/4a420711543878e7d41659a43d876c12d4c52b9a/docs/governance/INDEX.md) en [werkafspraken](https://github.com/Gertjun/PWA-Core/blob/4a420711543878e7d41659a43d876c12d4c52b9a/docs/governance/WORKFLOW.md) zijn de geaccepteerde WP3-referentie voor de geautoriseerde voorbereiding/review. [Technische contracten](PWA-CORE-CONTRACTS.md) volgen de concrete pin. Deze lokale standaard beschrijft de Template-implementatie, geen tweede centrale normbron. 

## Actuele toepassing
- Behoud de scheiding config/shell/domein/UI: js/items.js bevat schema, migratie, merge, validator en mutatiedatum, js/app.js gebruikt veilige DOM-helpers en ctx.update; theme/weergave per apparaat. App-eigen schema en onbekende velden, tombstones en identiteit behouden; demo-validator niet als universele app-identiteitsgarantie. Bij nieuwe app eigen validator, schema en unieke identiteit vooraf ontwerpen; geen demo-sync met echte data. Volg [SETUP](SETUP.md).
- Nieuwe app gebruikt daadwerkelijk Core-shell/navigatie en koppelflow volgens N06/N17/D23–D25; toets en registreer feitelijk gebruik per app in de toepasselijke acceptatiematrix, niet uitsluitend aanwezigheid in pin/precache. Template D7 beschrijft de historische PIN-flow; D12 en Core D25 bepalen standaard v3 en v2-compatibiliteit op de toepasselijke release. Oude besluittekst blijft historisch behouden. Behoud mobiele, rustige/volledige weergave, filters/focus, kaarten/grafiek, thema en toegankelijkheidscriteria waar toepasselijk. Geen verandering aan bestaande runtime of bewijs door WP4.
- Bestaande checks: `node tools/pin.mjs verify`, `node tools/precache.mjs --manifest core-manifest.json --service-worker sw.js`, `node --experimental-default-type=module --test tests/*.test.js`; syntaxis voor js/*.js en js/core/*.js. Browser via bestaande test.yml (Playwright-module op runner), tests/demo-browser.mjs; bestaande upgrade-/offlineproef tests/demo-update.mjs en vergelijkende tests/demo-performance.mjs met exacte baseline en geaccepteerde meetvoorwaarden behouden. Branchgebonden stappen in test.yml betekenen niet dat criteria vervallen; aparte passende uitvoering bij relevante toekomstige runtime-/releaseopdracht, geen workflowwijziging zonder toestemming. Volledige toepasselijke Core §7 A–E, lokale tests en platformacceptatie behouden. Geen nieuwe CI alleen voor deze doc-only kandidaat; historische runs alleen bewijs op hun werkelijke head.
- D1 prestatiebeperking en T5 fysieke uitstelafspraak uit Improvement blijven specifiek; meer dan 10% reproduceerbare mediane vertraging of extra requests bij ongewijzigde data vereist verklaring en besluit. App-pin, app/cacheversie en precache ongewijzigd in WP4. 
- Afsluiten: exacte diff/head/tree, daadwerkelijke CI-/teststatus en open fysieke poorten; README Stand en ROADMAP bijhouden, CHANGELOG bij functionele wijziging, besluiten append-only. Geen merge/publicatie zonder apart akkoord. 

## Historische bron — PWA Improvement Program · Fase 3

Onderstaande inhoud is de ongewijzigde fase-3-registratie (historische status en voorgestelde poorten op toenmalige kandidaten); niet als actuele voortgang of nieuwe PASS lezen.

PWA-Template demonstreert het contract met een lijst van synthetische taken. `js/items.js` bewaart de domeinregels voor schema, migratie, merge, validatie en mutatiedatum. `js/app.js` bouwt de schermen op en gebruikt `ctx.update` voor gedeelde gegevens. Weergave- en themakeuzes blijven lokaal, onder de bestaande appprefix. Het serviceworkermanifest bevat de nieuwe domeinmodule.

| Werkpakket | Uitwerking |
|---|---|
| WP3.1 Core-pin | Officiële Core-pin v1.6.0, uit het gepubliceerde distributiearchief. |
| WP3.2–3.3 Architectuur en domeinscheiding | Setup, shell, config en appmodel blijven gescheiden. Domeinregels zijn onafhankelijk van DOM en gebruikersbediening. |
| WP3.4 Mobile-first | Gelabeld invoerveld, ombrekende rijen en duidelijke focus. Demo getest op 320 CSS-px, met herstart op desktopbreedte. Echte aanraakbediening en browserzoom volgen bij fysieke acceptatie. |
| WP3.5 Rustig/volledig | Basislijst met een optioneel detailniveau. Keuze wordt per apparaat bewaard. |
| WP3.6 Filters en details | Statusfilters, lege filteruitkomst, reset en focusterugkeer. Volledige weergave kan itemdetails openklappen. |
| WP3.7 Kaarten | Bestaande kaartcomponent. Overzicht toont een grafiekkaart met vergroting en optionele thema's. |
| WP3.8 Validatie | Opt-in via `APP.validatePayload`. Ondersteunt legacy lege payloads, unieke IDs en tombstones. De demo weigert een ongeldige schrijfactie met behoud van het bestaande item. Een bestaande ongeldige synthetische kluis blijft gesloten en biedt versleuteld herstel aan. |
| WP3.9 Node | Voeg migratie-, validator- en mergeregressies toe bij de bestaande deletietests. |
| WP3.10–3.11 Browser en CI | Eén bestaande testworkflow met Node, pin/precache en Chromium op de officiële pin. Installeert Playwright alleen op de runner. |
| WP3.12 Documentatie | Deze standaard, README en startprompt verwijzen naar de werkwijze. |
| WP3.13 Demoacceptatie | Beoordeel tests per volledige Template-HEAD en Core-broncommit. De definitieve pinwissel en productie-acceptatie vragen de uitgebrachte Core-versie. |

## Ontwikkel- en distributiepad

De officiële pin op v1.6.0 behoudt de oorspronkelijke kluis, opslagprefix, datapaden en het dataschema. `APP.syncDetails` en `APP.validatePayload` worden actief wanneer de gepinde Core-versie deze opties ondersteunt. Ken elke nieuwe app een eigen opslagprefix toe. Vernieuw geen opslagprefix van een bestaande app.

Voer statische checks en Node lokaal uit. De bestaande GitHub-workflow bundelt de browserproef. De testserver leest de lokaal gepinde Core-bestanden. De browserproef blokkeert service workers en externe requests. Cacheherstart en fysieke wachtwoord-/passkeysituaties vallen onder de latere platformcontrole.

Kies bij distributie de uitgebrachte Core-tag en verifieer manifest, volledige commit-SHA, vendorchecksums en precache. Herhaal de demo op de nieuwe officiële pin en toets de relevante iPhone-, iPad- en Windows-routes. Houd de keuze voor merge en publicatie gescheiden van technische acceptatie. Bij een veranderde runtime horen gelijke app- en cacheversies.

## Voortgang

Het fasegewicht is 8 procentpunten. Programma voorafgaand aan deze PR staat op 35% formeel. Het fase-eindoordeel vereist afzonderlijke registratie van onafhankelijk CI-bewijs en fysieke platformtests. WP3.1 is lokaal geverifieerd met de officiële pin. Fysieke platformtests en het CI-bewijs staan apart geregistreerd.

## Vergelijkende prestatieproef WP3.13/WP9.7

Oorspronkelijke main 4ff0a30b7b7e5d8cb52440a5a7d38113a850dfb6 (app 1.6.0/Core 1.4.0) versus 1.6.1/Core 1.6.0, zelfde Chromium-runner en browser, 100/1.000 synthetische taken, 390/1280 CSS-px, vijf afwisselende paren per scenario. Verse lokale versleutelde kluis, aanmaak, setData/flush via echte vault, reload en wachtwoordontgrendeling, filter open/klaar/alles, 10 metingen na drie opwarmrondes, layoutflush, samenvatting en gelijkheid van alle taakrecords vóór en na bediening. Kandidaatgrafiekvergroting afzonderlijk functioneel gecontroleerd; geen tijdvergelijking met niet-bestaande baselinegrafiek. Medianen en spreiding, DOM en requestpaden, >10%-signalen en extra requests voor beoordeling. Serviceworkers geblokkeerd en externe requests afgewezen; geen native passkey/offline-update of fysiek bewijs. Alleen fase-3-branch na bestaande demo, gewone testworkflow contents:read en checkout zonder opgeslagen credentials. Geen productwijziging, nieuwe pin of schema. Eerder bewijs 46951204479 exact 0dd78d9784ff2bf9de9ba972c8e75b12f9389196 (11/11 Node en demo-browser, pin/precache) blijft aan die HEAD gekoppeld. Nieuwe CI vereist.

## WP9.3 – expliciete demo-identiteitsgrens

Goedgekeurde vervolgrichting: bij ontbrekende/null items alleen schema, items en bekende Core-metadata __pwaSync toestaan; lege historische demo-vormen behouden. Vreemde domeinvelden zonder items afwijzen, ook lege vreemde collecties. Payloads met geldige items behouden onbekende velden; geen algemene app-identiteitsgarantie voor ononderscheidbare lege payloads of payloads met dezelfde items-structuur. Nieuwe apps moeten hun eigen domeinvalidator en unieke opslagidentiteit vastleggen. Geen datamigratie, schemawijziging, Core-aanpassing of wijziging in prefix/pad. Nieuwe regressies controleren daadwerkelijke versleutelde oude kluizen, verkeerd wachtwoord, vreemde write/restore/remote vóór PUT, recoverybytes en geldige sync/heropening. Ongepubliceerde kandidaat 1.6.1 behoudt app/cacheversie; nieuwe CI verplicht. Geen fysieke PASS, merge of publicatie.

## WP9.2 – scopecontrole service worker

CI #38 op 09b3b9854b706db0cc8cbe50bdcf3a42c47ffdb7 volledig groen: 15/15 Node, vier nieuwe herstel-/validatorproeven, browserdemo, 40/40 vergelijkende samples en pin/precache. Bronvergelijking toont dat Energieverbruik, Games en MW4 al vóór cachelookup een eigen scopeguard gebruiken; Template nog niet. Zelfde voorwaarde toegevoegd in sw.js, geen verandering aan eigen caching, cacheversie, appgegevens of Core. Nieuwe Node-handlerproeven gebruiken daadwerkelijk sw.js in VM met synthetische CacheStorage: sibling-navigatie/subresource, gelijkende prefix, externe API en POST blijven buiten worker; eigen shell/asset en selectieve cacheverwijdering behouden. Geen daadwerkelijke browserupdateproef met deze tests; volledige CI vereist. Kandidaat nog niet gepubliceerd, versie 1.6.1 behouden.

## WP9.4 – echte upgradeproef

CI #39 op 05067aa9737244ff5abf3a49e2b5bce2ecdf3f7a: 17/17 Node, browserdemo, 40/40 vergelijkende samples, pin/precache groen; D1 prestatiebeoordeling door opdrachtgever geaccepteerd. Aanvullende `tests/demo-update.mjs` in dezelfde CI-job na bestaande vaste baseline-checkout 4ff0a30b7b7e5d8cb52440a5a7d38113a850dfb6, geen nieuwe dependency/runner. Echte Chromium-serviceworker op afzonderlijk /template/-pad, oude 1.6.0/Core1.4.0 start en kluis met synthetisch item, echte update op dezelfde origin/scope met gebruikerklik Bijwerken, versie van app én actieve worker, oude cache verwijderd, sibling-cache byte-inhoud behouden. Bestaande versleutelde kluis heropent met hetzelfde item/ID/tijdstempels/status; kandidaat offline herstart, nieuwe mutatie, tweede offline herstart, gelijke data. Geen productwijziging, SW/versie/schema/manifest/lock ongewijzigd. Geen native iOS/PRF of echte twee-client-sync bewezen door deze proef; CI nog vereist. Geen merge of publicatie.

## Prestatievergelijking 1.7.0

28 december 2026, lokaal: `tests/demo-performance.mjs` met 1.6.1/Core 1.6.0 (`c7d89a22de97f8f85bd5833053db8437ad9bf482`) tegenover 1.7.0/Core 1.12.2. Chromium 159, 100 en 1.000 synthetische taken, telefoon- en laptopformaat, vijf paren per combinatie. Service workers geblokkeerd, dus elk bestand kwam van het netwerk.

| Signaal | 1.6.1 | 1.7.0 | Verklaring |
|---|---|---|---|
| Aanvragen over twee keer laden | 56 | 58 | `shell.js` laadt nu apart `shell-legacy.js`: één extra lokaal bestand per keer laden. Dit volgt uit de Core en staat in de offline-cache. |
| Opslaan, 100 taken | 8,0–8,1 ms | 9,0–9,6 ms | Boven 10%, verschil 1 à 1,5 ms. Bij 1.000 taken niet trager. |
| Herladen, laptop met 1.000 taken | 75,9 ms | 84,2 ms | Boven 10%. In de andere drie combinaties −3% tot +9%. |
| Overzicht openen, laptop met 1.000 taken | 36,9 ms | 43,0 ms | Boven 10%, met overlappende spreiding (29–48 en 28–47 ms). Op de telefoon sneller. |

Eerste start, ontgrendelen en filteren bleven in elke combinatie binnen 10%. De oorzaak van de tijdverschillen is niet apart onderzocht.

Een onafhankelijke hermeting op `2f1d25bc78a852648ac847841dce6205edbba5a5` (14 rondes per versie, 40 voor de offline-cache) laat zien dat herladen structureel trager is: 48 → 63 ms (laptop, 1.000 taken), 47 → 62 ms (telefoonformaat, 100 taken) en 45 → 62 ms (offline-cache, lege app). Opslaan van 1.000 taken en het overzicht openen bleven daar binnen 10%; bij 100 taken scheelde opslaan 0,1 ms. De oorzaak is niet bewezen; een oplossing hoort in de Core. Geert heeft deze afwijking op 28 december 2026 geaccepteerd ([D14](../DECISIONS.md)).

De vaste CI-stappen voor upgrade en prestaties draaien alleen op een oude branch en zijn hier dus lokaal uitgevoerd.

## Prestatievergelijking 1.7.1

28 december 2026, lokaal: `tests/demo-performance.mjs` met 1.7.0/Core 1.12.2 (`f8a71eb5018b5c062096821578195690b2109c4d`) tegenover 1.7.1/Core 1.12.3, vijf paren per combinatie. Het aantal aanvragen (58) is gelijk.

Drie medianen lagen in deze eerste meting boven de grens van 10%: eerste start (telefoonformaat, 1.000 taken, +15%) en overzicht openen (telefoonformaat, 100 taken, +38%; laptop, 1.000 taken, +10%). De eerste start gebeurt vóór er taken zijn; over alle combinaties samen is die 131 ms bij 1.7.0 en 129 ms bij 1.7.1.

Een gerichte hermeting (telefoonformaat, 100 taken) van 14 rondes gaf voor het overzicht nog +10%. Daarna volgden 20 rondes met een identieke kopie van 1.7.0 als controle:

| Mediaan | 1.7.0 | Kopie van 1.7.0 | 1.7.1 |
|---|---|---|---|
| Eerste start | 122,2 ms | 121,0 ms | 125,2 ms |
| Opslaan | 10,6 ms | 10,9 ms | 9,4 ms |
| Herladen | 100,6 ms | 100,6 ms | 102,1 ms |
| Overzicht openen | 36,4 ms | 38,2 ms | 35,9 ms |

Er is dus geen reproduceerbare vertraging boven 10% gevonden. Het overzicht op laptop met 1.000 taken is niet apart hermeten. De metingen zijn niet te vergelijken met die van 1.7.0 hierboven, omdat machine en opzet verschillen. De versnelling in Core is bedoeld voor grote kluizen en is hier niet apart gemeten.
