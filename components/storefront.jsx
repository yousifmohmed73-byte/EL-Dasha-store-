
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  Gem,
  Crown,
  Gamepad2,
  Package,
  X,
  Menu,
  Sparkles,
} from "lucide-react";

import { watchStoreProducts } from "../lib/store-products";
import { watchPublicSettings } from "../lib/public-settings";

const categories = [
  { name: "الكل", icon: Gamepad2 },
  { name: "الجواهر", icon: Gem },
  { name: "الحسابات", icon: Gamepad2 },
  { name: "العضويات", icon: Crown },
  { name: "الدروبات والبويات باس", icon: Package },
];

export default function Storefront() {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({
    isOpen: true,
    vodafoneNumber: "01145420911",
    whatsappNumber: "01123578124",
  });

  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("الكل");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const stopProducts = watchStoreProducts((items) => {
      setProducts(items || []);
      setLoading(false);
    });

    const stopSettings = watchPublicSettings((data) => {
      if (data) {
        setSettings((old) => ({ ...old, ...data }));
      }
    });

    return () => {
      if (typeof stopProducts === "function") stopProducts();
      if (typeof stopSettings === "function") stopSettings();
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch =
        selectedCategory === "الكل" ||
        product.category === selectedCategory;

      const searchMatch =
        (product.name || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      return categoryMatch && searchMatch;
    });
  }, [products, selectedCategory, search]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartTotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0
  );

  function addToCart(product) {
    setCart((old) => {
      const found = old.find((item) => item.id === product.id);

      if (found) {
        return old.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...old, { ...product, quantity: 1 }];
    });
  }

  function changeQuantity(id, amount) {
    setCart((old) =>
      old
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(id) {
    setCart((old) => old.filter((item) => item.id !== id));
  }

  function contactWhatsApp() {
    const number = String(settings.whatsappNumber || "01123578124")
      .replace(/\D/g, "");

    if (!number || cart.length === 0) return;

    const lines = cart.map(
      (item) =>
        `• ${item.name} × ${item.quantity} = ${
          Number(item.price) * item.quantity
        } جنيه`
    );

    const message = [
      "مرحباً EL BASHA STORE 👑",
      "",
      "أريد الاستفسار عن طلبي:",
      ...lines,
      "",
      `الإجمالي: ${cartTotal} جنيه`,
    ].join("\n");

    window.open(
      `https://wa.me/2${number}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  }

  return (
    <main dir="rtl" className="basha-store">
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #080711;
          color: #fff;
          font-family: Arial, sans-serif;
        }

        .basha-store {
          min-height: 100vh;
          background:
            radial-gradient(ellipse at 50% -20%, #5520a955, transparent 55%),
            #080711;
          color: #fff;
          overflow: hidden;
        }

        .basha-header {
          position: sticky;
          top: 0;
          z-index: 20;
          background: #0b0915ee;
          border-bottom: 1px solid #a855f733;
          backdrop-filter: blur(18px);
        }

        .basha-header-inner {
          max-width: 1250px;
          margin: auto;
          padding: 17px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .basha-logo {
          font-size: 23px;
          font-weight: 1000;
          letter-spacing: 1px;
          color: #fff;
        }

        .basha-logo span {
          color: #c084fc;
        }

        .basha-nav {
          display: flex;
          align-items: center;
          gap: 22px;
        }

        .basha-nav button,
        .basha-menu-button {
          background: none;
          border: 0;
          color: #d8cde8;
          cursor: pointer;
          font-size: 14px;
        }

        .basha-cart-button {
          position: relative;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 17px;
          border-radius: 12px;
          border: 1px solid #a855f7;
          color: #fff;
          background: #7e22ce22;
          cursor: pointer;
        }

        .basha-cart-count {
          background: #c084fc;
          color: #160a25;
          border-radius: 30px;
          padding: 2px 7px;
          font-weight: bold;
        }

        .basha-hero {
          max-width: 1100px;
          margin: auto;
          padding: 75px 20px 55px;
          text-align: center;
        }

        .basha-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 16px;
          border: 1px solid #a855f755;
          border-radius: 50px;
          color: #d8b4fe;
          background: #7e22ce20;
          font-size: 13px;
        }

        .basha-hero h1 {
          margin: 25px 0 12px;
          font-size: clamp(36px, 7vw, 66px);
          font-weight: 1000;
          line-height: 1.2;
        }

        .basha-hero h1 span {
          color: #c084fc;
          text-shadow: 0 0 35px #a855f788;
        }

        .basha-hero p {
          color: #a99bb9;
          font-size: 16px;
          line-height: 1.9;
          max-width: 600px;
          margin: auto;
        }

        .basha-status {
          margin: 22px auto 0;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #86efac;
          font-size: 13px;
        }

        .basha-status.closed {
          color: #fca5a5;
        }

        .basha-section {
          max-width: 1250px;
          margin: auto;
          padding: 25px 22px 75px;
        }

        .basha-section-title {
          font-size: 26px;
          font-weight: 900;
          margin-bottom: 20px;
        }

        .basha-search {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 16px;
          background: #151020;
          border: 1px solid #38234d;
          border-radius: 13px;
          margin-bottom: 22px;
        }

        .basha-search input {
          flex: 1;
          min-width: 0;
          background: transparent;
          color: white;
          border: 0;
          outline: 0;
          font-size: 15px;
        }

        .basha-categories {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding-bottom: 15px;
          margin-bottom: 15px;
        }

        .basha-category {
          flex-shrink: 0;
          padding: 11px 17px;
          border-radius: 12px;
          border: 1px solid #38234d;
          color: #c4b5d5;
          background: #151020;
          cursor: pointer;
        }

        .basha-category.active {
          color: white;
          border-color: #c084fc;
          background: #7e22ce55;
        }

        .basha-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 17px;
        }

        .basha-product {
          min-width: 0;
          overflow: hidden;
          background: linear-gradient(145deg, #1b1428, #100d19);
          border: 1px solid #3a2750;
          border-radius: 17px;
          transition: .2s;
        }

        .basha-product:hover {
          transform: translateY(-4px);
          border-color: #c084fc;
          box-shadow: 0 12px 35px #9333ea22;
        }

        .basha-product-image {
          height: 165px;
          background: #21162f;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .basha-product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .basha-product-placeholder {
          color: #c084fc;
        }

        .basha-product-content {
          padding: 15px;
        }

        .basha-product-content h3 {
          margin: 0 0 8px;
          font-size: 16px;
        }

        .basha-product-content p {
          color: #a99bb9;
          font-size: 12px;
          min-height: 34px;
          line-height: 1.6;
        }

        .basha-product-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 14px;
        }

        .basha-price {
          color: #d8b4fe;
          font-size: 17px;
          font-weight: 900;
        }

        .basha-add {
          display: flex;
          align-items: center;
          gap: 5px;
          border: 0;
          border-radius: 10px;
          padding: 10px 12px;
          color: white;
          background: linear-gradient(135deg, #9333ea, #6b21a8);
          cursor: pointer;
        }

        .basha-empty {
          grid-column: 1 / -1;
          text-align: center;
          padding: 55px 15px;
          color: #a99bb9;
          border: 1px dashed #563875;
          border-radius: 16px;
        }

        .basha-footer {
          border-top: 1px solid #38234d;
          padding: 28px 20px;
          text-align: center;
          color: #92839f;
          font-size: 13px;
        }

        .basha-overlay {
          position: fixed;
          inset: 0;
          z-index: 40;
          background: #000a;
          display: flex;
          justify-content: flex-start;
        }

        .basha-cart-panel {
          width: min(430px, 100%);
          height: 100%;
          overflow-y: auto;
          background: #100c19;
          border-left: 1px solid #563875;
          padding: 22px;
        }

        .basha-cart-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
        }

        .basha-cart-head button {
          background: none;
          border: 0;
          color: white;
          cursor: pointer;
        }

        .basha-cart-item {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 15px 0;
          border-bottom: 1px solid #352541;
        }

        .basha-cart-item small {
          display: block;
          color: #c084fc;
          margin-top: 7px;
        }

        .basha-quantity {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 10px;
        }

        .basha-quantity button {
          background: #30203f;
          border: 0;
          color: white;
          border-radius: 7px;
          padding: 5px;
          cursor: pointer;
        }

        .basha-remove {
          background: none !important;
          color: #fca5a5 !important;
        }

        .basha-total {
          display: flex;
          justify-content: space-between;
          padding: 22px 0;
          font-weight: 900;
          font-size: 19px;
        }

        .basha-whatsapp {
          width: 100%;
          padding: 15px;
          border: 0;
          border-radius: 12px;
          background: #16a34a;
          color: white;
          font-weight: 900;
          cursor: pointer;
        }

        .basha-closed {
          max-width: 650px;
          margin: 25px auto;
          padding: 25px;
          text-align: center;
          border: 1px solid #7f1d1d;
          background: #450a0a33;
          border-radius: 16px;
          color: #fecaca;
        }

        @media (max-width: 900px) {
          .basha-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .basha-header-inner {
            padding: 14px;
          }

          .basha-nav {
            display: none;
          }

          .basha-hero {
            padding: 55px 18px 40px;
          }

          .basha-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 11px;
          }

          .basha-product-image {
            height: 125px;
          }

          .basha-product-content {
            padding: 11px;
          }

          .basha-product-content h3 {
            font-size: 14px;
          }

          .basha-product-bottom {
            align-items: flex-start;
            flex-direction: column;
          }

          .basha-add {
            width: 100%;
            justify-content: center;
          }

          .basha-section {
            padding-inline: 13px;
          }
        }
      `}</style>

      <header className="basha-header">
        <div className="basha-header-inner">
          <div className="basha-logo">
            EL BASHA <span>STORE</span>
          </div>

          <nav className="basha-nav">
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              الرئيسية
            </button>
            <button onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>
              المنتجات
            </button>
          </nav>

          <button
            className="basha-cart-button"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingCart size={19} />
            السلة
            <span className="basha-cart-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <section className="basha-hero">
        <div className="basha-hero-badge">
          <Sparkles size={15} />
          وجهتك الأولى لعالم الألعاب
        </div>

        <h1>
          EL BASHA
          <br />
          <span>GAMING STORE</span>
        </h1>

        <p>
          اكتشف أفضل العروض والمنتجات الخاصة بالألعاب
          في تجربة شراء سهلة وسريعة.
        </p>

        <div className={`basha-status ${settings.isOpen ? "" : "closed"}`}>
          <span>●</span>
          {settings.isOpen ? "المتجر مفتوح لاستقبال الطلبات" : "المتجر مغلق مؤقتاً"}
        </div>
      </section>

      {!settings.isOpen && (
        <div className="basha-closed">
          <h3>المتجر مغلق حالياً</h3>
          <p>يمكنك العودة لاحقاً لمتابعة المنتجات والشراء.</p>
        </div>
      )}

      <section className="basha-section" id="products">
        <h2 className="basha-section-title">اكتشف منتجاتنا 👑</h2>

        <div className="basha-search">
          <Search size={19} color="#c084fc" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث عن المنتج الذي تريده..."
          />
        </div>

        <div className="basha-categories">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <button
                key={category.name}
                className={`basha-category ${
                  selectedCategory === category.name ? "active" : ""
                }`}
                onClick={() => setSelectedCategory(category.name)}
              >
                <Icon
                  size={15}
                  style={{ verticalAlign: "middle", marginLeft: 5 }}
                />
                {category.name}
              </button>
            );
          })}
        </div>

        <div className="basha-grid">
          {loading ? (
            <div className="basha-empty">جاري تحميل المنتجات...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="basha-empty">
              لا توجد منتجات في هذا القسم حالياً.
            </div>
          ) : (
            filteredProducts.map((product) => (
              <article className="basha-product" key={product.id}>
                <div className="basha-product-image">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                    />
                  ) : (
                    <div className="basha-product-placeholder">
                      <Gamepad2 size={48} />
                    </div>
                  )}
                </div>

                <div className="basha-product-content">
                  <h3>{product.name}</h3>
                  <p>{product.description || "منتج مميز من EL BASHA STORE"}</p>

                  <div className="basha-product-bottom">
                    <span className="basha-price">
                      {Number(product.price).toLocaleString("en-US")} ج.م
                    </span>

                    <button
                      className="basha-add"
                      disabled={!settings.isOpen}
                      onClick={() => addToCart(product)}
                    >
                      <Plus size={16} />
                      أضف للسلة
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <footer className="basha-footer">
        EL BASHA STORE © {new Date().getFullYear()} — جميع الحقوق محفوظة
      </footer>

      {cartOpen && (
        <div className="basha-overlay" onClick={() => setCartOpen(false)}>
          <aside
            className="basha-cart-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="basha-cart-head">
              <h2>سلة المشتريات</h2>
              <button onClick={() => setCartOpen(false)}>
                <X size={23} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="basha-empty">السلة فارغة حالياً</div>
            ) : (
              <>
                {cart.map((item) => (
                  <div className="basha-cart-item" key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <small>{item.price} جنيه</small>

                      <div className="basha-quantity">
                        <button onClick={() => changeQuantity(item.id, 1)}>
                          <Plus size={14} />
                        </button>

                        <span>{item.quantity}</span>

                        <button onClick={() => changeQuantity(item.id, -1)}>
                          <Minus size={14} />
                        </button>

                        <button
                          className="basha-remove"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <strong>
                      {item.price * item.quantity} ج.م
                    </strong>
                  </div>
                ))}

                <div className="basha-total">
                  <span>الإجمالي</span>
                  <span>{cartTotal} جنيه</span>
                </div>

                <button
                  className="basha-whatsapp"
                  disabled={!settings.isOpen}
                  onClick={contactWhatsApp}
                >
                  <MessageCircle
                    size={18}
                    style={{ verticalAlign: "middle", marginLeft: 7 }}
                  />
                  تواصل لإكمال الطلب عبر واتساب
                </button>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
