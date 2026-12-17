
"use client";

import { useMemo, useState } from "react";
import { categories, products } from "../lib/products";
import {
  ShoppingCart,
  Search,
  Gem,
  Crown,
  User,
  Gift,
  Plus,
  Minus,
  Trash2,
  X,
  MessageCircle,
  Sparkles,
  Menu,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

const icons = { gem: Gem, crown: Crown, user: User, gift: Gift };

export default function Storefront() {
  const [category, setCategory] = useState("gems");
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customer, setCustomer] = useState({ name: "", playerId: "" });
  const [notice, setNotice] = useState("");

  const visibleProducts = useMemo(() => {
    return products.filter((p) =>
      p.category === category &&
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [category, search]);

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  function addProduct(product) {
    setCart((old) => {
      const found = old.find((x) => x.id === product.id);
      if (found) {
        return old.map((x) =>
          x.id === product.id ? { ...x, qty: x.qty + 1 } : x
        );
      }
      return [...old, { ...product, qty: 1 }];
    });
    setNotice("تمت إضافة المنتج إلى السلة");
    setTimeout(() => setNotice(""), 2200);
  }

  function changeQty(id, amount) {
    setCart((old) =>
      old
        .map((x) => x.id === id ? { ...x, qty: x.qty + amount } : x)
        .filter((x) => x.qty > 0)
    );
  }

  function removeItem(id) {
    setCart((old) => old.filter((x) => x.id !== id));
  }

  function submitOrder() {
    if (!customer.name.trim() || !customer.playerId.trim()) {
      setNotice("اكتب اسمك و ID اللاعب أولاً");
      return;
    }
    setNotice("نظام حفظ الطلبات والدفع يحتاج ربط Firebase قبل استقبال طلبات حقيقية.");
    setCheckoutOpen(false);
  }

  return (
    <main className="store">
      <div className="topbar">
        <span><Sparkles size={15} /> شحن سريع وآمن</span>
        <span>EL BASHA STORE — متجر الباشا</span>
      </div>

      <header className="header">
        <a className="brand" href="#">
          <span className="brand-icon"><Crown size={25} /></span>
          <span><b>EL BASHA</b><small>STORE</small></span>
        </a>

        <nav className="desktop-nav">
          <a href="#home">الرئيسية</a>
          <a href="#products">المنتجات</a>
          <a href="#features">مميزاتنا</a>
        </nav>

        <div className="header-actions">
          <button className="cart-button" onClick={() => setCartOpen(true)}>
            <ShoppingCart size={19} />
            <span>السلة</span>
            <b>{count}</b>
          </button>
          <button className="menu-button" onClick={() => setCartOpen(true)}>
            <Menu />
          </button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow"><Sparkles size={15} /> عالمك يبدأ من هنا</div>
          <h1>ارفع مستواك<br />مع <span>EL BASHA</span></h1>
          <p>
            كل احتياجاتك للألعاب في مكان واحد. اختار شحنتك،
            أضفها للسلة، واستمتع بتجربة تسوق مختلفة.
          </p>
          <a className="primary-button" href="#products">
            تسوق الآن <ArrowLeft size={18} />
          </a>
          <div className="hero-stats">
            <div><b>24/7</b><small>دعم ومتابعة</small></div>
            <div><b>100%</b><small>اهتمام بالعميل</small></div>
            <div><b>FAST</b><small>تجربة سهلة</small></div>
          </div>
        </div>
        <div className="hero-art">
          <div className="orb orb-one"></div>
          <div className="orb orb-two"></div>
          <div className="hero-crown"><Crown size={100} strokeWidth={1.2} /></div>
          <div className="floating-card"><Gem size={22} /> متجر الباشا</div>
          <div className="hero-caption">YOUR GAME. YOUR RULES.</div>
        </div>
      </section>

      <section className="trust-strip" id="features">
        <div><ShieldCheck /><span>تجربة تسوق منظمة</span></div>
        <div><ShoppingCart /><span>سلة مشتريات متعددة</span></div>
        <div><MessageCircle /><span>تواصل مباشر</span></div>
      </section>

      <section className="products-section" id="products">
        <div className="section-heading">
          <div>
            <span className="eyebrow">اكتشف المتجر</span>
            <h2>اختار <span>منتجك</span></h2>
          </div>
          <label className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن منتج..."
            />
          </label>
        </div>

        <div className="category-tabs">
          {categories.map((item) => {
            const Icon = icons[item.icon];
            return (
              <button
                key={item.id}
                className={category === item.id ? "active" : ""}
                onClick={() => setCategory(item.id)}
              >
                <Icon size={18} /> {item.name}
              </button>
            );
          })}
        </div>

        <div className="product-grid">
          {visibleProducts.length ? visibleProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-art"><Gem size={38} /></div>
              <div className="product-info">
                <span className="product-tag">EL BASHA EXCLUSIVE</span>
                <h3>{product.name}</h3>
                <div className="product-bottom">
                  <div className="price">{product.price} <small>جنيه</small></div>
                  <button onClick={() => addProduct(product)} aria-label="إضافة للسلة">
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            </article>
          )) : (
            <div className="empty-products">لا توجد منتجات مطابقة للبحث.</div>
          )}
        </div>
      </section>

      <footer className="footer">
        <div className="brand"><span className="brand-icon"><Crown /></span><b>EL BASHA STORE</b></div>
        <p>متجرك لعالم الألعاب والشحن.</p>
        <small>© 2026 EL BASHA STORE — جميع الحقوق محفوظة</small>
      </footer>

      {notice && <div className="toast">{notice}</div>}

      {cartOpen && (
        <div className="overlay" onClick={() => setCartOpen(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h2>سلة المشتريات ({count})</h2>
              <button className="icon-button" onClick={() => setCartOpen(false)}><X /></button>
            </div>
            {cart.length === 0 ? (
              <div className="empty-cart"><ShoppingCart size={42} /><p>السلة فارغة حالياً</p></div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <div><b>{item.name}</b><small>{item.price} جنيه</small></div>
                      <div className="quantity">
                        <button onClick={() => changeQty(item.id, -1)}><Minus size={14} /></button>
                        <b>{item.qty}</b>
                        <button onClick={() => changeQty(item.id, 1)}><Plus size={14} /></button>
                        <button onClick={() => removeItem(item.id)}><Trash2 size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-total"><span>الإجمالي</span><b>{total} جنيه</b></div>
                <button className="primary-button full" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>
                  إتمام الطلب <ArrowLeft size={18} />
                </button>
              </>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="overlay" onClick={() => setCheckoutOpen(false)}>
          <section className="checkout-modal" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h2>بيانات الطلب</h2>
              <button className="icon-button" onClick={() => setCheckoutOpen(false)}><X /></button>
            </div>
            <label>الاسم</label>
            <input
              value={customer.name}
              onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
              placeholder="اكتب اسمك"
            />
            <label>معرّف اللاعب (ID)</label>
            <input
              value={customer.playerId}
              onChange={(e) => setCustomer({ ...customer, playerId: e.target.value })}
              placeholder="اكتب ID اللاعب"
            />
            <div className="checkout-total">الإجمالي: <b>{total} جنيه</b></div>
            <button className="primary-button full" onClick={submitOrder}>تأكيد البيانات</button>
            <p className="checkout-note">لن يتم حفظ الطلب أو استقبال الدفع حتى يتم ربط قاعدة البيانات.</p>
          </section>
        </div>
      )}
    </main>
  );
}
