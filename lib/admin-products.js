
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";

import { db } from "./firebase";
import { isOwnerUid } from "./admin-auth";

function checkOwner(user) {
  if (!user || !isOwnerUid(user.uid)) {
    throw new Error("غير مصرح لك بإدارة المنتجات");
  }

  if (!db) {
    throw new Error("Firebase غير متصل");
  }
}

export function watchProducts(user, callback, onError) {
  checkOwner(user);

  const productsQuery = query(
    collection(db, "products"),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    productsQuery,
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

export async function saveProduct(user, product) {
  checkOwner(user);

  const {
    id,
    name,
    description = "",
    category,
    price,
    imageUrl = "",
    active = true,
  } = product;

  if (!name?.trim()) {
    throw new Error("اكتب اسم المنتج");
  }

  if (!category?.trim()) {
    throw new Error("اختر قسم المنتج");
  }

  if (!Number.isFinite(Number(price)) || Number(price) < 0) {
    throw new Error("السعر غير صحيح");
  }

  const productRef = id
    ? doc(db, "products", id)
    : doc(collection(db, "products"));

  await setDoc(
    productRef,
    {
      name: name.trim(),
      description: description.trim(),
      category: category.trim(),
      price: Number(price),
      imageUrl: imageUrl.trim(),
      active: Boolean(active),
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
      ...(id ? {} : { createdAt: serverTimestamp() }),
    },
    { merge: true }
  );

  return productRef.id;
}

export async function removeProduct(user, productId) {
  checkOwner(user);

  if (!productId) {
    throw new Error("معرّف المنتج غير صحيح");
  }

  await deleteDoc(doc(db, "products", productId));
}
