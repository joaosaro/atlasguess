const cs = {
  About: 'O hře',
  'About AtlasGuess': 'O AtlasGuess',
  'AtlasGuess is a daily geography game built around one high-stakes country guess each day. The product is intentionally small: one daily challenge, a map-based country step, a globe-based capital step, and lightweight data handling.':
    'AtlasGuess je denní zeměpisná hra postavená na jednom důležitém tipu země za den. Produkt je záměrně malý: jedna denní výzva, krok se zemí na mapě, krok s hlavním městem na glóbu a lehké nakládání s daty.',
  'How the game works': 'Jak hra funguje',
  'Each local day, AtlasGuess selects one country target for players who share the same day key. Players get one main country guess. After the result is locked, the game can reveal follow-up capital challenges without changing the main outcome.':
    'Každý místní den AtlasGuess vybere jednu cílovou zemi pro hráče, kteří sdílejí stejný denní klíč. Hráči mají jeden hlavní tip na zemi. Po uzamčení výsledku může hra odhalit navazující výzvy s hlavními městy, aniž by změnila hlavní výsledek.',
  'Maps and data': 'Mapy a data',
  'AtlasGuess uses open map and geography sources. The 2D planisphere uses Leaflet with OpenStreetMap-based tiles, and country boundary geometry is derived from Natural Earth data prepared for game use.':
    'AtlasGuess používá otevřené mapové a geografické zdroje. Dvourozměrný planisfér využívá Leaflet s dlaždicemi založenými na OpenStreetMap a geometrie hranic států vychází z dat Natural Earth připravených pro hru.',
  'Privacy Policy': 'Zásady ochrany soukromí',
  'Controller and contact': 'Správce a kontakt',
  'How AtlasGuess stores browser identifiers, gameplay state, and server-side results for the daily geography game.':
    'Jak AtlasGuess ukládá identifikátory prohlížeče, stav hry a výsledky na serveru pro denní zeměpisnou hru.',
  '{{operator}} operates {{site}}. For privacy questions or requests, email':
    '{{operator}} provozuje {{site}}. V případě dotazů nebo žádostí týkajících se soukromí napište na',
  'The operator is currently based in {{region}}.':
    'Provozovatel v současnosti sídlí v {{region}}.',
  'What AtlasGuess stores in your browser':
    'Co AtlasGuess ukládá ve vašem prohlížeči',
  'AtlasGuess stores a small set of values in localStorage: a stable client identifier, your current-day guess restore state, local bonus-round drafts, and a consent record for optional remembered preferences. These keys are used to keep the daily session stable on reload and to restore the same browser to the correct day state.':
    'AtlasGuess ukládá do localStorage malou sadu hodnot: stabilní identifikátor klienta, stav pro obnovení dnešního tipu, místní koncepty bonusových kol a záznam souhlasu pro volitelné zapamatování předvoleb. Tyto klíče slouží k tomu, aby denní relace zůstala po obnovení stránky stabilní a aby se stejný prohlížeč vrátil do správného stavu dne.',
  'The gameplay-critical storage used to enforce one guess per day is required for the service to work. If browser storage is disabled, AtlasGuess cannot provide the daily game.':
    'Úložiště nezbytné pro hru, které vynucuje jeden tip za den, je nutné pro fungování služby. Pokud je úložiště prohlížeče vypnuté, AtlasGuess nemůže denní hru poskytovat.',
  'What AtlasGuess sends or stores server-side':
    'Co AtlasGuess odesílá nebo ukládá na serveru',
  'When you play, AtlasGuess stores the gameplay data needed to validate one guess per day and restore results. This can include your stable client identifier, the day key, submitted coordinates, correctness, distance, direction, bonus-round results, and operational timestamps.':
    'Když hrajete, AtlasGuess ukládá herní data potřebná k ověření jednoho tipu za den a k obnovení výsledků. Může jít o váš stabilní identifikátor klienta, denní klíč, odeslané souřadnice, správnost, vzdálenost, směr, výsledky bonusových kol a provozní časová razítka.',
  'AtlasGuess also derives an ip_country value from Vercel geolocation headers. This is stored as country-level metadata only for analytics and abuse monitoring. AtlasGuess does not intentionally store raw IP addresses as product analytics data.':
    'AtlasGuess také odvozuje hodnotu ip_country z geolokačních hlaviček Vercelu. Tato hodnota se ukládá pouze jako metadata na úrovni země pro analytiku a sledování zneužití. AtlasGuess záměrně neukládá surové IP adresy jako data produktové analytiky.',
  'Purposes and legal bases': 'Účely a právní základy',
  "AtlasGuess processes this data to run the daily game, enforce the one-guess-per-day rule, restore your result, prevent abuse, and understand country-level usage patterns. For users in the European Union, these activities are generally carried out on the basis of providing the requested service and the operator's legitimate interests in operating and defending the game.":
    'AtlasGuess zpracovává tato data za účelem provozu denní hry, vynucení pravidla jednoho tipu za den, obnovení vašeho výsledku, předcházení zneužití a porozumění vzorcům používání na úrovni zemí. U uživatelů v Evropské unii jsou tyto činnosti obvykle prováděny na základě poskytování požadované služby a oprávněných zájmů provozovatele na provozu a ochraně hry.',
  'Optional remembered preferences, such as saved view mode, are stored only after the device has opted into preference storage.':
    'Volitelně zapamatované předvolby, například uložený režim zobrazení, se ukládají až poté, co zařízení udělí souhlas s ukládáním předvoleb.',
  'Processors and transfers': 'Zpracovatelé a předávání',
  'AtlasGuess uses Vercel for hosting and request handling and Supabase for database infrastructure. Depending on deployment configuration, data may be processed outside your home country. If data is transferred outside the EEA, AtlasGuess expects its providers to rely on their standard transfer mechanisms and contractual commitments.':
    'AtlasGuess používá Vercel pro hosting a zpracování požadavků a Supabase pro databázovou infrastrukturu. V závislosti na konfiguraci nasazení mohou být data zpracovávána mimo vaši domovskou zemi. Pokud jsou data předávána mimo EHP, AtlasGuess předpokládá, že se jeho poskytovatelé opírají o své standardní mechanismy přenosu a smluvní závazky.',
  Retention: 'Doba uchování',
  'Browser storage remains until you clear it or replace it through normal gameplay. Server-side gameplay records and abuse-monitoring data are retained for product operations, debugging, and aggregate analytics, then reviewed as the product matures. Retention windows may change if the infrastructure or compliance posture changes.':
    'Úložiště prohlížeče zůstává zachováno, dokud jej nevymažete nebo nenahradíte běžným hraním. Záznamy o hře na straně serveru a data pro sledování zneužití se uchovávají pro provoz produktu, ladění a souhrnnou analytiku a následně se přehodnocují s tím, jak produkt dozrává. Doby uchování se mohou změnit, pokud se změní infrastruktura nebo požadavky na soulad.',
  'Sales, sharing, and advertising': 'Prodej, sdílení a reklama',
  'AtlasGuess does not sell personal data and does not use targeted advertising in the MVP. If that changes, this page and any required opt-out mechanisms will be updated before launch of those features.':
    'AtlasGuess v MVP neprodává osobní údaje a nepoužívá cílenou reklamu. Pokud se to změní, tato stránka i všechny požadované mechanismy odhlášení budou aktualizovány ještě před spuštěním těchto funkcí.',
  'Your rights': 'Vaše práva',
  'Depending on your location, you may have rights to request access, deletion, objection, or more information about how your data is used. Because AtlasGuess does not use accounts, some requests can only be handled to the extent the service can reliably identify the relevant browser-level record. Requests can be sent to':
    'V závislosti na vaší poloze můžete mít právo požadovat přístup, výmaz, vznést námitku nebo získat více informací o tom, jak jsou vaše data používána. Protože AtlasGuess nepoužívá účty, lze některé žádosti vyřídit jen tehdy, pokud služba dokáže spolehlivě identifikovat příslušný záznam na úrovni prohlížeče. Žádosti lze zasílat na',
  'Terms of Use': 'Podmínky použití',
  'Legal and Contact': 'Právní informace a kontakt',
  'Privacy | AtlasGuess': 'Soukromí | AtlasGuess',
  'Terms | AtlasGuess': 'Podmínky | AtlasGuess',
  'Legal | AtlasGuess': 'Právní informace | AtlasGuess',
  'This page explains what AtlasGuess stores, what it sends to the server, and how the MVP handles privacy requests. The goal is to keep data collection minimal while still running one daily guess per player.':
    'Tato stránka vysvětluje, co AtlasGuess ukládá, co odesílá na server a jak MVP řeší žádosti týkající se soukromí. Cílem je udržet sběr dat na minimu a zároveň zachovat jeden denní tip pro každého hráče.',
  'Learn what AtlasGuess is, how the daily geography game works, and which open data sources power the experience.':
    'Zjistěte, co je AtlasGuess, jak funguje denní zeměpisná hra a které otevřené zdroje dat ji pohánějí.',
  Legal: 'Právní informace',
  Privacy: 'Soukromí',
  Terms: 'Podmínky',
  Play: 'Hrát',
  Globe: 'Glóbus',
  Map: 'Mapa',
  Language: 'Jazyk',
  'Language preference': 'Jazykové nastavení',
  'Remembered on this device': 'Uloženo v tomto zařízení',
  'Session only': 'Jen pro tuto relaci',
  'Daily Geography Game': 'Denní zeměpisná hra',
  'Cartographic daily challenge': 'Denní kartografická výzva',
  "Today's Question": 'Dnešní otázka',
  'Where is {{country}}?': 'Kde leží {{country}}?',
  "Today's round is unavailable": 'Dnešní kolo není dostupné',
  'Your guess is locked. Come back after your next local midnight reset.':
    'Váš tip je uzamčen. Vraťte se po dalším místním resetu o půlnoci.',
  'Place one pin on the map, then lock in your only guess for today.':
    'Umístěte jeden bod na mapu a potvrďte svůj jediný dnešní tip.',
  'Use the globe to place one point for the capital.':
    'Pomocí glóbu umístěte jeden bod pro hlavní město.',
  Preferences: 'Předvolby',
  "Remember this device's preferences?":
    'Zapamatovat předvolby tohoto zařízení?',
  'AtlasGuess can remember optional settings like view mode on this device. Core gameplay storage stays separate and still works either way.':
    'AtlasGuess si může v tomto zařízení zapamatovat volitelná nastavení, například režim zobrazení. Základní ukládání pro hru zůstává oddělené a funguje tak jako tak.',
  'Yes, remember preferences': 'Ano, zapamatovat předvolby',
  'No, session only': 'Ne, jen pro relaci',
  'No pin placed yet': 'Zatím nebyl umístěn žádný pin',
  'Current pin': 'Aktuální bod',
  'Main round': 'Hlavní kolo',
  'Correct country guess': 'Země uhodnuta správně',
  'Daily result locked': 'Denní výsledek uzamčen',
  'Locking your guess': 'Uzamykání tipu',
  'Awaiting your guess': 'Čeká se na váš tip',
  'Your pin landed inside the country boundary. The daily result is final.':
    'Váš bod spadl dovnitř hranic země. Denní výsledek je konečný.',
  'Outside the target. {{distance}} km {{direction}} of the country.':
    'Mimo cíl. {{distance}} km {{direction}} od země.',
  'One pin. One locked result. Bonus rounds unlock only after the reveal.':
    'Jeden bod. Jeden konečný výsledek. Bonusová kola se odemknou až po odhalení.',
  'Challenge day': 'Den výzvy',
  'Placed pin': 'Umístěný bod',
  Verdict: 'Verdikt',
  Feedback: 'Zpětná vazba',
  'Inside target': 'Uvnitř cíle',
  'Outside target': 'Mimo cíl',
  Pending: 'Čeká',
  'Result appears here after you lock your guess.':
    'Výsledek se zde zobrazí po potvrzení tipu.',
  Capital: 'Hlavní město',
  'Place It': 'Umístit',
  Current: 'Aktuální',
  Done: 'Hotovo',
  Skipped: 'Přeskočeno',
  Locked: 'Uzamčeno',
  Country: 'Země',
  'Next step ready': 'Další krok je připraven',
  'Click {{step}} in the step bar to continue.':
    'Pokračujte kliknutím na {{step}} v liště kroků.',
  'Capital Challenge': 'Výzva s hlavním městem',
  'What is the capital of {{country}}?': 'Jaké je hlavní město {{country}}?',
  Correct: 'Správně',
  Incorrect: 'Nesprávně',
  Open: 'Otevřeno',
  'Correct. You picked the right capital.':
    'Správně. Vybrali jste správné hlavní město.',
  'Incorrect. You selected {{answer}}.': 'Nesprávně. Vybrali jste {{answer}}.',
  'Bonus skipped.': 'Bonus přeskočen.',
  'Choose one capital, then submit.':
    'Vyberte jedno hlavní město a odešlete odpověď.',
  Close: 'Blízko',
  'Correct capital': 'Správné hlavní město',
  'Skip bonus': 'Přeskočit bonus',
  'Submit answer': 'Odeslat odpověď',
  'Capital Placement': 'Umístění hlavního města',
  'Place the capital of {{country}}': 'Umístěte hlavní město {{country}}',
  Answered: 'Zodpovězeno',
  'Distance to capital: {{distance}} km':
    'Vzdálenost k hlavnímu městu: {{distance}} km',
  'Distance to capital: {{distance}} km · {{accuracy}}% {{label}}':
    'Vzdálenost k hlavnímu městu: {{distance}} km · {{accuracy}}% {{label}}',
  'Selected point: {{point}}': 'Vybraný bod: {{point}}',
  'Use the map to place one point for the capital.':
    'Pomocí mapy umístěte jeden bod pro hlavní město.',
  'Actual capital point: {{point}}': 'Skutečný bod hlavního města: {{point}}',
  'Submit placement': 'Odeslat umístění',
  'Round recap': 'Shrnutí kola',
  'All three results': 'Všechny tři výsledky',
  'Capital challenge': 'Výzva s hlavním městem',
  'Capital placement': 'Umístění hlavního města',
  Excellent: 'Výborně',
  Missed: 'Minuto',
  Wrong: 'Špatně',
  Measured: 'Změřeno',
  'Your answer': 'Vaše odpověď',
  'Correct answer': 'Správná odpověď',
  Unknown: 'Neznámé',
  'Bonus rounds': 'Bonusová kola',
  'Bonus data is not available for this country yet. The daily result still remains final.':
    'Bonusová data pro tuto zemi zatím nejsou dostupná. Denní výsledek ale zůstává konečný.',
  'Lock my guess': 'Potvrdit tip',
  'Locking...': 'Uzamykání...',
  'Clear pin': 'Vymazat bod',
  'Guess locked': 'Tip uzamčen',
  'Placement locked': 'Umístění uzamčeno',
  'Back to Country': 'Zpět k zemi',
  'Map view selection': 'Výběr zobrazení mapy',
  'Storage Required': 'Vyžadováno úložiště',
  'AtlasGuess requires browser storage to play':
    'AtlasGuess vyžaduje pro hraní úložiště prohlížeče',
  'This game needs essential local browser storage to generate a stable player identifier, enforce one guess per day, and restore your current session after a reload.':
    'Tato hra potřebuje nezbytné místní úložiště prohlížeče, aby vytvořila stabilní identifikátor hráče, vynutila jeden tip denně a po obnovení stránky obnovila aktuální relaci.',
  'If browser storage is disabled or blocked on this device, AtlasGuess cannot provide the daily game. Enable local storage and reload to continue.':
    'Pokud je úložiště prohlížeče v tomto zařízení zakázáno nebo blokováno, AtlasGuess nemůže nabídnout denní hru. Povolit místní úložiště a pokračujte obnovením stránky.',
  'Loading globe...': 'Načítá se glóbus...',
  'Loading map...': 'Načítá se mapa...',
  'Site footer': 'Patička webu',
  'Legal and site links': 'Právní a webové odkazy',
  'Map mode uses OpenStreetMap contributors and CARTO tiles. Country boundary geometry is derived from Natural Earth.':
    'Režim mapy používá přispěvatele OpenStreetMap a dlaždice CARTO. Geometrie hranic států vychází z dat Natural Earth.',
  'Back to play': 'Zpět do hry',
  'Practical note': 'Praktická poznámka',
  'Last updated {{date}}': 'Poslední aktualizace {{date}}',
  'Terms of use for the AtlasGuess daily geography game.':
    'Podmínky používání denní zeměpisné hry AtlasGuess.',
  'These terms describe the basic rules for using AtlasGuess. They are written for the current MVP: one daily geography game, no account system, and no paid features.':
    'Tyto podmínky popisují základní pravidla používání AtlasGuess. Jsou napsány pro současné MVP: jednu denní zeměpisnou hru, bez účtů a bez placených funkcí.',
  'Using the service': 'Používání služby',
  'AtlasGuess is a daily geography game. You may use the service for personal, non-commercial play, subject to these terms and any reasonable product limits applied to keep the game fair and available.':
    'AtlasGuess je denní zeměpisná hra. Službu můžete používat pro osobní nekomerční hraní v souladu s těmito podmínkami a s přiměřenými limity produktu, které mají udržet hru férovou a dostupnou.',
  'Daily gameplay rules': 'Pravidla denního hraní',
  'AtlasGuess is built around one primary country guess per day key and client identifier. Once a daily result is submitted, it is locked for that day. Follow-up bonus rounds, if offered, do not change the main daily result.':
    'AtlasGuess je postaven na jednom hlavním tipu země pro každý denní klíč a identifikátor klienta. Jakmile je denní výsledek odeslán, je pro daný den uzamčen. Navazující bonusová kola, pokud jsou nabídnuta, nemění hlavní denní výsledek.',
  'Fair use and abuse restrictions':
    'Pravidla férového používání a omezení zneužití',
  'You may not use bots, scraping, automation, reverse-engineered request flows, or other abusive methods to interfere with gameplay, bypass one-guess-per-day limits, harm the service, or distort product analytics. AtlasGuess may limit, reject, or block abusive traffic to protect the game and its infrastructure.':
    'Nesmíte používat boty, scraping, automatizaci, zpětně analyzované toky požadavků ani jiné zneužívající metody k narušování hraní, obcházení limitu jednoho tipu denně, poškozování služby nebo zkreslování produktové analytiky. AtlasGuess může zneužívající provoz omezit, odmítnout nebo zablokovat, aby chránil hru a její infrastrukturu.',
  'Intellectual property': 'Duševní vlastnictví',
  'The AtlasGuess product, branding, interface, and original game logic are owned by the operator or its licensors. Open-source software, map tiles, and geographic datasets remain subject to their own licenses and attribution requirements.':
    'Produkt AtlasGuess, značka, rozhraní a původní herní logika patří provozovateli nebo jeho poskytovatelům licencí. Open-source software, mapové dlaždice a geografické datové sady nadále podléhají vlastním licencím a požadavkům na uvedení zdroje.',
  'Availability and disclaimers': 'Dostupnost a zřeknutí se odpovědnosti',
  'AtlasGuess is provided on an as-is and as-available basis. The service may change, be interrupted, or be withdrawn without notice. The operator does not guarantee uninterrupted availability, bug-free operation, or permanent preservation of gameplay history.':
    'AtlasGuess je poskytován tak, jak je, a podle aktuální dostupnosti. Služba se může změnit, být přerušena nebo ukončena bez upozornění. Provozovatel nezaručuje nepřetržitou dostupnost, bezchybný provoz ani trvalé uchování herní historie.',
  Liability: 'Odpovědnost',
  'To the extent permitted by law, the operator is not liable for indirect or consequential damages arising from use of the service. Nothing in these terms excludes liability that cannot be excluded under applicable law.':
    'V rozsahu povoleném zákonem provozovatel neodpovídá za nepřímé nebo následné škody vzniklé používáním služby. Nic v těchto podmínkách nevylučuje odpovědnost, kterou nelze podle příslušného práva vyloučit.',
  'Operator details, contact information, and attribution notes for AtlasGuess.':
    'Údaje o provozovateli, kontaktní informace a poznámky k atribuci pro AtlasGuess.',
  'stable browser identifier generated on first visit':
    'stabilní identifikátor prohlížeče vytvořený při první návštěvě',
  'records whether this device has enabled optional remembered preferences':
    'zaznamenává, zda toto zařízení povolilo volitelné zapamatované preference',
  'current-day country guess state and result restore data':
    'stav tipu na zemi pro aktuální den a data pro obnovení výsledku',
  'current-day draft answers for bonus challenges':
    'koncepty odpovědí pro bonusové výzvy v aktuálním dni',
  'saved globe or map preference only after optional preference storage is accepted':
    'uložená preference glóbu nebo mapy až po přijetí volitelného ukládání preferencí',
  'This page collects the operator contact path and the main source attributions used by the AtlasGuess MVP.':
    'Tato stránka shromažďuje kontaktní údaje provozovatele a hlavní informace o zdrojích použitých v MVP AtlasGuess.',
  Operator: 'Provozovatel',
  Region: 'Region',
  Contact: 'Kontakt',
  'Privacy and support requests': 'Žádosti o soukromí a podporu',
  'Use the contact address above for privacy requests, accessibility issues, abuse reports, or support questions related to the current MVP. Because AtlasGuess does not use accounts, requests should include as much detail as possible about the browser or day involved.':
    'Použijte výše uvedenou kontaktní adresu pro žádosti o soukromí, problémy s přístupností, hlášení zneužití nebo dotazy na podporu související s aktuálním MVP. Protože AtlasGuess nepoužívá účty, měly by žádosti obsahovat co nejvíce podrobností o prohlížeči nebo daném dni.',
  Attribution: 'Atribuce',
  'AtlasGuess uses Leaflet in map mode with tiles attributed to OpenStreetMap contributors and CARTO. Country boundary geometry is derived from Natural Earth Admin 0 data. Additional open-source libraries are credited through the project source and package metadata.':
    'AtlasGuess používá v režimu mapy Leaflet s dlaždicemi připsanými přispěvatelům OpenStreetMap a CARTO. Geometrie hranic států vychází z dat Natural Earth Admin 0. Další open-source knihovny jsou uvedeny ve zdrojovém kódu projektu a v metadatech balíčků.',
  'AtlasGuess is designed to run with minimal data. The game uses local browser storage for a stable client identifier and view preferences, and it stores gameplay results server-side so one daily guess can be enforced.':
    'AtlasGuess je navržen tak, aby fungoval s minimem dat. Hra používá místní úložiště prohlížeče pro stabilní identifikátor klienta a preference zobrazení a ukládá výsledky hry na serveru, aby bylo možné vynutit jedno tipování denně.',
  'All four results': 'Všechny čtyři výsledky',
  'Choose one flag, then submit.':
    'Vyberte jednu vlajku a odešlete odpověď.',
  'Continue to Capital': 'Pokračovat na Hlavní město',
  'Continue to Flag': 'Pokračovat na Vlajku',
  'Continue to Place It': 'Pokračovat na Umístění',
  'Correct flag': 'Správná vlajka',
  'Correct. You picked the right flag.':
    'Správně. Vybrali jste správnou vlajku.',
  Flag: 'Vlajka',
  'Flag challenge': 'Vlajková výzva',
  'Which flag belongs to {{country}}?':
    'Která vlajka patří k {{country}}?',
  'Your selection': 'Váš výběr',
  'View results': 'Zobrazit výsledky',
} satisfies Record<string, string>

export default cs
