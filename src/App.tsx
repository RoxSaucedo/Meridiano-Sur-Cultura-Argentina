import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AccessibilityAssistantModal } from './components/AccessibilityAssistantModal';
import { AuthModal } from './components/AuthModal';
import { CatalogSection, SortOrder, SourceFilter } from './components/CatalogSection';
import { DossierSection } from './components/DossierSection';
import { EditorialHero } from './components/EditorialHero';
import { FederalRoutesSection } from './components/FederalRoutesSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ItemDetailModal } from './components/ItemDetailModal';
import { SavedListDrawer } from './components/SavedListDrawer';
import { SuggestModal } from './components/SuggestModal';
import { INITIAL_CATALOG } from './data/cultureCatalog';
import {
  auth,
  db,
  FirebaseDiagnostic,
  formatFirebaseAuthError,
  formatFirestoreDiagnostic,
  googleProvider,
  logFirestoreError,
  OperationType,
} from './firebase';
import {
  AccessibilityInfo,
  CultureCategory,
  CultureEra,
  CultureItem,
  CudAcceptanceLevel,
  UserProfile,
  WheelchairAccessLevel,
} from './types/culture';

const STORAGE_SAVED_KEY = 'meridiano_sur_saved_ids_v1';
const STORAGE_NOTES_KEY = 'meridiano_sur_notes_v1';
const STORAGE_LOCAL_PROFILE_KEY = 'meridiano_sur_local_profile_v1';
const STORAGE_LOCAL_RECS_KEY = 'meridiano_sur_local_recs_v1';
const SESSION_REDIRECT_FLAG = 'meridiano_sur_auth_redirect';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function buildCommunityAccessibility(
  wheelchairRaw: unknown,
  cudRaw: unknown,
  detailsRaw: unknown,
  category: CultureCategory
): AccessibilityInfo | undefined {
  const wheelchairAccess: WheelchairAccessLevel =
    wheelchairRaw === 'total' || wheelchairRaw === 'parcial' || wheelchairRaw === 'no_verificado'
      ? wheelchairRaw
      : 'no_verificado';

  const cudAccepted: CudAcceptanceLevel =
    cudRaw === 'si' ||
    cudRaw === 'con_reserva' ||
    cudRaw === 'no_aplica' ||
    cudRaw === 'no_verificado'
      ? cudRaw
      : 'no_verificado';

  const details = typeof detailsRaw === 'string' ? detailsRaw.trim().slice(0, 280) : '';

  const shouldAttach =
    wheelchairAccess !== 'no_verificado' ||
    cudAccepted !== 'no_verificado' ||
    details.length > 0 ||
    category === 'espacios' ||
    category === 'teatro' ||
    category === 'eventos';

  if (!shouldAttach) return undefined;

  return {
    wheelchairAccess,
    cudAccepted,
    includesCompanion:
      cudAccepted === 'si' || cudAccepted === 'con_reserva' ? 'segun_cud' : 'no_verificado',
    details:
      details ||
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
  };
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<FirebaseDiagnostic | null>(null);
  const [dbError, setDbError] = useState<FirebaseDiagnostic | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [localProfile, setLocalProfile] = useState<UserProfile | null>(() =>
    readStoredJson<UserProfile | null>(STORAGE_LOCAL_PROFILE_KEY, null)
  );
  const [localDrafts, setLocalDrafts] = useState<CultureItem[]>(() =>
    readStoredJson<CultureItem[]>(STORAGE_LOCAL_RECS_KEY, [])
  );

  const [communityItems, setCommunityItems] = useState<CultureItem[]>([]);
  const [localSavedIds, setLocalSavedIds] = useState<string[]>(() =>
    readStoredJson<string[]>(STORAGE_SAVED_KEY, ['lib-ficciones', 'cin-nueve-reinas', 'tea-coleman'])
  );
  const [localNotesMap, setLocalNotesMap] = useState<Record<string, string>>(() =>
    readStoredJson<Record<string, string>>(STORAGE_NOTES_KEY, {})
  );

  const [cloudSavedIds, setCloudSavedIds] = useState<string[]>([]);
  const [cloudNotesMap, setCloudNotesMap] = useState<Record<string, string>>({});
  const [likedIds, setLikedIds] = useState<string[]>([]);

  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<CultureCategory | 'all'>('all');
  const [selectedEra, setSelectedEra] = useState<CultureEra | 'all'>('all');
  const [wheelchairOnly, setWheelchairOnly] = useState(false);
  const [cudOnly, setCudOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('curated');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<CultureItem | null>(null);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [aiAssistantState, setAiAssistantState] = useState<{
    isOpen: boolean;
    spaceName: string;
    location: string;
    category: string;
  }>({
    isOpen: false,
    spaceName: '',
    location: '',
    category: '',
  });

  const noteDebounceRef = useRef<Record<string, number>>({});
  const pendingDisplayNameRef = useRef<string | null>(null);

  const isCloudAuthenticated = Boolean(user);
  const isAuthenticated = Boolean(user || localProfile);
  const currentUserUid = user ? user.uid : localProfile ? 'local' : null;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(localSavedIds));
    } catch {
      // Ignore storage errors
    }
  }, [localSavedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(localNotesMap));
    } catch {
      // Ignore storage errors
    }
  }, [localNotesMap]);

  useEffect(() => {
    try {
      if (localProfile) {
        window.localStorage.setItem(STORAGE_LOCAL_PROFILE_KEY, JSON.stringify(localProfile));
      } else {
        window.localStorage.removeItem(STORAGE_LOCAL_PROFILE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [localProfile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LOCAL_RECS_KEY, JSON.stringify(localDrafts));
    } catch {
      // Ignore storage errors
    }
  }, [localDrafts]);

  // Complete Google signInWithRedirect flow if returning from redirect
  useEffect(() => {
    let active = true;
    const hadPendingRedirect = (() => {
      try {
        return window.sessionStorage.getItem(SESSION_REDIRECT_FLAG) === '1';
      } catch {
        return false;
      }
    })();

    getRedirectResult(auth)
      .then((result) => {
        try {
          window.sessionStorage.removeItem(SESSION_REDIRECT_FLAG);
        } catch {
          // Ignore storage errors
        }
        if (!active) return;
        if (result?.user) {
          setAuthError(null);
        } else if (hadPendingRedirect && !auth.currentUser) {
          setAuthError({
            code: 'auth/redirect-cancelled-or-blocked',
            rawMessage: 'getRedirectResult returned null after redirect attempt.',
            isEnvironmentBlocked: true,
            message:
              'La redirección de Google volvió sin sesión activa (puede ocurrir si el navegador bloquea cookies de terceros o si cerraste la pantalla de Google). Probá con Correo y Contraseña o continuá con un perfil local.',
          });
          setIsAuthModalOpen(true);
        }
      })
      .catch((error) => {
        try {
          window.sessionStorage.removeItem(SESSION_REDIRECT_FLAG);
        } catch {
          // Ignore storage errors
        }
        if (!active) return;
        setAuthError(formatFirebaseAuthError(error));
        setIsAuthModalOpen(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const ensureUserProfile = useCallback(async (firebaseUser: User) => {
    setDbError(null);
    const profilePath = `users/${firebaseUser.uid}`;
    const privatePath = `users/${firebaseUser.uid}/private/info`;

    const pendingName = pendingDisplayNameRef.current;
    pendingDisplayNameRef.current = null;

    const defaultName =
      (
        pendingName ||
        firebaseUser.displayName ||
        firebaseUser.email?.split('@')[0] ||
        'Lector argentino'
      )
        .trim()
        .slice(0, 80) || 'Lector argentino';

    const fallbackProfile: UserProfile = {
      uid: firebaseUser.uid,
      displayName: defaultName,
      provincia: 'CABA',
      disciplinaFavorita: 'libros',
      bioBreve: '',
    };

    try {
      const profileRef = doc(db, 'users', firebaseUser.uid);
      const profileSnap = await getDoc(profileRef);

      if (profileSnap.exists()) {
        const data = profileSnap.data();
        const resolvedName = pendingName || String(data.displayName || defaultName);
        if (pendingName && pendingName !== data.displayName) {
          await updateDoc(profileRef, {
            displayName: pendingName,
            updatedAt: serverTimestamp(),
          });
        }
        setProfile({
          uid: firebaseUser.uid,
          displayName: resolvedName,
          provincia: String(data.provincia || 'CABA'),
          disciplinaFavorita: (data.disciplinaFavorita as CultureCategory) || 'libros',
          bioBreve: String(data.bioBreve || ''),
        });
      } else {
        const batch = writeBatch(db);
        batch.set(profileRef, {
          uid: firebaseUser.uid,
          displayName: defaultName,
          provincia: 'CABA',
          disciplinaFavorita: 'libros',
          bioBreve: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'users', firebaseUser.uid, 'private', 'info'), {
          uid: firebaseUser.uid,
          email: (firebaseUser.email || 'sin-correo@meridianosur.ar').slice(0, 160),
          createdAt: serverTimestamp(),
        });
        await batch.commit();

        setProfile(fallbackProfile);
      }
    } catch (error) {
      logFirestoreError(error, OperationType.WRITE, `${profilePath} | ${privatePath}`);
      setDbError(formatFirestoreDiagnostic(error));
      setProfile((prev) => prev ?? fallbackProfile);
    }
  }, []);

  // Listen to Firebase Auth state & sync users/{uid} without blocking on Firestore failures
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setProfile(null);
        setDbError(null);
        setCloudSavedIds([]);
        setCloudNotesMap({});
        setLikedIds([]);
        return;
      }

      setAuthError(null);
      await ensureUserProfile(firebaseUser);
    });

    return () => unsubscribe();
  }, [ensureUserProfile]);

  // Listen to public community_recommendations
  useEffect(() => {
    const recsQuery = query(
      collection(db, 'community_recommendations'),
      where('isPublic', '==', true)
    );
    const unsubscribe = onSnapshot(
      recsQuery,
      (snapshot) => {
        const loaded: CultureItem[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const category = (d.category as CultureCategory) || 'libros';
          loaded.push({
            id: docSnap.id,
            accessionCode: String(d.accessionCode || 'AR-COM'),
            title: String(d.title || ''),
            creator: String(d.creator || ''),
            year: Number(d.year || 0),
            yearLabel: typeof d.yearLabel === 'string' && d.yearLabel ? d.yearLabel : undefined,
            category,
            era: (d.era as CultureEra) || 'contemporaneo',
            genre: String(d.genre || ''),
            location: String(d.location || ''),
            province: String(d.province || 'Argentina'),
            summary: String(d.summary || ''),
            editorialEssay: String(d.editorialEssay || d.summary || ''),
            whereToExperience: String(d.whereToExperience || ''),
            pullQuote: typeof d.pullQuote === 'string' && d.pullQuote ? d.pullQuote : undefined,
            accessibility: buildCommunityAccessibility(
              d.wheelchairAccess,
              d.cudAccepted,
              d.accessibilityDetails,
              category
            ),
            isUserSubmitted: true,
            authorUid: String(d.authorUid || ''),
            authorName: String(d.authorName || ''),
            authorProvincia: String(d.authorProvincia || ''),
            likesCount: Number(d.likesCount ?? 0),
          });
        });
        setCommunityItems(loaded);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, 'community_recommendations');
      }
    );

    return () => unsubscribe();
  }, []);

  // Sync user's liked status for visible community recommendations
  useEffect(() => {
    if (!authReady || !user || communityItems.length === 0) {
      setLikedIds([]);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const checks = await Promise.all(
          communityItems.map(async (item) => {
            const likeRef = doc(db, 'community_recommendations', item.id, 'likes', user.uid);
            const snap = await getDoc(likeRef);
            return snap.exists() ? item.id : null;
          })
        );
        if (!cancelled) {
          setLikedIds(checks.filter((id): id is string => Boolean(id)));
        }
      } catch (error) {
        logFirestoreError(error, OperationType.GET, 'community_recommendations/likes');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user, communityItems]);

  // Listen to authenticated user's saved cultural items
  useEffect(() => {
    if (!authReady || !user) return;
    const savedPath = `users/${user.uid}/savedItems`;
    const savedQuery = query(collection(db, savedPath), where('userId', '==', user.uid));

    const unsubscribe = onSnapshot(
      savedQuery,
      (snapshot) => {
        const ids: string[] = [];
        const notes: Record<string, string> = {};
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const itemId = String(d.itemId || docSnap.id);
          ids.push(itemId);
          if (typeof d.note === 'string' && d.note.length > 0) {
            notes[itemId] = d.note;
          }
        });
        setCloudSavedIds(ids);
        setCloudNotesMap(notes);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, savedPath);
        setDbError(formatFirestoreDiagnostic(error));
      }
    );

    return () => unsubscribe();
  }, [authReady, user]);

  const savedIds = isCloudAuthenticated && !dbError ? cloudSavedIds : localSavedIds;
  const notesMap = isCloudAuthenticated && !dbError ? cloudNotesMap : localNotesMap;

  const allItems = useMemo(
    () => [...localDrafts, ...communityItems, ...INITIAL_CATALOG],
    [localDrafts, communityItems]
  );

  const countsByCategory = useMemo(() => {
    const counts: Record<CultureCategory, number> = {
      libros: 0,
      cine: 0,
      teatro: 0,
      musica: 0,
      espacios: 0,
      eventos: 0,
    };
    for (const item of allItems) {
      counts[item.category] += 1;
    }
    return counts;
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = allItems.filter((item) => {
      if (sourceFilter === 'editorial' && item.isUserSubmitted) return false;
      if (sourceFilter === 'community' && !item.isUserSubmitted) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedEra !== 'all' && item.era !== selectedEra) return false;

      if (wheelchairOnly) {
        const accLevel = item.accessibility?.wheelchairAccess;
        if (accLevel !== 'total' && accLevel !== 'parcial') return false;
      }

      if (cudOnly) {
        const cudLevel = item.accessibility?.cudAccepted;
        if (cudLevel !== 'si' && cudLevel !== 'con_reserva') return false;
      }

      if (q) {
        const haystack = [
          item.title,
          item.creator,
          item.genre,
          item.location,
          item.province,
          item.summary,
          item.whereToExperience,
          item.accessionCode,
          item.authorName ?? '',
          item.accessibility?.details ?? '',
          item.accessibility?.cudInstructions ?? '',
          item.accessibility?.cudAccepted === 'si' || item.accessibility?.cudAccepted === 'con_reserva'
            ? 'cud discapacidad accesible'
            : '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (sortOrder === 'newest') {
      return [...filtered].sort((a, b) => b.year - a.year);
    }
    if (sortOrder === 'oldest') {
      return [...filtered].sort((a, b) => (a.year || 9999) - (b.year || 9999));
    }
    return filtered;
  }, [
    allItems,
    sourceFilter,
    selectedCategory,
    selectedEra,
    wheelchairOnly,
    cudOnly,
    searchQuery,
    sortOrder,
  ]);

  const activeItem = useMemo(
    () => allItems.find((item) => item.id === activeItemId) ?? null,
    [allItems, activeItemId]
  );

  const relatedItems = useMemo(() => {
    if (!activeItem) return [];
    return allItems
      .filter((item) => item.category === activeItem.category && item.id !== activeItem.id)
      .slice(0, 2);
  }, [allItems, activeItem]);

  const savedItems = useMemo(
    () => allItems.filter((item) => savedIds.includes(item.id)),
    [allItems, savedIds]
  );

  const handleGoogleSignIn = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    setDbError(null);

    const isMobileBrowser =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(navigator.userAgent);

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const diagnostic = formatFirebaseAuthError(error);
      if (
        diagnostic.code === 'auth/popup-blocked' ||
        (isMobileBrowser &&
          diagnostic.code !== 'auth/unauthorized-domain' &&
          diagnostic.code !== 'auth/popup-closed-by-user')
      ) {
        try {
          try {
            window.sessionStorage.setItem(SESSION_REDIRECT_FLAG, '1');
          } catch {
            // Ignore storage errors
          }
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          try {
            window.sessionStorage.removeItem(SESSION_REDIRECT_FLAG);
          } catch {
            // Ignore storage errors
          }
          setAuthError(formatFirebaseAuthError(redirectError));
        }
      } else {
        setAuthError(diagnostic);
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleEmailSignUp = useCallback(
    async (email: string, password: string, displayNameInput?: string) => {
      setAuthLoading(true);
      setAuthError(null);
      setDbError(null);
      const cleanName = displayNameInput?.trim().slice(0, 80) || '';
      pendingDisplayNameRef.current = cleanName || null;

      try {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        if (cleanName) {
          await updateProfile(credential.user, { displayName: cleanName }).catch(() => {});
          setProfile((prev) => ({
            uid: credential.user.uid,
            displayName: cleanName,
            provincia: prev?.provincia ?? 'CABA',
            disciplinaFavorita: prev?.disciplinaFavorita ?? 'libros',
            bioBreve: prev?.bioBreve ?? '',
          }));
        }
      } catch (error) {
        pendingDisplayNameRef.current = null;
        setAuthError(formatFirebaseAuthError(error));
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const handleEmailSignIn = useCallback(async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    setDbError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      setAuthError(formatFirebaseAuthError(error));
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleRetryCloudProfileSync = useCallback(async () => {
    if (!auth.currentUser) return;
    await ensureUserProfile(auth.currentUser);
  }, [ensureUserProfile]);

  const handleSaveProfile = useCallback(
    async (
      displayName: string,
      provincia: string,
      disciplinaFavorita: CultureCategory,
      bioBreve: string
    ) => {
      if (!user) return;
      const profilePath = `users/${user.uid}`;
      const cleanName = displayName.slice(0, 80);
      const cleanProv = provincia.slice(0, 60);
      const cleanBio = bioBreve.slice(0, 240);

      setDbError(null);
      setProfile({
        uid: user.uid,
        displayName: cleanName,
        provincia: cleanProv,
        disciplinaFavorita,
        bioBreve: cleanBio,
      });

      try {
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            displayName: cleanName,
            provincia: cleanProv,
            disciplinaFavorita,
            bioBreve: cleanBio,
            updatedAt: serverTimestamp(),
          });
        } else {
          const batch = writeBatch(db);
          batch.set(ref, {
            uid: user.uid,
            displayName: cleanName,
            provincia: cleanProv,
            disciplinaFavorita,
            bioBreve: cleanBio,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'users', user.uid, 'private', 'info'), {
            uid: user.uid,
            email: (user.email || 'sin-correo@meridianosur.ar').slice(0, 160),
            createdAt: serverTimestamp(),
          });
          await batch.commit();
        }
      } catch (error) {
        logFirestoreError(error, OperationType.UPDATE, profilePath);
        setDbError(formatFirestoreDiagnostic(error));
      }
    },
    [user]
  );

  const handleCreateOrUpdateLocalProfile = useCallback(
    (
      displayName: string,
      provincia: string,
      disciplinaFavorita: CultureCategory,
      bioBreve: string
    ) => {
      setLocalProfile({
        uid: 'local',
        displayName: displayName.slice(0, 80),
        provincia: provincia.slice(0, 60),
        disciplinaFavorita,
        bioBreve: bioBreve.slice(0, 240),
      });
      setAuthError(null);
    },
    []
  );

  const handleClearLocalProfile = useCallback(() => {
    setLocalProfile(null);
    setAuthError(null);
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setAuthError(null);
    setDbError(null);
    setIsAuthModalOpen(false);
  }, []);

  const handleToggleSave = useCallback(
    async (itemId: string) => {
      if (!user || dbError) {
        setLocalSavedIds((prev) =>
          prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [itemId, ...prev]
        );
        return;
      }

      const itemPath = `users/${user.uid}/savedItems/${itemId}`;
      const ref = doc(db, 'users', user.uid, 'savedItems', itemId);
      const isCurrentlySaved = cloudSavedIds.includes(itemId);

      try {
        if (isCurrentlySaved) {
          await deleteDoc(ref);
        } else {
          await setDoc(ref, {
            userId: user.uid,
            itemId: itemId.slice(0, 80),
            note: (cloudNotesMap[itemId] ?? '').slice(0, 500),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        logFirestoreError(
          error,
          isCurrentlySaved ? OperationType.DELETE : OperationType.CREATE,
          itemPath
        );
        setDbError(formatFirestoreDiagnostic(error));
        setLocalSavedIds((prev) =>
          prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [itemId, ...prev]
        );
      }
    },
    [user, dbError, cloudSavedIds, cloudNotesMap]
  );

  const handleToggleLike = useCallback(
    async (recId: string) => {
      if (localDrafts.some((d) => d.id === recId)) {
        return;
      }
      if (!user) {
        setIsAuthModalOpen(true);
        return;
      }

      const recRef = doc(db, 'community_recommendations', recId);
      const likeRef = doc(db, 'community_recommendations', recId, 'likes', user.uid);
      const isCurrentlyLiked = likedIds.includes(recId);
      const batch = writeBatch(db);

      try {
        if (isCurrentlyLiked) {
          batch.delete(likeRef);
          batch.update(recRef, { likesCount: increment(-1) });
          await batch.commit();
          setLikedIds((prev) => prev.filter((id) => id !== recId));
        } else {
          batch.set(likeRef, {
            userId: user.uid,
            recId,
            createdAt: serverTimestamp(),
          });
          batch.update(recRef, { likesCount: increment(1) });
          await batch.commit();
          setLikedIds((prev) => [...prev, recId]);
        }
      } catch (error) {
        logFirestoreError(
          error,
          OperationType.WRITE,
          `community_recommendations/${recId}/likes/${user.uid}`
        );
        setDbError(formatFirestoreDiagnostic(error));
      }
    },
    [user, likedIds, localDrafts]
  );

  const handleUpdateNote = useCallback(
    (itemId: string, note: string) => {
      const clamped = note.slice(0, 500);
      if (!user || dbError) {
        setLocalNotesMap((prev) => ({ ...prev, [itemId]: clamped }));
        return;
      }

      setCloudNotesMap((prev) => ({ ...prev, [itemId]: clamped }));

      if (noteDebounceRef.current[itemId]) {
        window.clearTimeout(noteDebounceRef.current[itemId]);
      }

      noteDebounceRef.current[itemId] = window.setTimeout(async () => {
        const itemPath = `users/${user.uid}/savedItems/${itemId}`;
        const ref = doc(db, 'users', user.uid, 'savedItems', itemId);
        try {
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, {
              note: clamped,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              userId: user.uid,
              itemId: itemId.slice(0, 80),
              note: clamped,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          logFirestoreError(error, OperationType.WRITE, itemPath);
          setDbError(formatFirestoreDiagnostic(error));
          setLocalNotesMap((prev) => ({ ...prev, [itemId]: clamped }));
        }
      }, 450);
    },
    [user, dbError]
  );

  const handleClearSaved = useCallback(async () => {
    if (!user || dbError) {
      setLocalSavedIds([]);
      return;
    }
    const batch = writeBatch(db);
    for (const id of cloudSavedIds) {
      batch.delete(doc(db, 'users', user.uid, 'savedItems', id));
    }
    try {
      await batch.commit();
    } catch (error) {
      logFirestoreError(error, OperationType.DELETE, `users/${user.uid}/savedItems`);
      setDbError(formatFirestoreDiagnostic(error));
      setLocalSavedIds([]);
    }
  }, [user, dbError, cloudSavedIds]);

  const handlePublishRecommendation = useCallback(
    async (newItem: CultureItem) => {
      if (!user) {
        if (!localProfile) return;
        const localEntry: CultureItem = {
          ...newItem,
          accessionCode: newItem.accessionCode.replace('-COM', '-LOC'),
          authorUid: 'local',
          authorName: localProfile.displayName,
          authorProvincia: localProfile.provincia,
          likesCount: 0,
        };
        setLocalDrafts((prev) => [localEntry, ...prev]);
        setSourceFilter('all');
        setSelectedCategory(newItem.category);
        setSelectedEra('all');
        setWheelchairOnly(false);
        setCudOnly(false);
        setSearchQuery('');
        const catalogEl = document.getElementById('catalogo');
        if (catalogEl) {
          catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }

      const recPath = `community_recommendations/${newItem.id}`;
      const authorDisplay =
        (profile?.displayName || user.displayName || user.email?.split('@')[0] || 'Lector argentino')
          .trim()
          .slice(0, 80) || 'Lector argentino';
      const authorProv = (profile?.provincia || newItem.province || 'Argentina').slice(0, 60);

      try {
        await setDoc(doc(db, 'community_recommendations', newItem.id), {
          id: newItem.id,
          accessionCode: newItem.accessionCode,
          title: newItem.title,
          category: newItem.category,
          creator: newItem.creator,
          province: newItem.province,
          location: newItem.location,
          year: newItem.year,
          yearLabel: newItem.yearLabel ?? '',
          era: newItem.era,
          genre: newItem.genre,
          summary: newItem.summary,
          editorialEssay: newItem.editorialEssay,
          whereToExperience: newItem.whereToExperience,
          pullQuote: newItem.pullQuote ?? '',
          wheelchairAccess: newItem.accessibility?.wheelchairAccess ?? 'no_verificado',
          cudAccepted: newItem.accessibility?.cudAccepted ?? 'no_verificado',
          accessibilityDetails: (newItem.accessibility?.details ?? '').slice(0, 280),
          authorUid: user.uid,
          authorName: authorDisplay,
          authorProvincia: authorProv,
          likesCount: 0,
          isPublic: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        setSourceFilter('all');
        setSelectedCategory(newItem.category);
        setSelectedEra('all');
        setWheelchairOnly(false);
        setCudOnly(false);
        setSearchQuery('');
        const catalogEl = document.getElementById('catalogo');
        if (catalogEl) {
          catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } catch (error) {
        logFirestoreError(error, OperationType.CREATE, recPath);
        setDbError(formatFirestoreDiagnostic(error));
        throw error;
      }
    },
    [user, profile, localProfile]
  );

  const handleUpdateRecommendation = useCallback(
    async (updated: CultureItem) => {
      if (localDrafts.some((d) => d.id === updated.id) || !user) {
        setLocalDrafts((prev) =>
          prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item))
        );
        return;
      }

      const recPath = `community_recommendations/${updated.id}`;
      try {
        await updateDoc(doc(db, 'community_recommendations', updated.id), {
          title: updated.title,
          category: updated.category,
          creator: updated.creator,
          province: updated.province,
          location: updated.location,
          year: updated.year,
          yearLabel: updated.yearLabel ?? '',
          era: updated.era,
          genre: updated.genre,
          summary: updated.summary,
          editorialEssay: updated.editorialEssay,
          whereToExperience: updated.whereToExperience,
          pullQuote: updated.pullQuote ?? '',
          wheelchairAccess: updated.accessibility?.wheelchairAccess ?? 'no_verificado',
          cudAccepted: updated.accessibility?.cudAccepted ?? 'no_verificado',
          accessibilityDetails: (updated.accessibility?.details ?? '').slice(0, 280),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        logFirestoreError(error, OperationType.UPDATE, recPath);
        setDbError(formatFirestoreDiagnostic(error));
        throw error;
      }
    },
    [user, localDrafts]
  );

  const handleDeleteCommunityItem = useCallback(
    async (itemId: string) => {
      setLocalSavedIds((prev) => prev.filter((id) => id !== itemId));

      if (localDrafts.some((d) => d.id === itemId) || !user) {
        setLocalDrafts((prev) => prev.filter((item) => item.id !== itemId));
        return;
      }

      const recPath = `community_recommendations/${itemId}`;
      try {
        await deleteDoc(doc(db, 'community_recommendations', itemId));
      } catch (error) {
        logFirestoreError(error, OperationType.DELETE, recPath);
        setDbError(formatFirestoreDiagnostic(error));
      }
    },
    [user, localDrafts]
  );

  const handleSelectCategoryAndScroll = (category: CultureCategory) => {
    setSelectedCategory(category);
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetFilters = () => {
    setSourceFilter('all');
    setSelectedCategory('all');
    setSelectedEra('all');
    setWheelchairOnly(false);
    setCudOnly(false);
    setSearchQuery('');
    setSortOrder('curated');
  };

  const handleOpenPublish = () => {
    setEditingItem(null);
    setIsSuggestModalOpen(true);
  };

  const handleOpenEdit = (item: CultureItem) => {
    setEditingItem(item);
    setIsSuggestModalOpen(true);
  };

  const handleOpenAccessibilityAssistant = (
    spaceName = '',
    location = '',
    category = ''
  ) => {
    setAiAssistantState({
      isOpen: true,
      spaceName,
      location,
      category,
    });
  };

  const activeDisplayName = user
    ? (profile?.displayName ?? user.displayName ?? user.email?.split('@')[0] ?? 'Lector')
    : (localProfile?.displayName ?? null);

  const activeProvincia = user
    ? (profile?.provincia ?? null)
    : (localProfile?.provincia ?? null);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F9FD] text-[#0B2239]">
      <Header
        savedCount={savedItems.length}
        userDisplayName={activeDisplayName}
        onOpenSaved={() => setIsSavedDrawerOpen(true)}
        onOpenSuggest={handleOpenPublish}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {dbError && (
        <div
          role="alert"
          className="bg-[#FFF8E7] border-b border-[#D99B16] px-4 sm:px-8 py-2.5 text-xs text-[#8A5E00]"
        >
          <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <p className="leading-relaxed">
              <strong className="font-semibold">Aviso de sincronización ({dbError.code}):</strong>{' '}
              {dbError.message}
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="font-semibold underline underline-offset-4 cursor-pointer"
              >
                Ver detalle
              </button>
              <button
                type="button"
                onClick={() => setDbError(null)}
                className="font-medium hover:text-[#0B2239] cursor-pointer"
              >
                Ocultar
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <EditorialHero
          countsByCategory={countsByCategory}
          isAuthenticated={isAuthenticated}
          onSelectCategoryAndScroll={handleSelectCategoryAndScroll}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />

        <DossierSection
          onOpenItem={(id) => setActiveItemId(id)}
          onFilterCategory={handleSelectCategoryAndScroll}
        />

        <CatalogSection
          items={filteredItems}
          totalCount={allItems.length}
          sourceFilter={sourceFilter}
          onSourceFilterChange={setSourceFilter}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedEra={selectedEra}
          onEraChange={setSelectedEra}
          wheelchairOnly={wheelchairOnly}
          onToggleWheelchairOnly={() => setWheelchairOnly((prev) => !prev)}
          cudOnly={cudOnly}
          onToggleCudOnly={() => setCudOnly((prev) => !prev)}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          savedIds={savedIds}
          likedIds={likedIds}
          currentUserUid={currentUserUid}
          onToggleSave={handleToggleSave}
          onToggleLike={handleToggleLike}
          onOpenItem={(id) => setActiveItemId(id)}
          onEditItem={handleOpenEdit}
          onDeleteItem={handleDeleteCommunityItem}
          onOpenSuggest={handleOpenPublish}
          onOpenAccessibilityAssistant={() => handleOpenAccessibilityAssistant()}
          onResetFilters={handleResetFilters}
        />

        <FederalRoutesSection
          allItems={allItems}
          onOpenItem={(id) => setActiveItemId(id)}
          onOpenAccessibilityAssistant={(spaceName, location) =>
            handleOpenAccessibilityAssistant(spaceName, location)
          }
        />
      </main>

      <Footer
        onSelectCategory={handleSelectCategoryAndScroll}
        onOpenSaved={() => setIsSavedDrawerOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        isAuthenticated={isAuthenticated}
      />

      <ItemDetailModal
        item={activeItem}
        relatedItems={relatedItems}
        isSaved={activeItem ? savedIds.includes(activeItem.id) : false}
        isLiked={activeItem ? likedIds.includes(activeItem.id) : false}
        isAuthenticated={isAuthenticated}
        currentUserUid={currentUserUid}
        userNote={activeItem ? (notesMap[activeItem.id] ?? '') : ''}
        onUpdateNote={handleUpdateNote}
        onToggleSave={handleToggleSave}
        onToggleLike={handleToggleLike}
        onEditCommunityItem={handleOpenEdit}
        onDeleteCommunityItem={handleDeleteCommunityItem}
        onSelectRelated={(id) => setActiveItemId(id)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenAccessibilityAssistant={(spaceName, location, category) =>
          handleOpenAccessibilityAssistant(spaceName, location, category)
        }
        onClose={() => setActiveItemId(null)}
      />

      <SavedListDrawer
        isOpen={isSavedDrawerOpen}
        isAuthenticated={isAuthenticated}
        isCloudAuthenticated={isCloudAuthenticated && !dbError}
        savedItems={savedItems}
        notesMap={notesMap}
        onClose={() => setIsSavedDrawerOpen(false)}
        onRemoveItem={handleToggleSave}
        onOpenItem={(id) => setActiveItemId(id)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onClearAll={handleClearSaved}
      />

      <SuggestModal
        isOpen={isSuggestModalOpen}
        isAuthenticated={isAuthenticated}
        isCloudAuthenticated={isCloudAuthenticated}
        authorName={activeDisplayName}
        authorProvincia={activeProvincia}
        editingItem={editingItem}
        onClose={() => {
          setIsSuggestModalOpen(false);
          setEditingItem(null);
        }}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onPublishRecommendation={handlePublishRecommendation}
        onUpdateRecommendation={handleUpdateRecommendation}
      />

      <AccessibilityAssistantModal
        isOpen={aiAssistantState.isOpen}
        initialSpace={aiAssistantState.spaceName}
        initialLocation={aiAssistantState.location}
        initialCategory={aiAssistantState.category}
        onClose={() =>
          setAiAssistantState((prev) => ({
            ...prev,
            isOpen: false,
          }))
        }
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        user={user}
        localProfile={localProfile}
        profile={profile}
        authLoading={authLoading}
        authError={authError}
        dbError={dbError}
        onClose={() => setIsAuthModalOpen(false)}
        onClearAuthError={() => setAuthError(null)}
        onGoogleSignIn={handleGoogleSignIn}
        onEmailSignUp={handleEmailSignUp}
        onEmailSignIn={handleEmailSignIn}
        onRetryCloudProfileSync={handleRetryCloudProfileSync}
        onSaveProfile={handleSaveProfile}
        onCreateOrUpdateLocalProfile={handleCreateOrUpdateLocalProfile}
        onClearLocalProfile={handleClearLocalProfile}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
