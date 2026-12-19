export type PortfolioCategoryId =
  | 'todos'
  | 'sociales'
  | 'estudio'
  | 'comercial'
  | 'institucional';

export interface ProductionEntry {
  id: string;
  reelCode: string;
  title: string;
  category: Exclude<PortfolioCategoryId, 'todos'>;
  categoryLabel: string;
  opticsSpec: string;
  deliveryDays: string;
  startingPrice: number;
  summary: string;
  deliverables: string[];
  image: string;
  imageAlt: string;
  badge?: string;
}

export interface ProjectTypeOption {
  id: string;
  label: string;
  suggestedHours: number;
  suggestedTier: string;
  basePhotoCountPerHour: number;
  note: string;
}

export interface DisciplineOption {
  id: string;
  label: string;
  detail: string;
  hourlyRate: number;
  baseSetupFee: number;
  includesVideo: boolean;
  includesPhotos: boolean;
  cameraLabel: string;
}

export interface ExtraAddonOption {
  id: string;
  label: string;
  detail: string;
  price: number;
  extraDays: number;
}

export const STUDIO_INFO = {
  name: 'Castro Films',
  tagline: 'Foto · Cine 4K · Publicidad',
  owner: 'Aurelio Rigoberto Castro Hernández',
  addressShort: 'Av. Ignacio Ramírez #75, Cuauhtémoc Sur',
  addressFull:
    'Av. Ignacio Ramírez #75, Col. Cuauhtémoc Sur, C.P. 39060, Chilpancingo de los Bravo, Guerrero',
  phoneMobileDisplay: '747 102 8286',
  phoneMobileRaw: '527471028286',
  phoneStudioDisplay: '747 472 0156',
  email: 'castrofilms2019@gmail.com',
  ratingLabel: '4.3 / 5 · 22 opiniones verificadas',
  hoursSummary: 'Lun–Sáb 09:00–20:00 h · Dom cerrado',
  youtubeUrl: 'https://www.youtube.com/@castrofilmschilpancingo6286',
  // Open Monday(1)–Saturday(6) 09:00–20:00, closed Sunday(0)
  scheduleByDay: {
    0: null,
    1: { label: 'Lunes', open: 9 * 60, close: 20 * 60 },
    2: { label: 'Martes', open: 9 * 60, close: 20 * 60 },
    3: { label: 'Miércoles', open: 9 * 60, close: 20 * 60 },
    4: { label: 'Jueves', open: 9 * 60, close: 20 * 60 },
    5: { label: 'Viernes', open: 9 * 60, close: 20 * 60 },
    6: { label: 'Sábado', open: 9 * 60, close: 20 * 60 },
  } as Record<number, { label: string; open: number; close: number } | null>,
};

export const PORTFOLIO_CATEGORIES: { id: PortfolioCategoryId; label: string }[] = [
  { id: 'todos', label: 'Todo el archivo' },
  { id: 'sociales', label: 'Bodas y XV Años' },
  { id: 'estudio', label: 'Estudio y retrato' },
  { id: 'comercial', label: 'Comercial y producto' },
  { id: 'institucional', label: 'Institucional' },
];

