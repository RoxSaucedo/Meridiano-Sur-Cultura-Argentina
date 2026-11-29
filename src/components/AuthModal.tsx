import { FormEvent, useEffect, useState } from 'react';
import { AlertTriangle, Laptop, LogOut, Mail, RefreshCw, UserCheck, X } from 'lucide-react';
import { User } from 'firebase/auth';
import { ARGENTINE_PROVINCES } from '../data/cultureCatalog';
import { FirebaseDiagnostic, verifyFirebaseConfig } from '../firebase';
import { CultureCategory, UserProfile } from '../types/culture';

interface AuthModalProps {
  isOpen: boolean;
  user: User | null;
  localProfile: UserProfile | null;
  profile: UserProfile | null;
  authLoading: boolean;
  authError: FirebaseDiagnostic | null;
  dbError: FirebaseDiagnostic | null;
  onClose: () => void;
  onClearAuthError: () => void;
  onGoogleSignIn: () => Promise<void>;
  onEmailSignUp: (email: string, password: string, displayName?: string) => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onRetryCloudProfileSync: () => Promise<void>;
  onSaveProfile: (
    displayName: string,
    provincia: string,
    disciplinaFavorita: CultureCategory,
    bioBreve: string
  ) => Promise<void>;
  onCreateOrUpdateLocalProfile: (
    displayName: string,
    provincia: string,
    disciplinaFavorita: CultureCategory,
    bioBreve: string
  ) => void;
  onClearLocalProfile: () => void;
  onSignOut: () => Promise<void>;
}

type AuthTab = 'google' | 'email';
type EmailMode = 'register' | 'login';

