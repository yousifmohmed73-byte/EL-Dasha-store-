
"use client";

import { useEffect, useState } from "react";
import {
  ownerLogin,
  ownerLogout,
  watchOwner,
} from "../../lib/admin-auth";

import {
  watchOrders,
  watchStoreSettings,
  updateStoreStatus,
} from "../../lib/admin-data";

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [storeOpen, setStoreOpen] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = watchOwner((owner) => {
      setUser(owner);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;

    const stopOrders = watchOrders(
      user,
      setOrders,
      (err) => setError("تعذر تحميل الطلبات: " + err.message)
    );

    const stopSettings = watchStoreSettings(
      user,
      (settings) => setStoreOpen(settings.isOpen !== false),
      (err) => setError("تعذر تحميل إعدادات المتجر: " + err.message)
    );

    return () => {
      stopOrders();
      stopSettings();
    };
  }, [user]);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await ownerLogin(email.trim(), password);
      setPassword("");
    } catch (err) {
      setError(
        err.code === "auth/invalid-credential"
          ? "البريد الإلكتروني أو كلمة المرور غير صحيحة"
          : err.message || "تعذر تسجيل الدخول"
      );
    } finally {
      setBusy(false);
    }
  }

  async function toggleStore() {
    setBusy(true);
    setError("");

    try {
      await updateStoreStatus(user, !storeOpen);
      setStoreOpen(!storeOpen);
    } catch (err) {
      setError(err.message || "تعذر تغيير حالة المتجر");
    } finally {
      setBusy(false);
    }
  }

  const pageStyle = {
    minHeight: "100vh",
    background: "#090613",
    color: "#fff",
    fontFamily: "Arial, sans-serif",
    padding: "22px",
  };

  const panelStyle = {
    background: "linear-gradient(145deg, #1b1030, #100b1d)",
    border: "1px solid #542b91",
    borderRadius: "18px",
    padding: "20px",
    marginBottom: "18px",
  };

  const inputStyle = {
    width: "100%",
    padding: "14px",
    marginTop: "8px",
    marginBottom: "16px",
    borderRadius: "10px",
    border: "1px solid #49316b",
    background: "#0c0816",
    color: "#fff",
    boxSizing: "border-box",
    fontSize: "15px",
  };

  const buttonStyle = {
    padding: "13px 18px",
    border: "none",
    borderRadius: "10px",
    background: "linear-gradient(90deg, #812cff, #bd55ff)",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-block",
    textAlign: "center",
  };

  if (loading) {
    return <main style={pageStyle}>جاري التحقق...</main>;
  }

  if (!user) {
    return (
      <main style={{ ...pageStyle, display: "grid", placeItems: "center" }} dir="rtl">
        <section style={{ ...panelStyle, width: "100%", maxWidth: "420px" }}>
          <h1 style={{ color: "#c58aff", textAlign: "center" }}>
            ♛ EL BASHA STORE
          </h1>
          <h3 style={{ textAlign: "center" }}>دخول المالك</h3>

          <form onSubmit={handleLogin}>
            <label>البريد الإلكتروني</label>
            <input
              style={inputStyle}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>كلمة المرور</label>
            <input
              style={inputStyle}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p style={{ color: "#ff7189" }}>{error}</p>}

            <button style={{ ...buttonStyle, width: "100%" }} disabled={busy}>
              {busy ? "جاري الدخول..." : "دخول لوحة التحكم"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main style={pageStyle} dir="rtl">
      <header style={{ marginBottom: "25px" }}>
        <h1 style={{ color: "#c58aff" }}>♛ EL BASHA STORE</h1>
        <p style={{ color: "#b9a9ce" }}>لوحة تحكم المالك</p>
      </header>

      {error && (
        <div style={{ ...panelStyle, color: "#ff7189" }}>
          {error}
        </div>
      )}

      <section style={panelStyle}>
        <h2>إدارة المتجر</h2>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <a href="/admin/products" style={buttonStyle}>
            إدارة المنتجات
          </a>
          <a href="/admin/settings" style={buttonStyle}>
            إعدادات المتجر والدفع
          </a>
        </div>
      </section>

      <section style={panelStyle}>
        <h2>حالة المتجر</h2>
        <p style={{ color: storeOpen ? "#63e6a3" : "#ff7189" }}>
          {storeOpen ? "المتجر مفتوح" : "المتجر مغلق"}
        </p>
        <button
          style={buttonStyle}
          onClick={toggleStore}
          disabled={busy}
        >
          {busy
            ? "جاري التنفيذ..."
            : storeOpen
              ? "إغلاق المتجر"
              : "فتح المتجر"}
        </button>
      </section>

      <section style={panelStyle}>
        <h2>الطلبات</h2>
        <p style={{ color: "#c58aff" }}>
          إجمالي الطلبات المعروضة: {orders.length}
        </p>

        {orders.length === 0 ? (
          <p style={{ color: "#b9a9ce" }}>لا توجد طلبات حتى الآن.</p>
        ) : (
          <div style={{ display: "grid", gap: "14px" }}>
            {orders.map((order) => (
              <article
                key={order.id}
                style={{
                  background: "#0c0816",
                  border: "1px solid #49316b",
                  borderRadius: "12px",
                  padding: "15px",
                  overflowWrap: "anywhere",
                }}
              >
                <h3 style={{ color: "#d3a5ff" }}>
                  طلب رقم: {order.orderNumber || order.id}
                </h3>
                <p>الاسم: {order.customerName || "غير متوفر"}</p>
                <p>الإجمالي: {order.total ?? "غير متوفر"} جنيه</p>
                <p>الحالة: {order.status || "غير محدد"}</p>
                <p>عدد المنتجات: {order.items?.length || 0}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <button
        style={{ ...buttonStyle, background: "#38234f" }}
        onClick={ownerLogout}
      >
        تسجيل الخروج
      </button>
    </main>
  );
}
