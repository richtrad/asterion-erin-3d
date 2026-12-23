# Model Erinu

[Celá scéna Blenderu](https://github.com/richtrad/asterion-erin-3d/releases/latest/download/Erin-848.blend) · [Samostatná věž](https://github.com/richtrad/asterion-erin-3d/releases/latest/download/Siaron.blend) · [Všechna vydání](https://github.com/richtrad/asterion-erin-3d/releases)

V nabídce scén přepínej mezi **Erin 848** a **Erin 848 + Dvojí svět 868**. V druhé scéně je severní čtvrť oddělená v kolekci DVOJÍ SVĚT. V kolekci D11 jsou kamery 92–99 a v D12 přisvícení interiérů. Obě scény sdílejí data staršího města. Úprava sdílených sítí se projeví v obou scénách.

Otevři v Blenderu 4.5 LTS. Jedna jednotka je metr, X míří k východu, Y k severu a Z vzhůru. Hladina má Z = 0 m, většina kamenných nábřeží Z = 3,24 m. Pracovní měřítko je 1,6 m na pixel výchozího plánu. Skutečné vzdálenosti zůstávají odhadem.

Město je rozdělené do kolekcí. Řada prvků je tvořena instancemi sdílených sítí. Před úpravou jedné instance lze její data osamostatnit. Soubory obsahují vlastní materiály bez potřeby externích knihoven.

V kolekci **Erin • nové pohledy** najdeš kamery parku, severního mola a Dragovy plošiny. Výšku terasy jsme odvodili z výšky nad horním schodem. Odhady a rozdílné kóty jsou vysvětlené v [komentáři k pramenům](../Prameny.md).

Webový model leží v [docs/data](../docs/data). Soubor model.bin obsahuje komprimovanou geometrii sítě prohlížeče včetně několika stupňů detailu. Soubor mesta.bin obsahuje komprimovaný JSON s katalogem sítí, transformacemi, navigací a kamerami. Oba používají gzip. Převod souřadnic z Blenderu do webu je (x, y, z) → (x, z, −y). Ruční změna v souboru Blenderu se do webu sama nepřenese.


## Lodě na Vodním trhu

Při otevření města je připraven den. Ve scéně slouží kolekce K2 pro denní provoz a K3 pro večerní posádky. Při výměně přepni viditelnost ve scéně i pro render. Společný trup patří oběma scénám. Na webu se s denní dobou mění posádky i hudební doprovod a trupy se pohupují na místě.

V kolekcích paláců lze samostatně upravovat brány, arkády, schodiště, krov a výzdobu. Pro hlavní sál, rodovou kapli i nádvoří Sileziů jsou ve sbírce nových pohledů uložené kamery.
