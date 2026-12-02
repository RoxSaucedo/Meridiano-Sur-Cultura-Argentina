import { useEffect } from 'react';
import {
  Accessibility,
  Bookmark,
  Check,
  Pencil,
  Sparkles,
  Sun,
  ThumbsUp,
  TicketCheck,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORY_META } from '../data/cultureCatalog';
import { CultureItem } from '../types/culture';
import {
  getCompanionLabel,
  getCudLabel,
  getWheelchairShortLabel,
} from '../utils/accessibilityLabels';
import { EditorialImage } from './EditorialImage';

interface ItemDetailModalProps {
  item: CultureItem | null;
  relatedItems: CultureItem[];
  isSaved: boolean;
  isLiked: boolean;
  isAuthenticated: boolean;
  currentUserUid: string | null;
  userNote: string;
  onUpdateNote: (id: string, note: string) => void;
  onToggleSave: (id: string) => void;
  onToggleLike: (id: string) => void;
  onEditCommunityItem: (item: CultureItem) => void;
  onDeleteCommunityItem: (id: string) => Promise<void>;
  onSelectRelated: (id: string) => void;
  onOpenAuth: () => void;
  onOpenAccessibilityAssistant: (spaceName: string, location: string, category: string) => void;
  onClose: () => void;
}

