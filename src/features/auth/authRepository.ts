import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
} from '@react-native-firebase/auth';
import { auth } from '../../lib/firebase';
import { toFailure } from '../../lib/errors';
import type { Result } from '../../types/domain';

export interface SessionUser {
  uid: string;
  email: string | null;
}

export function listenSession(cb: (user: SessionUser | null) => void) {
  return onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email } : null));
}

export async function signIn(email: string, password: string): Promise<Result<SessionUser>> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { ok: true, data: { uid: cred.user.uid, email: cred.user.email } };
  } catch (err) {
    return toFailure(err);
  }
}

export async function register(email: string, password: string): Promise<Result<SessionUser>> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    return { ok: true, data: { uid: cred.user.uid, email: cred.user.email } };
  } catch (err) {
    return toFailure(err);
  }
}

export async function signOut(): Promise<Result<null>> {
  try {
    await fbSignOut(auth);
    return { ok: true, data: null };
  } catch (err) {
    return toFailure(err);
  }
}
