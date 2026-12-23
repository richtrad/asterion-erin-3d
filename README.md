# Erin na ostrovech

[**Vstoupit do Erinu**](https://richtrad.github.io/asterion-erin-3d/) · [Večer na Mořském oblouku](https://richtrad.github.io/asterion-erin-3d/prochazka.html#s1) · [Nad ostrovy](https://richtrad.github.io/asterion-erin-3d/prochazka.html#v1) · [Galerie](https://richtrad.github.io/asterion-erin-3d/galerie.html) · [Modely a stažení](https://github.com/richtrad/asterion-erin-3d/releases/latest)

Pracovní 3D rekonstrukce Erinu na konci roku 848 k. l. pro autory, vypravěče a návštěvníky Asterionu. Pomáhá projít cestu postavy městem, odhadnout, co je vidět z nábřeží, nebo vyzkoušet místo pro konkrétní scénu. Jde o výtvarnou interpretaci s nejistými rozměry a doplněnými ulicemi.

![Procházka po Mořském oblouku](docs/dilo/oblouk.jpg)

## Od karet na vodě až do paláců

Na [Vodním trhu](https://richtrad.github.io/asterion-erin-3d/prochazka.html#m126) přepni klávesou N čas až na noc. Místo stánků s rybami a zeleninou uvidíš mezi kánoemi večerní společnost. Se zvukem zapnutým přes Z uslyšíš, kde hrají hudebníci.

Do [Butrymského paláce](https://richtrad.github.io/asterion-erin-3d/prochazka.html#m21) se jde branou do dvora. Vpravo je starší rodová svatyně. Vlevo od dveří velkého sálu vedou schody ke dvěma galeriím. U [Sileziů](https://richtrad.github.io/asterion-erin-3d/prochazka.html#m36) má dům z ulice jen malá okna. Projdi branou a ohlédni se, jak jiné je totéž průčelí ze dvora. Všech pět úrovní arkád je přístupných.

## Od mola až na střechu

Začni na [Dragově plošině za soumraku](https://richtrad.github.io/asterion-erin-3d/prochazka.html#m99d). Za schody projdi domem do sadu. Cesta ke Skleněné stráni vede napříč dvorem. Klávesou T se dají vybrat dílčí cesty. Z [terasy](https://richtrad.github.io/asterion-erin-3d/prochazka.html#m122d) se po schodech vrátíš do čajovny a hospody.

Procházka obsahuje 138 zastávek, 28 tras a 85 pohledů. [Prameny a upřesnění](Prameny.md) rozlišují údaje z knih a výtvarné odhady.

## Stažení

| Soubor | Obsah |
|---|---|
| [Erin-848.blend](https://github.com/richtrad/asterion-erin-3d/releases/latest/download/Erin-848.blend) | Celá upravitelná scéna města pro Blender 4.5 LTS. |
| [Siaron.blend](https://github.com/richtrad/asterion-erin-3d/releases/latest/download/Siaron.blend) | Kruhová věž zvlášť, v souřadnicích města. |
| [Erin.html](https://github.com/richtrad/asterion-erin-3d/releases/latest/download/Erin.html) | Jediný soubor pro offline prohlížení s WebGL 2, plánem, zvukem a nočním režimem. |
| [Erin-848.zip](https://github.com/richtrad/asterion-erin-3d/releases/latest/download/Erin-848.zip) | Procházka, obě scény, galerie, poznámky a kontrolní součty. |

Ve složce [docs](docs) je prohlížeč a model pro web. Online verze čte komprimované soubory přes HTTP. Pro práci s tímto klonem spusť v kořeni repozitáře `python -m http.server 8123 --bind 127.0.0.1 --directory docs` a otevři `http://127.0.0.1:8123/`. Stažený soubor **Erin.html** z vydání otevřeš přímo z disku. Aktuální prohlížeč s WebGL 2 a hardwarovou akcelerací dává nejlepší výsledky. Na některých integrovaných grafikách může být chůze trhaná.

## Ovládání

| Klávesy | Akce |
|---|---|
| WASD, myš, Shift | Chůze ve výšce očí, rozhlédnutí, zrychlení. |
| M, T, mezerník | Plán s přenosem na místa, výběr trasy a její pozastavení. |
| P, B, L | Chůze, člun a převoz k plošinám. |
| V, F | Nadhled a volný let. V letu stoupáš mezerníkem a klesáš přes Ctrl. |
| N, I, Z, C | Čas dne, noční výlety, místní zvuky a déšť. |
| O, Page Up, Page Down | Otevřená loď Siaronova chrámu a jeho ochozy. |
| E, J, U | Podvodní sál, vyhlídka Nové radnice, patra paláce Prosperity. |
| R | Odkaz na polohu, směr pohledu, denní dobu a déšť. |
| Q, H | Změna kvality, skrytí ovládání. |

## Z čeho město vychází

- **Z hlubin zelené a modré**, s. 5–15, 21–25 a 106 v nové sazbě. Základní dispozice, čtvrti a výslovná datace na konec roku 848. Plán Erinu od Tomáše Zahradníčka určuje vztahy ostrovů a hlavních míst. Navigační plán v procházce se kreslí z dat modelu.
- **Jan Č. Galeta, Šíp v zádech**, Mytago 2011, s. 6–7, 31–41, 50–58, 101–107, 156–169, 206–209 a 224–227. Přechody mezi ostrovy, plošiny, kanály, polder, věže, trhy a městská světla. Pozdější vyprávění pomáhá doplnit podobu starších staveb. Mjelisna zůstává vyčerpaná a prázdná. Na severu zatím chybí pozdější soukromá rezidence se dvěma podvodními podlažími.
- **Jan Č. Galeta, Vločka v plamenech**, Mytago 2017, s. 5–16, 27–49 a 54–68. Noční Staré město, staroměstský palác, Mořský sál, Prosperita a okolní střechy. Poloha parcel je odhad. Prosperitu ukazujeme před požárem, jeho rok není určený. Volitelný vstup do sklepa obsahuje dějové prozrazení.
- **Vzestup temných bohů**, původní vydání, s. 27–28. Za postavou kněze je oblá věž s vysokými sloupy. Kresba nemá určené místo. Podle této analogie jsme zvolili kruhový půdorys. Sedmnáct podlaží, poslední tři otevřená, sochy siagilek a zvonkohru popisuje Galetův román. Počet opěr a proporce jsou výtvarnou volbou.

Rozměry, menší ulice, křehké kružby, interiéry i odstíny světel jsou z velké části rekonstrukcí. Model je průběžně rozpracovaný. U běžných domů jsou převážně vnější objemy. Ve Skleněné stráni se chodí po schodech. Mezi patry Prosperity a mezi ochozy Siaronova chrámu funguje přenos.

## Připomínky

[Otevři podnět](https://github.com/richtrad/asterion-erin-3d/issues/new) a přidej název místa, číslo zastávky nebo odkaz, knihu a stranu. Pomůže i snímek konkrétního pohledu. U pozdějších podob města připoj odhad roku.

Všechny pohledy na tomto webu vznikly z 3D modelu. Použitá knihovna Three.js a OrbitControls mají [licenci MIT](LICENSE-three.txt). Publikace modelu neuděluje další práva k předlohám Asterionu, textům knih ani původní kartografii.
