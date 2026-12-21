const fr = {
  Distance: 'Distance',
  Direction: 'Direction',
  'Map borders': 'Frontières de la carte',
  On: 'Activées',
  Off: 'Désactivées',
  About: 'À propos',
  'About AtlasGuess': 'À propos d’AtlasGuess',
  'AtlasGuess is a daily geography game built around one high-stakes country guess each day. The product is intentionally small: one daily challenge, a map-based country step, a map-based capital step, and lightweight data handling.':
    'AtlasGuess est un jeu de géographie quotidien centré sur une seule tentative de pays à fort enjeu par jour. Le produit reste volontairement simple : un défi quotidien, une étape pays sur la carte, une étape capitale sur la carte et une gestion légère des données.',
  'How the game works': 'Fonctionnement du jeu',
  'Each local day, AtlasGuess selects one country target for players who share the same day key. Players get one main country guess. After the result is locked, the game can reveal follow-up capital challenges without changing the main outcome.':
    'Chaque jour local, AtlasGuess sélectionne un pays cible pour les joueurs qui partagent la même clé de jour. Les joueurs disposent d’une seule tentative principale sur le pays. Une fois le résultat verrouillé, le jeu peut révéler des défis supplémentaires sur les capitales sans modifier le résultat principal.',
  'Maps and data': 'Cartes et données',
  'AtlasGuess uses open map and geography sources. The 2D planisphere uses Leaflet with OpenStreetMap-based tiles, and country boundary geometry is derived from Natural Earth data prepared for game use.':
    'AtlasGuess utilise des sources cartographiques et géographiques ouvertes. Le planisphère 2D repose sur Leaflet avec des tuiles issues d’OpenStreetMap, et la géométrie des frontières des pays provient de données Natural Earth préparées pour le jeu.',
  'Privacy Policy': 'Politique de confidentialité',
  'Controller and contact': 'Responsable du traitement et contact',
  'How AtlasGuess stores browser identifiers, gameplay state, and server-side results for the daily geography game.':
    'Comment AtlasGuess stocke les identifiants du navigateur, l’état de la partie et les résultats côté serveur pour le jeu de géographie quotidien.',
  '{{operator}} operates {{site}}. For privacy questions or requests, email':
    '{{operator}} exploite {{site}}. Pour toute question ou demande liée à la confidentialité, écrivez à',
  'The operator is currently based in {{region}}.':
    'L’exploitant est actuellement basé en {{region}}.',
  'What AtlasGuess stores in your browser':
    'Ce qu’AtlasGuess stocke dans votre navigateur',
  'AtlasGuess stores a small set of values in localStorage: a stable client identifier, your current-day guess restore state, local bonus-round drafts, and a consent record for optional remembered preferences. These keys are used to keep the daily session stable on reload and to restore the same browser to the correct day state.':
    'AtlasGuess stocke un petit ensemble de valeurs dans le localStorage : un identifiant client stable, l’état de restauration de votre tentative du jour, des brouillons locaux pour les manches bonus et une trace de consentement pour les préférences facultatives mémorisées. Ces clés servent à garder la session quotidienne stable au rechargement et à rétablir le même navigateur dans le bon état pour la bonne journée.',
  'The gameplay-critical storage used to enforce one guess per day is required for the service to work. If browser storage is disabled, AtlasGuess cannot provide the daily game.':
    'Le stockage critique pour le fonctionnement du jeu, utilisé pour appliquer la règle d’une seule tentative par jour, est nécessaire au service. Si le stockage du navigateur est désactivé, AtlasGuess ne peut pas fournir le jeu quotidien.',
  'What AtlasGuess sends or stores server-side':
    'Ce qu’AtlasGuess envoie ou stocke côté serveur',
  'When you play, AtlasGuess stores the gameplay data needed to validate one guess per day and restore results. This can include your stable client identifier, the day key, submitted coordinates, correctness, distance, direction, bonus-round results, and operational timestamps.':
    'Lorsque vous jouez, AtlasGuess stocke les données de jeu nécessaires pour valider une seule tentative par jour et restaurer les résultats. Cela peut inclure votre identifiant client stable, la clé du jour, les coordonnées envoyées, la justesse, la distance, la direction, les résultats des manches bonus et des horodatages opérationnels.',
  'AtlasGuess also derives an ip_country value from Vercel geolocation headers. This is stored as country-level metadata only for analytics and abuse monitoring. AtlasGuess does not intentionally store raw IP addresses as product analytics data.':
    'AtlasGuess dérive aussi une valeur `ip_country` à partir des en-têtes de géolocalisation de Vercel. Elle est stockée uniquement comme métadonnée au niveau du pays pour l’analytique et la surveillance des abus. AtlasGuess ne stocke pas intentionnellement les adresses IP brutes comme données d’analytique produit.',
  'Purposes and legal bases': 'Finalités et bases légales',
  "AtlasGuess processes this data to run the daily game, enforce the one-guess-per-day rule, restore your result, prevent abuse, and understand country-level usage patterns. For users in the European Union, these activities are generally carried out on the basis of providing the requested service and the operator's legitimate interests in operating and defending the game.":
    'AtlasGuess traite ces données pour faire fonctionner le jeu quotidien, appliquer la règle d’une seule tentative par jour, restaurer votre résultat, prévenir les abus et comprendre les habitudes d’utilisation au niveau des pays. Pour les utilisateurs de l’Union européenne, ces activités reposent généralement sur la fourniture du service demandé et sur les intérêts légitimes de l’exploitant à exploiter et protéger le jeu.',
  'Optional remembered preferences, such as language, are stored only after the device has opted into preference storage.':
    'Les préférences facultatives mémorisées, comme la langue, ne sont stockées qu’après l’acceptation du stockage des préférences par l’appareil.',
  'Processors and transfers': 'Sous-traitants et transferts',
  'AtlasGuess uses Vercel for hosting and request handling and Supabase for database infrastructure. Depending on deployment configuration, data may be processed outside your home country. If data is transferred outside the EEA, AtlasGuess expects its providers to rely on their standard transfer mechanisms and contractual commitments.':
    'AtlasGuess utilise Vercel pour l’hébergement et le traitement des requêtes, et Supabase pour l’infrastructure de base de données. Selon la configuration de déploiement, les données peuvent être traitées en dehors de votre pays de résidence. Si des données sont transférées hors de l’EEE, AtlasGuess s’attend à ce que ses prestataires s’appuient sur leurs mécanismes standards de transfert et leurs engagements contractuels.',
  Retention: 'Conservation',
  'Browser storage remains until you clear it or replace it through normal gameplay. Server-side gameplay records and abuse-monitoring data are retained for product operations, debugging, and aggregate analytics, then reviewed as the product matures. Retention windows may change if the infrastructure or compliance posture changes.':
    'Le stockage du navigateur reste en place jusqu’à ce que vous le supprimiez ou qu’il soit remplacé par le jeu normal. Les enregistrements de jeu côté serveur et les données de surveillance des abus sont conservés pour l’exploitation du produit, le débogage et l’analytique agrégée, puis réévalués à mesure que le produit mûrit. Les durées de conservation peuvent évoluer si l’infrastructure ou les exigences de conformité changent.',
  'Sales, sharing, and advertising': 'Vente, partage et publicité',
  'AtlasGuess does not sell personal data and does not use targeted advertising in the MVP. If that changes, this page and any required opt-out mechanisms will be updated before launch of those features.':
    'AtlasGuess ne vend pas de données personnelles et n’utilise pas de publicité ciblée dans le MVP. Si cela change, cette page et tout mécanisme d’opposition requis seront mis à jour avant le lancement de ces fonctionnalités.',
  'Your rights': 'Vos droits',
  'Depending on your location, you may have rights to request access, deletion, objection, or more information about how your data is used. Because AtlasGuess does not use accounts, some requests can only be handled to the extent the service can reliably identify the relevant browser-level record. Requests can be sent to':
    'Selon votre lieu de résidence, vous pouvez disposer de droits d’accès, de suppression, d’opposition ou de droits à davantage d’informations sur l’usage de vos données. Comme AtlasGuess n’utilise pas de comptes, certaines demandes ne peuvent être traitées que dans la mesure où le service peut identifier de manière fiable l’enregistrement concerné au niveau du navigateur. Les demandes peuvent être envoyées à',
  'Terms of Use': 'Conditions d’utilisation',
  'Legal and Contact': 'Mentions légales et contact',
  'Privacy | AtlasGuess': 'Confidentialité | AtlasGuess',
  'Terms | AtlasGuess': 'Conditions | AtlasGuess',
  'Legal | AtlasGuess': 'Mentions légales | AtlasGuess',
  'This page explains what AtlasGuess stores, what it sends to the server, and how the MVP handles privacy requests. The goal is to keep data collection minimal while still running one daily guess per player.':
    'Cette page explique ce qu’AtlasGuess stocke, ce qu’il envoie au serveur et comment le MVP traite les demandes liées à la confidentialité. L’objectif est de limiter au maximum la collecte de données tout en maintenant une seule tentative quotidienne par joueur.',
  Legal: 'Mentions légales',
  Privacy: 'Confidentialité',
  Terms: 'Conditions',
  Play: 'Jouer',
  Map: 'Carte',
  Language: 'Langue',
  'Daily Geography Game': 'Jeu de géographie quotidien',
  "Today's Question": 'Question du jour',
  'Where is {{country}}?': 'Où se trouve {{country}} ?',
  "Today's round is unavailable": 'La manche du jour est indisponible',
  'Your guess is locked. Come back after your next local midnight reset.':
    'Votre tentative est verrouillée. Revenez après la prochaine réinitialisation locale de minuit.',
  'Place one pin on the map, then lock in your only guess for today.':
    'Placez un repère sur la carte, puis validez votre unique tentative du jour.',
  'AtlasGuess can remember optional settings like language on this device. Core gameplay storage stays separate and still works either way.':
    'AtlasGuess peut mémoriser des réglages facultatifs comme la langue sur cet appareil. Le stockage essentiel au jeu reste séparé et fonctionne dans tous les cas.',
  'Use the map to place one point for the capital.':
    'Utilisez la carte pour placer un point correspondant à la capitale.',
  Preferences: 'Préférences',
  'Yes, remember preferences': 'Oui, mémoriser les préférences',
  'No, session only': 'Non, session uniquement',
  'No pin placed yet': 'Aucun repère placé pour le moment',
  'Lock my guess': 'Valider ma tentative',
  'Clear pin': 'Effacer le repère',
  'Loading map...': 'Chargement de la carte...',
  'Site footer': 'Pied de page du site',
  'Terms of use for the AtlasGuess daily geography game.':
    'Conditions d’utilisation du jeu de géographie quotidien AtlasGuess.',
  'These terms describe the basic rules for using AtlasGuess. They are written for the current MVP: one daily geography game, no account system, and no paid features.':
    'Ces conditions décrivent les règles de base d’utilisation d’AtlasGuess. Elles sont rédigées pour le MVP actuel : un jeu de géographie quotidien, sans système de compte et sans fonctionnalités payantes.',
  'Using the service': 'Utilisation du service',
  'AtlasGuess is a daily geography game. You may use the service for personal, non-commercial play, subject to these terms and any reasonable product limits applied to keep the game fair and available.':
    'AtlasGuess est un jeu de géographie quotidien. Vous pouvez utiliser le service pour un usage personnel et non commercial, sous réserve des présentes conditions et de toute limite produit raisonnable appliquée pour préserver l’équité et la disponibilité du jeu.',
  'Daily gameplay rules': 'Règles de jeu quotidiennes',
  'AtlasGuess is built around one primary country guess per day key and client identifier. Once a daily result is submitted, it is locked for that day. Follow-up bonus rounds, if offered, do not change the main daily result.':
    'AtlasGuess repose sur une seule tentative principale de pays par clé de jour et identifiant client. Une fois le résultat quotidien envoyé, il est verrouillé pour la journée. Les manches bonus proposées ensuite ne modifient pas le résultat quotidien principal.',
  'Fair use and abuse restrictions':
    'Utilisation loyale et restrictions contre les abus',
  'You may not use bots, scraping, automation, reverse-engineered request flows, or other abusive methods to interfere with gameplay, bypass one-guess-per-day limits, harm the service, or distort product analytics. AtlasGuess may limit, reject, or block abusive traffic to protect the game and its infrastructure.':
    'Vous ne pouvez pas utiliser de bots, de scraping, d’automatisation, de flux de requêtes rétroconçus ou d’autres méthodes abusives pour perturber le jeu, contourner la limite d’une tentative par jour, nuire au service ou fausser l’analytique produit. AtlasGuess peut limiter, refuser ou bloquer le trafic abusif pour protéger le jeu et son infrastructure.',
  'Intellectual property': 'Propriété intellectuelle',
  'The AtlasGuess product, branding, interface, and original game logic are owned by the operator or its licensors. Open-source software, map tiles, and geographic datasets remain subject to their own licenses and attribution requirements.':
    'Le produit AtlasGuess, sa marque, son interface et sa logique de jeu originale appartiennent à l’exploitant ou à ses concédants. Les logiciels open source, les tuiles cartographiques et les jeux de données géographiques restent soumis à leurs propres licences et obligations d’attribution.',
  'Availability and disclaimers': 'Disponibilité et exclusions',
  'AtlasGuess is provided on an as-is and as-available basis. The service may change, be interrupted, or be withdrawn without notice. The operator does not guarantee uninterrupted availability, bug-free operation, or permanent preservation of gameplay history.':
    'AtlasGuess est fourni en l’état et selon sa disponibilité. Le service peut changer, être interrompu ou retiré sans préavis. L’exploitant ne garantit ni une disponibilité continue, ni un fonctionnement sans bug, ni la conservation permanente de l’historique de jeu.',
  Liability: 'Responsabilité',
  'To the extent permitted by law, the operator is not liable for indirect or consequential damages arising from use of the service. Nothing in these terms excludes liability that cannot be excluded under applicable law.':
    'Dans la mesure permise par la loi, l’exploitant n’est pas responsable des dommages indirects ou consécutifs résultant de l’utilisation du service. Rien dans ces conditions n’exclut une responsabilité qui ne peut être exclue en vertu du droit applicable.',
  'Operator details, contact information, and attribution notes for AtlasGuess.':
    'Informations sur l’exploitant, coordonnées et notes d’attribution pour AtlasGuess.',
  'stable browser identifier generated on first visit':
    'identifiant de navigateur stable généré lors de la première visite',
  'records whether this device has enabled optional remembered preferences':
    'indique si cet appareil a activé les préférences facultatives mémorisées',
  'current-day country guess state and result restore data':
    'état de la tentative sur le pays du jour et données de restauration du résultat',
  'current-day draft answers for bonus challenges':
    'brouillons de réponses du jour pour les défis bonus',
  'This page collects the operator contact path and the main source attributions used by the AtlasGuess MVP.':
    'Cette page rassemble le point de contact de l’exploitant et les principales attributions de sources utilisées par le MVP d’AtlasGuess.',
  Operator: 'Exploitant',
  Region: 'Région',
  Contact: 'Contact',
  'Privacy and support requests':
    'Demandes liées à la confidentialité et au support',
  'Use the contact address above for privacy requests, accessibility issues, abuse reports, or support questions related to the current MVP. Because AtlasGuess does not use accounts, requests should include as much detail as possible about the browser or day involved.':
    'Utilisez l’adresse de contact ci-dessus pour les demandes liées à la confidentialité, les problèmes d’accessibilité, les signalements d’abus ou les questions de support concernant le MVP actuel. Comme AtlasGuess n’utilise pas de comptes, les demandes doivent inclure autant de détails que possible sur le navigateur ou le jour concerné.',
  Attribution: 'Attribution',
  'AtlasGuess uses Leaflet in map mode with tiles attributed to OpenStreetMap contributors and CARTO. Country boundary geometry is derived from Natural Earth Admin 0 data. Additional open-source libraries are credited through the project source and package metadata.':
    'AtlasGuess utilise Leaflet en mode carte avec des tuiles attribuées aux contributeurs OpenStreetMap et à CARTO. La géométrie des frontières des pays provient des données Natural Earth Admin 0. Les bibliothèques open source supplémentaires sont créditées dans le code source du projet et dans les métadonnées des paquets.',
  'AtlasGuess is designed to run with minimal data. The game uses local browser storage for a stable client identifier and optional language preference, and it stores gameplay results server-side so one daily guess can be enforced.':
    'AtlasGuess est conçu pour fonctionner avec un minimum de données. Le jeu utilise le stockage local du navigateur pour un identifiant client stable et une préférence de langue facultative, et il stocke les résultats de jeu côté serveur afin qu’une seule tentative par jour puisse être appliquée.',
  'All four results': 'Les quatre résultats',
  'Choose one flag, then submit.':
    'Choisissez un drapeau, puis validez.',
  'Continue to Capital': 'Continuer vers Capitale',
  'Continue to Flag': 'Continuer vers Drapeau',
  'Continue to Place It': 'Continuer vers Placement',
  'Correct flag': 'Bon drapeau',
  'Correct. You picked the right flag.':
    'Correct. Vous avez choisi le bon drapeau.',
  Flag: 'Drapeau',
  'Flag challenge': 'Défi du drapeau',
  'Which flag belongs to {{country}}?':
    'Quel drapeau appartient à {{country}} ?',
  'Your selection': 'Votre sélection',
  'View results': 'Voir les résultats',
  'Switch to light mode': 'Passer en mode clair',
  'Switch to dark mode': 'Passer en mode sombre',
} satisfies Record<string, string>

export default fr
