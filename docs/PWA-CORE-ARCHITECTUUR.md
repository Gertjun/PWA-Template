# PWA-Template en PWA-Core — architectuurverwijzing

WP4-kandidaat. Centrale architectuur wordt eenmaal in PWA-Core onderhouden. Voor deze Template geldt de officiële release die in [pwa-core.lock.json](../pwa-core.lock.json) staat. Bij wijziging pin opnieuw verifiëren; actuele centrale normen impliceren geen upgrade.

- [Core-architectuur op de huidige Template-pin v1.12.3](https://github.com/Gertjun/PWA-Core/blob/db352379669b480d168285e5e0c8712fa5aa0877/docs/ARCHITECTURE.md).
- [Core-release- en pincontract op die release](https://github.com/Gertjun/PWA-Core/blob/db352379669b480d168285e5e0c8712fa5aa0877/docs/RELEASING.md).
- [Centrale normenindex](https://github.com/Gertjun/PWA-Core/blob/4a420711543878e7d41659a43d876c12d4c52b9a/docs/governance/INDEX.md) (exact geaccepteerde WP3-basis, uitsluitend voor geautoriseerde voorbereiding/review).
- Lokale startbare implementatie: [README](../README.md), [setup](SETUP.md), [ontwikkelstandaard](ONTWIKKELSTANDAARD.md), [contractverwijzing](PWA-CORE-CONTRACTS.md).

Template bevat lokale Core-bestanden en app-eigen configuratie, demo/domein, styling, iconen en service worker. De huidige setup erft manifest en lock; deze worden niet opnieuw gegenereerd. Geen runtime-import/CDN; alleen een officiële release via afzonderlijk geautoriseerde PR. Vaste app-identiteit, offline- en veiligheidsgrenzen blijven van kracht. 

De [oorspronkelijke architectuur- en statusbeschrijving](https://github.com/Gertjun/PWA-Template/blob/c6d93cad24d894a5bc231c58e0b11c262bac7922/docs/PWA-CORE-ARCHITECTUUR.md) is historisch behouden (o.a. eerste release v1.0.0, extractiebron, eerdere ontbrekende setup-pin, pilotstatus). Lees die momentopname niet als actuele blokkade. De [historische inventarisatie](SHARED-CORE.md) blijft beschikbaar.
