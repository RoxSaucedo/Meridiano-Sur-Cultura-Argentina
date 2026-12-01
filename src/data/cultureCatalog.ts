import { CultureCategory, CulturalDossier, CultureItem, FederalRoute } from '../types/culture';

export const HERO_IMAGE = {
  src: 'src/assets/images/hero_teatro_colon_1795401973328.jpg',
  alt: 'Sala principal del Teatro Colón de Buenos Aires iluminada por su araña central y palcos de terciopelo carmesí',
  caption: 'Fig. 1 — Sala principal del Teatro Colón en Buenos Aires, emblema lírico y escénico desde 1908.',
};

export const CATEGORY_META: Record<
  CultureCategory,
  { label: string; singular: string; codePrefix: string; shortDesc: string }
> = {
  libros: {
    label: 'Libros',
    singular: 'Literatura',
    codePrefix: 'LIB',
    shortDesc: 'Narrativa, cuento fantástico, crónica y poesía rioplatense.',
  },
  cine: {
    label: 'Cine',
    singular: 'Cine Nacional',
    codePrefix: 'CIN',
    shortDesc: 'Clásicos modernos, Nuevo Cine Argentino y estrenos premiados.',
  },
  teatro: {
    label: 'Teatro',
    singular: 'Escena Teatral',
    codePrefix: 'TEA',
    shortDesc: 'Circuito independiente, Avenida Corrientes y salas oficiales.',
  },
  musica: {
    label: 'Música',
    singular: 'Música y Discos',
    codePrefix: 'MUS',
    shortDesc: 'Tango contemporáneo, rock nacional y folclore de raíz.',
  },
  espacios: {
    label: 'Arte y Espacios',
    singular: 'Museos y Librerías',
    codePrefix: 'ESP',
    shortDesc: 'Arquitectura cultural, artes visuales y cafés notables.',
  },
  eventos: {
    label: 'Eventos y Ciclos',
    singular: 'Eventos y Ciclos',
    codePrefix: 'EVE',
    shortDesc: 'Ferias del libro, festivales de cine, peñas y ciclos culturales.',
  },
};

export const ARGENTINE_PROVINCES: string[] = [
  'CABA',
  'Buenos Aires',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
];

export const CULTURAL_DOSSIERS: CulturalDossier[] = [
  {
    id: 'dossier-libros',
    figureLabel: 'Fig. 2',
    kicker: 'Archivo Literario · Buenos Aires',
    title: 'La biblioteca infinita: de Borges al nuevo gótico rioplatense',
    deck: 'Un recorrido por las librerías de la calle Corrientes y los relatos que redefinieron la imaginación en lengua española.',
    category: 'libros',
    image: 'src/assets/images/libros_ateneo_editorial_1795401974357.jpg',
    imageAlt: 'Pila de ediciones clásicas de literatura argentina bajo una lámpara de bronce en una librería porteña',
    caption: 'Fig. 2 — Mesa de lectura con primeras ediciones y narrativa argentina contemporánea.',
    featuredItemId: 'lib-ficciones',
  },
  {
    id: 'dossier-cine',
    figureLabel: 'Fig. 3',
    kicker: 'Cinemateca Austral · Salas de Arte',
    title: 'Luces sobre el adoquín: poética y pulso del cine argentino',
    deck: 'Del suspenso urbano de Bielinsky a las atmósferas sensoriales de Lucrecia Martel en el norte argentino.',
    category: 'cine',
    image: 'src/assets/images/cine_nuevo_argentino_1795401973546.jpg',
    imageAlt: 'Calle adoquinada nocturna en Buenos Aires con reflejos de lluvia frente a la marquesina del Cine Gaumont',
    caption: 'Fig. 3 — Marquesina del Cine Gaumont frente a la Plaza del Congreso, refugio del cine nacional.',
    featuredItemId: 'cin-la-cienaga',
  },
  {
    id: 'dossier-teatro',
    figureLabel: 'Fig. 4',
    kicker: 'Cartelera Viva · Circuito Off y Corrientes',
    title: 'Una silla y un foco: la potencia del teatro independiente',
    deck: 'Salas recuperadas en Boedo, Abasto y Villa Crespo donde la dramaturgia argentina dialoga cara a cara con el público.',
    category: 'teatro',
    image: 'src/assets/images/teatro_corrientes_escena_1795401974069.jpg',
    imageAlt: 'Escenario íntimo de teatro independiente con una silla de madera bajo un cenital cálido y telón oscuro',
    caption: 'Fig. 4 — Escenario de cámara del circuito teatral independiente en el barrio de Boedo.',
    featuredItemId: 'tea-coleman',
  },
  {
    id: 'dossier-espacios',
    figureLabel: 'Fig. 5',
    kicker: 'Patrimonio y Vanguardia · Palermo & La Boca',
    title: 'Formas geométricas y hormigón: museos frente al Río de la Plata',
    deck: 'Colecciones de arte concreto, vanguardias latinoamericanas y arquitectura contemporánea abierta a la ciudad.',
    category: 'espacios',
    image: 'src/assets/images/cultura_malba_arte_1795401972827.jpg',
    imageAlt: 'Galería minimalista de museo argentino con paredes de hormigón visto y pinturas geométricas modernistas',
    caption: 'Fig. 5 — Sala de arte latinoamericano y geometría rioplatense bajo luz cenital.',
    featuredItemId: 'esp-malba',
  },
];

