const da = {
  About: 'Om',
  'About AtlasGuess': 'Om AtlasGuess',
  'AtlasGuess is a daily geography game built around one high-stakes country guess each day. The product is intentionally small: one daily challenge, a map-based country step, a globe-based capital step, and lightweight data handling.':
    'AtlasGuess er et dagligt geografispil bygget op omkring ét vigtigt landegæt hver dag. Produktet er bevidst lille: én daglig udfordring, et landetrin på kortet, et hovedstadstrin på globussen og let datahåndtering.',
  'How the game works': 'Sådan fungerer spillet',
  'Each local day, AtlasGuess selects one country target for players who share the same day key. Players get one main country guess. After the result is locked, the game can reveal follow-up capital challenges without changing the main outcome.':
    'Hver lokal dag vælger AtlasGuess ét målland til spillere, der deler samme dagsnøgle. Spillere får ét hovedgæt på landet. Når resultatet er låst, kan spillet afsløre opfølgende hovedstadsudfordringer uden at ændre hovedresultatet.',
  'Maps and data': 'Kort og data',
  'AtlasGuess uses open map and geography sources. The 2D planisphere uses Leaflet with OpenStreetMap-based tiles, and country boundary geometry is derived from Natural Earth data prepared for game use.':
    'AtlasGuess bruger åbne kort- og geografikilder. Det todimensionelle verdenskort bruger Leaflet med OpenStreetMap-baserede fliser, og landenes grænsegeometri stammer fra Natural Earth-data, der er klargjort til spillet.',
  'Privacy Policy': 'Privatlivspolitik',
  'Controller and contact': 'Dataansvarlig og kontakt',
  'How AtlasGuess stores browser identifiers, gameplay state, and server-side results for the daily geography game.':
    'Hvordan AtlasGuess gemmer browseridentifikatorer, spiltilstand og serverresultater for det daglige geografispil.',
  '{{operator}} operates {{site}}. For privacy questions or requests, email':
    '{{operator}} driver {{site}}. Ved spørgsmål eller anmodninger om privatliv kan du skrive til',
  'The operator is currently based in {{region}}.':
    'Operatøren er i øjeblikket baseret i {{region}}.',
  'What AtlasGuess stores in your browser':
    'Hvad AtlasGuess gemmer i din browser',
  'AtlasGuess stores a small set of values in localStorage: a stable client identifier, your current-day guess restore state, local bonus-round drafts, and a consent record for optional remembered preferences. These keys are used to keep the daily session stable on reload and to restore the same browser to the correct day state.':
    'AtlasGuess gemmer et lille sæt værdier i localStorage: en stabil klientidentifikator, gendannelsestilstanden for dagens gæt, lokale kladder til bonusrunder og en samtykkeoptegnelse for valgfri huskede præferencer. Disse nøgler bruges til at holde den daglige session stabil ved genindlæsning og til at gendanne den samme browser til den korrekte dagsstatus.',
  'The gameplay-critical storage used to enforce one guess per day is required for the service to work. If browser storage is disabled, AtlasGuess cannot provide the daily game.':
    'Den spilkritiske lagring, der bruges til at håndhæve ét gæt om dagen, er nødvendig for at tjenesten kan fungere. Hvis browserlagring er deaktiveret, kan AtlasGuess ikke levere det daglige spil.',
  'What AtlasGuess sends or stores server-side':
    'Hvad AtlasGuess sender eller gemmer på serversiden',
  'When you play, AtlasGuess stores the gameplay data needed to validate one guess per day and restore results. This can include your stable client identifier, the day key, submitted coordinates, correctness, distance, direction, bonus-round results, and operational timestamps.':
    'Når du spiller, gemmer AtlasGuess de spildata, der er nødvendige for at validere ét gæt om dagen og gendanne resultater. Det kan omfatte din stabile klientidentifikator, dagsnøglen, indsendte koordinater, korrekthed, afstand, retning, bonusrunderesultater og driftsmæssige tidsstempler.',
  'AtlasGuess also derives an ip_country value from Vercel geolocation headers. This is stored as country-level metadata only for analytics and abuse monitoring. AtlasGuess does not intentionally store raw IP addresses as product analytics data.':
    'AtlasGuess udleder også en ip_country-værdi fra Vercels geolokationsheadere. Denne gemmes kun som metadata på landeniveau til analyse og misbrugsovervågning. AtlasGuess gemmer ikke bevidst rå IP-adresser som produktanalysedata.',
  'Purposes and legal bases': 'Formål og retsgrundlag',
  'AtlasGuess processes this data to run the daily game, enforce the one-guess-per-day rule, restore your result, prevent abuse, and understand country-level usage patterns. For users in the European Union, these activities are generally carried out on the basis of providing the requested service and the operator\'s legitimate interests in operating and defending the game.':
    'AtlasGuess behandler disse data for at drive det daglige spil, håndhæve reglen om ét gæt om dagen, gendanne dit resultat, forhindre misbrug og forstå brugsmønstre på landeniveau. For brugere i Den Europæiske Union udføres disse aktiviteter normalt på grundlag af levering af den ønskede tjeneste og operatørens legitime interesser i at drive og beskytte spillet.',
  'Optional remembered preferences, such as saved view mode, are stored only after the device has opted into preference storage.':
    'Valgfrit huskede præferencer, såsom gemt visningstilstand, lagres kun, efter at enheden har tilvalgt præferencelagring.',
  'Processors and transfers': 'Databehandlere og overførsler',
  'AtlasGuess uses Vercel for hosting and request handling and Supabase for database infrastructure. Depending on deployment configuration, data may be processed outside your home country. If data is transferred outside the EEA, AtlasGuess expects its providers to rely on their standard transfer mechanisms and contractual commitments.':
    'AtlasGuess bruger Vercel til hosting og håndtering af forespørgsler og Supabase til databaseinfrastruktur. Afhængigt af deploymentskonfigurationen kan data blive behandlet uden for dit hjemland. Hvis data overføres uden for EØS, forventer AtlasGuess, at dets leverandører støtter sig til deres standardmekanismer for overførsel og kontraktlige forpligtelser.',
  Retention: 'Opbevaring',
  'Browser storage remains until you clear it or replace it through normal gameplay. Server-side gameplay records and abuse-monitoring data are retained for product operations, debugging, and aggregate analytics, then reviewed as the product matures. Retention windows may change if the infrastructure or compliance posture changes.':
    'Browserlagring forbliver, indtil du rydder den eller erstatter den gennem normalt spil. Serversidige spiloptegnelser og data til misbrugsovervågning opbevares til produktdrift, fejlretning og aggregeret analyse og gennemgås derefter, efterhånden som produktet modnes. Opbevaringsperioder kan ændre sig, hvis infrastrukturen eller compliance-kravene ændrer sig.',
  'Sales, sharing, and advertising': 'Salg, deling og annoncering',
  'AtlasGuess does not sell personal data and does not use targeted advertising in the MVP. If that changes, this page and any required opt-out mechanisms will be updated before launch of those features.':
    'AtlasGuess sælger ikke personoplysninger og bruger ikke målrettet annoncering i MVP\'en. Hvis det ændrer sig, vil denne side og eventuelle krævede fravalgsmekanismer blive opdateret, før disse funktioner lanceres.',
  'Your rights': 'Dine rettigheder',
  'Depending on your location, you may have rights to request access, deletion, objection, or more information about how your data is used. Because AtlasGuess does not use accounts, some requests can only be handled to the extent the service can reliably identify the relevant browser-level record. Requests can be sent to':
    'Afhængigt af hvor du befinder dig, kan du have ret til at anmode om indsigt, sletning, indsigelse eller flere oplysninger om, hvordan dine data bruges. Fordi AtlasGuess ikke bruger konti, kan nogle anmodninger kun håndteres, i det omfang tjenesten pålideligt kan identificere den relevante browserbaserede registrering. Anmodninger kan sendes til',
  'Terms of Use': 'Brugsvilkår',
  'Legal and Contact': 'Juridisk og kontakt',
  'Privacy | AtlasGuess': 'Privatliv | AtlasGuess',
  'Terms | AtlasGuess': 'Vilkår | AtlasGuess',
  'Legal | AtlasGuess': 'Juridisk | AtlasGuess',
  'This page explains what AtlasGuess stores, what it sends to the server, and how the MVP handles privacy requests. The goal is to keep data collection minimal while still running one daily guess per player.':
    'Denne side forklarer, hvad AtlasGuess gemmer, hvad det sender til serveren, og hvordan MVP\'en håndterer anmodninger om privatliv. Målet er at holde dataindsamlingen på et minimum og samtidig stadig køre ét dagligt gæt pr. spiller.',
  'Learn what AtlasGuess is, how the daily geography game works, and which open data sources power the experience.':
    'Læs om, hvad AtlasGuess er, hvordan det daglige geografispil fungerer, og hvilke åbne datakilder der driver oplevelsen.',
  Legal: 'Juridisk',
  Privacy: 'Privatliv',
  Terms: 'Vilkår',
  Play: 'Spil',
  Globe: 'Globus',
  Map: 'Kort',
  Language: 'Sprog',
  'Language preference': 'Sprogvalg',
  'Remembered on this device': 'Huskes på denne enhed',
  'Session only': 'Kun denne session',
  'Daily Geography Game': 'Dagligt geografispil',
  'Cartographic daily challenge': 'Daglig kartografisk udfordring',
  "Today's Question": 'Dagens spørgsmål',
  'Where is {{country}}?': 'Hvor ligger {{country}}?',
  'Today\'s round is unavailable': 'Dagens runde er utilgængelig',
  'Your guess is locked. Come back after your next local midnight reset.':
    'Dit gæt er låst. Kom tilbage efter din næste lokale nulstilling ved midnat.',
  'Place one pin on the map, then lock in your only guess for today.':
    'Placer én markør på kortet, og lås derefter dit eneste gæt for i dag.',
  'Use the globe to place one point for the capital.':
    'Brug globussen til at placere ét punkt for hovedstaden.',
  Preferences: 'Præferencer',
  'Remember this device\'s preferences?':
    'Husk denne enheds præferencer?',
  'AtlasGuess can remember optional settings like view mode on this device. Core gameplay storage stays separate and still works either way.':
    'AtlasGuess kan huske valgfrie indstillinger som visningstilstand på denne enhed. Den centrale spilopbevaring holdes adskilt og virker uanset hvad.',
  'Yes, remember preferences': 'Ja, husk præferencer',
  'No, session only': 'Nej, kun denne session',
  'No pin placed yet': 'Ingen markør placeret endnu',
  'Current pin': 'Nuværende markør',
  'Main round': 'Hovedrunde',
  'Correct country guess': 'Korrekt land',
  'Daily result locked': 'Dagens resultat låst',
  'Locking your guess': 'Låser dit gæt',
  'Awaiting your guess': 'Afventer dit gæt',
  'Your pin landed inside the country boundary. The daily result is final.':
    'Din markør landede inden for landets grænser. Dagens resultat er endeligt.',
  'Outside the target. {{distance}} km {{direction}} of the country.':
    'Uden for målet. {{distance}} km {{direction}} for landet.',
  'One pin. One locked result. Bonus rounds unlock only after the reveal.':
    'Én markør. Ét låst resultat. Bonusrunder låses først op efter afsløringen.',
  'Challenge day': 'Udfordringsdag',
  'Placed pin': 'Placeret markør',
  Verdict: 'Resultat',
  Feedback: 'Feedback',
  'Inside target': 'Inden for målet',
  'Outside target': 'Uden for målet',
  Pending: 'Afventer',
  'Result appears here after you lock your guess.':
    'Resultatet vises her, når du har låst dit gæt.',
  Capital: 'Hovedstad',
  'Place It': 'Placér',
  Current: 'Aktuel',
  Done: 'Færdig',
  Skipped: 'Sprunget over',
  Locked: 'Låst',
  Country: 'Land',
  'Next step ready': 'Næste trin er klar',
  'Click {{step}} in the step bar to continue.':
    'Klik på {{step}} i trinlinealen for at fortsætte.',
  'Capital Challenge': 'Hovedstadsudfordring',
  'What is the capital of {{country}}?':
    'Hvad er hovedstaden i {{country}}?',
  Correct: 'Korrekt',
  Incorrect: 'Forkert',
  Open: 'Åben',
  'Correct. You picked the right capital.':
    'Korrekt. Du valgte den rigtige hovedstad.',
  'Incorrect. You selected {{answer}}.':
    'Forkert. Du valgte {{answer}}.',
  'Bonus skipped.': 'Bonus sprunget over.',
  'Choose one capital, then submit.':
    'Vælg én hovedstad, og indsend derefter.',
  Close: 'Tæt på',
  'Correct capital': 'Korrekt hovedstad',
  'Skip bonus': 'Spring bonus over',
  'Submit answer': 'Indsend svar',
  'Capital Placement': 'Placering af hovedstad',
  'Place the capital of {{country}}':
    'Placér hovedstaden i {{country}}',
  Answered: 'Besvaret',
  'Distance to capital: {{distance}} km':
    'Afstand til hovedstad: {{distance}} km',
  'Distance to capital: {{distance}} km · {{accuracy}}% {{label}}':
    'Afstand til hovedstad: {{distance}} km · {{accuracy}}% {{label}}',
  'Selected point: {{point}}': 'Valgt punkt: {{point}}',
  'Use the map to place one point for the capital.':
    'Brug kortet til at placere ét punkt for hovedstaden.',
  'Actual capital point: {{point}}': 'Det faktiske hovedstadspunkt: {{point}}',
  'Submit placement': 'Indsend placering',
  'Round recap': 'Rundeopsummering',
  'All three results': 'Alle tre resultater',
  'Capital challenge': 'Hovedstadsudfordring',
  'Capital placement': 'Placering af hovedstad',
  Excellent: 'Fremragende',
  Missed: 'Missede',
  Wrong: 'Forkert',
  Measured: 'Målt',
  'Your answer': 'Dit svar',
  'Correct answer': 'Korrekt svar',
  Unknown: 'Ukendt',
  'Bonus rounds': 'Bonusrunder',
  'Bonus data is not available for this country yet. The daily result still remains final.':
    'Bonusdata er endnu ikke tilgængelige for dette land. Dagens resultat er stadig endeligt.',
  'Lock my guess': 'Lås mit gæt',
  'Locking...': 'Låser...',
  'Clear pin': 'Ryd markør',
  'Guess locked': 'Gæt låst',
  'Placement locked': 'Placering låst',
  'Back to Country': 'Tilbage til land',
  'Map view selection': 'Valg af kortvisning',
  'Storage Required': 'Lagring påkrævet',
  'AtlasGuess requires browser storage to play':
    'AtlasGuess kræver browserlagring for at kunne spilles',
  'This game needs essential local browser storage to generate a stable player identifier, enforce one guess per day, and restore your current session after a reload.':
    'Dette spil har brug for essentiel lokal browserlagring for at oprette et stabilt spiller-id, håndhæve ét gæt om dagen og gendanne din aktuelle session efter en genindlæsning.',
  'If browser storage is disabled or blocked on this device, AtlasGuess cannot provide the daily game. Enable local storage and reload to continue.':
    'Hvis browserlagring er deaktiveret eller blokeret på denne enhed, kan AtlasGuess ikke levere dagens spil. Aktivér lokal lagring og genindlæs for at fortsætte.',
  'Loading globe...': 'Indlæser globus...',
  'Loading map...': 'Indlæser kort...',
  'Site footer': 'Sidefod',
  'Legal and site links': 'Juridiske links og sitelinks',
  'Map mode uses OpenStreetMap contributors and CARTO tiles. Country boundary geometry is derived from Natural Earth.':
    'Korttilstand bruger OpenStreetMap-bidragsydere og CARTO-fliser. Landsgrænsernes geometri stammer fra Natural Earth.',
  'Back to play': 'Tilbage til spillet',
  'Practical note': 'Praktisk note',
  'Last updated {{date}}': 'Senest opdateret {{date}}',
  'Terms of use for the AtlasGuess daily geography game.':
    'Brugsvilkår for AtlasGuesss daglige geografispil.',
  'These terms describe the basic rules for using AtlasGuess. They are written for the current MVP: one daily geography game, no account system, and no paid features.':
    'Disse vilkår beskriver de grundlæggende regler for at bruge AtlasGuess. De er skrevet til den nuværende MVP: ét dagligt geografispil, intet kontosystem og ingen betalte funktioner.',
  'Using the service': 'Brug af tjenesten',
  'AtlasGuess is a daily geography game. You may use the service for personal, non-commercial play, subject to these terms and any reasonable product limits applied to keep the game fair and available.':
    'AtlasGuess er et dagligt geografispil. Du må bruge tjenesten til personlig, ikke-kommerciel brug, underlagt disse vilkår og eventuelle rimelige produktbegrænsninger, der bruges for at holde spillet fair og tilgængeligt.',
  'Daily gameplay rules': 'Daglige spilleregler',
  'AtlasGuess is built around one primary country guess per day key and client identifier. Once a daily result is submitted, it is locked for that day. Follow-up bonus rounds, if offered, do not change the main daily result.':
    'AtlasGuess er bygget op omkring ét primært landegæt pr. dagsnøgle og klient-id. Når et dagligt resultat er indsendt, låses det for den dag. Efterfølgende bonusrunder, hvis de tilbydes, ændrer ikke det daglige hovedresultat.',
  'Fair use and abuse restrictions': 'Fair brug og begrænsninger mod misbrug',
  'You may not use bots, scraping, automation, reverse-engineered request flows, or other abusive methods to interfere with gameplay, bypass one-guess-per-day limits, harm the service, or distort product analytics. AtlasGuess may limit, reject, or block abusive traffic to protect the game and its infrastructure.':
    'Du må ikke bruge bots, scraping, automatisering, reverse-engineerede requestflows eller andre misbrugende metoder til at forstyrre spillet, omgå grænsen på ét gæt om dagen, skade tjenesten eller fordreje produktanalyse. AtlasGuess kan begrænse, afvise eller blokere misbrugende trafik for at beskytte spillet og dets infrastruktur.',
  'Intellectual property': 'Immaterielle rettigheder',
  'The AtlasGuess product, branding, interface, and original game logic are owned by the operator or its licensors. Open-source software, map tiles, and geographic datasets remain subject to their own licenses and attribution requirements.':
    'AtlasGuess-produktet, brandingen, grænsefladen og den originale spillogik ejes af operatøren eller dennes licensgivere. Open source-software, kortfliser og geografiske datasæt er fortsat underlagt deres egne licenser og krav om kreditering.',
  'Availability and disclaimers': 'Tilgængelighed og ansvarsfraskrivelser',
  'AtlasGuess is provided on an as-is and as-available basis. The service may change, be interrupted, or be withdrawn without notice. The operator does not guarantee uninterrupted availability, bug-free operation, or permanent preservation of gameplay history.':
    'AtlasGuess leveres som det er og som tilgængeligt. Tjenesten kan ændres, afbrydes eller trækkes tilbage uden varsel. Operatøren garanterer ikke uafbrudt tilgængelighed, fejlfri drift eller permanent bevaring af spilhistorik.',
  'Liability': 'Ansvar',
  'To the extent permitted by law, the operator is not liable for indirect or consequential damages arising from use of the service. Nothing in these terms excludes liability that cannot be excluded under applicable law.':
    'I det omfang loven tillader det, er operatøren ikke ansvarlig for indirekte skader eller følgeskader, der opstår ved brug af tjenesten. Intet i disse vilkår udelukker ansvar, som ikke kan udelukkes efter gældende lov.',
  'Operator details, contact information, and attribution notes for AtlasGuess.':
    'Oplysninger om operatøren, kontaktinformation og krediteringsnoter for AtlasGuess.',
  'stable browser identifier generated on first visit':
    'stabil browseridentifikator oprettet ved første besøg',
  'records whether this device has enabled optional remembered preferences':
    'registrerer om denne enhed har aktiveret valgfrie gemte præferencer',
  'current-day country guess state and result restore data':
    'tilstanden for dagens landegæt og data til gendannelse af resultat',
  'current-day draft answers for bonus challenges':
    'dagens kladdesvar til bonusudfordringer',
  'saved globe or map preference only after optional preference storage is accepted':
    'gemt præference for globus eller kort kun efter at valgfrie præferencer er accepteret',
  'This page collects the operator contact path and the main source attributions used by the AtlasGuess MVP.':
    'Denne side samler operatørens kontaktvej og de vigtigste kildeangivelser, som bruges i AtlasGuess MVP.',
  Operator: 'Operatør',
  Region: 'Region',
  Contact: 'Kontakt',
  'Privacy and support requests': 'Anmodninger om privatliv og support',
  'Use the contact address above for privacy requests, accessibility issues, abuse reports, or support questions related to the current MVP. Because AtlasGuess does not use accounts, requests should include as much detail as possible about the browser or day involved.':
    'Brug kontaktadressen ovenfor til privatlivsanmodninger, tilgængelighedsproblemer, misbrugsrapporter eller supportspørgsmål relateret til den aktuelle MVP. Fordi AtlasGuess ikke bruger konti, bør henvendelser indeholde så mange detaljer som muligt om browseren eller den pågældende dag.',
  Attribution: 'Kreditering',
  'AtlasGuess uses Leaflet in map mode with tiles attributed to OpenStreetMap contributors and CARTO. Country boundary geometry is derived from Natural Earth Admin 0 data. Additional open-source libraries are credited through the project source and package metadata.':
    'AtlasGuess bruger Leaflet i korttilstand med fliser krediteret til OpenStreetMap-bidragsydere og CARTO. Landenes grænsegeometri stammer fra Natural Earth Admin 0-data. Yderligere open source-biblioteker krediteres gennem projektets kildekode og pakkemetadata.',
  'AtlasGuess is designed to run with minimal data. The game uses local browser storage for a stable client identifier and view preferences, and it stores gameplay results server-side so one daily guess can be enforced.':
    'AtlasGuess er designet til at køre med minimale data. Spillet bruger lokal browserlagring til en stabil klientidentifikator og visningspræferencer, og det gemmer spilresultater på serversiden, så ét gæt om dagen kan håndhæves.',
  'All four results': 'Alle fire resultater',
  'Choose one flag, then submit.':
    'Vælg ét flag, og indsend derefter.',
  'Continue to Capital': 'Fortsæt til Hovedstad',
  'Continue to Flag': 'Fortsæt til Flag',
  'Continue to Place It': 'Fortsæt til Placering',
  'Correct flag': 'Korrekt flag',
  'Correct. You picked the right flag.':
    'Korrekt. Du valgte det rigtige flag.',
  Flag: 'Flag',
  'Flag challenge': 'Flagudfordring',
  'Which flag belongs to {{country}}?':
    'Hvilket flag hører til {{country}}?',
  'Your selection': 'Dit valg',
  'View results': 'Se resultater',
} satisfies Record<string, string>

export default da
