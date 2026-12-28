# Nieuwe app — gecontroleerde Template-setup

WP4-kandidaat. Dit is een lokale toepassingsinstructie, geen centrale technische norm of autorisatie. De huidige Template-bron bevat **geen .github/workflows/setup.yml**; alleen test.yml. De automatische setup/Pages-route uit de oude README en scriptcommentaar is dus niet aangetoond en mag niet als beschikbaar worden voorgesteld. Template is als template gemarkeerd; has_pages=false bij peiling. Gebruik een gecontroleerde handmatige setup op een afzonderlijk geautoriseerde appbranch. Geen runtimefix, automatische workflow of Pages-instellingen vanuit WP4. 

## Voorbereiden
- Opdrachtgever maakt/autoriseert de nieuwe repo met Use this template en bevestigt identiteit. Controleer actuele main/branches/PR's, app-id uniek na slugnormalisatie (lowercase, niet-alfanumerieke reeksen worden '-'), geen bestaand prefix of datapad hergebruiken. Geen SyncData-inhoud benaderen; controle uitsluitend beleids-/configuratieregister. Demo-identiteit mijn-app nooit met productiegegevens/sync. 
- Controleer lock, manifest en allowlisted bestanden; technische contractlinks in [PWA-CORE-CONTRACTS](PWA-CORE-CONTRACTS.md). Nieuwe apps erven bestaande officiële pin; geen automatische upgrade. Controleer pin en precache vóór en na setup. 
- Bestaand tools/setup.mjs configureert **alleen een nieuwe, nog niet ingestelde app**. Het stopt bij een andere prefix dan mijn-app tenzij FORCE=1; gebruik FORCE niet voor een bestaande app. Het script wijzigt app-eigen config, sw.js VERSION, manifest, HTML-titels, CSS-accent, CHANGELOG en iconen; geen centrale Core-bestanden/lock/manifest. Het zet app/cacheversie op 1.0.0 en datapad op workspaces/<app-id>/pwa-core-v1/vault.json. Controleer naam (max 45), short name (~12), unieke slug, kleur #rrggbb, scope, iconen inclusief maskable/iOS en feitelijke diff. Bestaande app-identiteit nooit via setup wijzigen. 
- Script ondersteunt REPO_NAME, APP_NAME, SHORT_NAME, APP_ID, APP_COLOR, ICON_TEXT; defaults en guard in [script](../tools/setup.mjs). Sharp is uitsluitend ontwikkeltool voor PNG-generatie; zonder sharp waarschuwt script dat PNG's niet zijn bijgewerkt. Gebruik bestaande gedocumenteerde sharp@0.33.5 alleen in geïsoleerde geautoriseerde ontwikkelomgeving, geen runtime-dependency/commit van node_modules. Verifieer alle PNG's; bij ontbrekende dependency/iconen stop oplevering. Geen setup-executie op deze governancebranch; wijzigingen door setup zijn app-runtime en vereisen afzonderlijke opdracht.

## Bestaande lokale setupcommando's (uitsluitend na aparte autorisatie)

Op een nieuwe, nog niet ingestelde appbranch, in de repositoryroot met Node en npm voor ontwikkeltools (Bash, bijvoorbeeld Codespaces; voorbeeldwaarden vervangen door de geaccepteerde unieke identiteit):

```bash
node tools/pin.mjs verify
node tools/precache.mjs --manifest core-manifest.json --service-worker sw.js
npm install --no-save --prefix tools sharp@0.33.5
REPO_NAME="voorbeeld-app" APP_ID="voorbeeld-app" APP_NAME="Voorbeeld App" APP_COLOR="#2563eb" ICON_TEXT="V" node tools/setup.mjs
node tools/pin.mjs verify
node tools/precache.mjs --manifest core-manifest.json --service-worker sw.js
```

Dit zijn de bestaande scriptinstructies, geen uitgevoerde test; scherp gepinde directe toolversie is geen bewijs van volledige dependencyhashlock. Controleer alle gewijzigde bestanden (ook eventuele lokale npm-artefacten, niet committen), iconen en de gematchte unieke identiteit. Bij gedeeltelijke setupfout: stop, beoordeel diff en herstel op eigen branch met toestemming; niet met FORCE opnieuw over bestaande gegevens heen schrijven.

## Controles op de nieuwe app
Leg in `DECISIONS.md` van de nieuwe app vast van welke Template-release (tag en volledige commit-SHA) en Core-pin hij is gestart. Laat `vaultStorageBackend` op `'localStorage'` staan, tenzij de opdrachtgever voor deze app IndexedDB heeft gekozen.

Volg [ontwikkelstandaard](ONTWIKKELSTANDAARD.md): gelijke app/cacheversie, app-eigen SW scope/precache, manifest/icoon, identiteit, CSP, domeinvalidator (demo-validator vervangen binnen goedgekeurd domeinontwerp), onafhankelijke Node/browser- en toepasselijke upgrade-/offline-/platformtests; geen echte data. Lees README, DECISIONS, ROADMAP, CHANGELOG, AGENTS; werk domeinontwerp en vaste projectinstructies uit. App-eigen documentatie en historische Template-afspraken onderscheiden. Geen Pages- of repo-instellingen wijzigen zonder expliciete toestemming. Na apart geautoriseerde publicatie daadwerkelijke deployment en geïnstalleerde app controleren. De opdrachtgever stelt sync/token zelf in volgens README; nooit geheimen in ontwikkeling. 

[Historische setupbeschrijving](https://github.com/Gertjun/PWA-Template/blob/c6d93cad24d894a5bc231c58e0b11c262bac7922/README.md#een-nieuwe-app-starten) en [script op oorspronkelijke ref](https://github.com/Gertjun/PWA-Template/blob/c6d93cad24d894a5bc231c58e0b11c262bac7922/tools/setup.mjs). De ontbrekende setupworkflow is een open documentair/operationeel aandachtspunt, geen bewijs dat bestaande appsetup niet werkt; mogelijke herstelworkflow vereist afzonderlijke runtime-/CI-autorisatie.