export function ItemDetailModal({
  item,
  relatedItems,
  isSaved,
  isLiked,
  isAuthenticated,
  currentUserUid,
  userNote,
  onUpdateNote,
  onToggleSave,
  onToggleLike,
  onEditCommunityItem,
  onDeleteCommunityItem,
  onSelectRelated,
  onOpenAuth,
  onOpenAccessibilityAssistant,
  onClose,
}: ItemDetailModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const catMeta = CATEGORY_META[item.category];
  const isCommunity = Boolean(item.isUserSubmitted);
  const isOwnContribution = Boolean(
    (currentUserUid && item.authorUid === currentUserUid) || item.authorUid === 'local'
  );
  const displayYear = item.yearLabel || (item.year > 0 ? String(item.year) : 'Período abierto');
  const acc = item.accessibility;

  const suggestedSpaceForAi =
    item.category === 'espacios' || item.category === 'teatro' || item.category === 'eventos'
      ? item.title
      : item.whereToExperience;
  const suggestedLocationForAi =
    item.location !== item.province ? `${item.location}, ${item.province}` : item.province;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B2239]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="folio-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white border border-[#B4D2EE] rounded-sm shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Albiceleste Stripe */}
        <div className="h-1.5 w-full flex" aria-hidden="true">
          <span className="flex-1 bg-[#6CB4EE]" />
          <span className="flex-1 bg-white" />
          <span className="flex-1 bg-[#6CB4EE]" />
        </div>

        {/* Top Folio Bar */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 px-6 sm:px-8 py-4 bg-white/95 backdrop-blur-sm border-b border-[#DCEBFA]">
          <div className="flex items-center gap-2 text-xs text-[#3A546E]">
            <span className="font-mono tabular-nums text-[#526D88]">{item.accessionCode}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#0B5394]">{catMeta.singular}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isOwnContribution && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditCommunityItem(item);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0B5394] border border-[#C5DCF2] rounded-sm hover:bg-[#EAF3FB] cursor-pointer min-h-[38px]"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onDeleteCommunityItem(item.id);
                    onClose();
                  }}
                  aria-label="Eliminar mi recomendación"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#991B1B] border border-[#FCA5A5] rounded-sm hover:bg-[#FEE2E2]/60 cursor-pointer min-h-[38px]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Eliminar</span>
                </button>
              </>
            )}

            {isCommunity && (
              <button
                type="button"
                onClick={() => onToggleLike(item.id)}
                aria-pressed={isLiked}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-sm border transition-colors cursor-pointer min-h-[38px] ${
                  isLiked
                    ? 'bg-[#FFF8E7] border-[#D99B16] text-[#8A5E00]'
                    : 'bg-white border-[#C5DCF2] text-[#3A546E] hover:border-[#D99B16] hover:text-[#8A5E00]'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Recomiendo</span>
                <span className="font-mono tabular-nums">({item.likesCount ?? 0})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleSave(item.id)}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-sm border transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
                isSaved
                  ? 'bg-[#0B5394] border-[#0B5394] text-white'
                  : 'bg-white border-[#C5DCF2] text-[#0B2239] hover:border-[#0B5394]'
              }`}
            >
              {isSaved ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#F5B727]" aria-hidden="true" />
                  <span>En Mi Lista</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Guardar</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ficha curatorial"
              className="p-2 text-[#3A546E] hover:text-[#0B2239] hover:bg-[#EAF3FB] rounded-sm transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Folio Content */}
        <div className="p-6 sm:p-8">
          {isCommunity && (
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#8A5E00]">
              <Sun className="w-4 h-4 text-[#D99B16] shrink-0" aria-hidden="true" />
              <span>
                Aporte de la comunidad · por {item.authorName || 'Colaborador'}
                {item.authorProvincia ? ` (${item.authorProvincia})` : ''}
              </span>
            </div>
          )}

          <h2
            id="folio-title"
            className="font-serif text-3xl sm:text-4xl font-semibold text-[#0B2239] leading-tight text-balance"
          >
            {item.title}
          </h2>
          <p className="mt-2 text-base text-[#3A546E]">{item.creator}</p>

          {item.image && (
            <figure className="mt-6">
              <div className="aspect-[16/9] bg-[#EAF3FB] border border-[#C5DCF2] overflow-hidden rounded-sm">
                <EditorialImage
                  src={item.image}
                  alt={item.imageAlt ?? item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="mt-2 text-xs font-serif italic text-[#526D88]">
                {item.imageAlt}
              </figcaption>
            </figure>
          )}

          {/* Museum Accession Metadata Grid */}
          <dl className="mt-6 border-y border-[#DCEBFA] divide-y divide-[#DCEBFA] text-sm">
            <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-wider text-[#0B5394]">
                Año o período
              </dt>
              <dd className="sm:col-span-8 font-mono tabular-nums text-[#0B2239]">{displayYear}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-wider text-[#0B5394]">
                Territorio
              </dt>
              <dd className="sm:col-span-8 text-[#0B2239]">
                {item.location !== item.province
                  ? `${item.location} (${item.province})`
                  : item.province}
              </dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-wider text-[#0B5394]">
                Género y corriente
              </dt>
              <dd className="sm:col-span-8 text-[#0B2239]">{item.genre}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-4 text-xs font-semibold uppercase tracking-wider text-[#0B5394]">
                Dónde experimentar
              </dt>
              <dd className="sm:col-span-8 text-[#3A546E]">{item.whereToExperience}</dd>
            </div>
          </dl>

          {/* Editorial Essay with Drop Cap */}
          <div className="mt-7 max-w-[68ch]">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#0B5394] mb-3">
              {isCommunity ? 'Reseña de quien recomienda' : 'Por qué merece ser visitada o leída'}
            </h3>
            <p className="text-base text-[#0B2239] leading-[1.75] first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:leading-none first-letter:text-[#0B5394]">
              {item.editorialEssay}
            </p>
          </div>

          {/* Pull Quote */}
          {item.pullQuote && (
            <blockquote className="my-8 py-6 border-y border-[#C5DCF2] text-center max-w-2xl mx-auto">
              <p className="font-serif italic text-xl sm:text-2xl text-[#0B2239] leading-relaxed">
                “{item.pullQuote}”
              </p>
              {item.quoteAttribution && (
                <footer className="mt-2.5 text-xs font-semibold tracking-wider uppercase text-[#8A5E00]">
                  — {item.quoteAttribution}
                </footer>
              )}
            </blockquote>
          )}

          {/* Accessibility & CUD Block */}
          <section
            aria-labelledby={`acc-heading-${item.id}`}
            className="mt-7 p-5 bg-[#F5F9FD] border border-[#C5DCF2] rounded-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DCEBFA]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#0B5394]">
                  Derechos Culturales e Infraestructura
                </p>
                <h3
                  id={`acc-heading-${item.id}`}
                  className="font-serif text-xl font-semibold text-[#0B2239]"
                >
                  Accesibilidad y CUD
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenAccessibilityAssistant(
                    suggestedSpaceForAi,
                    suggestedLocationForAi,
                    catMeta.label
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-[#0B5394] text-[#0B5394] rounded-sm hover:bg-[#EAF3FB] transition-colors cursor-pointer min-h-[36px]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D99B16]" aria-hidden="true" />
                <span>Consultar accesibilidad y CUD</span>
              </button>
            </div>

            {acc ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-white border border-[#DCEBFA] rounded-sm">
                    <p className="font-semibold text-[#0B5394] flex items-center gap-1.5">
                      <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Movilidad reducida</span>
                    </p>
                    <p className="mt-1 font-semibold text-[#0B2239]">
                      {getWheelchairShortLabel(acc.wheelchairAccess)}
                    </p>
                  </div>

                  <div className="p-3 bg-white border border-[#DCEBFA] rounded-sm">
                    <p className="font-semibold text-[#8A5E00] flex items-center gap-1.5">
                      <TicketCheck className="w-3.5 h-3.5 text-[#D99B16]" aria-hidden="true" />
                      <span>Política CUD</span>
                    </p>
                    <p className="mt-1 font-semibold text-[#0B2239]">
                      {getCudLabel(acc.cudAccepted)}
                    </p>
                  </div>

                  <div className="p-3 bg-white border border-[#DCEBFA] rounded-sm">
                    <p className="font-semibold text-[#0B5394]">Acompañante</p>
                    <p className="mt-1 font-semibold text-[#0B2239]">
                      {getCompanionLabel(acc.includesCompanion)}
                    </p>
                  </div>
                </div>

                <dl className="space-y-2.5 text-xs text-[#3A546E]">
                  <div>
                    <dt className="font-semibold text-[#0B2239]">Infraestructura física:</dt>
                    <dd className="mt-0.5 leading-relaxed">{acc.details}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#0B2239]">Gestión de entrada con CUD:</dt>
                    <dd className="mt-0.5 leading-relaxed">{acc.cudInstructions}</dd>
                  </div>
                </dl>

                <p className="text-[11px] text-[#8A5E00] bg-[#FFF8E7] border border-[#D99B16]/50 px-3 py-2 rounded-sm">
                  {acc.verificationNote}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#3A546E] leading-relaxed">
                Esta ficha corresponde a una obra o publicación general. Si planeás visitar una
                sala, librería o cine para disfrutarla, podés usar{' '}
                <strong className="text-[#0B2239]">«Consultar accesibilidad y CUD»</strong> para
                verificar rampas, ascensores y cupos con CUD del espacio específico.
              </p>
            )}
          </section>

          {/* Personal Note Box */}
          <div className="mt-7 p-5 bg-[#EAF3FB]/70 border border-[#C5DCF2] rounded-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`note-${item.id}`}
                className="block text-xs font-semibold uppercase tracking-wider text-[#0B5394]"
              >
                Nota personal de lectura o visita
              </label>
              {!isAuthenticated && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-xs font-semibold text-[#0B5394] underline underline-offset-4 cursor-pointer"
                >
                  Creá tu cuenta gratis para guardar en la nube
                </button>
              )}
            </div>
            <textarea
              id={`note-${item.id}`}
              rows={2}
              maxLength={500}
              value={userNote}
              onChange={(e) => onUpdateNote(item.id, e.target.value)}
              placeholder="Anotá con quién ir, qué edición buscar o tus impresiones..."
              className="mt-2 w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] placeholder:text-[#526D88] focus:outline-none focus:border-[#0B5394]"
            />
          </div>

          {/* Related Recommendations */}
          {relatedItems.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#DCEBFA]">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#0B5394]">
                Otras fichas de {catMeta.label}
              </h3>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedItems.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectRelated(rel.id)}
                    className="text-left p-4 bg-[#F5F9FD] border border-[#C5DCF2] rounded-sm hover:border-[#0B5394] transition-colors cursor-pointer"
                  >
                    <p className="font-mono text-[11px] text-[#526D88] tabular-nums">
                      {rel.accessionCode} · {rel.yearLabel || (rel.year > 0 ? rel.year : 'Actual')}
                    </p>
                    <p className="mt-1 font-serif text-lg font-semibold text-[#0B2239]">
                      {rel.title}
                    </p>
                    <p className="text-xs text-[#3A546E]">{rel.creator}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
