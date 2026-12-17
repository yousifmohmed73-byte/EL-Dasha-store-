
import {
  doc,
  onSnapshot,
} from "firebase/firestore";

import { db } from "./firebase";

export const defaultPublicSettings = {
  isOpen: true,
  vodafoneCash: "01145420911",
  whatsappNumber: "01123578124",
  paymentChannel:
    "https://whatsapp.com/channel/0029Vb9ONBA6buMR49zsWt3Z",
};

export function watchPublicSettings(callback, onError) {
  if (!db) {
    callback(defaultPublicSettings);
    onError?.(new Error("Firebase غير متصل"));
    return () => {};
  }

  return onSnapshot(
    doc(db, "settings", "store"),
    (snapshot) => {
      callback({
        ...defaultPublicSettings,
        ...(snapshot.exists() ? snapshot.data() : {}),
      });
    },
    (error) => {
      onError?.(error);
    }
  );
}
