
"use client";

import { useEffect, useState } from "react";
import { watchOwner } from "../../../lib/admin-auth";
import {
  watchProducts,
  saveProduct,
  removeProduct,
} from "../../../lib/admin-products";

const emptyProduct = {
  name: "",
  description: "",
  category: "الجواهر",
  price: "",
  imageUrl: "",
  active: true,
};

const categories = [
  "الجواهر",
  "الحسابات",
  "العضويات",
  "الدروبات والبويات باس",
];

export default function AdminProductsPage() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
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

    return watchProducts(
      user,
      setProducts,
      (err) => setError("تعذر تحميل المنتجات: " + err.message)
    );
  }, [user]);

  function changeField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function editProduct(product) {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "الجواهر",
      price: String(product.price ?? ""),
      imageUrl: product.imageUrl || "",
      active: product.active !== false,
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(emptyProduct);
    setEditingId(null);
  }

  async function handleSave(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await saveProduct(user, {
        ...form,
        id: editingId,
      });

      setMessage(editingId ? "تم تحديث المنتج بنجاح" : "تمت إضافة المنتج بنجاح");
      resetForm();
    } catch (err) {
      setError(err.message || "تعذر حفظ المنتج");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(
      `هل تريد حذف المنتج "${product.name}"؟`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await removeProduct(user, product.id);
      setMessage("تم حذف المنتج");
      if (editingId === product.id) resetForm();
    } catch (err) {
      setError(err.message || "تعذر حذف المنتج");
    } finally {
      setBusy(false);
    }
  }

  const page = {
    minHeight: "100vh",
    background: "#090613",
    color: "#fff",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  };

  const panel = {
    background: "linear-gradient(145deg, #1b1030, #100b1d)",
    border: "1px solid #542b91",
    borderRadius: "18px",
    padding: "20px",
    marginBottom: "18px",
  };

  const input = {
    width: "100%",
    padding: "13px",
    marginTop: "7px",
    marginBottom: "15px",
    borderRadius: "10px",
    border: "1px solid #49316b",
    background: "#0c0816",
    color: "#fff",
    boxSizing: "border-box",
    fontSize: "15px",
  };

  const button = {
    padding: "12px 17px",
    border: "none",
    borderRadius: "10px",
    background: "linear-gradient(90deg, #812cff, #bd55ff)",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  };

  if (loading) {
    return <main style={page}>جاري التحقق من الحساب...</main>;
  }

  if (!user) {
    return (
      <main style={page} dir="rtl">
        <h2>يجب تسجيل الدخول بحساب المالك أولاً.</h2>
        <a href="/admin" style={{ color: "#c58aff" }}>
          الذهاب إلى تسجيل دخول المالك
        </a>
      </main>
    );
  }

  return (
    <main style={page} dir="rtl">
      <header style={{ marginBottom: "25px" }}>
        <h1 style={{ color: "#c58aff" }}>إدارة المنتجات</h1>
        <a href="/admin" style={{ color: "#c58aff" }}>
          ← العودة إلى لوحة التحكم
        </a>
      </header>

      <section style={panel}>
        <h2>{editingId ? "تعديل المنتج" : "إضافة منتج جديد"}</h2>

        <form onSubmit={handleSave}>
          <label>اسم المنتج</label>
          <input
            style={input}
            value={form.name}
            onChange={(e) => changeField("name", e.target.value)}
            placeholder="مثال: 520 جوهرة"
            required
          />

          <label>القسم</label>
          <select
            style={input}
            value={form.category}
            onChange={(e) => changeField("category", e.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <label>السعر بالجنيه المصري</label>
          <input
            style={input}
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => changeField("price", e.target.value)}
            required
          />

          <label>وصف المنتج</label>
          <textarea
            style={{ ...input, minHeight: "85px" }}
            value={form.description}
            onChange={(e) => changeField("description", e.target.value)}
            placeholder="وصف اختياري للمنتج"
          />

          <label>رابط صورة المنتج</label>
          <input
            style={input}
            type="url"
            value={form.imageUrl}
            onChange={(e) => changeField("imageUrl", e.target.value)}
            placeholder="https://..."
          />

          <label style={{ display: "flex", gap: "10px", marginBottom: "18px" }}>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => changeField("active", e.target.checked)}
            />
            المنتج متاح للبيع
          </label>

          {error && <p style={{ color: "#ff7189" }}>{error}</p>}
          {message && <p style={{ color: "#63e6a3" }}>{message}</p>}

          <button type="submit" style={button} disabled={busy}>
            {busy ? "جاري الحفظ..." : editingId ? "حفظ التعديلات" : "إضافة المنتج"}
          </button>

          {editingId && (
            <button
              type="button"
              style={{ ...button, background: "#49316b", marginRight: "10px" }}
              onClick={resetForm}
            >
              إلغاء التعديل
            </button>
          )}
        </form>
      </section>

      <section style={panel}>
        <h2>المنتجات الحالية ({products.length})</h2>

        {products.length === 0 ? (
          <p>لا توجد منتجات مضافة حتى الآن.</p>
        ) : (
          <div style={{ display: "grid", gap: "13px" }}>
            {products.map((product) => (
              <article
                key={product.id}
                style={{
                  background: "#0c0816",
                  border: "1px solid #49316b",
                  borderRadius: "13px",
                  padding: "15px",
                }}
              >
                {product.imageUrl && (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    style={{
                      width: "100%",
                      maxWidth: "180px",
                      height: "120px",
                      objectFit: "cover",
                      borderRadius: "10px",
                    }}
                  />
                )}

                <h3>{product.name}</h3>
                <p>القسم: {product.category}</p>
                <p>السعر: {product.price} جنيه</p>
                <p>
                  الحالة: {product.active !== false ? "متاح" : "غير متاح"}
                </p>

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    style={button}
                    onClick={() => editProduct(product)}
                    disabled={busy}
                  >
                    تعديل
                  </button>

                  <button
                    style={{ ...button, background: "#a52c50" }}
                    onClick={() => handleDelete(product)}
                    disabled={busy}
                  >
                    حذف
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