export function AuthModal({
  isOpen,
  user,
  localProfile,
  profile,
  authLoading,
  authError,
  dbError,
  onClose,
  onClearAuthError,
  onGoogleSignIn,
  onEmailSignUp,
  onEmailSignIn,
  onRetryCloudProfileSync,
  onSaveProfile,
  onCreateOrUpdateLocalProfile,
  onClearLocalProfile,
  onSignOut,
}: AuthModalProps) {
  const [authTab, setAuthTab] = useState<AuthTab>('google');
  const [emailMode, setEmailMode] = useState<EmailMode>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [showLocalForm, setShowLocalForm] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [provincia, setProvincia] = useState('CABA');
  const [disciplinaFavorita, setDisciplinaFavorita] = useState<CultureCategory>('libros');
  const [bioBreve, setBioBreve] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState('');

  const activeProfile = user ? profile : localProfile;
  const configCheck = verifyFirebaseConfig();

  useEffect(() => {
    if (activeProfile) {
      setDisplayName(activeProfile.displayName);
      setProvincia(activeProfile.provincia);
      setDisciplinaFavorita(activeProfile.disciplinaFavorita);
      setBioBreve(activeProfile.bioBreve ?? '');
    } else if (user) {
      setDisplayName(user.displayName || user.email?.split('@')[0] || 'Lector argentino');
      setBioBreve('');
    } else {
      setDisplayName('');
      setProvincia('CABA');
      setDisciplinaFavorita('libros');
      setBioBreve('');
    }
  }, [activeProfile, user]);

  useEffect(() => {
    if (!isOpen) return;
    setSavedFeedback('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (emailMode === 'register') {
      await onEmailSignUp(email.trim(), password, registerName.trim() || undefined);
    } else {
      await onEmailSignIn(email.trim(), password);
    }
  };

  const handleSubmitProfile = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    if (!cleanName) return;
    setSaving(true);
    setSavedFeedback('');
    try {
      if (user) {
        await onSaveProfile(cleanName, provincia, disciplinaFavorita, bioBreve.trim().slice(0, 240));
        setSavedFeedback('Perfil actualizado.');
      } else {
        onCreateOrUpdateLocalProfile(
          cleanName,
          provincia,
          disciplinaFavorita,
          bioBreve.trim().slice(0, 240)
        );
        setShowLocalForm(false);
        setSavedFeedback('Perfil local guardado en este navegador.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2239]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white border border-[#B4D2EE] rounded-sm shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full flex" aria-hidden="true">
          <span className="flex-1 bg-[#6CB4EE]" />
          <span className="flex-1 bg-white" />
          <span className="flex-1 bg-[#6CB4EE]" />
        </div>

        <div className="px-6 py-4 border-b border-[#DCEBFA] flex items-center justify-between gap-4 bg-[#F5F9FD]">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#0B5394] font-semibold">
              Acceso Libre y Gratuito
            </p>
            <h2 id="account-modal-title" className="font-serif text-2xl font-semibold text-[#0B2239]">
              {user
                ? 'Tu cuenta en Meridiano Sur'
                : localProfile
                  ? 'Perfil local activo'
                  : 'Creá tu cuenta gratuita'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de cuenta"
            className="p-2 text-[#3A546E] hover:text-[#0B2239] rounded-sm cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {!configCheck.valid && (
            <div
              role="alert"
              className="p-3.5 text-xs bg-[#FEE2E2]/70 border border-[#FCA5A5] text-[#991B1B] rounded-sm"
            >
              <p className="font-semibold">Configuración de Firebase incompleta</p>
              <p className="mt-1 font-mono">Faltan: {configCheck.missingKeys.join(', ')}</p>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="p-3.5 text-xs bg-[#FEE2E2]/75 border border-[#FCA5A5] text-[#991B1B] rounded-sm space-y-1.5"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-medium leading-relaxed">{authError.message}</p>
              </div>
              <div className="pt-1.5 border-t border-[#FCA5A5]/60 font-mono text-[11px] break-all text-[#7F1D1D]">
                <p>Código: {authError.code}</p>
                <p className="mt-0.5 opacity-90">Detalle: {authError.rawMessage}</p>
              </div>
            </div>
          )}

          {dbError && (
            <div
              role="alert"
              className="p-3.5 text-xs bg-[#FFF8E7] border border-[#D99B16] text-[#8A5E00] rounded-sm space-y-1.5"
            >
              <p className="font-semibold leading-relaxed">{dbError.message}</p>
              <div className="pt-1 border-t border-[#D99B16]/40 font-mono text-[11px] break-all">
                <p>Código Firestore: {dbError.code}</p>
                <p className="mt-0.5">Detalle: {dbError.rawMessage}</p>
              </div>
              {user && (
                <button
                  type="button"
                  onClick={onRetryCloudProfileSync}
                  className="inline-flex items-center gap-1.5 mt-1 font-semibold underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  <span>Reintentar guardado en Firestore</span>
                </button>
              )}
            </div>
          )}

          {/* CASE 1: Logged in with Firebase OR active local fallback profile */}
          {user || (localProfile && !showLocalForm) ? (
            <form onSubmit={handleSubmitProfile} className="space-y-4">
              {user ? (
                <div className="p-3.5 bg-[#EAF3FB] border border-[#C5DCF2] rounded-sm flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0B5394] flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cuenta gratuita conectada</span>
                    </p>
                    <p className="text-xs text-[#3A546E] truncate mt-0.5">
                      {user.email || user.uid}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B2239] bg-white border border-[#C5DCF2] rounded-sm hover:border-[#0B5394] cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salir</span>
                  </button>
                </div>
              ) : (
                <div className="p-3.5 bg-[#FFF8E7] border border-[#D99B16] rounded-sm flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#8A5E00] flex items-center gap-1.5">
                      <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Perfil local en este navegador</span>
                    </p>
                    <p className="text-xs text-[#3A546E] mt-0.5">
                      Tu lista, notas y borradores se guardan localmente.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClearLocalProfile();
                      setShowLocalForm(false);
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium text-[#0B2239] bg-white border border-[#C5DCF2] rounded-sm hover:border-[#0B5394] cursor-pointer shrink-0"
                  >
                    Conectar nube
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="acc-name" className="block text-xs font-medium text-[#3A546E] mb-1">
                  Nombre público en el archivo
                </label>
                <input
                  id="acc-name"
                  type="text"
                  required
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="acc-prov" className="block text-xs font-medium text-[#3A546E] mb-1">
                    Provincia
                  </label>
                  <select
                    id="acc-prov"
                    value={provincia}
                    onChange={(e) => setProvincia(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
                  >
                    {ARGENTINE_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="acc-disc" className="block text-xs font-medium text-[#3A546E] mb-1">
                    Disciplina favorita
                  </label>
                  <select
                    id="acc-disc"
                    value={disciplinaFavorita}
                    onChange={(e) => setDisciplinaFavorita(e.target.value as CultureCategory)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
                  >
                    <option value="libros">Libros</option>
                    <option value="cine">Cine</option>
                    <option value="teatro">Teatro</option>
                    <option value="musica">Música</option>
                    <option value="espacios">Arte y Espacios</option>
                    <option value="eventos">Eventos y Ciclos</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="acc-bio" className="block text-xs font-medium text-[#3A546E] mb-1">
                  Biografía breve (opcional)
                </label>
                <textarea
                  id="acc-bio"
                  rows={2}
                  maxLength={240}
                  value={bioBreve}
                  onChange={(e) => setBioBreve(e.target.value)}
                  placeholder="Ej. Lector de narrativa contemporánea y habitué de salas independientes en Rosario."
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
                />
              </div>

              {savedFeedback && (
                <p className="text-xs font-medium text-[#0B5394]">{savedFeedback}</p>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-[#3A546E] hover:text-[#0B2239] cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 text-xs font-semibold bg-[#0B5394] text-white rounded-md hover:bg-[#083D6E] disabled:opacity-60 transition-colors cursor-pointer min-h-[40px]"
                >
                  {saving ? 'Guardando...' : 'Guardar perfil'}
                </button>
              </div>
            </form>
          ) : showLocalForm ? (
            /* CASE 2: Creating local fallback profile */
            <form onSubmit={handleSubmitProfile} className="space-y-4">
              <div className="p-3 bg-[#EAF3FB] border border-[#C5DCF2] rounded-sm text-xs text-[#3A546E]">
                Creá tu perfil en este navegador para guardar tu lista cultural, tus notas y
                borradores de recomendaciones sin depender de Firebase Auth.
              </div>

              <div>
                <label htmlFor="loc-name" className="block text-xs font-medium text-[#3A546E] mb-1">
                  Nombre o seudónimo *
                </label>
                <input
                  id="loc-name"
                  type="text"
                  required
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ej. Lucía Fernández"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="loc-prov" className="block text-xs font-medium text-[#3A546E] mb-1">
                    Provincia
                  </label>
                  <select
                    id="loc-prov"
                    value={provincia}
                    onChange={(e) => setProvincia(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239]"
                  >
                    {ARGENTINE_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="loc-disc" className="block text-xs font-medium text-[#3A546E] mb-1">
                    Disciplina favorita
                  </label>
                  <select
                    id="loc-disc"
                    value={disciplinaFavorita}
                    onChange={(e) => setDisciplinaFavorita(e.target.value as CultureCategory)}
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
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowLocalForm(false)}
                  className="text-xs font-medium text-[#3A546E] hover:text-[#0B2239] cursor-pointer"
                >
                  Volver a Google / Email
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold bg-[#0B5394] text-white rounded-md hover:bg-[#083D6E] cursor-pointer min-h-[40px]"
                >
                  Activar perfil local
                </button>
              </div>
            </form>
          ) : (
            /* CASE 3: Sign-in / Register Form (Google + Email/Password + Local fallback) */
            <div className="space-y-5">
              <div
                role="tablist"
                aria-label="Método de acceso gratuito"
                className="grid grid-cols-2 gap-1 p-1 bg-[#EAF3FB] border border-[#C5DCF2] rounded-md"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={authTab === 'google'}
                  onClick={() => {
                    setAuthTab('google');
                    onClearAuthError();
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                    authTab === 'google'
                      ? 'bg-[#0B5394] text-white'
                      : 'text-[#3A546E] hover:text-[#0B2239]'
                  }`}
                >
                  Con Google
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authTab === 'email'}
                  onClick={() => {
                    setAuthTab('email');
                    onClearAuthError();
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                    authTab === 'email'
                      ? 'bg-[#0B5394] text-white'
                      : 'text-[#3A546E] hover:text-[#0B2239]'
                  }`}
                >
                  Email y Contraseña
                </button>
              </div>

              {authTab === 'google' ? (
                <div className="space-y-4">
                  <p className="text-sm text-[#3A546E] leading-relaxed">
                    Registrarte es 100% gratuito. Con tu cuenta podés publicar recomendaciones
                    culturales, apoyar aportes de la comunidad y guardar tu lista en la nube.
                  </p>

                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={onGoogleSignIn}
                    className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 text-sm font-semibold bg-[#0B5394] text-white rounded-md hover:bg-[#083D6E] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                      />
                    </svg>
                    <span>
                      {authLoading ? 'Conectando...' : 'Crear cuenta o ingresar gratis con Google'}
                    </span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEmailSubmit} className="space-y-3.5">
                  <div className="flex items-center justify-between border-b border-[#DCEBFA] pb-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setEmailMode('register');
                        onClearAuthError();
                      }}
                      className={`font-semibold cursor-pointer ${
                        emailMode === 'register'
                          ? 'text-[#0B5394] underline underline-offset-4'
                          : 'text-[#526D88] hover:text-[#0B2239]'
                      }`}
                    >
                      Crear cuenta nueva
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmailMode('login');
                        onClearAuthError();
                      }}
                      className={`font-semibold cursor-pointer ${
                        emailMode === 'login'
                          ? 'text-[#0B5394] underline underline-offset-4'
                          : 'text-[#526D88] hover:text-[#0B2239]'
                      }`}
                    >
                      Ya tengo cuenta (Ingresar)
                    </button>
                  </div>

                  {emailMode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-reg-name"
                        className="block text-xs font-medium text-[#3A546E] mb-1"
                      >
                        Nombre público (opcional)
                      </label>
                      <input
                        id="auth-reg-name"
                        type="text"
                        maxLength={80}
                        value={registerName}
                        onChange={(e) => setRegisterName(e.target.value)}
                        placeholder="Ej. Lucía Fernández"
                        className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs font-medium text-[#3A546E] mb-1"
                    >
                      Correo electrónico *
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@correo.com"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-medium text-[#3A546E] mb-1"
                    >
                      Contraseña * (mínimo 6 caracteres)
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#C5DCF2] rounded-sm text-[#0B2239] focus:outline-none focus:border-[#0B5394]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#0B5394] text-white rounded-md hover:bg-[#083D6E] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {authLoading
                        ? 'Procesando...'
                        : emailMode === 'register'
                          ? 'Crear cuenta gratuita'
                          : 'Ingresar con mi correo'}
                    </span>
                  </button>
                </form>
              )}

              {/* Local Browser Fallback Option */}
              <div
                className={`pt-4 border-t border-[#DCEBFA] ${
                  authError?.isEnvironmentBlocked ? 'bg-[#FFF8E7]/70 -mx-6 px-6 pb-2' : ''
                }`}
              >
                <p className="text-xs text-[#3A546E] leading-relaxed">
                  {authError?.isEnvironmentBlocked
                    ? 'Si Firebase Auth sigue bloqueado en este entorno o navegador, podés usar el modo local sin perder tus datos:'
                    : '¿Preferís no vincular un correo todavía?'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowLocalForm(true);
                    onClearAuthError();
                  }}
                  className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-[#0B5394] hover:underline underline-offset-4 cursor-pointer"
                >
                  <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Continuar con perfil local en este navegador</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
