
"use client";

import { useState } from "react";
import { createOrder } from "../lib/orders";

export default function Checkout({ items, onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submitOrder(event) {
    event.preventDefault();
    setError("");

    if (!name.trim() || !phone.trim()) {
      setError("من فضلك اكتب الاسم ورقم الهاتف");
      return;
    }

    if (!/^01[0125][0-9]{8}$/.test(phone.trim())) {
      setError("رقم الهاتف المصري غير صحيح");
      return;
    }

    try {
      setLoading(true);

      const result = await createOrder({
        customerName: name,
        customerPhone: phone,
        items,
        paymentMethod: "vodafone_cash",
      });

      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      setError(err.message || "تعذر تسجيل الطلب");
    } finally {
      setLoading(false);
    }
  }

  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <div className="checkout-overlay" dir="rtl">
      <form className="checkout-card" onSubmit={submitOrder}>
        <button
          type="button"
          className="checkout-close"
          onClick={onClose}
        >
          ×
        </button>

        <h2>إتمام الطلب 👑</h2>
        <p>اكتب بياناتك لتسجيل طلبك في EL BASHA STORE</p>

        <label>اسم العميل</label>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="الاسم بالكامل"
          required
        />

        <label>رقم الهاتف</label>
        <input
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="01xxxxxxxxx"
          inputMode="tel"
          required
        />

        <div className="checkout-total">
          <span>إجمالي الطلب</span>
          <strong>{total} جنيه</strong>
        </div>

        {error && <div className="checkout-error">{error}</div>}

        <button
          className="checkout-submit"
          type="submit"
          disabled={loading || items.length === 0}
        >
          {loading ? "جاري تسجيل الطلب..." : "تسجيل الطلب"}
        </button>
      </form>

      <style jsx>{`
        .checkout-overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: #000c;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
        }

        .checkout-card {
          position: relative;
          width: 100%;
          max-width: 430px;
          padding: 28px;
          border: 1px solid #a855f7;
          border-radius: 20px;
          background: #120d1d;
          color: white;
          box-shadow: 0 0 45px #9333ea33;
        }

        .checkout-card h2 {
          margin: 0 0 10px;
          font-size: 25px;
        }

        .checkout-card p {
          color: #b9a9ca;
          line-height: 1.7;
          margin-bottom: 24px;
        }

        .checkout-card label {
          display: block;
          margin: 15px 0 8px;
          font-size: 14px;
        }

        .checkout-card input {
          width: 100%;
          padding: 14px;
          border: 1px solid #49305e;
          border-radius: 10px;
          background: #21162f;
          color: white;
          outline: none;
          font-size: 15px;
        }

        .checkout-card input:focus {
          border-color: #c084fc;
        }

        .checkout-close {
          position: absolute;
          left: 18px;
          top: 15px;
          border: 0;
          background: transparent;
          color: white;
          font-size: 27px;
          cursor: pointer;
        }

        .checkout-total {
          display: flex;
          justify-content: space-between;
          margin: 24px 0;
          padding: 15px;
          border-radius: 10px;
          background: #271638;
        }

        .checkout-total strong {
          color: #d8b4fe;
        }

        .checkout-submit {
          width: 100%;
          padding: 15px;
          border: 0;
          border-radius: 11px;
          background: linear-gradient(135deg, #9333ea, #6b21a8);
          color: white;
          font-weight: bold;
          font-size: 16px;
          cursor: pointer;
        }

        .checkout-submit:disabled {
          opacity: .6;
          cursor: wait;
        }

        .checkout-error {
          color: #fca5a5;
          margin-bottom: 15px;
          font-size: 13px;
        }
      `}</style>
    </div>
  );
}
