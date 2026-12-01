import {
  CompanionInclusionLevel,
  CudAcceptanceLevel,
  WheelchairAccessLevel,
} from '../types/culture';

export function getWheelchairLabel(level: WheelchairAccessLevel): string {
  switch (level) {
    case 'total':
      return 'Movilidad reducida: Acceso total';
    case 'parcial':
      return 'Movilidad reducida: Acceso parcial';
    case 'no_verificado':
    default:
      return 'Movilidad reducida: A confirmar';
  }
}

export function getWheelchairShortLabel(level: WheelchairAccessLevel): string {
  switch (level) {
    case 'total':
      return 'Acceso total';
    case 'parcial':
      return 'Acceso parcial';
    case 'no_verificado':
    default:
      return 'A confirmar con el espacio';
  }
}

export function getCudLabel(level: CudAcceptanceLevel): string {
  switch (level) {
    case 'si':
      return 'Acepta CUD (gratuito)';
    case 'con_reserva':
      return 'CUD con reserva previa';
    case 'no_aplica':
      return 'Entrada libre (no aplica CUD)';
    case 'no_verificado':
    default:
      return 'CUD: A confirmar';
  }
}

export function getCudBadgeLabel(level: CudAcceptanceLevel): string {
  switch (level) {
    case 'si':
      return 'Acepta CUD';
    case 'con_reserva':
      return 'CUD · con reserva';
    case 'no_aplica':
      return 'Entrada libre';
    case 'no_verificado':
    default:
      return 'CUD a confirmar';
  }
}

export function getCompanionLabel(level: CompanionInclusionLevel): string {
  switch (level) {
    case 'si':
      return 'Sí, incluye acompañante sin cargo';
    case 'segun_cud':
      return 'Según constancia en el CUD';
    case 'no_verificado':
    default:
      return 'A confirmar con el espacio';
  }
}