export const PRODUCTIONS: ProductionEntry[] = [
  {
    id: 'cobertura-boda-cine',
    reelCode: 'CF-01',
    title: 'Cobertura cinematográfica de boda (Foto + Video 4K)',
    category: 'sociales',
    categoryLabel: 'Bodas y XV Años',
    opticsSpec: '35 mm · 85 mm · 4K 24fps',
    deliveryDays: '12 días hábiles',
    startingPrice: 9500,
    summary:
      'Narrativa documental desde el arreglo hasta el baile principal: colorización cinematográfica, audio directo de ceremonia y galería digital de alta resolución sin marcas de agua.',
    deliverables: [
      'Hasta 8 horas de cobertura continua en Chilpancingo',
      'Video resumen 4 min + película completa editada en 4K',
      '350+ fotografías editadas + ampliación enmarcada 16×20"',
    ],
    image: './images/portafolio-boda.webp',
    imageAlt: 'Novios caminando de la mano bajo arcos coloniales de piedra bañados por luz dorada de atardecer',
    badge: 'Más solicitado',
  },
  {
    id: 'sesion-xv-gala',
    reelCode: 'CF-02',
    title: 'XV Años y graduaciones: sesión previa + gala',
    category: 'sociales',
    categoryLabel: 'Bodas y XV Años',
    opticsSpec: '85 mm f/1.4 · Luz natural',
    deliveryDays: '10 días hábiles',
    startingPrice: 6800,
    summary:
      'Sesión editorial en locación exterior o estudio antes del evento para proyectar el día de la fiesta, combinada con cobertura completa de misa, vals y recepción.',
    deliverables: [
      'Sesión previa en locación con 45 retratos editados',
      'Cobertura de ceremonia y recepción (6 horas)',
      'Photobook impreso en papel fotográfico o USB grabada',
    ],
    image: './images/portafolio-xv.webp',
    imageAlt: 'Vestido de gala color champaña con bordados finos subiendo escalinata de piedra en luz cálida de tarde',
  },
  {
    id: 'retrato-estudio-cuauhtemoc',
    reelCode: 'CF-03',
    title: 'Sesión de retrato, familia y fotografía oficial en estudio',
    category: 'estudio',
    categoryLabel: 'Estudio y retrato',
    opticsSpec: 'Estudio Cuauhtémoc Sur · Softbox',
    deliveryDays: '48 horas',
    startingPrice: 1200,
    summary:
      'Retratos profesionales para perfiles ejecutivos, titulaciones, maternidad y fotografía familiar en nuestro foro equipado de Av. Ignacio Ramírez #75 con iluminación controlada.',
    deliverables: [
      'Sesión dirigida de 60 minutos con 2 cambios de fondo',
      'Selección inmediata en monitor calibrado',
      '15 fotografías con retoque fino + impresiones opcionales',
    ],
    image: './images/portafolio-estudio.webp',
    imageAlt: 'Estudio fotográfico con fondo continuo color piedra, banquillo de madera y caja de luz octagonal',
    badge: 'Entrega rápida',
  },
  {
    id: 'spot-comercial-marca',
    reelCode: 'CF-04',
    title: 'Producción publicitaria, catálogo y video comercial',
    category: 'comercial',
    categoryLabel: 'Comercial y producto',
    opticsSpec: 'Cine 4K · Iluminación de set',
    deliveryDays: '6 días hábiles',
    startingPrice: 4200,
    summary:
      'Fotografía de producto y spots breves para negocios de Chilpancingo y marcas guerrerenses: gastronomía, mezcal, clínicas, bienes raíces y campañas para redes sociales.',
    deliverables: [
      'Guion visual y dirección de arte en set o negocio',
      'Spot principal (30–60 s) + 3 versiones verticales para Reels',
      '25 fotografías comerciales listas para catálogo e impresión',
    ],
    image: './images/portafolio-comercial.webp',
    imageAlt: 'Set comercial con cámara de cine iluminando botella artesanal de vidrio y vaso de barro sobre piedra travertino',
  },
  {
    id: 'cobertura-institucional-guerrero',
    reelCode: 'CF-05',
    title: 'Cobertura institucional, informes y congresos',
    category: 'institucional',
    categoryLabel: 'Institucional',
    opticsSpec: 'Audio directo · 2 cámaras · CFDI',
    deliveryDays: '72 horas',
    startingPrice: 5400,
    summary:
      'Registro fotográfico y videográfico formal para dependencias estatales, escuelas, informes y foros en Chilpancingo. Entrega prioritaria para prensa y facturación fiscal completa.',
    deliverables: [
      'Selección exprés de 20 fotos editadas el mismo día',
      'Grabación íntegra de ponencias con audio limpio de consola',
      'Factura electrónica CFDI y respaldo como proveedor registrado',
    ],
    image: './images/portafolio-institucional.webp',
    imageAlt: 'Operador de cámara de cine grabando un auditorio con iluminación cálida desde tripié profesional',
    badge: 'Facturación CFDI',
  },
  {
    id: 'edicion-color-impresion',
    reelCode: 'CF-06',
    title: 'Postproducción, retoque editorial y photobooks finos',
    category: 'estudio',
    categoryLabel: 'Estudio y retrato',
    opticsSpec: 'Monitor calibrado · Papel archivo',
    deliveryDays: '5 días hábiles',
    startingPrice: 1850,
    summary:
      'Corrección de color cinematográfica, edición de video para proyectos existentes, restauración fotográfica y maquetación de álbumes encuadernados en lino hechos para durar décadas.',
    deliverables: [
      'Etalonaje de color y mezcla limpia de audio',
      'Impresión fina en papel algodón o mate satinado',
      'Encuadernación artesanal en pasta dura de lino',
    ],
    image: './images/equipo-edicion.webp',
    imageAlt: 'Mesa de postproducción con monitor calibrado, consola de color y álbum fotográfico impreso abierto bajo lámpara cálida',
  },
];

