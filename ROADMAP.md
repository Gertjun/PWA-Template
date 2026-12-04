# ROADMAP — PWA-Template

Open punten; enige lokale takenlijst (Core D21 / geaccepteerde WP3 N18). WISHLIST.md blijft compatibele ingang voor Template D5; historisch bewijs is niet herschreven. Status WP4-kandidaat, geen nieuwe runtimeopdracht.

| ID | Open punt | Status / sluitingsvoorwaarde |
|---|---|---|
| T-W01 | Expliciete sleuteloverdracht voor back-ups die met een andere kluissleutel zijn versleuteld. | Overgenomen uit [WISHLIST](https://github.com/Gertjun/PWA-Template/blob/c6d93cad24d894a5bc231c58e0b11c262bac7922/WISHLIST.md), niet automatisch afgesloten door latere D28–D31; beoordeling op toepasselijke pin en expliciete acceptatie. |
| T-W02 | Gecontroleerde setup voor nieuwe apps; oude docs verwijzen naar ontbrekende setupworkflow. | Handmatige route gedocumenteerd in [SETUP](docs/SETUP.md), niet opnieuw uitgevoerd; automatische inrichting afzonderlijk ontwerp/autorisatie en bewijs. |
| T-W03 | Main-beveiliging (IR07). | Onbeschermd, geen rulesets bij WP4-peiling; voorstel hieronder, geen instellingenwijziging. |
| T-W04 | Fysieke praktijkcontrole en overige toepasselijke Improvement-restpunten. | T5/WP9.6/WP9.10 en D1 blijven volgens [centrale restindex](https://github.com/Gertjun/PWA-Core/blob/4a420711543878e7d41659a43d876c12d4c52b9a/docs/governance/EXCEPTIONS.md); geen nieuwe PASS of algemene vrijstelling. |

| T-W05 | Automatische distributie van toekomstige Core-releases. | Historische [NOTES](https://github.com/Gertjun/PWA-Template/blob/c6d93cad24d894a5bc231c58e0b11c262bac7922/NOTES.md) blijft bron; afzonderlijk centrale distributie-evaluatie, geen bestaande workflow of automatische merge aannemen. |

T-W02/03/04/05 verwijzen naar bestaande of tijdens WP4 aangetroffen aandachtspunten, geen dubbele centrale takenlijst. T-W01 krijgt stabiele lokale ID omdat de historische wens geen nummer had; exacte tekst behouden. 

## T-W03 — voorstel, geen instellingwijziging
Na afzonderlijk opdrachtgeverakkoord: main beschermen tegen verwijdering/force push en directe pushes, PR verplicht, strict vereiste statuscheck test van bestaande workflow; bestaande main-vangnetten en overige contractuele tests/handmatige acceptatie behouden, ook wanneer niet GitHub-afgedwongen. Geen nieuwe verplichte menselijke tweede GitHub-review als vervanging van formele acceptatie; opdrachtgever blijft enige formele acceptant. Controleer effectieve ruleset, bypassrechten, checknaam/trigger en gevolgen voor doc-only PR (huidige test.yml start volledige suite), Template-creatie en Pages; geen wijziging CI-impactselectie. Verifieer effectief gedrag na aparte toestemming, niet automatisch uitvoeren. 
