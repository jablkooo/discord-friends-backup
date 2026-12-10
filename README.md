# Discord Friends Backup

> Lokální záloha seznamu přátel z webového Discordu do přehledného HTML souboru.

![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?logo=javascript&logoColor=black) ![Platform](https://img.shields.io/badge/Platform-Web%20browser-5865F2) ![Storage](https://img.shields.io/badge/Storage-Local-2E8B57)

## Obsah

- [Funkce](#funkce)
- [Požadavky](#požadavky)
- [Přesný postup](#přesný-postup)
- [Jak záloha funguje](#jak-záloha-funguje)
- [Řešení problémů](#řešení-problémů)
- [Bezpečnost a omezení](#bezpečnost-a-omezení)

## Funkce

- Automatické pomalé procházení seznamu přátel od konce k začátku.
- Záznam zobrazovaných jmen, dostupných Discord ID a odkazů na profilové fotografie.
- Odstranění duplicit podle dostupného ID nebo náhradního klíče.
- Kontrola počtu nalezených přátel před uložením.
- HTML katalog s tmavým vzhledem, vyhledáváním a odkazy na profily.
- Bez instalace, Discord tokenu, přístupu k heslu a přímého volání Discord API.

## Požadavky

| Požadavek | Popis |
| --- | --- |
| Zařízení | Počítač nebo notebook |
| Prohlížeč | Firefox, Chrome, Edge nebo jiný prohlížeč s vývojářskou konzolí |
| Účet | Přihlášený vlastní Discord účet |
| Připojení | Internet pro webový Discord a načtení profilových fotografií |

## Struktura projektu

```text
discord-friends-backup/
├── README.md    # Dokumentace a postup
└── backup.js    # Sběr dat a vytvoření HTML katalogu
```

## Přesný postup

### 1. Otevři Discord

1. Na počítači otevři [discord.com/app](https://discord.com/app).
2. Přihlas se ke svému účtu.
3. V levém menu otevři **Přátelé (Friends)**.
4. Vyber záložku **Všichni (All)**, nikoli pouze Online.
5. Zapamatuj si celkový počet přátel, který Discord zobrazuje.

### 2. Otevři vývojářskou konzoli

| Prohlížeč | Klávesová zkratka (Windows/Linux) |
| --- | --- |
| Firefox | `Ctrl + Shift + K` |
| Chrome / Edge | `Ctrl + Shift + J` |
| Alternativa | `F12` → Console / Konzole |

> **Důležité:** Discord varuje před vkládáním kódu do konzole, protože cizí kód může získat přístup k účtu. Vždy si nejprve přečti celý zdrojový kód. Neobcházej bezpečnostní blokování prohlížeče ani Discordu; pokud kód nelze bezpečně spustit, použij oficiální export dat.

### 3. Spusť zálohovací skript

1. Otevři soubor [`backup.js`](./backup.js). Na GitHubu můžeš kliknout na **Raw** nebo použít kopírování obsahu souboru. U staženého ZIPu jej otevři v textovém editoru.
2. Prohlédni si zdrojový kód a zkopíruj celý jeho obsah, pokud mu důvěřuješ a rozumíš mu.
3. Vrať se do konzole na stránce Discordu, vlož kód a stiskni `Enter`.
4. Seznam by se měl přesunout dolů a postupně procházet směrem nahoru. U krátkého seznamu nemusí být posun potřeba.
5. Během sběru neobnovuj stránku, nepřepínej záložku Discordu a ručně neposouvej seznam.

Konzole může zobrazit `Promise { <state>: "pending" }`. To je při běhu asynchronního skriptu normální.

### 4. Zkontroluj výsledek

Po dokončení skript vypíše například:

```text
HOTOVO: { celkem: 89, sID: 89, bezID: 0 }
```

Jde pouze o příklad; skript nemá pevně nastavený počet přátel.

- `celkem` — počet unikátních zachycených záznamů.
- `sID` — počet záznamů s nalezeným ID v očekávaném formátu.
- `bezID` — počet záznamů bez nalezeného ID.

Výsledek můžeš znovu zobrazit příkazem:

```javascript
discordFriendsBackup.status()
```

Pokud počet nesouhlasí s Discordem nebo některé ID chybí, přejdi na [řešení problémů](#řešení-problémů). Samotná shoda počtu nezaručuje správnost všech záznamů.

### 5. Ulož zálohu

Bez obnovení stránky zadej do stejné konzole:

```javascript
discordFriendsBackup.save()
```

Prohlížeč vytvoří ke stažení soubor:

```text
discord-friends-COMPLETE.html
```

Pokud se prohlížeč zeptá na místo uložení, vyber bezpečnou složku. Zkontroluj, že soubor skutečně existuje ve stažených souborech.

### 6. Otevři a ověř katalog

Dvakrát klikni na stažený HTML soubor. V katalogu uvidíš karty přátel, jména, dostupná ID a profilové fotografie. Vyhledávací pole filtruje karty podle jména nebo ID. Tlačítko **Otevřít profil** směřuje na adresu `https://discord.com/users/<ID>`.

Porovnej počet záznamů s Discordem, zkontroluj několik jmen a ID (u podezřelých záznamů použij v Discordu vývojářský režim a funkci Kopírovat ID uživatele) a vyzkoušej odkazy. Přístup k profilu závisí na Discordu a oprávnění přihlášeného účtu; ne každý odkaz musí otevřít dostupný profil.

Pokud chceš změnit účet, zálohu nejprve ověř a až poté případně řeš starý účet. Přátele je na novém účtu nutné přidat ručně.

## Jak záloha funguje

```mermaid
flowchart TD
    A[Otevření seznamu Všichni přátelé] --> B[Čtení zobrazených řádků HTML]
    B --> C[Pomalé procházení seznamu]
    C --> D[Uložení záznamů do Map]
    D --> E[Kontrola počtu a ID]
    E --> F[Ruční příkaz save]
    F --> G[Lokální HTML katalog]
```

Discord může v HTML držet pouze část dlouhého seznamu. Skript proto postupně posouvá jeho kontejner a sbírá načtené řádky. ID hledá v atributech řádku nebo v URL avataru. Data ukládá do paměti aktuální stránky; až po příkazu `save()` vytvoří soubor pomocí `Blob`.

## Řešení problémů

| Problém | Řešení |
| --- | --- |
| Seznam nenalezen | Ověř, že jsi na stránce Přátelé → Všichni a seznam se načetl. |
| Promise je pending | Sběr ještě probíhá; vyčkej na výpis HOTOVO. |
| Scroll anchoring was disabled | Jde o upozornění prohlížeče; rozhodující je výsledný počet záznamů. |
| Nalezeno méně přátel | Spusť celý skript znovu po načtení seznamu a ověř výsledek. Každý nový běh nahrazuje předchozí data v paměti. |
| Některá ID chybí | Doplň je ručně přes vývojářský režim Discordu nebo použij oficiální export. |
| `discordFriendsBackup is not defined` | Stránka byla obnovena nebo skript nebyl spuštěn. Znovu proveď krok 3. |
| Soubor se nestáhl | Zkontroluj panel stažených souborů a případné blokování stahování prohlížečem. |
| Fotografie se nezobrazují | Mohou být nedostupné, změněné, na nepodporované doméně nebo chybí internet. Jména a ID zůstávají v souboru. |

## Bezpečnost a omezení

- Skript čte DOM aktuální stránky; nečte tokeny, cookies, hesla ani soukromé zprávy a sám nevolá žádné síťové API.
- Vygenerovaný katalog při otevření může načítat obrázky z povolených domén Discord CDN. Obrázky nejsou uloženy jako offline soubory.
- Záloha neobsahuje kompletní profily, uživatelská jména ve všech případech, historii zpráv ani automatický import přátel.
- Pokud Discord změní strukturu stránky, skript může přestat fungovat. Limit procházení je 500 kroků; u velmi dlouhých seznamů nemusí pokrýt vše.
- Automatizovaný sběr dat může podléhat omezením [podmínek Discordu](https://discord.com/terms). Soulad s pravidly není zaručen. Oficiální možností je žádost o kopii dat účtu v nastavení soukromí Discordu.
- HTML soubor obsahuje údaje dalších lidí. Uchovávej jej soukromě; nepublikuj vlastní vygenerovanou zálohu do veřejného GitHub repozitáře.

## Stav projektu

Původní postup sběru zdola nahoru byl ověřen na jednom seznamu s výsledkem **89/89 přátel a 89 nalezených ID**. Tato sjednocená verze spojuje sběr a export, přidává kontrolu stavu a ošetření krátkých seznamů. Syntaxe JavaScriptu byla zkontrolována; sjednocená verze nebyla ověřena přímo v přihlášeném Discordu. Výsledek proto vždy zkontroluj podle kroku 6.

---

Neoficiální nástroj pro osobní zálohování. Není vytvořen ani podporován společností Discord.