export const INITIAL_CATALOG: CultureItem[] = [
  // LIBROS
  {
    id: 'lib-ficciones',
    accessionCode: 'AR-LIB-001',
    title: 'Ficciones',
    creator: 'Jorge Luis Borges',
    year: 1944,
    category: 'libros',
    era: 'clasicos',
    genre: 'Cuento fantástico y metafísico',
    location: 'Buenos Aires',
    province: 'CABA',
    summary: 'Diecisiete relatos breves que condensan laberintos, bibliotecas infinitas y paradojas del tiempo en una prosa exacta.',
    editorialEssay:
      'Publicado originalmente en 1944 por Editorial Sur, Ficciones transformó la literatura del siglo XX sin recurrir a grandes extensiones. Cada relato —desde "Tlön, Uqbar, Orbis Tertius" hasta "La biblioteca de Babel" y "El Sur"— opera como una máquina de precisión filosófica y emoción contenida, arraigada tanto en la erudición universal como en las orillas porteñas.',
    whereToExperience: 'Disponible en librerías independientes de Av. Corrientes, Eterna Cadencia y El Ateneo Grand Splendid.',
    pullQuote: 'El universo (que otros llaman la Biblioteca) se compone de un número indefinido, y tal vez infinito, de galerías hexagonales.',
    quoteAttribution: 'Jorge Luis Borges, La biblioteca de Babel',
    image: 'src/assets/images/libros_ateneo_editorial_1795401974357.jpg',
    imageAlt: 'Edición clásica de Ficciones junto a obras esenciales de la literatura argentina',
  },
  {
    id: 'lib-rayuela',
    accessionCode: 'AR-LIB-002',
    title: 'Rayuela',
    creator: 'Julio Cortázar',
    year: 1963,
    category: 'libros',
    era: 'clasicos',
    genre: 'Novela experimental',
    location: 'Buenos Aires · París',
    province: 'CABA',
    summary: 'Una novela abierta con tablero de dirección que alterna el jazz nocturno de París con la melancolía cotidiana de Buenos Aires.',
    editorialEssay:
      'Más que una historia lineal sobre Horacio Oliveira y La Maga, Rayuela es un manifiesto lúdico sobre cómo leer y habitar el lenguaje. Su segunda mitad, "Del lado de acá", ofrece una de las radiografías más tiernas e irónicas de la amistad, el mate y los patios porteños en la década del cincuenta.',
    whereToExperience: 'Ediciones conmemorativas de Alfaguara y Cátedra en cualquier librería del país.',
    pullQuote: 'Andábamos sin buscarnos pero sabiendo que andábamos para encontrarnos.',
    quoteAttribution: 'Julio Cortázar, Rayuela',
  },
  {
    id: 'lib-las-cosas-que-perdimos',
    accessionCode: 'AR-LIB-003',
    title: 'Las cosas que perdimos en el fuego',
    creator: 'Mariana Enríquez',
    year: 2016,
    category: 'libros',
    era: 'contemporaneo',
    genre: 'Gótico urbano y cuento',
    location: 'Constitución · Conurbano · Norte argentino',
    province: 'Buenos Aires',
    summary: 'Doce cuentos perturbadores donde el terror contemporáneo brota de la memoria política, los barrios olvidados y los mitos populares.',
    editorialEssay:
      'Enríquez logra que el género de terror hable con acento argentino sin artificios. Sus historias transcurren en estaciones de subte, casonas del sur porteño y rutas del Litoral, cruzando lo sobrenatural con la tensión social y el legado de la música rock.',
    whereToExperience: 'Editorial Anagrama; audiolibros y clubes de lectura en Buenos Aires, Córdoba y Rosario.',
    pullQuote: 'Las chicas están en el fuego, pensó, pero ellas no se queman: ellas iluminan.',
    quoteAttribution: 'Mariana Enríquez',
  },
  {
    id: 'lib-distancia-de-rescate',
    accessionCode: 'AR-LIB-004',
    title: 'Distancia de rescate',
    creator: 'Samanta Schweblin',
    year: 2014,
    category: 'libros',
    era: 'contemporaneo',
    genre: 'Novela breve · Tensión psicológica',
    location: 'Pampa húmeda',
    province: 'Provincia de Buenos Aires',
    summary: 'Un diálogo febril y urgente en la llanura rural argentina sobre la maternidad, el miedo invisible y la fragilidad ecológica.',
    editorialEssay:
      'Escrita con una economía verbal asombrosa, Distancia de rescate sumerge al lector en una conversación que avanza como un péndulo inexorable. Finalista del Premio Booker Internacional, es una pieza clave de la narrativa argentina del siglo XXI.',
    whereToExperience: 'Penguin Random House; recomendada lectura en una sola tarde.',
  },
  {
    id: 'lib-operacion-masacre',
    accessionCode: 'AR-LIB-005',
    title: 'Operación Masacre',
    creator: 'Rodolfo Walsh',
    year: 1957,
    category: 'libros',
    era: 'clasicos',
    genre: 'Crónica periodística · No ficción',
    location: 'José León Suárez · Florida',
    province: 'Provincia de Buenos Aires',
    summary: 'La obra fundacional del periodismo narrativo mundial: investigación rigurosa y pulso literario sobre los fusilamientos de 1956.',
    editorialEssay:
      'Casi una década antes de A sangre fría, Rodolfo Walsh demostró que la investigación de archivo y el testimonio oral podían estructurarse con la tensión de una novela policial. Un libro indispensable para comprender la historia y el periodismo argentino.',
    whereToExperience: 'Ediciones de la Flor; archivo histórico disponible en bibliotecas públicas.',
    pullQuote: 'Hay un fusilado que vive.',
    quoteAttribution: 'Rodolfo Walsh, prólogo de Operación Masacre',
  },
  {
    id: 'lib-los-pichiciegos',
    accessionCode: 'AR-LIB-006',
    title: 'Los pichiciegos',
    creator: 'Rodolfo Fogwill',
    year: 1983,
    category: 'libros',
    era: 'clasicos',
    genre: 'Novela contemporánea',
    location: 'Islas Malvinas · Buenos Aires',
    province: 'Tierra del Fuego / Nacional',
    summary: 'Escrita en tiempo real durante la guerra de 1982, narra la supervivencia subterránea de un grupo de soldados con cruda lucidez.',
    editorialEssay:
      'Alejada de cualquier solemnidad retórica, la novela de Fogwill retrata la picaresca, el frío y la economía de trueque bajo la nieve austral. Es considerada una de las cumbres más originales de la literatura argentina de posguerra.',
    whereToExperience: 'Editorial Blatt & Ríos / Interzona.',
  },

  // CINE
  {
    id: 'cin-nueve-reinas',
    accessionCode: 'AR-CIN-001',
    title: 'Nueve Reinas',
    creator: 'Fabián Bielinsky',
    year: 2000,
    category: 'cine',
    era: 'imperdibles',
    genre: 'Thriller policial y picaresca urbana',
    location: 'Microcentro y Retiro',
    province: 'CABA',
    summary: 'Dos estafadores improvisan un golpe maestro alrededor de una plancha de estampillas falsificadas durante veinticuatro horas en Buenos Aires.',
    editorialEssay:
      'Con actuaciones inolvidables de Ricardo Darín y Gastón Pauls, Bielinsky construyó un mecanismo narrativo sin fisuras que retrata con agudeza la desconfianza y la crisis económica de fin de siglo en la ciudad.',
    whereToExperience: 'Cine Gaumont (Av. Rivadavia 1635, ciclos de cine clásico), Museo del Cine Pablo Ducrós Hicken y plataformas de streaming.',
    pullQuote: 'Putos no faltan, lo que faltan son financistas.',
    quoteAttribution: 'Marcos (Ricardo Darín) en Nueve Reinas',
    accessibility: {
      wheelchairAccess: 'parcial',
      cudAccepted: 'si',
      includesCompanion: 'segun_cud',
      details:
        'En el Cine Gaumont (Espacio INCAA), la Sala Leonardo Favio ubicada en planta baja cuenta con ingreso accesible desde vereda; el acceso a salas de pisos superiores por ascensor requiere verificación previa.',
      cudInstructions:
        'Presentar CUD vigente y DNI en la boletería del Cine Gaumont al retirar la localidad para la función deseada; sujeto a capacidad de sala.',
      verificationNote:
        'Confirmar previamente en boletería en qué sala se proyecta el ciclo y el funcionamiento del ascensor/sanitario adaptado.',
    },
  },
  {
    id: 'cin-la-cienaga',
    accessionCode: 'AR-CIN-002',
    title: 'La ciénaga',
    creator: 'Lucrecia Martel',
    year: 2001,
    category: 'cine',
    era: 'imperdibles',
    genre: 'Drama autoral · Nuevo Cine Argentino',
    location: 'La Ciénaga y Salta',
    province: 'Salta',
    summary: 'El verano húmedo e inmóvil en una finca salteña expone la decadencia de dos familias unidas por la indolencia y el calor.',
    editorialEssay:
      'Ópera prima que abrió las puertas del mundo al Nuevo Cine Argentino. Martel privilegia el diseño sonoro —el hielo en los vasos, los truenos lejanos, las voces fuera de campo— para construir una experiencia sensorial única.',
    whereToExperience: 'Ciclos de cine de autor en MALBA Cine, Cineclub Municipal Hugo del Carril (Córdoba) y CINE.AR.',
    image: 'src/assets/images/cine_nuevo_argentino_1795401973546.jpg',
    imageAlt: 'Escena nocturna frente a sala de cine nacional en Buenos Aires',
  },
  {
    id: 'cin-secreto-de-sus-ojos',
    accessionCode: 'AR-CIN-003',
    title: 'El secreto de sus ojos',
    creator: 'Juan José Campanella',
    year: 2009,
    category: 'cine',
    era: 'imperdibles',
    genre: 'Drama judicial y romance',
    location: 'Tribunales · Parque Patricios',
    province: 'CABA',
    summary: 'Un empleado judicial retirado decide escribir una novela sobre un crimen sin resolver de 1974 que marcó su vida y un amor contenido.',
    editorialEssay:
      'Ganadora del Oscar a Mejor Película Extranjera, combina el rigor clásico del cine de género con una emotividad profundamente porteña. Su plano secuencia en el estadio de Huracán ya forma parte de la historia visual del continente.',
    whereToExperience: 'Disponible en catálogo nacional CINE.AR y proyecciones especiales en salas históricas.',
    pullQuote: 'El tipo puede cambiar de todo: de cara, de casa, de familia, de novia... pero hay una cosa que no puede cambiar: no puede cambiar de pasión.',
    quoteAttribution: 'Pablo Sandoval (Guillermo Francella)',
  },
  {
    id: 'cin-relatos-salvajes',
    accessionCode: 'AR-CIN-004',
    title: 'Relatos salvajes',
    creator: 'Damián Szifron',
    year: 2014,
    category: 'cine',
    era: 'contemporaneo',
    genre: 'Comedia negra y antología',
    location: 'Buenos Aires · Cafayate · Rutas nacionales',
    province: 'Nacional',
    summary: 'Seis historias independientes sobre personajes comunes empujados al límite por la burocracia, la impunidad o la furia cotidiana.',
    editorialEssay:
      'Ritmo frenético, humor ácido y precisión escénica convierten a Relatos salvajes en el mayor fenómeno contemporáneo del cine argentino. Desde el duelo en la ruta salteña hasta la fiesta de casamiento final, es una catarsis colectiva.',
    whereToExperience: 'Plataformas digitales y ciclos de verano al aire libre.',
  },
  {
    id: 'cin-zama',
    accessionCode: 'AR-CIN-005',
    title: 'Zama',
    creator: 'Lucrecia Martel',
    year: 2017,
    category: 'cine',
    era: 'contemporaneo',
    genre: 'Ficción histórica experimental',
    location: 'Litoral y Chaco',
    province: 'Formosa · Corrientes · Buenos Aires',
    summary: 'Adaptación libre de la novela de Antonio Di Benedetto sobre un funcionario colonial varado en espera de un traslado que nunca llega.',
    editorialEssay:
      'Filmada entre Formosa, Corrientes y Buenos Aires, Zama reinventa el cine histórico con colores saturados, humor absurdo y una mirada descolonizada sobre el paisaje americano.',
    whereToExperience: 'MUBI, CINE.AR y cinematecas universitarias.',
  },
  {
    id: 'cin-argentina-1985',
    accessionCode: 'AR-CIN-006',
    title: 'Argentina, 1985',
    creator: 'Santiago Mitre',
    year: 2022,
    category: 'cine',
    era: 'contemporaneo',
    genre: 'Drama histórico y judicial',
    location: 'Palacio de Tribunales',
    province: 'CABA',
    summary: 'La gesta cívica del fiscal Julio Strassera y un equipo de jóvenes abogados al llevar adelante el Juicio a las Juntas Militares.',
    editorialEssay:
      'Narrada con pulso de thriller político y respeto documental por los testimonios reales, la película logró tender un puente generacional sobre el valor democrático de la justicia civil.',
    whereToExperience: 'Salas culturales y plataformas de streaming.',
  },

  // TEATRO
  {
    id: 'tea-coleman',
    accessionCode: 'AR-TEA-001',
    title: 'La omisión de la familia Coleman',
    creator: 'Claudio Tolcachir · Timbre 4',
    year: 2005,
    category: 'teatro',
    era: 'contemporaneo',
    genre: 'Teatro independiente contemporáneo',
    location: 'Boedo · Pasaje México',
    province: 'CABA',
    summary: 'Una familia caótica convive al borde del colapso en una casa mínima donde la ternura y la violencia cotidiana se confunden.',
    editorialEssay:
      'Estrenada en el living de una casa de Boedo convertida en sala teatral, esta obra se convirtió en un fenómeno internacional con más de veinte años en cartel. Resume mejor que ninguna otra el vigor inventivo del teatro off porteño.',
    whereToExperience: 'Teatro Timbre 4 (México 3554, Boedo, Buenos Aires).',
    image: 'src/assets/images/teatro_corrientes_escena_1795401974069.jpg',
    imageAlt: 'Escenario del circuito independiente porteño bajo luz cenital cálida',
    accessibility: {
      wheelchairAccess: 'parcial',
      cudAccepted: 'con_reserva',
      includesCompanion: 'segun_cud',
      details:
        'Sala independiente instalada en una casona reciclada de Boedo con dos espacios (Sala Boedo y Sala México); existen sectores con desniveles y pasillos estrechos según la sala asignada.',
      cudInstructions:
        'Contactar con anticipación a la boletería de Timbre 4 antes de asistir para consultar cupo CUD disponible y coordinar ubicación accesible en sala.',
      verificationNote:
        'A confirmar con el espacio antes de comprar entradas: validar en qué sala se realiza la función y las condiciones de ingreso para silla de ruedas.',
    },
  },
  {
    id: 'tea-esperando-carroza',
    accessionCode: 'AR-TEA-002',
    title: 'Esperando la carroza',
    creator: 'Jacobo Langsner',
    year: 1962,
    category: 'teatro',
    era: 'clasicos',
    genre: 'Grotesco criollo',
    location: 'Circuito oficial y nacional',
    province: 'CABA · Nacional',
    summary: 'La desaparición de Mamá Cora desata un torbellino de hipocresía familiar, enredos y humor feroz en un almuerzo de domingo.',
    editorialEssay:
      'Antes de su inmortal versión cinematográfica de 1985, la pieza teatral de Langsner consolidó la tradición del grotesco rioplatense contemporáneo: reírse de nuestras miserias domésticas con una crueldad entrañable.',
    whereToExperience: 'Repuesta periódicamente en el Teatro Nacional Cervantes (Libertad 815, CABA) y salas provinciales.',
    pullQuote: '¡Tres empanadas que le sobraron de ayer para dos personas!',
    quoteAttribution: 'Antonio Musicardi',
    accessibility: {
      wheelchairAccess: 'parcial',
      cudAccepted: 'con_reserva',
      includesCompanion: 'segun_cud',
      details:
        'El Teatro Nacional Cervantes (edificio histórico de 1921) cuenta con ingreso adaptado, ascensor hacia platea de la sala María Guerrero y sanitarios accesibles; palcos altos conservan escaleras.',
      cudInstructions:
        'Las localidades gratuitas para personas con CUD en el Teatro Nacional Cervantes se reservan con anticipación a través de su boletería oficial o canales habilitados presentando CUD y DNI.',
      verificationNote:
        'Confirmar sala vigente de la programación y disponibilidad de cupos accesibles directamente con la boletería del teatro.',
    },
  },
  {
    id: 'tea-teatro-colon',
    accessionCode: 'AR-TEA-003',
    title: 'Temporada Lírica y Ballet del Teatro Colón',
    creator: 'Teatro Colón de Buenos Aires',
    year: 1908,
    yearLabel: '1908–Actualidad',
    category: 'teatro',
    era: 'imperdibles',
    genre: 'Ópera, ballet y música sinfónica',
    location: 'Cerrito 628 · San Nicolás',
    province: 'CABA',
    summary: 'Uno de los coliseos con mejor acústica del mundo, con talleres propios de escenografía, vestuario y cuerpos estables de excelencia.',
    editorialEssay:
      'Visitar el Teatro Colón —ya sea para una función de ópera, un concierto de la Filarmónica de Buenos Aires o una visita guiada diurna— es asomarse al corazón arquitectónico y musical de Sudamérica.',
    whereToExperience: 'Entradas anticipadas y localidades accesibles de pie ("paraíso") en teatrocolon.org.ar y boletería de Tucumán 1171.',
    image: 'src/assets/images/hero_teatro_colon_1795401973328.jpg',
    imageAlt: 'Interior dorado y palcos de terciopelo del Teatro Colón de Buenos Aires',
    accessibility: {
      wheelchairAccess: 'total',
      cudAccepted: 'con_reserva',
      includesCompanion: 'segun_cud',
      details:
        'Acceso adaptado con rampa y ascensores hacia la sala principal y espacios públicos, sanitarios adaptados y ubicaciones específicas reservadas para personas usuarias de silla de ruedas.',
      cudInstructions:
        'Tramitar el cupo gratuito con anticipación mediante el formulario web oficial de Entradas CUD del Teatro Colón o en boletería (Tucumán 1171) con CUD vigente y DNI.',
      verificationNote:
        'Los cupos CUD por función y visita guiada son limitados; confirmar puerta de acceso asistido y disponibilidad de ubicaciones al reservar.',
    },
  },
  {
    id: 'tea-el-amateur',
    accessionCode: 'AR-TEA-004',
    title: 'El amateur',
    creator: 'Mauricio Dayub',
    year: 1997,
    category: 'teatro',
    era: 'imperdibles',
    genre: 'Drama poético de sala',
    location: 'Chacarita · Gira federal',
    province: 'CABA · Santa Fe',
    summary: 'Un ciclista obsesivo de pueblo busca batir un récord imposible mientras descubre el verdadero valor de la amistad.',
    editorialEssay:
      'Con estructura despojada y enorme humanidad, El amateur demuestra cómo el teatro argentino logra convertir una anécdota de provincia en una metáfora universal sobre los sueños tenaces.',
    whereToExperience: 'Chacarerean Teatre (Nicaragua 5565, Palermo) y giras regulares por teatros del interior.',
    accessibility: {
      wheelchairAccess: 'no_verificado',
      cudAccepted: 'con_reserva',
      includesCompanion: 'segun_cud',
      details:
        'La obra rota entre Chacarerean Teatre y teatros provinciales; la presencia de rampas, desniveles o baños adaptados varía según la sala de programación.',
      cudInstructions:
        'Consultar en la boletería de la sala donde se presente la función con 48 a 72 horas de anticipación, indicando requerimiento de ubicación accesible y CUD.',
      verificationNote:
        'A confirmar con el espacio de la fecha elegida antes de adquirir entradas.',
    },
  },
  {
    id: 'tea-petroleo',
    accessionCode: 'AR-TEA-005',
    title: 'Petróleo',
    creator: 'Grupo Piel de Lava & Laura Fernández',
    year: 2018,
    category: 'teatro',
    era: 'contemporaneo',
    genre: 'Comedia dramática y teatro físico',
    location: 'Teatro Sarmiento · Teatro Metropolitan',
    province: 'CABA',
    summary: 'Cuatro actrices interpretan a operarios petroleros en un campamento patagónico, tensando el humor y los códigos de género.',
    editorialEssay:
      'Nacida en el Complejo Teatral de Buenos Aires, la obra se convirtió en un hito de taquilla y crítica al unir el rigor del teatro experimental con una comedia popular de enorme inteligencia escénica.',
    whereToExperience: 'Funciones especiales en Av. Corrientes (Teatro Metropolitan) y festivales teatrales de Córdoba y Rosario.',
    accessibility: {
      wheelchairAccess: 'parcial',
      cudAccepted: 'con_reserva',
      includesCompanion: 'segun_cud',
      details:
        'En el Complejo Teatral de Buenos Aires (CTBA) y salas principales de Av. Corrientes como Metropolitan existen accesos en platea baja y sanitarios adaptados, sujetos a cada sala.',
      cudInstructions:
        'Solicitar el cupo CUD con anticipación en la boletería o plataforma habilitada por la sala vigente en cartelera presentando CUD y DNI.',
      verificationNote:
        'Confirmar sala actual en cartelera, disponibilidad del cupo CUD y ubicación reservada en platea.',
    },
  },

  // MÚSICA
  {
    id: 'mus-piazzolla',
    accessionCode: 'AR-MUS-001',
    title: 'Libertango & Las cuatro estaciones porteñas',
    creator: 'Astor Piazzolla',
    year: 1974,
    category: 'musica',
    era: 'clasicos',
    genre: 'Nuevo Tango · Música de cámara',
    location: 'Mar del Plata · Buenos Aires',
    province: 'Buenos Aires',
    summary: 'La revolución armónica y rítmica que sacó al tango de la pista tradicional para llevarlo a las salas de concierto del mundo.',
    editorialEssay:
      'Piazzolla incorporó el contrapunto barroco, el nervio del jazz y la electricidad urbana sin perder jamás la melancolía del bandoneón. Escuchar sus conciertos en vivo con el Quinteto Astor Piazzolla o en el Konex sigue siendo una experiencia eléctrica.',
    whereToExperience: 'Fundación Piazzolla, Café de los Angelitos y conciertos de cámara en Palacio Libertad (ex CCK, Sarmiento 151).',
    pullQuote: 'Mi música no es tango, es música contemporánea de Buenos Aires.',
    quoteAttribution: 'Astor Piazzolla',
    accessibility: {
      wheelchairAccess: 'total',
      cudAccepted: 'si',
      includesCompanion: 'segun_cud',
      details:
        'El Palacio Libertad (Sarmiento 151, CABA) cuenta con rampas de ingreso, ascensores amplios a todos los auditorios y salas de exhibición, y sanitarios adaptados.',
      cudInstructions:
        'Las actividades y conciertos en el Palacio Libertad son gratuitos; para conciertos con reserva de entrada, solicitar ingreso accesible/prioritario con CUD en los canales oficiales del centro.',
      verificationNote:
        'En otras sedes mencionadas (como tanguerías comerciales), confirmar accesibilidad y cupo CUD directamente en boletería.',
    },
  },
  {
    id: 'mus-clics-modernos',
    accessionCode: 'AR-MUS-002',
    title: 'Clics modernos',
    creator: 'Charly García',
    year: 1983,
    category: 'musica',
    era: 'clasicos',
    genre: 'Rock argentino · New Wave',
    location: 'Buenos Aires · Nueva York',
    province: 'CABA',
    summary: 'El disco que modernizó el sonido del rock en español en pleno retorno democrático de 1983.',
    editorialEssay:
      'Con himnos como "Nos siguen pegando abajo", "No me dejan salir" y "Los dinosaurios", Charly García combinó cajas de ritmo, sintetizadores y una lucidez política desgarradora en treinta y cuatro minutos exactos.',
    whereToExperience: 'Vinilos reeditados en disquerías de Parque Rivadavia y plataformas musicales.',
  },
  {
    id: 'mus-artaud',
    accessionCode: 'AR-MUS-003',
    title: 'Artaud',
    creator: 'Pescado Rabioso (Luis Alberto Spinetta)',
    year: 1973,
    category: 'musica',
    era: 'clasicos',
    genre: 'Rock acústico y poesía',
    location: 'Bajo Belgrano',
    province: 'CABA',
    summary: 'Obra cumbre de la lírica y la guitarra acústica argentina, inspirada en los escritos del poeta Antonin Artaud.',
    editorialEssay:
      'Con una tapa irregular de diseño histórico y canciones como "Todas las hojas son del viento", "Bajan" y "Cantata de puentes amarillos", Spinetta fijó el estándar poético más alto de la música popular argentina.',
    whereToExperience: 'Escucha íntegra recomendada; museo interactivo y homenajes en Parque Los Andes.',
    pullQuote: 'Aunque me fuercen, yo nunca voy a decir que todo tiempo por pasado fue mejor. Mañana es mejor.',
    quoteAttribution: 'Luis Alberto Spinetta, Cantata de puentes amarillos',
  },
  {
    id: 'mus-cantora',
    accessionCode: 'AR-MUS-004',
    title: 'Cantora (Volúmenes 1 y 2)',
    creator: 'Mercedes Sosa',
    year: 2009,
    category: 'musica',
    era: 'imperdibles',
    genre: 'Folclore argentino y canción latinoamericana',
    location: 'San Miguel de Tucumán · Nacional',
    province: 'Tucumán',
    summary: 'El testamento artístico de "La Negra", reuniendo zambas, chacareras y canciones populares junto a voces de todo el continente.',
    editorialEssay:
      'Desde la zamba tucumana hasta los duetos con Spinetta, Charly García y Caetano Veloso, Cantora sintetiza la amplitud espiritual de la música de raíz argentina y su diálogo permanente con la canción urbana.',
    whereToExperience: 'Museo Casa Natal de Mercedes Sosa (Pasaje Calixto del Corro 344, San Miguel de Tucumán) y ediciones discográficas.',
    accessibility: {
      wheelchairAccess: 'no_verificado',
      cudAccepted: 'no_verificado',
      includesCompanion: 'no_verificado',
      details:
        'Al tratarse de una casa histórica en San Miguel de Tucumán, no hay confirmación documental verificada sobre rampas, ancho de puertas ni sanitario adaptado.',
      cudInstructions:
        'Consultar previamente en la recepción o Secretaría de Cultura de Tucumán si el museo aplica gratuidad o acceso asistido con CUD.',
      verificationNote:
        'A confirmar con el espacio antes de planificar la visita presencial.',
    },
  },

  // ARTE Y ESPACIOS
  {
    id: 'esp-malba',
    accessionCode: 'AR-ESP-001',
    title: 'MALBA — Museo de Arte Latinoamericano',
    creator: 'Colección Costantini · Estudio AFT',
    year: 2001,
    category: 'espacios',
    era: 'imperdibles',
    genre: 'Museo de arte moderno y contemporáneo',
    location: 'Av. Figueroa Alcorta 3415 · Palermo',
    province: 'CABA',
    summary: 'Patrimonio imprescindible de arte moderno del siglo XX y XXI, con obras de Antonio Berni, Xul Solar, Frida Kahlo y Tarsila do Amaral.',
    editorialEssay:
      'Además de su colección permanente y exhibiciones temporales de jerarquía internacional, el MALBA aloja una de las mejores salas de cine arte de la ciudad y una librería curada de diseño y teoría estética.',
    whereToExperience: 'Abierto de miércoles a lunes en Palermo; arancel reducido los miércoles.',
    image: 'src/assets/images/cultura_malba_arte_1795401972827.jpg',
    imageAlt: 'Interior arquitectónico de galería con luz natural y obras geométricas modernistas',
    accessibility: {
      wheelchairAccess: 'total',
      cudAccepted: 'si',
      includesCompanion: 'segun_cud',
      details:
        'Edificio sin barreras con ingreso a nivel desde Av. Figueroa Alcorta, ascensores a todos los niveles y salas (incluido subsuelo de cine), sanitarios adaptados y préstamo de sillas de ruedas en recepción.',
      cudInstructions:
        'Presentar CUD vigente (físico o digital en Mi Argentina) y DNI en boletería para el ingreso gratuito a exposiciones. Para funciones de MALBA Cine, retirar entrada con anticipación.',
      verificationNote:
        'Confirmar disponibilidad de cupo en sala de cine o visitas guiadas accesibles en malba.org.ar.',
    },
  },
  {
    id: 'esp-ateneo',
    accessionCode: 'AR-ESP-002',
    title: 'El Ateneo Grand Splendid',
    creator: 'Arquitectura Peró y Torres Armengol',
    year: 1919,
    yearLabel: '1919 / 2000',
    category: 'espacios',
    era: 'imperdibles',
    genre: 'Librería patrimonial en antiguo teatro',
    location: 'Av. Santa Fe 1860 · Recoleta',
    province: 'CABA',
    summary: 'Antiguo cine-teatro de 1919 donde funcionó la histórica radio Splendid y grabó Carlos Gardel, hoy convertido en la librería más célebre del país.',
    editorialEssay:
      'Sus palcos ahora funcionan como gabinetes de lectura y el escenario bajo el telón de terciopelo alberga un café donde leer mientras la cúpula pintada por Nazareno Orlandi domina la sala.',
    whereToExperience: 'Entrada libre todos los días en Recoleta.',
    accessibility: {
      wheelchairAccess: 'parcial',
      cudAccepted: 'no_aplica',
      includesCompanion: 'no_verificado',
      details:
        'La planta baja (salón principal y sector del café sobre el antiguo escenario) es accesible y hay ascensor hacia otros pisos de librería, pero los palcos laterales conservan escalones patrimoniales de 1919.',
      cudInstructions:
        'No aplica CUD para el ingreso porque la librería tiene entrada libre y gratuita todos los días para todo público.',
      verificationNote:
        'Consultar con el personal en planta baja por el uso del ascensor y ubicación de sanitarios adaptados en el edificio.',
    },
  },
  {
    id: 'esp-proa',
    accessionCode: 'AR-ESP-003',
    title: 'Fundación Proa & Distrito de las Artes',
    creator: 'Arquitectura Caruso-Torricella',
    year: 1996,
    category: 'espacios',
    era: 'contemporaneo',
    genre: 'Arte contemporáneo y fotografía',
    location: 'Av. Don Pedro de Mendoza 1929 · La Boca',
    province: 'CABA',
    summary: 'Frente a la Vuelta de Rocha, reúne muestras internacionales de arte contemporáneo, cine documental y una terraza panorámica sobre el Riachuelo.',
    editorialEssay:
      'El recorrido por La Boca conecta a Proa con el Museo Benito Quinquela Martín y los ateliers históricos del barrio, componiendo un circuito pictórico único de la identidad portuaria argentina.',
    whereToExperience: 'De miércoles a domingo en La Boca; consultar programación de charlas y librería Proa.',
    accessibility: {
      wheelchairAccess: 'total',
      cudAccepted: 'si',
      includesCompanion: 'segun_cud',
      details:
        'Ingreso a nivel desde la vereda frente a la Vuelta de Rocha, ascensor interno que comunica las cuatro salas, el auditorio y el café/terraza, además de sanitarios adaptados.',
      cudInstructions:
        'Presentar CUD vigente y DNI directamente en recepción para acceder de forma gratuita; para charlas o ciclos en auditorio, conviene llegar con anticipación o avisar por correo.',
      verificationNote:
        'Confirmar en proa.org la disponibilidad del ascensor y actividades con aforo reducido antes de asistir.',
    },
  },
];

