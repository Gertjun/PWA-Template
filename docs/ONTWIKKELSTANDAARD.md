# PWA Improvement Program · Fase 3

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
