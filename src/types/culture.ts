export type CultureCategory =
  | 'libros'
  | 'cine'
  | 'teatro'
  | 'musica'
  | 'espacios'
  | 'eventos';

export type CultureEra = 'clasicos' | 'contemporaneo' | 'under' | 'imperdibles';

export type WheelchairAccessLevel = 'total' | 'parcial' | 'no_verificado';
export type CudAcceptanceLevel = 'si' | 'con_reserva' | 'no_aplica' | 'no_verificado';
export type CompanionInclusionLevel = 'si' | 'segun_cud' | 'no_verificado';

export interface AccessibilityInfo {
  wheelchairAccess: WheelchairAccessLevel;
  cudAccepted: CudAcceptanceLevel;
  includesCompanion: CompanionInclusionLevel;
  details: string;
  cudInstructions: string;
  verificationNote: string;
}

export interface AccessibilityAiResult {
  espacio: string;
  ciudad_provincia: string;
  movilidad_reducida: WheelchairAccessLevel;
  acepta_cud: CudAcceptanceLevel;
  incluye_acompanante: CompanionInclusionLevel;
  detalle_accesibilidad: string;
  como_gestionar_cud: string;
  fuente_o_referencia: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface CultureItem {
  id: string;
  accessionCode: string;
  title: string;
  creator: string;
  year: number;
  yearLabel?: string;
  category: CultureCategory;
  era: CultureEra;
  genre: string;
  location: string;
  province: string;
  summary: string;
  editorialEssay: string;
  whereToExperience: string;
  pullQuote?: string;
  quoteAttribution?: string;
  image?: string;
  imageAlt?: string;
  accessibility?: AccessibilityInfo;
  isUserSubmitted?: boolean;
  authorUid?: string;
  authorName?: string;
  authorProvincia?: string;
  likesCount?: number;
}

export interface CulturalDossier {
  id: string;
  figureLabel: string;
  kicker: string;
  title: string;
  deck: string;
  category: CultureCategory;
  image: string;
  imageAlt: string;
  caption: string;
  featuredItemId: string;
}

export interface FederalRouteHighlight {
  label: string;
  detail: string;
  venueName?: string;
  accessibility?: AccessibilityInfo;
}

export interface FederalRoute {
  id: string;
  regionName: string;
  cityLabel: string;
  indexNumber: string;
  title: string;
  overview: string;
  highlights: FederalRouteHighlight[];
  relatedItemIds: string[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  provincia: string;
  disciplinaFavorita: CultureCategory;
  bioBreve: string;
}