export const FEDERAL_ROUTES: FederalRoute[] = [
  {
    id: 'ruta-buenos-aires',
    regionName: 'Buenos Aires',
    cityLabel: 'Avenida Corrientes · Boedo · Palermo',
    indexNumber: '01',
    title: 'De las librerías nocturnas al teatro independiente',
    overview:
      'Buenos Aires concentra la mayor densidad de librerías y salas teatrales de habla hispana. Un día ideal comienza entre mesas de saldo y primeras ediciones en Avenida Corrientes, continúa con una función en Boedo o Villa Crespo y termina en un bar notable de San Telmo.',
    highlights: [
      {
        label: 'Mañana',
        venueName: 'El Ateneo Grand Splendid y MALBA',
        detail: 'Recorrido arquitectónico y lectura en El Ateneo Grand Splendid y MALBA.',
        accessibility: {
          wheelchairAccess: 'total',
          cudAccepted: 'si',
          includesCompanion: 'segun_cud',
          details:
            'MALBA cuenta con acceso total por ascensor y sanitarios adaptados; El Ateneo ofrece planta baja y ascensor, con escalones en palcos antiguos.',
          cudInstructions:
            'El Ateneo es de entrada libre; MALBA otorga ingreso gratuito presentando CUD vigente y DNI en boletería.',
          verificationNote: 'Confirmar cupos si asistís a proyecciones de MALBA Cine.',
        },
      },
      {
        label: 'Tarde',
        venueName: 'Cine Gaumont y Fundación Proa',
        detail: 'Función de cine nacional en el Cine Gaumont o caminata por el Distrito de las Artes en La Boca.',
        accessibility: {
          wheelchairAccess: 'parcial',
          cudAccepted: 'si',
          includesCompanion: 'segun_cud',
          details:
            'Fundación Proa tiene accesibilidad integral por ascensor; Cine Gaumont ofrece ingreso accesible a la sala de planta baja.',
          cudInstructions:
            'Retirar localidad en boletería del Cine Gaumont o recepción de Proa presentando CUD vigente y DNI.',
          verificationNote: 'Confirmar sala asignada en Cine Gaumont y recorrido peatonal en La Boca.',
        },
      },
      {
        label: 'Noche',
        venueName: 'Timbre 4, Teatro Colón y Café Tortoni',
        detail: 'Obra en Timbre 4 o función lírica en el Teatro Colón, seguida de tertulia en Café Tortoni o Los Galgos.',
        accessibility: {
          wheelchairAccess: 'parcial',
          cudAccepted: 'con_reserva',
          includesCompanion: 'segun_cud',
          details:
            'Teatro Colón posee acceso adaptado y ubicaciones reservadas; en Timbre 4 y bares notables antiguos el acceso puede incluir desniveles.',
          cudInstructions:
            'En Teatro Colón y Timbre 4 el cupo CUD requiere reserva previa en web o boletería.',
          verificationNote: 'Confirmar sala en Timbre 4 y disponibilidad de acceso sin escalones en bares notables.',
        },
      },
    ],
    relatedItemIds: ['lib-ficciones', 'tea-coleman', 'tea-teatro-colon', 'esp-malba'],
  },
  {
    id: 'ruta-cordoba',
    regionName: 'Córdoba',
    cityLabel: 'Nueva Córdoba · Güemes · Centro',
    indexNumber: '02',
    title: 'Cineclubes, memoria universitaria y artes visuales',
    overview:
      'La escena cordobesa combina la tradición reformista de su universidad con una vibrante producción de cine independiente, dramaturgia joven y museos instalados en casonas patrimoniales de Nueva Córdoba y Barrio Güemes.',
    highlights: [
      {
        label: 'Cine de autor',
        venueName: 'Cineclub Municipal Hugo del Carril',
        detail: 'Cineclub Municipal Hugo del Carril (Bv. San Juan 49), faro del cine nacional y ciclos retrospectivos.',
        accessibility: {
          wheelchairAccess: 'no_verificado',
          cudAccepted: 'no_verificado',
          includesCompanion: 'no_verificado',
          details:
            'Edificio institucional en Bv. San Juan 49; no se encuentra confirmada en esta guía la configuración actual de rampas, ascensor o sanitario adaptado de su sala.',
          cudInstructions:
            'Consultar en boletería municipal el cupo gratuito o bonificado con CUD antes de la función.',
          verificationNote: 'A confirmar con el espacio antes de asistir.',
        },
      },
      {
        label: 'Museos',
        venueName: 'Museo Emilio Caraffa y Palacio Ferreyra',
        detail: 'Museo Emilio Caraffa y Palacio Ferreyra (Evita), con colecciones esenciales de pintura argentina.',
        accessibility: {
          wheelchairAccess: 'parcial',
          cudAccepted: 'si',
          includesCompanion: 'segun_cud',
          details:
            'El Museo Emilio Caraffa cuenta con rampa de ingreso, ascensor entre niveles y baños adaptados; el Palacio Ferreyra dispone de rampa y ascensor aunque conserva sectores patrimoniales.',
          cudInstructions:
            'Los museos provinciales de Córdoba otorgan entrada gratuita presentando CUD vigente y DNI en recepción.',
          verificationNote: 'Confirmar funcionamiento del ascensor y horarios vigentes en la Agencia Córdoba Cultura.',
        },
      },
      {
        label: 'Libros y escena',
        venueName: 'Librerías de Güemes y DocumentA/Escénicas',
        detail: 'Librerías independientes de Barrio Güemes y salas de teatro como DocumentA/Escénicas.',
        accessibility: {
          wheelchairAccess: 'no_verificado',
          cudAccepted: 'no_verificado',
          includesCompanion: 'no_verificado',
          details:
            'Salas independientes y locales de Barrio Güemes presentan condiciones arquitectónicas heterogéneas (casas antiguas o veredas angostas).',
          cudInstructions:
            'En salas teatrales independientes consultar previamente por disponibilidad de cupo CUD y ubicación en planta baja.',
          verificationNote: 'A confirmar directamente con cada librería o sala teatral.',
        },
      },
    ],
    relatedItemIds: ['cin-la-cienaga', 'lib-las-cosas-que-perdimos', 'tea-petroleo'],
  },
  {
    id: 'ruta-rosario',
    regionName: 'Rosario y Litoral',
    cityLabel: 'Río Paraná · Bulevar Oroño · Pichincha',
    indexNumber: '03',
    title: 'Realismo ribereño, Berni y arquitectura modernista',
    overview:
      'Cuna de Antonio Berni, Roberto Fontanarrosa y Fito Páez, Rosario ofrece un corredor cultural frente al Paraná que enlaza museos en antiguos silos portuarios, cafés históricos y editoriales independientes de alcance nacional.',
    highlights: [
      {
        label: 'Museo Macro',
        venueName: 'Museo de Arte Contemporáneo de Rosario (Macro)',
        detail: 'Arte contemporáneo argentino instalado en los antiguos silos Davis a orillas del río.',
        accessibility: {
          wheelchairAccess: 'parcial',
          cudAccepted: 'si',
          includesCompanion: 'segun_cud',
          details:
            'El museo cuenta con ascensor para recorrer los pisos de los silos y acceso desde el parque ribereño; por su estructura industrial reciclada conviene confirmar sectores específicos.',
          cudInstructions:
            'Entrada gratuita presentando CUD vigente y DNI en recepción del museo.',
          verificationNote: 'Confirmar estado operativo del ascensor de los silos antes de la visita.',
        },
      },
      {
        label: 'Literatura',
        venueName: 'Biblioteca Argentina Dr. Juan Álvarez',
        detail: 'Biblioteca Argentina Dr. Juan Álvarez y librerías de autor en el centro y barrio Pichincha.',
        accessibility: {
          wheelchairAccess: 'no_verificado',
          cudAccepted: 'no_aplica',
          includesCompanion: 'no_verificado',
          details:
            'Biblioteca pública municipal histórica; verificar previamente puerta de acceso adaptado y ascensor para salas superiores.',
          cudInstructions: 'Acceso libre y gratuito a las salas de lectura públicas.',
          verificationNote: 'A confirmar con la biblioteca el ingreso sin escalones.',
        },
      },
      {
        label: 'Escena',
        venueName: 'Teatro El Círculo y Plataforma Lavardén',
        detail: 'Teatro El Círculo y la Sala Lavardén, joyas de la acústica y la programación litoraleña.',
        accessibility: {
          wheelchairAccess: 'parcial',
          cudAccepted: 'con_reserva',
          includesCompanion: 'segun_cud',
          details:
            'Ambas salas históricas disponen de acceso adaptado a platea baja o niveles por ascensor, aunque los palcos altos del Teatro El Círculo presentan escaleras.',
          cudInstructions:
            'Gestionar el cupo con CUD de manera anticipada en la boletería de cada teatro según la normativa provincial vigente.',
          verificationNote: 'Confirmar ubicación reservada en platea y disponibilidad de cupos por función.',
        },
      },
    ],
    relatedItemIds: ['lib-operacion-masacre', 'cin-zama', 'mus-artaud'],
  },
  {
    id: 'ruta-noroeste',
    regionName: 'Noroeste y Cuyo',
    cityLabel: 'Salta · Tucumán · Mendoza',
    indexNumber: '04',
    title: 'Folclore vivo, cine del NOA y poesía de montaña',
    overview:
      'Lejos del centralismo porteño, el norte y el oeste argentino han producido buena parte del cine más premiado del siglo XXI y las páginas fundamentales del cancionero popular, desde la zamba tucumana hasta los relatos de altura.',
    highlights: [
      {
        label: 'Música',
        venueName: 'Museo Casa Natal de Mercedes Sosa',
        detail: 'Peñas tradicionales y Casa Natal de Mercedes Sosa en San Miguel de Tucumán.',
        accessibility: {
          wheelchairAccess: 'no_verificado',
          cudAccepted: 'no_verificado',
          includesCompanion: 'no_verificado',
          details:
            'Casa histórica patrimonial en San Miguel de Tucumán y peñas privadas con infraestructura no verificada en fuente oficial.',
          cudInstructions:
            'Consultar en recepción del museo o en cada peña antes de concurrir si disponen de ingreso gratuito o descuento con CUD.',
          verificationNote: 'A confirmar con el espacio.',
        },
      },
      {
        label: 'Cine',
        venueName: 'Espacios INCAA de Salta, Jujuy y Tucumán',
        detail: 'Locaciones salteñas de La ciénaga y el polo audiovisual de Jujuy y Tucumán.',
        accessibility: {
          wheelchairAccess: 'no_verificado',
          cudAccepted: 'si',
          includesCompanion: 'segun_cud',
          details:
            'Las condiciones edilicias dependen de cada sala provincial o Espacio INCAA.',
          cudInstructions:
            'Las salas de la Red de Espacios INCAA suelen otorgar gratuidad o descuento presentando CUD y DNI en boletería.',
          verificationNote: 'Confirmar accesibilidad física y disponibilidad de cupo en la sala local.',
        },
      },
      {
        label: 'Letras',
        venueName: 'Bibliotecas y ferias del libro del NOA y Cuyo',
        detail: 'Legado poético de Manuel J. Castilla, Sara Gallardo y Liliana Bodoc en Mendoza.',
        accessibility: {
          wheelchairAccess: 'no_verificado',
          cudAccepted: 'no_aplica',
          includesCompanion: 'no_verificado',
          details:
            'Bibliotecas públicas y ferias culturales con acceso general gratuito y condiciones variables por sede.',
          cudInstructions: 'El acceso a bibliotecas y ferias provinciales suele ser libre.',
          verificationNote: 'Confirmar accesibilidad física de la sede vigente de cada feria o ciclo.',
        },
      },
    ],
    relatedItemIds: ['cin-la-cienaga', 'mus-cantora', 'cin-relatos-salvajes'],
  },
];
