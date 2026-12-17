
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

const ORDERS_COLLECTION = "orders";

function makeOrderNumber() {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `BASHA-${Date.now().toString().slice(-6)}-${random}`;
}

export async function createOrder({
  customerName,
  playerId,
  items,
  paymentProofUrl = "",
}) {
  if (!db) {
    throw new Error("Firebase غير متصل. أضف إعدادات المشروع أولاً.");
  }

  if (!customerName?.trim() || !playerId?.trim()) {
    throw new Error("الاسم ومعرّف اللاعب مطلوبان.");
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("السلة فارغة.");
  }

  const safeItems = items.map((item) => ({
    productId: String(item.id),
    name: String(item.name),
    price: Number(item.price),
    quantity: Number(item.qty),
  }));

  for (const item of safeItems) {
    if (
      !item.productId ||
      !item.name ||
      !Number.isFinite(item.price) ||
      item.price < 0 ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 100
    ) {
      throw new Error("بيانات أحد المنتجات غير صحيحة.");
    }
  }

  const total = safeItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const orderNumber = makeOrderNumber();

  const orderData = {
    orderNumber,
    customerName: customerName.trim(),
    playerId: playerId.trim(),
    items: safeItems,
    total,
    paymentProofUrl: String(paymentProofUrl || ""),
    status: "pending",
    createdAt: serverTimestamp(),
  };

  const result = await addDoc(
    collection(db, ORDERS_COLLECTION),
    orderData
  );

  return {
    id: result.id,
    orderNumber,
    total,
  };
}

export async function getOrderByNumber(orderNumber) {
  if (!db) {
    throw new Error("Firebase غير متصل.");
  }

  const normalized = String(orderNumber || "").trim();

  if (!normalized) {
    throw new Error("اكتب رقم الطلب.");
  }

  const { query, where, getDocs } = await import("firebase/firestore");

  const ordersQuery = query(
    collection(db, ORDERS_COLLECTION),
    where("orderNumber", "==", normalized)
  );

  const result = await getDocs(ordersQuery);

  if (result.empty) {
    return null;
  }

  const order = result.docs[0];

  return {
    id: order.id,
    ...order.data(),
  };
}
