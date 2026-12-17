
"use client";

import { useEffect, useState } from "react";
import { watchOwner } from "../../../lib/admin-auth";
import {
  watchAdminSettings,
  saveAdminSettings,
} from "../../../lib/admin-settings";

const defaults = {
  vodafoneCash: "01145420911",
  whatsappNumber: "01123578124",
  paymentChannel:
    "https://whatsapp.com/channel/0029Vb9ONBA6buMR49zsWt3Z",
  isOpen: true,
};

export default function AdminSettingsPage() {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    return watchOwner((owner) => {
      setUser(owner);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!user) return;

    return watchAdminSettings(
      user,
      (data) => {
        setSettings({ ...defaults, ...data });
      },
      (err) => setError("تعذر تحميل الإعدادات: " + err.message)
    );
  }, [user]);

  function update(field, value) {
    setSettings((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await saveAdminSettings(user, settings);
      setMessage("تم حفظ إعدادات المتجر بنجاح");
    } catch (err) {
      setError(err.message || "تعذر حفظ الإعدادات");
    } finally {
      setSaving(false);
    }
  }

  const page = {
    minHeight: "100vh",
    background: "#090613",
    color: "#fff",
    padding: "22px",
    fontFamily: "Arial, sans-serif",
  };

  const panel = {
    maxWidth: "650px",
    margin: "auto",
    background: "linear-gradient(145deg, #1b1030, #100b1d)",
    border: "1px solid #542b91",
    borderRadius: "18px",
    padding: "22px",
  };

  const input = {
    width: "100%",
    padding: "14px",
    marginTop: "8px",
    marginBottom: "20px",
    borderRadius: "10px",
    border: "1px solid #49316b",
    background: "#0c0816",
    color: "#fff",
    boxSizing: "border-box",
    fontSize: "15px",
  };

  const button = {
    width: "100%",
    padding: "15px",
    border: "none",
    borderRadius: "10px",
    background: "linear-gradient(90deg, #812cff, #bd55ff)",
    color: "#fff",
    fontWeight: "bold",
    fontSize: "16px",
    cursor: "pointer",
  };

  if (loading) {
    return <main style={page}>جاري التحقق...</main>;
  }

  if (!user) {
    return (
      <main style={page} dir="rtl">
        <h2>سجّل الدخول بحساب المالك أولاً.</h2>
        <a href="/admin" style={{ color: "#c58aff" }}>
          الذهاب لتسجيل الدخول
        </a>
      </main>
    );
  }

  return (
    <main style={page} dir="rtl">
      <section style={panel}>
        <h1 style={{ color: "#c58aff" }}>إعدادات المتجر</h1>
        <p style={{ color: "#b9a9ce" }}>
          تحكم في وسائل الدفع والتواصل مع العملاء.
        </p>

        <form onSubmit={handleSave}>
          <label>رقم فودافون كاش</label>
          <input
            style={input}
            value={settings.vodafoneCash}
            onChange={(e) => update("vodafoneCash", e.target.value)}
            placeholder="01145420911"
            required
          />

          <label>رقم واتساب استقبال الطلبات</label>
          <input
            style={input}
            value={settings.whatsappNumber}
            onChange={(e) => update("whatsappNumber", e.target.value)}
            placeholder="01123578124"
            required
          />

          <label>رابط قناة إثباتات الدفع</label>
          <input
            style={input}
            type="url"
            value={settings.paymentChannel}
            onChange={(e) => update("paymentChannel", e.target.value)}
            placeholder="https://whatsapp.com/channel/..."
          />

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "24px",
            }}
          >
            <input
              type="checkbox"
              checked={settings.isOpen !== false}
              onChange={(e) => update("isOpen", e.target.checked)}
            />
            المتجر مفتوح لاستقبال الطلبات
          </label>

          {error && (
            <p style={{ color: "#ff7189" }}>{error}</p>
          )}

          {message && (
            <p style={{ color: "#63e6a3" }}>{message}</p>
          )}

          <button type="submit" style={button} disabled={saving}>
            {saving ? "جاري الحفظ..." : "حفظ الإعدادات"}
          </button>
        </form>

        <a
          href="/admin"
          style={{
            display: "block",
            textAlign: "center",
            marginTop: "22px",
            color: "#c58aff",
          }}
        >
          العودة إلى لوحة التحكم
        </a>
      </section>
    </main>
  );
}
