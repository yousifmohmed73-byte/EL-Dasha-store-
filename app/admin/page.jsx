
"use client";

import { useEffect, useState } from "react";
import {
  ownerLogin,
  ownerLogout,
  watchOwner,
} from "../../lib/admin-auth";

export default function AdminPage() {
  const [user, setUser] = useState(null);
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

  async function handleLogout() {
    await ownerLogout();
    setUser(null);
  }

  const pageStyle = {
    minHeight: "100vh",
    background: "#090613",
    color: "#fff",
    fontFamily: "Arial, sans-serif",
    padding: "24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  const panelStyle = {
    width: "100%",
    maxWidth: "430px",
    padding: "30px",
    border: "1px solid #542b91",
    borderRadius: "22px",
    background: "linear-gradient(145deg, #1b1030, #100b1d)",
    boxShadow: "0 0 35px #8b35ff22",
  };

  const inputStyle = {
    width: "100%",
    padding: "14px",
    marginTop: "8px",
    marginBottom: "18px",
    borderRadius: "12px",
    border: "1px solid #49316b",
    background: "#0c0816",
    color: "#fff",
    fontSize: "15px",
    outline: "none",
    boxSizing: "border-box",
  };

  const buttonStyle = {
    width: "100%",
    padding: "15px",
    border: "none",
    borderRadius: "12px",
    background: "linear-gradient(90deg, #812cff, #bd55ff)",
    color: "#fff",
    fontWeight: "bold",
    fontSize: "16px",
    cursor: "pointer",
  };

  if (loading) {
    return (
      <main style={pageStyle}>
        <p>جاري التحقق من صلاحية الدخول...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main style={pageStyle} dir="rtl">
        <section style={panelStyle}>
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <div style={{ fontSize: "42px" }}>♛</div>
            <h1 style={{ color: "#c58aff", margin: "10px 0" }}>
              EL BASHA STORE
            </h1>
            <p style={{ color: "#b9a9ce" }}>
              تسجيل دخول المالك
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <label>البريد الإلكتروني</label>
            <input
              style={inputStyle}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="أدخل بريد المالك"
              required
              autoComplete="username"
            />

            <label>كلمة المرور</label>
            <input
              style={inputStyle}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="أدخل كلمة المرور"
              required
              autoComplete="current-password"
            />

            {error && (
              <p style={{ color: "#ff6b83", marginBottom: "16px" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              style={{
                ...buttonStyle,
                opacity: busy ? 0.6 : 1,
              }}
            >
              {busy ? "جاري تسجيل الدخول..." : "دخول لوحة التحكم"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main style={pageStyle} dir="rtl">
      <section style={{ ...panelStyle, maxWidth: "650px" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "48px" }}>♛</div>
          <h1 style={{ color: "#c58aff" }}>
            لوحة تحكم EL BASHA STORE
          </h1>
          <p style={{ color: "#b9a9ce" }}>
            تم تسجيل الدخول بحساب المالك بنجاح
          </p>
        </div>

        <div
          style={{
            marginTop: "25px",
            padding: "20px",
            borderRadius: "14px",
            background: "#0c0816",
            border: "1px solid #49316b",
          }}
        >
          <p>حالة الدخول: مالك المتجر</p>
          <p style={{ color: "#b9a9ce", wordBreak: "break-all" }}>
            {user.email}
          </p>
        </div>

        <p style={{ color: "#c58aff", marginTop: "25px" }}>
          سيتم إضافة إدارة المنتجات والطلبات وإعدادات المتجر في الخطوات التالية.
        </p>

        <button
          onClick={handleLogout}
          style={{ ...buttonStyle, marginTop: "20px" }}
        >
          تسجيل الخروج
        </button>
      </section>
    </main>
  );
}
