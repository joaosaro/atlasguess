const es = {
  Distance: 'Distancia',
  Direction: 'Dirección',
  'Map borders': 'Fronteras del mapa',
  On: 'Activadas',
  Off: 'Desactivadas',
  About: 'Acerca de',
  'About AtlasGuess': 'Acerca de AtlasGuess',
  'AtlasGuess is a daily geography game built around one high-stakes country guess each day. The product is intentionally small: one daily challenge, a map-based country step, a map-based capital step, and lightweight data handling.':
    'AtlasGuess es un juego diario de geografía centrado en un único intento de país de alto riesgo cada día. El producto es deliberadamente pequeño: un desafío diario, un paso de país en el mapa, un paso de capital en el mapa y un manejo ligero de datos.',
  'How the game works': 'Cómo funciona el juego',
  'Each local day, AtlasGuess selects one country target for players who share the same day key. Players get one main country guess. After the result is locked, the game can reveal follow-up capital challenges without changing the main outcome.':
    'Cada día local, AtlasGuess selecciona un país objetivo para los jugadores que comparten la misma clave del día. Los jugadores tienen un intento principal para acertar el país. Después de bloquear el resultado, el juego puede revelar desafíos adicionales sobre capitales sin cambiar el resultado principal.',
  'Maps and data': 'Mapas y datos',
  'AtlasGuess uses open map and geography sources. The 2D planisphere uses Leaflet with OpenStreetMap-based tiles, and country boundary geometry is derived from Natural Earth data prepared for game use.':
    'AtlasGuess utiliza fuentes abiertas de mapas y geografía. El planisferio 2D usa Leaflet con teselas basadas en OpenStreetMap, y la geometría de las fronteras de los países se deriva de datos de Natural Earth preparados para el juego.',
  'Privacy Policy': 'Política de privacidad',
  'Controller and contact': 'Responsable y contacto',
  'How AtlasGuess stores browser identifiers, gameplay state, and server-side results for the daily geography game.':
    'Cómo AtlasGuess almacena identificadores del navegador, el estado de la partida y los resultados del lado del servidor para el juego diario de geografía.',
  '{{operator}} operates {{site}}. For privacy questions or requests, email':
    '{{operator}} opera {{site}}. Para preguntas o solicitudes sobre privacidad, escribe a',
  'The operator is currently based in {{region}}.':
    'El operador se encuentra actualmente en {{region}}.',
  'What AtlasGuess stores in your browser':
    'Qué almacena AtlasGuess en tu navegador',
  'AtlasGuess stores a small set of values in localStorage: a stable client identifier, your current-day guess restore state, local bonus-round drafts, and a consent record for optional remembered preferences. These keys are used to keep the daily session stable on reload and to restore the same browser to the correct day state.':
    'AtlasGuess almacena un pequeño conjunto de valores en localStorage: un identificador de cliente estable, el estado de restauración de tu intento del día actual, borradores locales de rondas extra y un registro de consentimiento para preferencias opcionales recordadas. Estas claves se usan para mantener estable la sesión diaria al recargar y para restaurar el mismo navegador al estado correcto del día.',
  'The gameplay-critical storage used to enforce one guess per day is required for the service to work. If browser storage is disabled, AtlasGuess cannot provide the daily game.':
    'El almacenamiento crítico para la jugabilidad que se usa para imponer un intento por día es necesario para que el servicio funcione. Si el almacenamiento del navegador está desactivado, AtlasGuess no puede ofrecer el juego diario.',
  'What AtlasGuess sends or stores server-side':
    'Qué envía o almacena AtlasGuess del lado del servidor',
  'When you play, AtlasGuess stores the gameplay data needed to validate one guess per day and restore results. This can include your stable client identifier, the day key, submitted coordinates, correctness, distance, direction, bonus-round results, and operational timestamps.':
    'Cuando juegas, AtlasGuess almacena los datos de la partida necesarios para validar un intento por día y restaurar resultados. Esto puede incluir tu identificador de cliente estable, la clave del día, las coordenadas enviadas, si fue correcto, la distancia, la dirección, los resultados de las rondas extra y marcas de tiempo operativas.',
  'AtlasGuess also derives an ip_country value from Vercel geolocation headers. This is stored as country-level metadata only for analytics and abuse monitoring. AtlasGuess does not intentionally store raw IP addresses as product analytics data.':
    'AtlasGuess también obtiene un valor `ip_country` a partir de las cabeceras de geolocalización de Vercel. Esto se almacena únicamente como metadatos a nivel de país para analítica y control de abusos. AtlasGuess no almacena de forma intencionada direcciones IP sin procesar como datos de analítica del producto.',
  'Purposes and legal bases': 'Finalidades y bases legales',
  "AtlasGuess processes this data to run the daily game, enforce the one-guess-per-day rule, restore your result, prevent abuse, and understand country-level usage patterns. For users in the European Union, these activities are generally carried out on the basis of providing the requested service and the operator's legitimate interests in operating and defending the game.":
    'AtlasGuess procesa estos datos para ejecutar el juego diario, aplicar la regla de un intento por día, restaurar tu resultado, prevenir abusos y comprender patrones de uso por país. Para los usuarios de la Unión Europea, estas actividades suelen realizarse sobre la base de prestar el servicio solicitado y de los intereses legítimos del operador para operar y proteger el juego.',
  'Optional remembered preferences, such as language, are stored only after the device has opted into preference storage.':
    'Las preferencias opcionales recordadas, como el idioma, solo se almacenan después de que el dispositivo haya aceptado el almacenamiento de preferencias.',
  'Processors and transfers': 'Encargados y transferencias',
  'AtlasGuess uses Vercel for hosting and request handling and Supabase for database infrastructure. Depending on deployment configuration, data may be processed outside your home country. If data is transferred outside the EEA, AtlasGuess expects its providers to rely on their standard transfer mechanisms and contractual commitments.':
    'AtlasGuess usa Vercel para el alojamiento y la gestión de solicitudes, y Supabase para la infraestructura de base de datos. Según la configuración del despliegue, los datos pueden procesarse fuera de tu país de residencia. Si los datos se transfieren fuera del EEE, AtlasGuess espera que sus proveedores se apoyen en sus mecanismos estándar de transferencia y en sus compromisos contractuales.',
  Retention: 'Conservación',
  'Browser storage remains until you clear it or replace it through normal gameplay. Server-side gameplay records and abuse-monitoring data are retained for product operations, debugging, and aggregate analytics, then reviewed as the product matures. Retention windows may change if the infrastructure or compliance posture changes.':
    'El almacenamiento del navegador permanece hasta que lo borres o lo sustituyas mediante el uso normal del juego. Los registros de la partida del lado del servidor y los datos de control de abusos se conservan para operaciones del producto, depuración y analítica agregada, y después se revisan a medida que el producto madura. Los plazos de conservación pueden cambiar si cambia la infraestructura o la postura de cumplimiento.',
  'Sales, sharing, and advertising': 'Venta, cesión y publicidad',
  'AtlasGuess does not sell personal data and does not use targeted advertising in the MVP. If that changes, this page and any required opt-out mechanisms will be updated before launch of those features.':
    'AtlasGuess no vende datos personales ni utiliza publicidad dirigida en el MVP. Si eso cambia, esta página y cualquier mecanismo obligatorio de exclusión se actualizarán antes del lanzamiento de esas funciones.',
  'Your rights': 'Tus derechos',
  'Depending on your location, you may have rights to request access, deletion, objection, or more information about how your data is used. Because AtlasGuess does not use accounts, some requests can only be handled to the extent the service can reliably identify the relevant browser-level record. Requests can be sent to':
    'Según tu ubicación, puedes tener derecho a solicitar acceso, supresión, oposición o más información sobre cómo se usan tus datos. Como AtlasGuess no utiliza cuentas, algunas solicitudes solo pueden atenderse en la medida en que el servicio pueda identificar de forma fiable el registro correspondiente a nivel de navegador. Las solicitudes pueden enviarse a',
  'Terms of Use': 'Términos de uso',
  'Legal and Contact': 'Legal y contacto',
  'Privacy | AtlasGuess': 'Privacidad | AtlasGuess',
  'Terms | AtlasGuess': 'Términos | AtlasGuess',
  'Legal | AtlasGuess': 'Legal | AtlasGuess',
  'This page explains what AtlasGuess stores, what it sends to the server, and how the MVP handles privacy requests. The goal is to keep data collection minimal while still running one daily guess per player.':
    'Esta página explica qué almacena AtlasGuess, qué envía al servidor y cómo gestiona el MVP las solicitudes relacionadas con la privacidad. El objetivo es mantener la recopilación de datos al mínimo sin dejar de ofrecer un intento diario por jugador.',
  Legal: 'Legal',
  Privacy: 'Privacidad',
  Terms: 'Términos',
  Play: 'Jugar',
  Map: 'Mapa',
  Language: 'Idioma',
  'Daily Geography Game': 'Juego diario de geografía',
  "Today's Question": 'Pregunta de hoy',
  'Where is {{country}}?': '¿Dónde está {{country}}?',
  "Today's round is unavailable": 'La ronda de hoy no está disponible',
  'Your guess is locked. Come back after your next local midnight reset.':
    'Tu intento está bloqueado. Vuelve después del próximo reinicio local de medianoche.',
  'Place one pin on the map, then lock in your only guess for today.':
    'Coloca un marcador en el mapa y confirma tu único intento de hoy.',
  'AtlasGuess can remember optional settings like language on this device. Core gameplay storage stays separate and still works either way.':
    'AtlasGuess puede recordar ajustes opcionales como el idioma en este dispositivo. El almacenamiento esencial del juego se mantiene separado y funciona de cualquier forma.',
  'Use the map to place one point for the capital.':
    'Usa el mapa para colocar un punto para la capital.',
  Preferences: 'Preferencias',
  'Yes, remember preferences': 'Sí, recordar preferencias',
  'No, session only': 'No, solo sesión',
  'No pin placed yet': 'Todavía no se ha colocado ningún marcador',
  'Lock my guess': 'Confirmar intento',
  'Clear pin': 'Borrar marcador',
  'Loading map...': 'Cargando mapa...',
  'Site footer': 'Pie del sitio',
  'Terms of use for the AtlasGuess daily geography game.':
    'Términos de uso del juego diario de geografía AtlasGuess.',
  'These terms describe the basic rules for using AtlasGuess. They are written for the current MVP: one daily geography game, no account system, and no paid features.':
    'Estos términos describen las reglas básicas para usar AtlasGuess. Están escritos para el MVP actual: un juego diario de geografía, sin sistema de cuentas y sin funciones de pago.',
  'Using the service': 'Uso del servicio',
  'AtlasGuess is a daily geography game. You may use the service for personal, non-commercial play, subject to these terms and any reasonable product limits applied to keep the game fair and available.':
    'AtlasGuess es un juego diario de geografía. Puedes usar el servicio para jugar de forma personal y no comercial, sujeto a estos términos y a cualquier límite razonable del producto aplicado para mantener el juego justo y disponible.',
  'Daily gameplay rules': 'Reglas diarias del juego',
  'AtlasGuess is built around one primary country guess per day key and client identifier. Once a daily result is submitted, it is locked for that day. Follow-up bonus rounds, if offered, do not change the main daily result.':
    'AtlasGuess se basa en un intento principal de país por clave del día e identificador de cliente. Una vez que se envía el resultado diario, queda bloqueado para ese día. Las rondas extra posteriores, si se ofrecen, no cambian el resultado diario principal.',
  'Fair use and abuse restrictions': 'Uso justo y restricciones contra abusos',
  'You may not use bots, scraping, automation, reverse-engineered request flows, or other abusive methods to interfere with gameplay, bypass one-guess-per-day limits, harm the service, or distort product analytics. AtlasGuess may limit, reject, or block abusive traffic to protect the game and its infrastructure.':
    'No puedes usar bots, scraping, automatización, flujos de solicitudes obtenidos mediante ingeniería inversa ni otros métodos abusivos para interferir en el juego, eludir el límite de un intento por día, dañar el servicio o distorsionar la analítica del producto. AtlasGuess puede limitar, rechazar o bloquear tráfico abusivo para proteger el juego y su infraestructura.',
  'Intellectual property': 'Propiedad intelectual',
  'The AtlasGuess product, branding, interface, and original game logic are owned by the operator or its licensors. Open-source software, map tiles, and geographic datasets remain subject to their own licenses and attribution requirements.':
    'El producto AtlasGuess, la marca, la interfaz y la lógica original del juego pertenecen al operador o a sus licenciantes. El software de código abierto, las teselas del mapa y los conjuntos de datos geográficos siguen sujetos a sus propias licencias y requisitos de atribución.',
  'Availability and disclaimers': 'Disponibilidad y exenciones',
  'AtlasGuess is provided on an as-is and as-available basis. The service may change, be interrupted, or be withdrawn without notice. The operator does not guarantee uninterrupted availability, bug-free operation, or permanent preservation of gameplay history.':
    'AtlasGuess se ofrece tal cual y según disponibilidad. El servicio puede cambiar, interrumpirse o retirarse sin previo aviso. El operador no garantiza disponibilidad ininterrumpida, funcionamiento sin errores ni preservación permanente del historial de juego.',
  Liability: 'Responsabilidad',
  'To the extent permitted by law, the operator is not liable for indirect or consequential damages arising from use of the service. Nothing in these terms excludes liability that cannot be excluded under applicable law.':
    'En la medida en que lo permita la ley, el operador no es responsable de daños indirectos o consecuentes derivados del uso del servicio. Nada de estos términos excluye una responsabilidad que no pueda excluirse conforme a la ley aplicable.',
  'Operator details, contact information, and attribution notes for AtlasGuess.':
    'Datos del operador, información de contacto y notas de atribución de AtlasGuess.',
  'stable browser identifier generated on first visit':
    'identificador estable del navegador generado en la primera visita',
  'records whether this device has enabled optional remembered preferences':
    'registra si este dispositivo ha activado las preferencias opcionales recordadas',
  'current-day country guess state and result restore data':
    'estado del intento al país del día actual y datos de restauración del resultado',
  'current-day draft answers for bonus challenges':
    'borradores de respuestas del día actual para los desafíos extra',
  'This page collects the operator contact path and the main source attributions used by the AtlasGuess MVP.':
    'Esta página reúne la vía de contacto del operador y las principales atribuciones de fuentes utilizadas por el MVP de AtlasGuess.',
  Operator: 'Operador',
  Region: 'Región',
  Contact: 'Contacto',
  'Privacy and support requests': 'Solicitudes de privacidad y soporte',
  'Use the contact address above for privacy requests, accessibility issues, abuse reports, or support questions related to the current MVP. Because AtlasGuess does not use accounts, requests should include as much detail as possible about the browser or day involved.':
    'Usa la dirección de contacto indicada arriba para solicitudes de privacidad, problemas de accesibilidad, denuncias de abuso o preguntas de soporte relacionadas con el MVP actual. Como AtlasGuess no utiliza cuentas, las solicitudes deben incluir la mayor cantidad posible de detalles sobre el navegador o el día en cuestión.',
  Attribution: 'Atribución',
  'AtlasGuess uses Leaflet in map mode with tiles attributed to OpenStreetMap contributors and CARTO. Country boundary geometry is derived from Natural Earth Admin 0 data. Additional open-source libraries are credited through the project source and package metadata.':
    'AtlasGuess usa Leaflet en el modo mapa con teselas atribuidas a los colaboradores de OpenStreetMap y a CARTO. La geometría de las fronteras de los países se deriva de los datos Natural Earth Admin 0. Las bibliotecas adicionales de código abierto se acreditan en el código fuente del proyecto y en los metadatos de los paquetes.',
  'AtlasGuess is designed to run with minimal data. The game uses local browser storage for a stable client identifier and optional language preference, and it stores gameplay results server-side so one daily guess can be enforced.':
    'AtlasGuess está diseñado para funcionar con datos mínimos. El juego usa almacenamiento local del navegador para un identificador estable del cliente y una preferencia opcional de idioma, y guarda resultados de juego en el servidor para poder imponer un intento por día.',
  'All four results': 'Los cuatro resultados',
  'Choose one flag, then submit.':
    'Elige una bandera y envíala.',
  'Continue to Capital': 'Continuar a Capital',
  'Continue to Flag': 'Continuar a Bandera',
  'Continue to Place It': 'Continuar a Ubicar',
  'Correct flag': 'Bandera correcta',
  'Correct. You picked the right flag.':
    'Correcto. Elegiste la bandera correcta.',
  Flag: 'Bandera',
  'Flag challenge': 'Desafío de banderas',
  'Which flag belongs to {{country}}?': '¿Qué bandera pertenece a {{country}}?',
  'Your selection': 'Tu selección',
  'View results': 'Ver resultados',
  'Switch to light mode': 'Cambiar al modo claro',
  'Switch to dark mode': 'Cambiar al modo oscuro',
} satisfies Record<string, string>

export default es
