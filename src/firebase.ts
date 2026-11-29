import { FirebaseError, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export interface FirebaseDiagnostic {
  code: string;
  rawMessage: string;
  message: string;
  isEnvironmentBlocked: boolean;
}

export function verifyFirebaseConfig() {
  const requiredKeys: (keyof typeof firebaseConfig)[] = [
    'apiKey',
    'authDomain',
    'projectId',
    'appId',
    'firestoreDatabaseId',
  ];
  const missingKeys = requiredKeys.filter((k) => {
    const val = firebaseConfig[k];
    return typeof val !== 'string' || val.trim().length === 0;
  });

  if (missingKeys.length > 0) {
    console.error('Firebase Config Error: faltan claves obligatorias:', missingKeys);
  }

  return {
    valid: missingKeys.length === 0,
    missingKeys,
    summary: {
      projectId: firebaseConfig.projectId,
      authDomain: firebaseConfig.authDomain,
      databaseId: firebaseConfig.firestoreDatabaseId,
    },
  };
}

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
auth.useDeviceLanguage();

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function extractFirebaseError(error: unknown): { code: string; rawMessage: string } {
  if (error instanceof FirebaseError) {
    return { code: error.code, rawMessage: error.message };
  }
  if (typeof error === 'object' && error !== null) {
    const rec = error as { code?: unknown; message?: unknown };
    return {
      code: rec.code ? String(rec.code) : 'firebase/unknown',
      rawMessage: rec.message ? String(rec.message) : String(error),
    };
  }
  return { code: 'firebase/unknown', rawMessage: String(error) };
}

export function formatFirebaseAuthError(error: unknown): FirebaseDiagnostic {
  const { code, rawMessage } = extractFirebaseError(error);
  const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'tu dominio';

  console.error('Firebase Auth Error:', code, rawMessage, error);

  switch (code) {
    case 'auth/unauthorized-domain':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: true,
        message: `El dominio "${currentHost}" no está autorizado en Firebase. Agregá "${currentHost}" en Firebase Console > Authentication > Settings > Authorized domains.`,
      };
    case 'auth/popup-blocked':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: true,
        message:
          'El navegador bloqueó la ventana emergente de Google. Intentamos continuar por redirección o podés usar Correo/Contraseña o el perfil local.',
      };
    case 'auth/popup-closed-by-user':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: false,
        message: 'Cerraste la ventana de Google antes de completar el ingreso.',
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: false,
        message: 'Se canceló una ventana emergente anterior. Volvé a intentarlo.',
      };
    case 'auth/operation-not-allowed':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: true,
        message:
          'Este proveedor de inicio de sesión todavía no está activado en Firebase Console > Authentication > Sign-in method.',
      };
    case 'auth/email-already-in-use':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: false,
        message:
          'Ya existe una cuenta registrada con ese correo electrónico. Probá desde "Ya tengo cuenta (Ingresar)".',
      };
    case 'auth/invalid-email':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: false,
        message: 'El formato del correo electrónico no es válido.',
      };
    case 'auth/weak-password':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: false,
        message: 'La contraseña debe tener al menos 6 caracteres.',
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: false,
        message: 'Correo o contraseña incorrectos. Verificá tus datos o creá una cuenta nueva.',
      };
    case 'auth/too-many-requests':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: false,
        message: 'Demasiados intentos seguidos. Esperá unos minutos antes de volver a intentar.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: true,
        message:
          'Error de red o bloqueo de cookies/conexión con Firebase. Verificá tu conexión o usá el perfil local en este navegador.',
      };
    case 'auth/internal-error':
    case 'auth/app-not-authorized':
    case 'auth/invalid-api-key':
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: true,
        message:
          'Firebase rechazó la configuración o el dominio del proyecto en este entorno. Revisá los detalles técnicos abajo o continuá con un perfil local.',
      };
    default:
      if (
        code.includes('requests-from-referer') ||
        rawMessage.toLowerCase().includes('requests from referer')
      ) {
        return {
          code,
          rawMessage,
          isEnvironmentBlocked: true,
          message: `La clave API de Firebase bloqueó el sitio "${currentHost}". En Google Cloud Console > Credenciales > Browser key > Restricciones de sitios web, agregá "https://${currentHost}/*".`,
        };
      }
      return {
        code,
        rawMessage,
        isEnvironmentBlocked: true,
        message: 'No se pudo completar la autenticación con Firebase.',
      };
  }
}

export function formatFirestoreDiagnostic(error: unknown): FirebaseDiagnostic {
  const { code, rawMessage } = extractFirebaseError(error);
  console.error('Firestore Diagnostic Error:', code, rawMessage, error);

  if (code === 'permission-denied' || rawMessage.includes('Missing or insufficient permissions')) {
    return {
      code,
      rawMessage,
      isEnvironmentBlocked: true,
      message:
        'Tu cuenta ingresó, pero Firestore rechazó la escritura por reglas de seguridad (permission-denied). Podés seguir navegando y usar tu perfil en este navegador.',
    };
  }

  return {
    code,
    rawMessage,
    isEnvironmentBlocked: false,
    message:
      'Tu cuenta ingresó, pero hubo un error al sincronizar con Firestore. Podés continuar usando la aplicación normalmente.',
  };
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = logFirestoreError(error, operationType, path);
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Por favor verificá la configuración de Firebase: el cliente está sin conexión.');
    }
  }
}

void testConnection();
