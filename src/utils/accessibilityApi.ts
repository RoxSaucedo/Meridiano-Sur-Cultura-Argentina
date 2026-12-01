import { AccessibilityAiResult, GroundingSource } from '../types/culture';

export interface AccessibilityCheckResponse {
  result: AccessibilityAiResult;
  sources: GroundingSource[];
  grounded: boolean;
}

export async function queryAccessibilityAssistant(params: {
  spaceName: string;
  location?: string;
  category?: string;
}): Promise<AccessibilityCheckResponse> {
  const response = await fetch('/api/accessibility/check', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      spaceName: params.spaceName.trim(),
      location: params.location?.trim() ?? '',
      category: params.category?.trim() ?? '',
    }),
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (response.status === 404 || response.status === 405) {
      throw new Error(
        'La consulta en vivo con IA requiere el servidor completo de Meridiano Sur (en sitios estáticos como GitHub Pages no hay servidor backend).'
      );
    }
    throw new Error('El servidor devolvió una respuesta inesperada al consultar accesibilidad.');
  }

  const data = (await response.json()) as Partial<AccessibilityCheckResponse> & {
    error?: string;
  };

  if (!response.ok || !data.result) {
    throw new Error(
      data.error || 'No se pudo completar la consulta de accesibilidad y CUD en este momento.'
    );
  }

  return {
    result: data.result,
    sources: Array.isArray(data.sources) ? data.sources : [],
    grounded: Boolean(data.grounded),
  };
}
