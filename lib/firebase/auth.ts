import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  reauthenticateWithPopup,
  reauthenticateWithCredential,
  EmailAuthProvider,
  deleteUser,
} from "firebase/auth";
import type { User } from "firebase/auth";
import { app } from "./config";

export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

export async function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signUp(email: string, password: string) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function signOut() {
  return firebaseSignOut(auth);
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export function hasPasswordLogin(user: User): boolean {
  return user.providerData.some(p => p.providerId === "password");
}

// Firebase requires a recent sign-in before deleting an account, so confirm identity first.
export async function reauthenticate(password?: string) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not signed in");
  if (hasPasswordLogin(user) && user.email) {
    return reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password ?? ""));
  }
  return reauthenticateWithPopup(user, googleProvider);
}

export async function deleteAccount() {
  if (auth.currentUser) await deleteUser(auth.currentUser);
}
