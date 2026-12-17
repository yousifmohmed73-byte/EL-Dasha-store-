
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  limit,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";
import { isOwnerUid } from "./admin-auth";

function checkOwner(user) {
  if (!user || !isOwnerUid(user.uid)) {
    throw new Error("غير مصرح لك بتنفيذ هذا الإجراء");
  }

  if (!db) {
    throw new Error("Firebase غير متصل");
  }
}

export function watchOrders(user, callback, onError) {
  checkOwner(user);

  const ordersQuery = query(
    collection(db, "orders"),
    orderBy("createdAt", "desc"),
    limit(100)
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      callback(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }))
      );
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function watchStoreSettings(user, callback, onError) {
  checkOwner(user);

  return onSnapshot(
    doc(db, "settings", "store"),
    (snapshot) => {
      callback(
        snapshot.exists()
          ? snapshot.data()
          : { isOpen: true }
      );
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function updateStoreStatus(user, isOpen) {
  checkOwner(user);

  await setDoc(
    doc(db, "settings", "store"),
    {
      isOpen: Boolean(isOpen),
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    },
    { merge: true }
  );
}