export const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    id: 'boda',
    label: 'Boda',
    suggestedHours: 8,
    suggestedTier: 'foto-video-2',
    basePhotoCountPerHour: 45,
    note: 'Recomendamos 2 cámaras para no perder ningún gesto entre ceremonia y recepción.',
  },
  {
    id: 'xv-graduacion',
    label: 'XV Años / Graduación',
    suggestedHours: 6,
    suggestedTier: 'foto-video-1',
    basePhotoCountPerHour: 40,
    note: 'Puedes sumar sesión previa en locación para proyectar antes del vals.',
  },
  {
    id: 'estudio',
    label: 'Estudio / Retrato',
    suggestedHours: 2,
    suggestedTier: 'solo-foto',
    basePhotoCountPerHour: 15,
    note: 'Sesión en nuestro foro de Av. Ignacio Ramírez #75 con entrega en 48 horas.',
  },
  {
    id: 'comercial-inst',
    label: 'Comercial / Institucional',
    suggestedHours: 4,
    suggestedTier: 'foto-video-1',
    basePhotoCountPerHour: 30,
    note: 'Incluye factura CFDI y entrega prioritaria de material para comunicación o redes.',
  },
];

export const DISCIPLINES: DisciplineOption[] = [
  {
    id: 'solo-foto',
    label: 'Solo Fotografía',
    detail: 'Cobertura fija con lentes prime y galería digital editada.',
    hourlyRate: 650,
    baseSetupFee: 500,
    includesVideo: false,
    includesPhotos: true,
    cameraLabel: '1 cámara full-frame',
  },
  {
    id: 'solo-video',
    label: 'Solo Video 4K',
    detail: 'Grabación cinematográfica 4K con audio profesional y edición.',
    hourlyRate: 850,
    baseSetupFee: 900,
    includesVideo: true,
    includesPhotos: false,
    cameraLabel: '1 cámara cine 4K',
  },
  {
    id: 'foto-video-1',
    label: 'Foto + Video 4K',
    detail: 'Equipo de 2 personas (fotógrafo + videógrafo) para cobertura completa.',
    hourlyRate: 1150,
    baseSetupFee: 1200,
    includesVideo: true,
    includesPhotos: true,
    cameraLabel: 'Foto + Cine 4K',
  },
  {
    id: 'foto-video-2',
    label: 'Producción Cine 2 Cámaras',
    detail: 'Doble ángulo de video 4K, fotógrafo dedicado y audio multicapa.',
    hourlyRate: 1550,
    baseSetupFee: 1800,
    includesVideo: true,
    includesPhotos: true,
    cameraLabel: '3 operadores · Doble 4K',
  },
];

export const EXTRA_ADDONS: ExtraAddonOption[] = [
  {
    id: 'sesion-previa',
    label: 'Sesión previa en locación',
    detail: '2 horas en exterior + 40 fotos editadas',
    price: 1800,
    extraDays: 2,
  },
  {
    id: 'dron',
    label: 'Toma aérea con dron 4K',
    detail: 'Planos exteriores de recinto, jardín o fachada',
    price: 1600,
    extraDays: 0,
  },
  {
    id: 'photobook',
    label: 'Photobook lino 30×30 cm',
    detail: 'Álbum impreso de 40 páginas en papel archivo',
    price: 2200,
    extraDays: 4,
  },
  {
    id: 'reel-48h',
    label: 'Reel vertical exprés (48 h)',
    detail: 'Resumen vertical de 45 s listo para redes',
    price: 950,
    extraDays: 0,
  },
];
