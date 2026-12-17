
import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";

function generateOrderNumber() {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `BASHA-${Date.now().toString().slice(-6)}-${random}`;
}

export async function createOrder({
  customerName,
  customerPhone,
  items,
  paymentMethod = "vodafone_cash",
}) {
  if (!db) {
    throw new Error("قاعدة البيانات غير متصلة");
  }

  if (!customerName?.trim()) {
    throw new Error("اكتب اسم العميل");
  }

  if (!customerPhone?.trim()) {
    throw new Error("اكتب رقم الهاتف");
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("السلة فارغة");
  }

  const cleanItems = items.map((item) => {
    const price = Number(item.price);
    const quantity = Number(item.quantity);

    if (
      !item.name ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      throw new Error("يوجد منتج أو سعر غير صالح");
    }

    return {
      productId: String(item.id || ""),
      name: String(item.name),
      price,
      quantity,
      subtotal: price * quantity,
    };
  });

  const total = cleanItems.reduce(
    (sum, item) => sum + item.subtotal,
    0
  );

  const orderNumber = generateOrderNumber();

  const orderData = {
    orderNumber,
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    items: cleanItems,
    total,
    paymentMethod,
    paymentProofUrl: "",
    status: "pending",
    createdAt: serverTimestamp(),
  };

  const result = await addDoc(
    collection(db, "orders"),
    orderData
  );

  return {
    id: result.id,
    orderNumber,
    total,
  };
}
