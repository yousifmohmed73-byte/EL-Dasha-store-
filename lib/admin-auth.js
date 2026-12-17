import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

import { auth } from "./firebase";

const OWNER_UID = "I9cEfaZm5IXZgOlWEDtEVzVigLl2";

export async function ownerLogin(email, password) {
  if (!auth) {
    throw new Error("Firebase غير متصل");
  }

  const result = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  if (result.user.uid !== OWNER_UID) {
    await signOut(auth);
    throw new Error("هذا الحساب ليس حساب المالك");
  }

  return result.user;
}

export async function ownerLogout() {
  if (!auth) return;
  await signOut(auth);
}

export function watchOwner(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }

  return onAuthStateChanged(auth, (user) => {
    callback(user?.uid === OWNER_UID ? user : null);
  });
}

export function isOwnerUid(uid) {
  return Boolean(uid && uid === OWNER_UID);
}
