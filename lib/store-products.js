
import {
  collection,
  onSnapshot,
} from "firebase/firestore";

import { db } from "./firebase";

export function watchStoreProducts(callback, onError) {
  if (!db) {
    onError?.(new Error("Firebase غير متصل"));
    return () => {};
  }

  return onSnapshot(
    collection(db, "products"),
    (snapshot) => {
      const products = snapshot.docs
        .map((item) => ({
          id: item.id,
          ...item.data(),
        }))
        .filter((product) => product.active !== false)
        .sort((a, b) => {
          const first = a.createdAt?.seconds || 0;
          const second = b.createdAt?.seconds || 0;
          return second - first;
        });

      callback(products);
    },
    (error) => {
      onError?.(error);
    }
  );
}
