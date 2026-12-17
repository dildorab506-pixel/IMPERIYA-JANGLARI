import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/userinfo.email');
provider.addScope('https://www.googleapis.com/auth/userinfo.profile');

// Cache OAuth access token strictly in memory (never localStorage)
let cachedAccessToken: string | null = null;

export const initGoogleAuthListener = (
  onSignedOut?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (!user) {
      cachedAccessToken = null;
      onSignedOut?.();
    }
  });
};

export const signInWithGoogleAccount = async (): Promise<{
  idToken: string;
  accessToken: string | null;
  email: string;
  displayName: string;
  photoURL: string | null;
}> => {
  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  cachedAccessToken = credential?.accessToken ?? null;
  const idToken = await result.user.getIdToken();

  return {
    idToken,
    accessToken: cachedAccessToken,
    email: result.user.email || '',
    displayName: result.user.displayName || 'Commander',
    photoURL: result.user.photoURL,
  };
};

export const signOutGoogleAccount = async () => {
  cachedAccessToken = null;
  await auth.signOut().catch(() => {});
};
