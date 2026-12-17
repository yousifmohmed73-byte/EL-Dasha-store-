
import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";
import { isOwnerUid } from "./admin-auth";

const SETTINGS_REF = () => doc(db, "settings", "store");

function checkOwner(user) {
  if (!user || !isOwnerUid(user.uid)) {
    throw new Error("غير مصرح لك بتعديل إعدادات المتجر");
  }

  if (!db) {
    throw new Error("Firebase غير متصل");
  }
}

export function watchAdminSettings(user, callback, onError) {
  checkOwner(user);

  return onSnapshot(
    SETTINGS_REF(),
    (snapshot) => {
      callback(
        snapshot.exists()
          ? snapshot.data()
          : {
              isOpen: true,
              vodafoneCash: "01145420911",
              whatsappNumber: "01123578124",
              paymentChannel: "https://whatsapp.com/channel/0029Vb9ONBA6buMR49zsWt3Z",
            }
      );
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function saveAdminSettings(user, settings) {
  checkOwner(user);

  const vodafoneCash = String(settings.vodafoneCash || "").trim();
  const whatsappNumber = String(settings.whatsappNumber || "").trim();
  const paymentChannel = String(settings.paymentChannel || "").trim();

  if (!vodafoneCash) {
    throw new Error("اكتب رقم فودافون كاش");
  }

  if (!whatsappNumber) {
    throw new Error("اكتب رقم واتساب استقبال الطلبات");
  }

  await setDoc(
    SETTINGS_REF(),
    {
      vodafoneCash,
      whatsappNumber,
      paymentChannel,
      isOpen: settings.isOpen !== false,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    },
    { merge: true }
  );
}
