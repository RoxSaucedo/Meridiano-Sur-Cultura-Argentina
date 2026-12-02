import { FormEvent, useEffect, useState } from 'react';
import {
  Accessibility,
  AlertTriangle,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Search,
  Sparkles,
  TicketCheck,
  X,
} from 'lucide-react';
import { FEDERAL_ROUTES, INITIAL_CATALOG } from '../data/cultureCatalog';
import { AccessibilityInfo } from '../types/culture';
import {
  AccessibilityCheckResponse,
  queryAccessibilityAssistant,
} from '../utils/accessibilityApi';
import {
  getCompanionLabel,
  getCudLabel,
  getWheelchairLabel,
} from '../utils/accessibilityLabels';

interface AccessibilityAssistantModalProps {
  isOpen: boolean;
  initialSpace?: string;
  initialLocation?: string;
  initialCategory?: string;
  onClose: () => void;
}

export function AccessibilityAssistantModal({
  isOpen,
  initialSpace = '',
  initialLocation = '',
  initialCategory = '',
  onClose,
}: AccessibilityAssistantModalProps) {
  const [spaceName, setSpaceName] = useState(initialSpace);
  const [location, setLocation] = useState(initialLocation);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<AccessibilityCheckResponse | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSpaceName(initialSpace);
    setLocation(initialLocation);
    setError('');
    setData(null);
    setShowJson(false);
    setCopiedJson(false);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, initialSpace, initialLocation, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (spaceName.trim().length < 2) {
      setError('Ingresá el nombre del teatro, museo, cine o espacio cultural.');
      return;
    }

    setLoading(true);
    setError('');
    setCopiedJson(false);
    try {
      const response = await queryAccessibilityAssistant({
        spaceName: spaceName.trim(),
        location: location.trim(),
        category: initialCategory,
      });
      setData(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No pudimos completar la consulta en este momento.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJson = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(data.result, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2200);
    } catch {
      setCopiedJson(false);
    }
  };

  const localArchiveMatch: { title: string; location: string; accessibility: AccessibilityInfo } | null = (() => {
    const q = spaceName.trim().toLowerCase();
    if (q.length < 3 || !error) return null;

    for (const item of INITIAL_CATALOG) {
      if (!item.accessibility) continue;
      const haystack = `${item.title} ${item.whereToExperience} ${item.location}`.toLowerCase();
      if (haystack.includes(q)) {
        return {
          title: item.title,
          location: item.location !== item.province ? `${item.location}, ${item.province}` : item.province,
          accessibility: item.accessibility,
        };
      }
    }

    for (const route of FEDERAL_ROUTES) {
      for (const h of route.highlights) {
        if (!h.accessibility) continue;
        const haystack = `${h.venueName ?? ''} ${h.detail}`.toLowerCase();
        if (haystack.includes(q)) {
          return {
            title: h.venueName || h.label,
            location: route.regionName,
            accessibility: h.accessibility,
          };
        }
      }
    }

    return null;
  })();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2239]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="acc-assistant-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-[#B4D2EE] rounded-sm shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full flex" aria-hidden="true">
          <span className="flex-1 bg-[#6CB4EE]" />
          <span className="flex-1 bg-white" />
          <span className="flex-1 bg-[#6CB4EE]" />
        </div>

        <div className="px-6 py-4 border-b border-[#DCEBFA] bg-[#F5F9FD] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#0B5394] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D99B16]" aria-hidden="true" />
              <span>Asistente de Accesibilidad y CUD</span>
            </p>
            <h2 id="acc-assistant-title" className="font-serif text-2xl font-semibold text-[#0B2239]">
              Consultar accesibilidad y CUD
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar asistente de accesibilidad"
            className="p-2 text-[#3A546E] hover:text-[#0B2239] rounded-sm cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[#3A546E] leading-relaxed">
            Consultá información sobre acceso para movilidad reducida (rampas, ascensores, baños
            adaptados) y aceptación del Certificado Único de Discapacidad (CUD) en cualquier sala,
            museo, librería o centro cultural argentino.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <label
                  htmlFor="ai-space-name"
                  className="block text-xs font-medium text-[#3A546E] mb-1"
                >
                  Nombre del espacio, teatro o museo *
                </label>
                <input
                  id="ai-space-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  value={spaceName}
                  onChange={(e) => setSpaceName(e.target.value)}
                  placeholder="Ej. Teatro Nacional Cervantes, Museo Macro..."
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
                />
              </div>

              <div className="sm:col-span-5">
                <label
                  htmlFor="ai-space-loc"
                  className="block text-xs font-medium text-[#3A546E] mb-1"
                >
                  Ciudad / provincia
                </label>
                <input
                  id="ai-space-loc"
                  type="text"
                  maxLength={100}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ej. CABA, Córdoba, Rosario"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#526D88]">
                Si un dato no está respaldado oficialmente, se marcará como «A confirmar».
              </p>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#0B5394] text-white rounded-md hover:bg-[#083D6E] disabled:opacity-60 transition-colors cursor-pointer min-h-[40px]"
              >
                <Search className="w-3.5 h-3.5 text-[#F5B727]" aria-hidden="true" />
                <span>{loading ? 'Consultando fuentes...' : 'Consultar accesibilidad y CUD'}</span>
              </button>
            </div>
          </form>

          {error && (
            <div className="space-y-3">
              <div
                role="alert"
                className="p-3.5 text-xs bg-[#FEE2E2]/70 border border-[#FCA5A5] text-[#991B1B] rounded-sm flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">{error}</p>
              </div>

              {localArchiveMatch && (
                <div className="border border-[#C5DCF2] bg-[#F5F9FD] rounded-sm p-4 space-y-2 text-xs">
                  <p className="font-semibold uppercase tracking-wider text-[#0B5394]">
                    Referencia curatorial en el archivo local ({localArchiveMatch.location})
                  </p>
                  <p className="font-serif text-lg font-semibold text-[#0B2239]">
                    {localArchiveMatch.title}
                  </p>
                  <p className="font-medium text-[#0B2239]">
                    {getWheelchairLabel(localArchiveMatch.accessibility.wheelchairAccess)} ·{' '}
                    {getCudLabel(localArchiveMatch.accessibility.cudAccepted)}
                  </p>
                  <p className="text-[#3A546E] leading-relaxed">
                    {localArchiveMatch.accessibility.details}
                  </p>
                  <p className="text-[#3A546E] leading-relaxed">
                    {localArchiveMatch.accessibility.cudInstructions}
                  </p>
                  <p className="text-[11px] text-[#8A5E00] bg-[#FFF8E7] border border-[#D99B16]/50 px-2.5 py-1.5 rounded-sm">
                    {localArchiveMatch.accessibility.verificationNote}
                  </p>
                </div>
              )}
            </div>
          )}

          {data && (
            <div className="border border-[#C5DCF2] bg-[#F5F9FD] rounded-sm p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#DCEBFA]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0B5394]">
                    {data.result.ciudad_provincia}
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#0B2239]">
                    {data.result.espacio}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowJson((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white border border-[#C5DCF2] text-[#0B2239] rounded-sm hover:border-[#0B5394] cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5 text-[#0B5394]" aria-hidden="true" />
                    <span>{showJson ? 'Ocultar JSON' : 'Ver JSON'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white border border-[#C5DCF2] text-[#0B2239] rounded-sm hover:border-[#0B5394] cursor-pointer"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#0B5394]" aria-hidden="true" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#526D88]" aria-hidden="true" />
                        <span>Copiar JSON</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-white border border-[#DCEBFA] rounded-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0B5394] flex items-center gap-1.5">
                    <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Infraestructura física</span>
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0B2239]">
                    {getWheelchairLabel(data.result.movilidad_reducida)}
                  </p>
                  <p className="mt-1.5 text-xs text-[#3A546E] leading-relaxed">
                    {data.result.detalle_accesibilidad}
                  </p>
                </div>

                <div className="p-3.5 bg-white border border-[#DCEBFA] rounded-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A5E00] flex items-center gap-1.5">
                    <TicketCheck className="w-3.5 h-3.5 text-[#D99B16]" aria-hidden="true" />
                    <span>Política CUD y acompañante</span>
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0B2239]">
                    {getCudLabel(data.result.acepta_cud)}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#3A546E]">
                    Acompañante: {getCompanionLabel(data.result.incluye_acompanante)}
                  </p>
                  <p className="mt-1.5 text-xs text-[#3A546E] leading-relaxed">
                    {data.result.como_gestionar_cud}
                  </p>
                </div>
              </div>

              <div className="text-xs text-[#3A546E] space-y-1.5">
                <p>
                  <span className="font-semibold text-[#0B2239]">Fuente o referencia: </span>
                  {data.result.fuente_o_referencia}
                </p>
                {data.sources.length > 0 && (
                  <div className="pt-1">
                    <p className="font-semibold text-[#0B5394] mb-1">Enlaces consultados:</p>
                    <ul className="space-y-1">
                      {data.sources.slice(0, 4).map((src) => (
                        <li key={src.uri}>
                          <a
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#0B5394] hover:underline break-all"
                          >
                            <span>{src.title}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {showJson && (
                <pre className="p-3 bg-[#0B2239] text-[#EAF3FB] text-[11px] font-mono rounded-sm overflow-x-auto leading-relaxed">
                  {JSON.stringify(data.result, null, 2)}
                </pre>
              )}

              <p className="text-[11px] text-[#8A5E00] bg-[#FFF8E7] border border-[#D99B16]/50 px-3 py-2 rounded-sm">
                A confirmar con el espacio: los cupos de CUD y la disponibilidad de ascensores pueden
                variar según cada función o sala. Consultá siempre en boletería antes de asistir.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
