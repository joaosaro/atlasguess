const pl = {
  About: 'O grze',
  'About AtlasGuess': 'O AtlasGuess',
  'AtlasGuess is a daily geography game built around one high-stakes country guess each day. The product is intentionally small: one daily challenge, a map-based country step, a globe-based capital step, and lightweight data handling.':
    'AtlasGuess to codzienna gra geograficzna oparta na jednym istotnym strzale kraju dziennie. Produkt jest celowo mały: jedno codzienne wyzwanie, krok kraju na mapie, krok stolicy na globusie i lekkie przetwarzanie danych.',
  'How the game works': 'Jak działa gra',
  'Each local day, AtlasGuess selects one country target for players who share the same day key. Players get one main country guess. After the result is locked, the game can reveal follow-up capital challenges without changing the main outcome.':
    'Każdego lokalnego dnia AtlasGuess wybiera jeden kraj docelowy dla graczy, którzy mają ten sam klucz dnia. Gracze dostają jeden główny strzał kraju. Po zablokowaniu wyniku gra może ujawnić dodatkowe wyzwania dotyczące stolic bez zmiany głównego wyniku.',
  'Maps and data': 'Mapy i dane',
  'AtlasGuess uses open map and geography sources. The 2D planisphere uses Leaflet with OpenStreetMap-based tiles, and country boundary geometry is derived from Natural Earth data prepared for game use.':
    'AtlasGuess korzysta z otwartych źródeł map i danych geograficznych. Planisfera 2D używa Leafleta z kafelkami opartymi na OpenStreetMap, a geometria granic państw pochodzi z danych Natural Earth przygotowanych do użycia w grze.',
  'Privacy Policy': 'Polityka prywatności',
  'Controller and contact': 'Administrator i kontakt',
  'How AtlasGuess stores browser identifiers, gameplay state, and server-side results for the daily geography game.':
    'Jak AtlasGuess przechowuje identyfikatory przeglądarki, stan gry i wyniki po stronie serwera dla codziennej gry geograficznej.',
  '{{operator}} operates {{site}}. For privacy questions or requests, email':
    '{{operator}} prowadzi {{site}}. W sprawach dotyczących prywatności lub wniosków napisz na',
  'The operator is currently based in {{region}}.':
    'Operator ma obecnie siedzibę w {{region}}.',
  'What AtlasGuess stores in your browser':
    'Co AtlasGuess przechowuje w Twojej przeglądarce',
  'AtlasGuess stores a small set of values in localStorage: a stable client identifier, your current-day guess restore state, local bonus-round drafts, and a consent record for optional remembered preferences. These keys are used to keep the daily session stable on reload and to restore the same browser to the correct day state.':
    'AtlasGuess przechowuje w localStorage niewielki zestaw wartości: stabilny identyfikator klienta, stan przywracania dzisiejszego strzału, lokalne szkice rund bonusowych oraz zapis zgody dotyczący opcjonalnego zapamiętywania preferencji. Te klucze służą do utrzymania stabilności codziennej sesji po odświeżeniu oraz do przywrócenia tej samej przeglądarki do właściwego stanu dnia.',
  'The gameplay-critical storage used to enforce one guess per day is required for the service to work. If browser storage is disabled, AtlasGuess cannot provide the daily game.':
    'Pamięć krytyczna dla rozgrywki, używana do egzekwowania jednego strzału dziennie, jest niezbędna do działania usługi. Jeśli pamięć przeglądarki jest wyłączona, AtlasGuess nie może udostępnić codziennej gry.',
  'What AtlasGuess sends or stores server-side':
    'Co AtlasGuess wysyła lub przechowuje po stronie serwera',
  'When you play, AtlasGuess stores the gameplay data needed to validate one guess per day and restore results. This can include your stable client identifier, the day key, submitted coordinates, correctness, distance, direction, bonus-round results, and operational timestamps.':
    'Gdy grasz, AtlasGuess przechowuje dane rozgrywki potrzebne do zweryfikowania jednego strzału dziennie i przywrócenia wyników. Mogą one obejmować Twój stabilny identyfikator klienta, klucz dnia, przesłane współrzędne, poprawność, odległość, kierunek, wyniki rund bonusowych i znaczniki czasu operacyjnego.',
  'AtlasGuess also derives an ip_country value from Vercel geolocation headers. This is stored as country-level metadata only for analytics and abuse monitoring. AtlasGuess does not intentionally store raw IP addresses as product analytics data.':
    'AtlasGuess wyprowadza także wartość `ip_country` z nagłówków geolokalizacji Vercel. Jest ona przechowywana wyłącznie jako metadane na poziomie kraju do analityki i monitorowania nadużyć. AtlasGuess nie przechowuje celowo surowych adresów IP jako danych analityki produktu.',
  'Purposes and legal bases': 'Cele i podstawy prawne',
  'AtlasGuess processes this data to run the daily game, enforce the one-guess-per-day rule, restore your result, prevent abuse, and understand country-level usage patterns. For users in the European Union, these activities are generally carried out on the basis of providing the requested service and the operator\'s legitimate interests in operating and defending the game.':
    'AtlasGuess przetwarza te dane, aby uruchamiać codzienną grę, egzekwować zasadę jednego strzału dziennie, przywracać Twój wynik, zapobiegać nadużyciom i rozumieć wzorce użycia na poziomie krajów. W przypadku użytkowników z Unii Europejskiej działania te są zasadniczo prowadzone na podstawie świadczenia żądanej usługi oraz uzasadnionych interesów operatora związanych z prowadzeniem i ochroną gry.',
  'Optional remembered preferences, such as saved view mode, are stored only after the device has opted into preference storage.':
    'Opcjonalnie zapamiętywane preferencje, takie jak zapisany tryb widoku, są przechowywane dopiero po wyrażeniu przez urządzenie zgody na przechowywanie preferencji.',
  'Processors and transfers': 'Podmioty przetwarzające i transfery',
  'AtlasGuess uses Vercel for hosting and request handling and Supabase for database infrastructure. Depending on deployment configuration, data may be processed outside your home country. If data is transferred outside the EEA, AtlasGuess expects its providers to rely on their standard transfer mechanisms and contractual commitments.':
    'AtlasGuess korzysta z Vercel do hostingu i obsługi żądań oraz z Supabase do infrastruktury bazodanowej. W zależności od konfiguracji wdrożenia dane mogą być przetwarzane poza Twoim krajem. Jeśli dane są przekazywane poza EOG, AtlasGuess zakłada, że jego dostawcy opierają się na swoich standardowych mechanizmach transferu i zobowiązaniach umownych.',
  Retention: 'Okres przechowywania',
  'Browser storage remains until you clear it or replace it through normal gameplay. Server-side gameplay records and abuse-monitoring data are retained for product operations, debugging, and aggregate analytics, then reviewed as the product matures. Retention windows may change if the infrastructure or compliance posture changes.':
    'Pamięć przeglądarki pozostaje do czasu jej wyczyszczenia lub zastąpienia w toku normalnej rozgrywki. Zapisy rozgrywki po stronie serwera i dane monitorowania nadużyć są przechowywane na potrzeby działania produktu, debugowania i analityki zbiorczej, a następnie podlegają przeglądowi wraz z dojrzewaniem produktu. Okresy przechowywania mogą się zmienić, jeśli zmieni się infrastruktura lub podejście do zgodności.',
  'Sales, sharing, and advertising': 'Sprzedaż, udostępnianie i reklama',
  'AtlasGuess does not sell personal data and does not use targeted advertising in the MVP. If that changes, this page and any required opt-out mechanisms will be updated before launch of those features.':
    'AtlasGuess nie sprzedaje danych osobowych i nie używa reklam ukierunkowanych w MVP. Jeśli to się zmieni, ta strona i wszelkie wymagane mechanizmy rezygnacji zostaną zaktualizowane przed uruchomieniem tych funkcji.',
  'Your rights': 'Twoje prawa',
  'Depending on your location, you may have rights to request access, deletion, objection, or more information about how your data is used. Because AtlasGuess does not use accounts, some requests can only be handled to the extent the service can reliably identify the relevant browser-level record. Requests can be sent to':
    'W zależności od miejsca zamieszkania możesz mieć prawo żądać dostępu, usunięcia, sprzeciwu lub dodatkowych informacji o tym, jak wykorzystywane są Twoje dane. Ponieważ AtlasGuess nie używa kont, część wniosków może zostać obsłużona tylko w takim zakresie, w jakim usługa jest w stanie wiarygodnie zidentyfikować odpowiedni zapis na poziomie przeglądarki. Wnioski można wysyłać na',
  'Terms of Use': 'Warunki korzystania',
  'Legal and Contact': 'Informacje prawne i kontakt',
  'Privacy | AtlasGuess': 'Prywatność | AtlasGuess',
  'Terms | AtlasGuess': 'Regulamin | AtlasGuess',
  'Legal | AtlasGuess': 'Informacje prawne | AtlasGuess',
  'This page explains what AtlasGuess stores, what it sends to the server, and how the MVP handles privacy requests. The goal is to keep data collection minimal while still running one daily guess per player.':
    'Ta strona wyjaśnia, co AtlasGuess przechowuje, co wysyła na serwer i jak MVP obsługuje wnioski dotyczące prywatności. Celem jest ograniczenie zbierania danych do minimum przy jednoczesnym zachowaniu jednego dziennego strzału na gracza.',
  'Learn what AtlasGuess is, how the daily geography game works, and which open data sources power the experience.':
    'Dowiedz się, czym jest AtlasGuess, jak działa codzienna gra geograficzna i jakie otwarte źródła danych ją zasilają.',
  Legal: 'Informacje prawne',
  Privacy: 'Prywatność',
  Terms: 'Regulamin',
  Play: 'Graj',
  Globe: 'Globus',
  Map: 'Mapa',
  Language: 'Język',
  'Language preference': 'Preferencja języka',
  'Remembered on this device': 'Zapamiętane na tym urządzeniu',
  'Session only': 'Tylko w tej sesji',
  'Daily Geography Game': 'Codzienna gra geograficzna',
  'Cartographic daily challenge': 'Codzienne wyzwanie kartograficzne',
  "Today's Question": 'Dzisiejsze pytanie',
  'Where is {{country}}?': 'Gdzie leży {{country}}?',
  'Today\'s round is unavailable': 'Dzisiejsza runda jest niedostępna',
  'Your guess is locked. Come back after your next local midnight reset.':
    'Twój strzał jest zablokowany. Wróć po następnym lokalnym resecie o północy.',
  'Place one pin on the map, then lock in your only guess for today.':
    'Umieść jeden znacznik na mapie i potwierdź swój jedyny dzisiejszy strzał.',
  'Use the globe to place one point for the capital.':
    'Użyj globusa, aby umieścić jeden punkt dla stolicy.',
  Preferences: 'Preferencje',
  'Remember this device\'s preferences?':
    'Zapamiętać preferencje tego urządzenia?',
  'AtlasGuess can remember optional settings like view mode on this device. Core gameplay storage stays separate and still works either way.':
    'AtlasGuess może zapamiętać na tym urządzeniu opcjonalne ustawienia, takie jak tryb widoku. Kluczowe dane gry są przechowywane oddzielnie i działają tak czy inaczej.',
  'Yes, remember preferences': 'Tak, zapamiętaj preferencje',
  'No, session only': 'Nie, tylko w sesji',
  'Current pin': 'Aktualny znacznik',
  'No pin placed yet': 'Nie umieszczono jeszcze znacznika',
  'Main round': 'Runda główna',
  'Correct country guess': 'Prawidłowy kraj',
  'Daily result locked': 'Dzienny wynik zablokowany',
  'Locking your guess': 'Blokowanie strzału',
  'Awaiting your guess': 'Oczekiwanie na strzał',
  'Your pin landed inside the country boundary. The daily result is final.':
    'Twój znacznik wylądował w granicach kraju. Dzienny wynik jest ostateczny.',
  'Outside the target. {{distance}} km {{direction}} of the country.':
    'Poza celem. {{distance}} km {{direction}} od kraju.',
  'One pin. One locked result. Bonus rounds unlock only after the reveal.':
    'Jeden znacznik. Jeden ostateczny wynik. Rundy bonusowe odblokowują się dopiero po odkryciu.',
  'Challenge day': 'Dzień wyzwania',
  'Placed pin': 'Umieszczony znacznik',
  Verdict: 'Werdykt',
  Feedback: 'Informacja zwrotna',
  'Inside target': 'W celu',
  'Outside target': 'Poza celem',
  Pending: 'Oczekuje',
  'Result appears here after you lock your guess.':
    'Wynik pojawi się tutaj po potwierdzeniu strzału.',
  Capital: 'Stolica',
  'Place It': 'Umieść',
  Current: 'Bieżący',
  Done: 'Gotowe',
  Skipped: 'Pominięto',
  Locked: 'Zablokowane',
  Country: 'Kraj',
  'Next step ready': 'Kolejny krok gotowy',
  'Click {{step}} in the step bar to continue.':
    'Kliknij {{step}} na pasku kroków, aby kontynuować.',
  'Capital Challenge': 'Wyzwanie ze stolicą',
  'What is the capital of {{country}}?':
    'Jaka jest stolica {{country}}?',
  Correct: 'Dobrze',
  Incorrect: 'Źle',
  Open: 'Otwarte',
  'Correct. You picked the right capital.':
    'Dobrze. Wybrano poprawną stolicę.',
  'Incorrect. You selected {{answer}}.':
    'Niepoprawnie. Wybrano {{answer}}.',
  'Bonus skipped.': 'Bonus pominięty.',
  'Choose one capital, then submit.':
    'Wybierz jedną stolicę, a potem wyślij odpowiedź.',
  Close: 'Blisko',
  'Correct capital': 'Poprawna stolica',
  'Skip bonus': 'Pomiń bonus',
  'Submit answer': 'Wyślij odpowiedź',
  'Capital Placement': 'Umieszczenie stolicy',
  'Place the capital of {{country}}':
    'Umieść stolicę {{country}}',
  Answered: 'Odpowiedziano',
  'Distance to capital: {{distance}} km':
    'Odległość do stolicy: {{distance}} km',
  'Distance to capital: {{distance}} km · {{accuracy}}% {{label}}':
    'Odległość do stolicy: {{distance}} km · {{accuracy}}% {{label}}',
  'Selected point: {{point}}': 'Wybrany punkt: {{point}}',
  'Use the map to place one point for the capital.':
    'Użyj mapy, aby umieścić jeden punkt dla stolicy.',
  'Actual capital point: {{point}}': 'Rzeczywisty punkt stolicy: {{point}}',
  'Submit placement': 'Wyślij położenie',
  'Round recap': 'Podsumowanie rundy',
  'All three results': 'Wszystkie trzy wyniki',
  'Capital challenge': 'Wyzwanie ze stolicą',
  'Capital placement': 'Umieszczenie stolicy',
  Excellent: 'Świetnie',
  Missed: 'Chybiono',
  Wrong: 'Źle',
  Measured: 'Zmierzono',
  'Your answer': 'Twoja odpowiedź',
  'Correct answer': 'Poprawna odpowiedź',
  Unknown: 'Nieznane',
  'Bonus rounds': 'Rundy bonusowe',
  'Bonus data is not available for this country yet. The daily result still remains final.':
    'Dane bonusowe nie są jeszcze dostępne dla tego kraju. Dzienny wynik nadal pozostaje ostateczny.',
  'Lock my guess': 'Zablokuj mój strzał',
  'Locking...': 'Blokowanie...',
  'Clear pin': 'Wyczyść znacznik',
  'Guess locked': 'Strzał zablokowany',
  'Placement locked': 'Umieszczenie zablokowane',
  'Back to Country': 'Powrót do kraju',
  'Map view selection': 'Wybór widoku mapy',
  'Storage Required': 'Wymagane przechowywanie',
  'AtlasGuess requires browser storage to play':
    'AtlasGuess wymaga pamięci przeglądarki do gry',
  'This game needs essential local browser storage to generate a stable player identifier, enforce one guess per day, and restore your current session after a reload.':
    'Ta gra potrzebuje podstawowej pamięci lokalnej przeglądarki, aby wygenerować stabilny identyfikator gracza, egzekwować jeden strzał dziennie i przywrócić bieżącą sesję po odświeżeniu.',
  'If browser storage is disabled or blocked on this device, AtlasGuess cannot provide the daily game. Enable local storage and reload to continue.':
    'Jeśli pamięć przeglądarki jest wyłączona lub zablokowana na tym urządzeniu, AtlasGuess nie może udostępnić codziennej gry. Włącz pamięć lokalną i odśwież stronę, aby kontynuować.',
  'Loading globe...': 'Ładowanie globusu...',
  'Loading map...': 'Ładowanie mapy...',
  'Site footer': 'Stopka strony',
  'Legal and site links': 'Linki prawne i serwisu',
  'Map mode uses OpenStreetMap contributors and CARTO tiles. Country boundary geometry is derived from Natural Earth.':
    'Tryb mapy korzysta z wkładu społeczności OpenStreetMap i kafelków CARTO. Geometria granic państw pochodzi z Natural Earth.',
  'Back to play': 'Powrót do gry',
  'Practical note': 'Uwaga praktyczna',
  'Last updated {{date}}': 'Ostatnia aktualizacja {{date}}',
  'Terms of use for the AtlasGuess daily geography game.':
    'Warunki korzystania z codziennej gry geograficznej AtlasGuess.',
  'These terms describe the basic rules for using AtlasGuess. They are written for the current MVP: one daily geography game, no account system, and no paid features.':
    'Niniejszy regulamin opisuje podstawowe zasady korzystania z AtlasGuess. Został przygotowany dla obecnego MVP: jednej codziennej gry geograficznej, bez systemu kont i bez płatnych funkcji.',
  'Using the service': 'Korzystanie z usługi',
  'AtlasGuess is a daily geography game. You may use the service for personal, non-commercial play, subject to these terms and any reasonable product limits applied to keep the game fair and available.':
    'AtlasGuess to codzienna gra geograficzna. Możesz korzystać z usługi do osobistej, niekomercyjnej gry, z zastrzeżeniem niniejszego regulaminu i wszelkich rozsądnych ograniczeń produktu stosowanych w celu utrzymania uczciwości i dostępności gry.',
  'Daily gameplay rules': 'Zasady codziennej rozgrywki',
  'AtlasGuess is built around one primary country guess per day key and client identifier. Once a daily result is submitted, it is locked for that day. Follow-up bonus rounds, if offered, do not change the main daily result.':
    'AtlasGuess opiera się na jednym głównym strzale kraju dla każdego klucza dnia i identyfikatora klienta. Po wysłaniu dziennego wyniku zostaje on zablokowany na ten dzień. Dodatkowe rundy bonusowe, jeśli są oferowane, nie zmieniają głównego wyniku dziennego.',
  'Fair use and abuse restrictions': 'Dozwolone użycie i ograniczenia nadużyć',
  'You may not use bots, scraping, automation, reverse-engineered request flows, or other abusive methods to interfere with gameplay, bypass one-guess-per-day limits, harm the service, or distort product analytics. AtlasGuess may limit, reject, or block abusive traffic to protect the game and its infrastructure.':
    'Nie wolno używać botów, scrapingu, automatyzacji, odtwarzanych metodą inżynierii wstecznej przepływów żądań ani innych nadużyć w celu zakłócania rozgrywki, obchodzenia limitu jednego strzału dziennie, szkodzenia usłudze lub zniekształcania analityki produktu. AtlasGuess może ograniczać, odrzucać lub blokować nadużyciowy ruch, aby chronić grę i jej infrastrukturę.',
  'Intellectual property': 'Własność intelektualna',
  'The AtlasGuess product, branding, interface, and original game logic are owned by the operator or its licensors. Open-source software, map tiles, and geographic datasets remain subject to their own licenses and attribution requirements.':
    'Produkt AtlasGuess, marka, interfejs i oryginalna logika gry należą do operatora lub jego licencjodawców. Oprogramowanie open source, kafelki map i zbiory danych geograficznych nadal podlegają własnym licencjom i wymogom dotyczącym atrybucji.',
  'Availability and disclaimers': 'Dostępność i zastrzeżenia',
  'AtlasGuess is provided on an as-is and as-available basis. The service may change, be interrupted, or be withdrawn without notice. The operator does not guarantee uninterrupted availability, bug-free operation, or permanent preservation of gameplay history.':
    'AtlasGuess jest udostępniany w stanie takim, jaki jest, i zależnie od dostępności. Usługa może zostać zmieniona, przerwana lub wycofana bez powiadomienia. Operator nie gwarantuje nieprzerwanej dostępności, działania bez błędów ani trwałego zachowania historii rozgrywki.',
  'Liability': 'Odpowiedzialność',
  'To the extent permitted by law, the operator is not liable for indirect or consequential damages arising from use of the service. Nothing in these terms excludes liability that cannot be excluded under applicable law.':
    'W zakresie dozwolonym przez prawo operator nie ponosi odpowiedzialności za szkody pośrednie lub następcze wynikające z korzystania z usługi. Żaden zapis niniejszego regulaminu nie wyłącza odpowiedzialności, której nie można wyłączyć na mocy obowiązującego prawa.',
  'Operator details, contact information, and attribution notes for AtlasGuess.':
    'Dane operatora, informacje kontaktowe i informacje o przypisaniach dla AtlasGuess.',
  'stable browser identifier generated on first visit':
    'stabilny identyfikator przeglądarki utworzony przy pierwszej wizycie',
  'records whether this device has enabled optional remembered preferences':
    'zapisuje, czy to urządzenie włączyło opcjonalne zapamiętywane preferencje',
  'current-day country guess state and result restore data':
    'stan strzału kraju dla bieżącego dnia i dane przywracania wyniku',
  'current-day draft answers for bonus challenges':
    'dzisiejsze szkice odpowiedzi dla wyzwań bonusowych',
  'saved globe or map preference only after optional preference storage is accepted':
    'zapisana preferencja globusu lub mapy dopiero po zaakceptowaniu opcjonalnego przechowywania preferencji',
  'This page collects the operator contact path and the main source attributions used by the AtlasGuess MVP.':
    'Ta strona zbiera ścieżkę kontaktu z operatorem oraz główne przypisania źródeł używane przez MVP AtlasGuess.',
  Operator: 'Operator',
  Region: 'Region',
  Contact: 'Kontakt',
  'Privacy and support requests': 'Wnioski dotyczące prywatności i wsparcia',
  'Use the contact address above for privacy requests, accessibility issues, abuse reports, or support questions related to the current MVP. Because AtlasGuess does not use accounts, requests should include as much detail as possible about the browser or day involved.':
    'Użyj powyższego adresu kontaktowego w sprawach dotyczących prywatności, problemów z dostępnością, zgłoszeń nadużyć lub pytań do wsparcia związanych z obecnym MVP. Ponieważ AtlasGuess nie korzysta z kont, zgłoszenia powinny zawierać jak najwięcej szczegółów o przeglądarce lub danym dniu.',
  Attribution: 'Przypisania',
  'AtlasGuess uses Leaflet in map mode with tiles attributed to OpenStreetMap contributors and CARTO. Country boundary geometry is derived from Natural Earth Admin 0 data. Additional open-source libraries are credited through the project source and package metadata.':
    'AtlasGuess używa Leafleta w trybie mapy z kafelkami przypisanymi współtwórcom OpenStreetMap i CARTO. Geometria granic państw pochodzi z danych Natural Earth Admin 0. Dodatkowe biblioteki open source są wymienione w kodzie źródłowym projektu i metadanych pakietów.',
  'AtlasGuess is designed to run with minimal data. The game uses local browser storage for a stable client identifier and view preferences, and it stores gameplay results server-side so one daily guess can be enforced.':
    'AtlasGuess został zaprojektowany tak, aby działać przy minimalnej ilości danych. Gra używa lokalnej pamięci przeglądarki do stabilnego identyfikatora klienta i preferencji widoku, a wyniki rozgrywki zapisuje po stronie serwera, aby można było egzekwować jeden strzał dziennie.',
  'All four results': 'Wszystkie cztery wyniki',
  'Choose one flag, then submit.':
    'Wybierz jedną flagę, a potem wyślij odpowiedź.',
  'Continue to Capital': 'Przejdź do Stolicy',
  'Continue to Flag': 'Przejdź do Flagi',
  'Continue to Place It': 'Przejdź do Lokalizacji',
  'Correct flag': 'Poprawna flaga',
  'Correct. You picked the right flag.':
    'Dobrze. Wybrano poprawną flagę.',
  Flag: 'Flaga',
  'Flag challenge': 'Wyzwanie z flagą',
  'Which flag belongs to {{country}}?':
    'Która flaga należy do {{country}}?',
  'Your selection': 'Twój wybór',
  'View results': 'Zobacz wyniki',
} satisfies Record<string, string>

export default pl
