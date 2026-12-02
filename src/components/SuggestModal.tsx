import { FormEvent, useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { ARGENTINE_PROVINCES, CATEGORY_META } from '../data/cultureCatalog';
import { extractFirebaseError } from '../firebase';
import {
  CultureCategory,
  CultureEra,
  CultureItem,
  CudAcceptanceLevel,
  WheelchairAccessLevel,
} from '../types/culture';
import { queryAccessibilityAssistant } from '../utils/accessibilityApi';

interface SuggestModalProps {
  isOpen: boolean;
  isAuthenticated: boolean;
  isCloudAuthenticated?: boolean;
  authorName: string | null;
  authorProvincia: string | null;
  editingItem: CultureItem | null;
  onClose: () => void;
  onOpenAuth: () => void;
  onPublishRecommendation: (item: CultureItem) => Promise<void>;
  onUpdateRecommendation: (item: CultureItem) => Promise<void>;
}

export function SuggestModal({
  isOpen,
  isAuthenticated,
  isCloudAuthenticated = true,
  authorName,
  authorProvincia,
  editingItem,
  onClose,
  onOpenAuth,
  onPublishRecommendation,
  onUpdateRecommendation,
}: SuggestModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CultureCategory>('libros');
  const [creator, setCreator] = useState('');
  const [province, setProvince] = useState('CABA');
  const [cityDetail, setCityDetail] = useState('');
  const [yearPeriod, setYearPeriod] = useState('');
  const [era, setEra] = useState<CultureEra>('contemporaneo');
  const [genre, setGenre] = useState('');
  const [whereToExperience, setWhereToExperience] = useState('');
  const [summary, setSummary] = useState('');
  const [pullQuote, setPullQuote] = useState('');

  const [wheelchairAccess, setWheelchairAccess] = useState<WheelchairAccessLevel>('no_verificado');
  const [cudAccepted, setCudAccepted] = useState<CudAcceptanceLevel>('no_verificado');
  const [accessibilityDetails, setAccessibilityDetails] = useState('');
  const [aiChecking, setAiChecking] = useState(false);
  const [aiHint, setAiHint] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setTitle(editingItem.title);
      setCategory(editingItem.category);
      setCreator(editingItem.creator);
      setProvince(
        editingItem.province === 'Nacional' || ARGENTINE_PROVINCES.includes(editingItem.province)
          ? editingItem.province
          : 'CABA'
      );
      setCityDetail(editingItem.location !== editingItem.province ? editingItem.location : '');
      setYearPeriod(
        editingItem.yearLabel || (editingItem.year > 0 ? String(editingItem.year) : '')
      );
      setEra(editingItem.era);
      setGenre(editingItem.genre);
      setWhereToExperience(editingItem.whereToExperience);
      setSummary(editingItem.summary);
      setPullQuote(editingItem.pullQuote ?? '');
      setWheelchairAccess(editingItem.accessibility?.wheelchairAccess ?? 'no_verificado');
      setCudAccepted(editingItem.accessibility?.cudAccepted ?? 'no_verificado');
      setAccessibilityDetails(editingItem.accessibility?.details ?? '');
    } else {
      setTitle('');
      setCategory('libros');
      setCreator('');
      setProvince(
        authorProvincia && ARGENTINE_PROVINCES.includes(authorProvincia)
          ? authorProvincia
          : 'CABA'
      );
      setCityDetail('');
      setYearPeriod('');
      setEra('contemporaneo');
      setGenre('');
      setWhereToExperience('');
      setSummary('');
      setPullQuote('');
      setWheelchairAccess('no_verificado');
      setCudAccepted('no_verificado');
      setAccessibilityDetails('');
    }
    setAiHint('');
    setError('');
  }, [isOpen, editingItem, authorProvincia]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmedSummary = summary.trim();
  const summaryLength = trimmedSummary.length;

  const handleAiLookup = async () => {
    const querySpace = (whereToExperience.trim() || title.trim() || creator.trim()).slice(0, 140);
    if (querySpace.length < 2) {
      setAiHint('Completá el título o el espacio/sala antes de consultar con IA.');
      return;
    }

    setAiChecking(true);
    setAiHint('');
    try {
      const response = await queryAccessibilityAssistant({
        spaceName: querySpace,
        location: cityDetail.trim() ? `${cityDetail.trim()}, ${province}` : province,
        category: CATEGORY_META[category].label,
      });
      setWheelchairAccess(response.result.movilidad_reducida);
      setCudAccepted(response.result.acepta_cud);
      setAccessibilityDetails(response.result.detalle_accesibilidad.slice(0, 280));
      setAiHint(
        `Campos completados según consulta (${response.result.fuente_o_referencia}). Podés ajustarlos antes de publicar.`
      );
    } catch (err) {
      setAiHint(
        err instanceof Error
          ? err.message
          : 'No se pudo consultar la accesibilidad con IA en este momento.'
      );
    } finally {
      setAiChecking(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onClose();
      onOpenAuth();
      return;
    }

    const cleanTitle = title.trim();
    const cleanCreator = creator.trim();

    if (cleanTitle.length < 2) {
      setError('Ingresá el título de la obra, espacio o evento (mínimo 2 caracteres).');
      return;
    }
    if (cleanCreator.length < 2) {
      setError('Indicá el creador, autor, director, sala o espacio (mínimo 2 caracteres).');
      return;
    }
    if (summaryLength < 30 || summaryLength > 600) {
      setError('Tu reseña personal debe tener entre 30 y 600 caracteres.');
      return;
    }

    const cleanYearInput = yearPeriod.trim().slice(0, 40);
    const matchedDigits = cleanYearInput.match(/\b(18\d{2}|19\d{2}|20[0-3]\d)\b/);
    const parsedYear = matchedDigits ? Number.parseInt(matchedDigits[1], 10) : 0;
    const validYear = parsedYear >= 1810 && parsedYear <= 2030 ? parsedYear : 0;

    const prefix = CATEGORY_META[category].codePrefix;
    const cleanLocation = (cityDetail.trim() || province).slice(0, 80);
    const cleanAccDetails = accessibilityDetails.trim().slice(0, 280);
    const hasExplicitAccessibility =
      wheelchairAccess !== 'no_verificado' ||
      cudAccepted !== 'no_verificado' ||
      cleanAccDetails.length > 0 ||
      category === 'espacios' ||
      category === 'teatro' ||
      category === 'eventos';

    const payloadItem: CultureItem = {
      id: editingItem
        ? editingItem.id
        : `rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      accessionCode: editingItem ? editingItem.accessionCode : `AR-${prefix}-COM`,
      title: cleanTitle.slice(0, 120),
      category,
      creator: cleanCreator.slice(0, 100),
      province: province.slice(0, 60),
      location: cleanLocation,
      year: validYear,
      yearLabel: cleanYearInput,
      era,
      genre: (genre.trim() || CATEGORY_META[category].singular).slice(0, 80),
      summary: trimmedSummary.slice(0, 600),
      editorialEssay: trimmedSummary.slice(0, 600),
      whereToExperience: (
        whereToExperience.trim() ||
        `Disponible en circuitos culturales, salas o librerías de ${cleanLocation}.`
      ).slice(0, 250),
      pullQuote: pullQuote.trim().slice(0, 300),
      accessibility: hasExplicitAccessibility
        ? {
            wheelchairAccess,
            cudAccepted,
            includesCompanion:
              cudAccepted === 'si' || cudAccepted === 'con_reserva'
                ? 'segun_cud'
                : 'no_verificado',
            details:
              cleanAccDetails ||
              'A confirmar con el espacio sobre rampas, ascensores o sanitarios adaptados.',
            cudInstructions:
              cudAccepted === 'si'
                ? 'Presentar CUD vigente y DNI en boletería o recepción.'
                : cudAccepted === 'con_reserva'
                  ? 'Gestionar reserva previa de cupo CUD en boletería o web oficial.'
                  : cudAccepted === 'no_aplica'
                    ? 'No aplica CUD (espacio de acceso libre o consulta directa).'
                    : 'A confirmar con el espacio: consultar en boletería por modalidad CUD.',
            verificationNote:
              'Información aportada por la comunidad; se recomienda confirmar cupos o asistencia previa en boletería.',
          }
        : undefined,
      isUserSubmitted: true,
      authorUid: editingItem?.authorUid,
      authorName: (editingItem?.authorName || authorName || 'Lector argentino').slice(0, 80),
      authorProvincia: (editingItem?.authorProvincia || authorProvincia || province).slice(0, 60),
      likesCount: editingItem?.likesCount ?? 0,
    };

    setSubmitting(true);
    setError('');
    try {
      if (editingItem) {
        await onUpdateRecommendation(payloadItem);
      } else {
        await onPublishRecommendation(payloadItem);
      }
      onClose();
    } catch (err) {
      const { code, rawMessage } = extractFirebaseError(err);
      if (code === 'permission-denied') {
        setError(
          `Firestore rechazó la publicación (${code}). Revisá tu sesión o reglas de seguridad.`
        );
      } else {
        setError(`No se pudo guardar la recomendación (${code}): ${rawMessage}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2239]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="suggest-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white border border-[#B4D2EE] rounded-sm shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full flex" aria-hidden="true">
          <span className="flex-1 bg-[#6CB4EE]" />
          <span className="flex-1 bg-white" />
          <span className="flex-1 bg-[#6CB4EE]" />
        </div>

        <div className="px-6 py-4 border-b border-[#DCEBFA] bg-[#F5F9FD] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#0B5394] font-semibold">
              {isCloudAuthenticated ? 'Archivo Comunitario' : 'Borrador Local'}
            </p>
            <h2 id="suggest-title" className="font-serif text-2xl font-semibold text-[#0B2239]">
              {editingItem ? 'Editar mi recomendación' : 'Publicar recomendación'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="p-2 text-[#3A546E] hover:text-[#0B2239] rounded-sm cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isAuthenticated ? (
          <div className="p-6 space-y-4">
            <p className="text-sm text-[#3A546E] leading-relaxed">
              Para publicar recomendaciones en el catálogo compartido de Meridiano Sur necesitás
              crear tu cuenta gratuita. Así cada aporte lleva tu firma y podés editarlo o
              eliminarlo cuando quieras.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-[#3A546E] hover:text-[#0B2239] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="px-5 py-2.5 text-xs font-semibold bg-[#0B5394] text-white rounded-md hover:bg-[#083D6E] transition-colors cursor-pointer min-h-[40px]"
              >
                Crear cuenta gratis
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <p
                role="alert"
                className="p-3 text-xs font-medium text-[#991B1B] bg-[#FEE2E2]/60 border border-[#FCA5A5] rounded-sm"
              >
                {error}
              </p>
            )}

            <div>
              <label htmlFor="sug-title" className="block text-xs font-medium text-[#3A546E] mb-1">
                Título de la obra / espacio / evento *
              </label>
              <input
                id="sug-title"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Cometierra, Festival Internacional de Cine de Mar del Plata..."
                className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="sug-category"
                  className="block text-xs font-medium text-[#3A546E] mb-1"
                >
                  Disciplina *
                </label>
                <select
                  id="sug-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CultureCategory)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                >
                  <option value="libros">Libros</option>
                  <option value="cine">Cine</option>
                  <option value="teatro">Teatro</option>
                  <option value="musica">Música</option>
                  <option value="espacios">Arte y Espacios</option>
                  <option value="eventos">Eventos y Ciclos</option>
                </select>
              </div>

              <div>
                <label htmlFor="sug-era" className="block text-xs font-medium text-[#3A546E] mb-1">
                  Enfoque o etiqueta
                </label>
                <select
                  id="sug-era"
                  value={era}
                  onChange={(e) => setEra(e.target.value as CultureEra)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                >
                  <option value="clasicos">Clásicos esenciales</option>
                  <option value="contemporaneo">Contemporáneo</option>
                  <option value="under">Independiente / Under</option>
                  <option value="imperdibles">Imperdibles</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="sug-creator" className="block text-xs font-medium text-[#3A546E] mb-1">
                Creador / Autor / Director / Sala o Espacio *
              </label>
              <input
                id="sug-creator"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={creator}
                onChange={(e) => setCreator(e.target.value)}
                placeholder="Ej. Dolores Reyes / Centro Cultural Recoleta"
                className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="sug-province"
                  className="block text-xs font-medium text-[#3A546E] mb-1"
                >
                  Provincia *
                </label>
                <select
                  id="sug-province"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                >
                  {ARGENTINE_PROVINCES.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                  <option value="Nacional">Todo el país (Nacional)</option>
                </select>
              </div>

              <div>
                <label htmlFor="sug-city" className="block text-xs font-medium text-[#3A546E] mb-1">
                  Ciudad o barrio (opcional)
                </label>
                <input
                  id="sug-city"
                  type="text"
                  maxLength={80}
                  value={cityDetail}
                  onChange={(e) => setCityDetail(e.target.value)}
                  placeholder="Ej. San Telmo, Nueva Córdoba, Rosario"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sug-year" className="block text-xs font-medium text-[#3A546E] mb-1">
                  Año o período (opcional)
                </label>
                <input
                  id="sug-year"
                  type="text"
                  maxLength={40}
                  value={yearPeriod}
                  onChange={(e) => setYearPeriod(e.target.value)}
                  placeholder="Ej. 2019, Década del 80, Anual"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                />
              </div>

              <div>
                <label htmlFor="sug-genre" className="block text-xs font-medium text-[#3A546E] mb-1">
                  Género o formato (opcional)
                </label>
                <input
                  id="sug-genre"
                  type="text"
                  maxLength={80}
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  placeholder="Ej. Feria editorial, Teatro físico, Novela"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sug-where" className="block text-xs font-medium text-[#3A546E] mb-1">
                Dónde leer, ver o visitar (opcional)
              </label>
              <input
                id="sug-where"
                type="text"
                maxLength={250}
                value={whereToExperience}
                onChange={(e) => setWhereToExperience(e.target.value)}
                placeholder="Ej. Librerías independientes, CINE.AR, Teatro El Círculo..."
                className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
              />
            </div>

            {/* Accessibility & CUD Optional Section */}
            <div className="p-4 bg-[#F5F9FD] border border-[#C5DCF2] rounded-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0B5394]">
                  Accesibilidad y CUD (opcional)
                </p>
                <button
                  type="button"
                  disabled={aiChecking}
                  onClick={handleAiLookup}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#0B5394] text-[#0B5394] rounded-sm hover:bg-[#EAF3FB] disabled:opacity-60 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-[#D99B16]" aria-hidden="true" />
                  <span>{aiChecking ? 'Consultando...' : 'Consultar con IA'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sug-wheelchair"
                    className="block text-xs font-medium text-[#3A546E] mb-1"
                  >
                    Acceso para movilidad reducida
                  </label>
                  <select
                    id="sug-wheelchair"
                    value={wheelchairAccess}
                    onChange={(e) => setWheelchairAccess(e.target.value as WheelchairAccessLevel)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                  >
                    <option value="no_verificado">No sé</option>
                    <option value="total">Sí, total</option>
                    <option value="parcial">Parcial</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sug-cud" className="block text-xs font-medium text-[#3A546E] mb-1">
                    Acepta CUD
                  </label>
                  <select
                    id="sug-cud"
                    value={cudAccepted}
                    onChange={(e) => setCudAccepted(e.target.value as CudAcceptanceLevel)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                  >
                    <option value="no_verificado">No sé</option>
                    <option value="si">Sí</option>
                    <option value="con_reserva">Con reserva previa</option>
                    <option value="no_aplica">No aplica</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="sug-acc-detail"
                  className="block text-xs font-medium text-[#3A546E] mb-1"
                >
                  Detalle de rampas, ascensores o retiro con CUD (opcional)
                </label>
                <input
                  id="sug-acc-detail"
                  type="text"
                  maxLength={280}
                  value={accessibilityDetails}
                  onChange={(e) => setAccessibilityDetails(e.target.value)}
                  placeholder="Ej. Rampa en entrada principal, ascensor a salas y retiro de CUD en boletería."
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                />
              </div>

              {aiHint && <p className="text-[11px] text-[#0B5394] leading-relaxed">{aiHint}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="sug-summary" className="block text-xs font-medium text-[#3A546E]">
                  Por qué la recomendás (reseña personal) *
                </label>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    summaryLength < 30 ? 'text-[#8A5E00]' : 'text-[#526D88]'
                  }`}
                >
                  {summaryLength}/600 (mín. 30)
                </span>
              </div>
              <textarea
                id="sug-summary"
                rows={4}
                required
                minLength={30}
                maxLength={600}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Contanos qué hace especial a esta obra, disco, sala o evento dentro de la cultura argentina..."
                className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
              />
            </div>

            <div>
              <label htmlFor="sug-quote" className="block text-xs font-medium text-[#3A546E] mb-1">
                Cita destacada o dato clave (opcional)
              </label>
              <input
                id="sug-quote"
                type="text"
                maxLength={300}
                value={pullQuote}
                onChange={(e) => setPullQuote(e.target.value)}
                placeholder="Ej. Entrada libre los miércoles, o una frase memorable de la obra"
                className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
              />
            </div>

            <div className="pt-3 border-t border-[#DCEBFA] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-[#3A546E] hover:text-[#0B2239] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-xs font-semibold bg-[#0B5394] text-white rounded-md hover:bg-[#083D6E] disabled:opacity-60 transition-colors cursor-pointer min-h-[40px]"
              >
                {submitting
                  ? 'Guardando...'
                  : editingItem
                    ? 'Guardar cambios'
                    : 'Publicar recomendación'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
