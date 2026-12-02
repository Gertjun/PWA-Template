# PWA Improvement Program · Fase 3

PWA-Template demonstreert het contract met een lijst van synthetische taken. `js/items.js` bewaart de domeinregels voor schema, migratie, merge, validatie en mutatiedatum. `js/app.js` bouwt de schermen op en gebruikt `ctx.update` voor gedeelde gegevens. Weergave- en themakeuzes blijven lokaal, onder de bestaande appprefix. Het serviceworkermanifest bevat de nieuwe domeinmodule.

| Werkpakket | Uitwerking |
|---|---|
| WP3.1 Core-pin | Officiële Core-pin v1.4.0 blijft actief tot een opvolgende release beschikbaar is. De geaccepteerde ontwikkelkandidaat wordt uitsluitend in de testserver ingeladen vanaf de volledige SHA. |
| WP3.2–3.3 Architectuur en domeinscheiding | Setup, shell, config en appmodel blijven gescheiden. Domeinregels zijn onafhankelijk van DOM en gebruikersbediening. |
| WP3.4 Mobile-first | Gelabeld invoerveld, ombrekende rijen en duidelijke focus. Demo getest op 320 CSS-px, met herstart op desktopbreedte. Echte aanraakbediening en browserzoom volgen bij fysieke acceptatie. |
| WP3.5 Rustig/volledig | Basislijst met een optioneel detailniveau. Keuze wordt per apparaat bewaard. |
| WP3.6 Filters en details | Statusfilters, lege filteruitkomst, reset en focusterugkeer. Volledige weergave kan itemdetails openklappen. |
| WP3.7 Kaarten | Bestaande kaartcomponent. In het kandidatenprofiel toont Overzicht een grafiekkaart met vergroting en optionele thema's. De officiële pin toont dezelfde cijfers als tekst. |
| WP3.8 Validatie | Opt-in via `APP.validatePayload`. Ondersteunt legacy lege payloads, unieke IDs en tombstones. De kandidaat weigert een ongeldige schrijfactie met behoud van het bestaande item. Een bestaande ongeldige synthetische kluis blijft gesloten en biedt versleuteld herstel aan. |
| WP3.9 Node | Voeg migratie-, validator- en mergeregressies toe bij de bestaande deletietests. |
| WP3.10–3.11 Browser en CI | Eén bestaande testworkflow met Node, pin/precache en Chromium op beide profielen. Installeert Playwright alleen op de runner. |
| WP3.12 Documentatie | Deze standaard, README en startprompt verwijzen naar de werkwijze. |
| WP3.13 Demoacceptatie | Beoordeel tests per volledige Template-HEAD en Core-broncommit. De definitieve pinwissel en productie-acceptatie vragen de uitgebrachte Core-versie. |

## Ontwikkel- en distributiepad

De officiële pin op v1.4.0 behoudt de oorspronkelijke kluis, opslagprefix, datapaden en het dataschema. `APP.syncDetails` en `APP.validatePayload` worden actief wanneer de gepinde Core-versie deze opties ondersteunt. Ken elke nieuwe app een eigen opslagprefix toe. Vernieuw geen opslagprefix van een bestaande app.

Voer statische checks en Node lokaal uit. De bestaande GitHub-workflow bundelt de browserproef. In de kandidaatproef leest de lokale testserver uitsluitend de 21 Core-bestanden uit een kopie van de geaccepteerde commit `9639c86e3e8edf694ed2763ddd1f2e20ebd05618` en vergelijkt die met de manifestchecksums. Het werkende template gebruikt zijn gewone service worker en releasebestanden. De browserproef blokkeert service workers en externe requests. Cacheherstart en fysieke wachtwoord-/passkeysituaties vallen onder de latere platformcontrole.

Kies bij distributie de uitgebrachte Core-tag en verifieer manifest, volledige commit-SHA, vendorchecksums en precache. Herhaal de demo op de nieuwe officiële pin en toets de relevante iPhone-, iPad- en Windows-routes. Houd de keuze voor merge en publicatie gescheiden van technische acceptatie. Bij een veranderde runtime horen gelijke app- en cacheversies.

## Voortgang

Het fasegewicht is 8 procentpunten. Programma voorafgaand aan deze PR staat op 35% formeel. Het fase-eindoordeel vereist afzonderlijke registratie van onafhankelijk CI-bewijs en de uitgestelde Core-pin. Zolang de officiële Core-opvolger uitstaat, blijven WP3.1 en het distributiedeel van WP3.13 open.
