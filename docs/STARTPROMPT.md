# Startprompt voor een nieuwe PWA

Gebruik deze startprompt na het aanmaken van een nieuwe app-repository uit Template. Vul het vaste projectkader in volgens [CLAUDE-INSTRUCTIES](CLAUDE-INSTRUCTIES.md); gebruik [setup](SETUP.md) voor de daadwerkelijke voorbereiding. Een nieuwe repo of GitHub Pages wordt niet automatisch door deze prompt aangemaakt/gepubliceerd. WP4-kandidaat, nog niet gemerged.

```
We starten een nieuwe app op basis van PWA-Template. 
Repo: [eigenaar/reponaam]
Idee en doelgroep: […]
Must-haves eerste versie: […]
Later/misschien: […]
Voorbeelden: […]

1. Controleer actuele repo, main, branches, PR's, CI, lokale besluiten en officiële Core-pin. Controleer unieke identiteit, naam/prefix/datapad, manifest/iconen, app/cacheversie en CSP. Volg AGENTS en docs/SETUP.md; verifieer of setup daadwerkelijk bestaat/uitgevoerd is. Geen echte gegevens of SyncData, geen Pages of instellingen wijzigen.
2. Stel maximaal vijf gerichte vragen over wat echt onduidelijk is. Kies voor overige punten expliciete verstandige defaults.
3. Ontwerp datamodel/collecties, validatie/merge/migratie, schermen mobiel eerst, eerste versie/later, externe API-licentie/privacy/rekenrisico's, test- en acceptatiecriteria en vaste app-instructies. Stop voor mijn ontwerpacceptatie.
4. Na akkoord: ontwikkel binnen geaccepteerde fase op aparte branch. Vervang demo in js/app.js/css/app.css en domeinmodule volgens ontwerp; behoud Core-pin, gedeelde schil/koppelflow, lokale identiteit, veiligheid en offline. Test volgens AGENTS/ontwikkelstandaard; onderhoud versie, CHANGELOG en ROADMAP volgens lokale procedure. Geen directe main-push, merge of publicatie zonder apart expliciet akkoord.
5. Lever kandidaat met exacte commit/tree, PR, onafhankelijke tests, beperkingen, open praktijkcontroles en voorstel volgende fase. Leg na geautoriseerde publicatie installatie, sync en Face ID/wachtwoordterugval uit; geef drie uitbreidingen voor later. Geen fysieke PASS verzinnen.
```

[Oorspronkelijke startprompt](https://github.com/Gertjun/PWA-Template/blob/c6d93cad24d894a5bc231c58e0b11c262bac7922/docs/STARTPROMPT.md) als historische bron; ontwerpstop na stap 3, vijf vragen en afzonderlijk akkoord behouden.
