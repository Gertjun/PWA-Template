# PWA-Template

Lees [AGENTS.md](AGENTS.md) voor de ontwikkelroute, [ontwikkelstandaard](docs/ONTWIKKELSTANDAARD.md) voor demo/implementatie en [setup](docs/SETUP.md) voor een nieuwe app.

Officiële startbasis voor nieuwe, installeerbare Progressive Web Apps op GitHub Pages. De template levert de app-schil, een demo-app en de lokale gedeelde kernbestanden.

## Stand

Peiling 28 december 2026: deze bron is Template 1.7.1 met officiële Core v1.12.3 ([D15](DECISIONS.md)). Uitgegeven versies staan bij [Releases](https://github.com/Gertjun/PWA-Template/releases). De Template heeft geen Pages-publicatie.

- **Waarom 1.7.1:** Template 1.7.0 bevat een fout uit de Core waardoor nieuwe gegevens verloren kunnen gaan als een opslag loopt tijdens een wachtwoordwijziging. Core v1.12.3 herstelt dat. Start geen nieuwe app meer vanaf 1.7.0.
- Lokaal geslaagd met synthetische gegevens: pin (28 bestanden), precache, 19/19 Node-tests, demo in Chromium, update en offline herstart vanaf 1.7.0 en 1.6.1, en een proefsetup van een nieuwe app.
- De kluistests van Core v1.12.3 slagen op de bestanden van deze Template (89/89); op 1.7.0 falen er 16, waaronder die voor de wachtwoordfout.
- Prestaties vergeleken met 1.7.0: geen extra bestanden en geen aantoonbare vertraging. Details in de [ontwikkelstandaard](docs/ONTWIKKELSTANDAARD.md#prestatievergelijking-171).
- Niet uitgevoerd: proeven op iPhone, iPad, Safari en Windows, met echte passkeys of met echt GitHub (T-W04).
- De vorige stand staat in de [README op f8a71eb](https://github.com/Gertjun/PWA-Template/blob/f8a71eb5018b5c062096821578195690b2109c4d/README.md#stand).

## Architectuur in het kort

De gedeelde kern wordt centraal onderhouden in [PWA-Core](https://github.com/Gertjun/PWA-Core). De browser laadt de kern niet rechtstreeks uit PWA-Core: de JavaScript-modules en basis-CSS staan lokaal in de app-repository en worden vanaf de eigen GitHub Pages-origin geladen.

Deze Template-basis gebruikt de officiële PWA-Core v1.12.3-release; controleer altijd de concrete lock. `core-manifest.json` en `pwa-core.lock.json` leggen de versie en checksums vast. CI controleert de pin en volledige service-worker-precache. Nieuwe apps erven deze bestanden.

**Belangrijk:** pas generieke kernbestanden niet zelfstandig in deze repository aan als app-specifieke oplossing. Een generieke wijziging hoort thuis in PWA-Core en wordt daarna gecontroleerd via aparte PR's naar ontvangende apps verspreid.

## Wat bevat de template?

- Versleutelde lokale kluis (AES-256-GCM; PBKDF2-SHA256 voor wachtwoordafleiding).
- Synchronisatie tussen apparaten via één versleuteld bestand in een eigen private GitHub-repository.
- Ontgrendelen met Face ID / Touch ID / Windows Hello / passkey (WebAuthn PRF), met wachtwoord als terugval.
- Offline werking en gecontroleerde updates via de service worker.
- Automatisch vergrendelen, privacyscherm, back-up en herstel, dark mode en iPhone-safe-areas.
- Bescherming bij meerdere tabbladen en verschillende app-versies.
- Apparaatregistratie, bevestiging van verwijderingen en bescherming tegen terugzetten via oude back-ups.
- QR- en tekstkoppeling zonder pincode of wachtwoord (PAIR-3); oudere PAIR-2-codes en handmatige koppeling blijven ondersteund.
- Geen framework, build-stap, CDN-script of externe runtime-library.

## Structuur

```
index.html              App-schil en schermen
manifest.webmanifest    Naam, kleuren en installatie-iconen
sw.js                   App-eigen service worker en PRECACHE
css/base.css            Gedeelde basisstijl (PWA-Core)
css/app.css             App-specifieke stijl
js/config.js            Appnaam, versie, opslagprefix, datapad en timing
js/app.js               App-eigen datamodel, merge en schermen
js/main.js              Opstarten
js/core/                Lokale kopie van de gedeelde PWA-Core-modules
icons/                  App-iconen
tools/setup.mjs         Nieuwe app instellen
.github/workflows/      Bestaande testworkflow (geen setupworkflow in deze basis)
docs/                   Projectinstructies en architectuurdocumentatie
```

De service worker blijft app-eigendom. De core-allowlist bevat geen volledige `sw.js`; de app beheert zelf zijn versie, scope en precache.

## Een nieuwe app starten

Zie [SETUP.md](docs/SETUP.md) voor de gecontroleerde route. Gebruik Use this template na autorisatie, controleer de feitelijke setup (de vroeger genoemde automatische workflow ontbreekt in deze basis), unieke identiteit, app/cacheversie, manifest/iconen, officiële pin en precache. Voer setup uitsluitend uit op een aparte geautoriseerde nieuwe-appbranch. Geen echte data of sync vóór geaccepteerd domeinontwerp en passende acceptatie. Geen automatische Pages-instelling of publicatie. Gebruik [STARTPROMPT](docs/STARTPROMPT.md) en het [projectkader](docs/CLAUDE-INSTRUCTIES.md).

## App-specifieke ontwikkeling

Vervang de demo in `js/app.js` en `css/app.css`. De app exporteert `app` met minimaal:

```js
export const app = {
  schemaVersion: 1,
  screens: [],
  initialData() { return { schema: 1 }; },
  migrate(data) { return data; },
  merge(local, remote) { /* behoud gegevens aan beide kanten */ },
  render(root, ctx) { /* teken het actieve scherm */ },
};
```

- Lees gegevens via `ctx.data`; muteer deze niet rechtstreeks.
- Wijzig gegevens uitsluitend via `await ctx.update(d => { ... })`.
- Gebruik de contextmethodes voor navigatie, meldingen en instellingen.
- Behoud onbekende velden, waaronder `__pwaSync`, in `migrate` en `merge`.
- Gebruik de gedeelde recordhelpers voor record-ID's, timestamps en verwijdermarkeringen.
- Bouw geen eigen generieke navigatie, instellingen of synchronisatie die al door de schil worden geleverd.

## Configuratie (`js/config.js`)

| Instelling | Betekenis |
|---|---|
| `name` | Zichtbare appnaam |
| `version` | Appversie; staat los van de PWA-Core-versie |
| `storagePrefix` | Unieke, blijvende lokale opslagnamespace; na ingebruikname niet wijzigen |
| `defaultDataPath` | Pad van de versleutelde kluis in de private data-repository |
| `vaultStorageBackend` | Opslag van de kluis: `'localStorage'` (standaard). `'indexedDB'` alleen na een apart besluit |
| `autoLockMinutes` | Automatisch vergrendelen |
| `syncDelaySeconds` | Wachttijd na laatste wijziging voordat sync start |
| `minPasswordLength` | Minimale lengte voor nieuwe wachtwoorden |
| `kdfIterations` | PBKDF2-iteraties |

## Synchronisatie instellen

1. Gebruik uitsluitend de door de opdrachtgever aangewezen private data-repository en unieke app-map (Template D3: portfolio gebruikt Gertjun/SyncData; bestaande apps behouden hun pad). Alleen opdrachtgever richt dit in; ontwikkeltools benaderen de data-repo niet.
2. De opdrachtgever maakt een fine-grained personal access token met toegang tot alleen die repository en alleen de benodigde Contents-rechten.
3. De opdrachtgever vult eigenaar, repository, branch, datapad en token in via de app-instellingen.
4. Test synchronisatie en koppel daarna eventueel een tweede apparaat.

Het token wordt lokaal versleuteld opgeslagen en niet gesynchroniseerd. De nieuwe QR- en tekstkoppelcode bevat wel de token én de datasleutel; deel die uitsluitend met je eigen apparaat. De app accepteert de code drie minuten; een gekopieerde sleutel of token blijft geldig. Deel of commit het token nooit. De ontwikkelworkflow benadert de data-repository, kluisbestanden of tokens niet.

## Beveiligingsmodel

| Onderdeel | Werking |
|---|---|
| Gegevens | AES-256-GCM |
| Wachtwoordafleiding | PBKDF2-SHA256 met de ingestelde iteraties |
| Passkey | WebAuthn PRF, met lokaal afgeleide sleutel |
| GitHub-opslag | Alleen het versleutelde kluisbestand |
| Token | Lokaal versleuteld; nooit in de repository of syncdata |
| Offline | Lokale bestanden en service-worker-cache |
| Herstel | Back-up/herstel volgens de app-contracten; wachtwoordherstel is niet mogelijk zonder beschikbare sleutel |

Een passkey is apparaat-/credentialgebonden. Een andere passkey levert niet vanzelf hetzelfde PRF-geheim op. Houd de wachtwoordterugval en back-upinstructies beschikbaar.

## Versies en updates

- Appversie: verhoog `version` in `js/config.js` en `VERSION` in `sw.js` gelijk wanneer runtimecode wijzigt.
- Nieuwe runtimebestanden: voeg ze toe aan de app-eigen `PRECACHE`.
- Datamodel: verhoog `schemaVersion` en schrijf een compatibele migratie.
- Core: wijzig generieke code via PWA-Core; distribueer een gekozen release via een afzonderlijke app-branch en PR.
- Merge: nooit automatisch en nooit zonder expliciet akkoord van de eigenaar.

Documentatie-only wijzigingen verhogen de appversie niet.

## Lokaal testen

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Service workers en Web Crypto werken alleen via HTTPS of localhost.

## Documentatie

- `AGENTS.md`: toolneutrale ontwikkelingang; CLAUDE.md compatibele ingang.
- `ROADMAP.md`: enige openpuntenlijst; WISHLIST.md/NOTES.md compatibele/historische ingangen.
- `docs/CLAUDE-INSTRUCTIES.md`: vast startkader (definitieve projectinstructies volgen in WP6).
- `docs/STARTPROMPT.md`: startprompt voor een nieuw app-project.
- `docs/PWA-CORE-ARCHITECTUUR.md`: relatie tussen template en centrale kern.
- `docs/PWA-CORE-CONTRACTS.md`: verwijzing naar technische contracten op de officiële pin.
- `docs/SHARED-CORE.md`: historische inventarisatie en migratieachtergrond.
