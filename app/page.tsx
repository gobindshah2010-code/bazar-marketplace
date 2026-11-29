"use client";

import { FormEvent, useMemo, useState } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  badge?: string;
  color: string;
};

type Account = { name: string; email: string; role: "buyer" | "seller" };

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Everyday Wireless Headphones",
    category: "Electronics",
    price: 2499,
    oldPrice: 3999,
    rating: 4.8,
    reviews: 128,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85",
    badge: "BESTSELLER",
    color: "#f4e5d7",
  },
  {
    id: 2,
    name: "The Weekend Carry-all Tote",
    category: "Fashion",
    price: 1850,
    oldPrice: 2500,
    rating: 4.9,
    reviews: 86,
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=85",
    badge: "−26%",
    color: "#e9e1d7",
  },
  {
    id: 3,
    name: "Daily Glow Skincare Set",
    category: "Beauty",
    price: 1299,
    oldPrice: 1799,
    rating: 4.7,
    reviews: 214,
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85",
    badge: "POPULAR",
    color: "#f5e4dc",
  },
  {
    id: 4,
    name: "Soft-knit Home Throw",
    category: "Home & Living",
    price: 2200,
    rating: 4.6,
    reviews: 52,
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=85",
    color: "#e3e7df",
  },
  {
    id: 5,
    name: "Retro Film Instant Camera",
    category: "Electronics",
    price: 7499,
    oldPrice: 8999,
    rating: 4.9,
    reviews: 73,
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=85",
    badge: "LIMITED DEAL",
    color: "#e9e4dc",
  },
  {
    id: 6,
    name: "Handmade Ceramic Mug Set",
    category: "Home & Living",
    price: 1450,
    rating: 4.8,
    reviews: 39,
    image:
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=85",
    color: "#e6e2d9",
  },
  {
    id: 7,
    name: "Classic Everyday Sneakers",
    category: "Fashion",
    price: 3299,
    oldPrice: 4200,
    rating: 4.7,
    reviews: 105,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85",
    badge: "−21%",
    color: "#f1e2db",
  },
  {
    id: 8,
    name: "Pocket-size Bluetooth Speaker",
    category: "Electronics",
    price: 1999,
    rating: 4.6,
    reviews: 91,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=85",
    color: "#e1e6e2",
  },
];

const categories = [
  { name: "All finds", icon: "✳", tint: "#f8e9df" },
  { name: "Electronics", icon: "⌁", tint: "#e7edf5" },
  { name: "Fashion", icon: "◈", tint: "#f4e5ea" },
  { name: "Home & Living", icon: "⌂", tint: "#e7eee5" },
  { name: "Beauty", icon: "✿", tint: "#f6e8df" },
];

const money = (amount: number) => `Rs. ${amount.toLocaleString("en-IN")}`;

function Icon({
  name,
  size = 20,
}: {
  name: "search" | "bag" | "user" | "heart" | "close" | "plus" | "minus" | "arrow" | "check";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  const paths = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></>,
    bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
    heart: <path d="M20.8 8.7c0 5-8.8 10-8.8 10s-8.8-5-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

export default function Home() {
  const [products, setProducts] = useState(initialProducts);
  const [activeCategory, setActiveCategory] = useState("All finds");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [account, setAccount] = useState<Account | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [role, setRole] = useState<"buyer" | "seller">("buyer");
  const [cartOpen, setCartOpen] = useState(false);
  const [sellerOpen, setSellerOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All finds" || product.category === activeCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, products, search]);

  const cartItems = products.filter((product) => cart[product.id]);
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, product) => sum + product.price * cart[product.id],
    0,
  );

  function addToCart(productId: number) {
    setCart((current) => ({ ...current, [productId]: (current[productId] ?? 0) + 1 }));
    setNotice("Added to your bag");
    window.setTimeout(() => setNotice(""), 2200);
  }

  function updateQuantity(productId: number, change: number) {
    setCart((current) => {
      const next = (current[productId] ?? 0) + change;
      if (next <= 0) {
        const { [productId]: _removed, ...rest } = current;
        return rest;
      }
      return { ...current, [productId]: next };
    });
  }

  function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "Guest");
    const email = String(formData.get("email") || "");
    setAccount({ name, email, role });
    setAuthOpen(false);
    if (role === "seller") setSellerOpen(true);
  }

  function handleAddProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("productName") || "").trim();
    const price = Number(formData.get("price"));
    if (!name || !Number.isFinite(price) || price <= 0) return;
    const newProduct: Product = {
      id: Date.now(),
      name,
      category: String(formData.get("category") || "Home & Living"),
      price,
      rating: 5,
      reviews: 0,
      image:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85",
      badge: "JUST ADDED",
      color: "#f1e2db",
    };
    setProducts((current) => [newProduct, ...current]);
    setActiveCategory("All finds");
    setSellerOpen(false);
    setNotice("Your demo listing is live");
    window.setTimeout(() => setNotice(""), 2500);
    event.currentTarget.reset();
  }

  function openAuth(mode: "register" | "login", initialRole: "buyer" | "seller" = "buyer") {
    setAuthMode(mode);
    setRole(initialRole);
    setAuthOpen(true);
  }

  return (
    <main>
      <div className="announcement">
        <span>Good things, delivered all over Nepal.</span>
        <span className="announcement-right">Free delivery on orders over Rs. 2,500 <b>↗</b></span>
      </div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="Bazar home">
          <span className="brand-mark">b</span>
          <span>bazar<span className="brand-dot">.</span></span>
        </a>
        <div className="search-wrap">
          <Icon name="search" size={19} />
          <input
            aria-label="Search products"
            placeholder="Search for something lovely..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <span className="search-shortcut">⌘ K</span>
        </div>
        <nav className="header-actions" aria-label="Main navigation">
          <button className="icon-button wishlist-header" onClick={() => setNotice("Your saved finds are marked with hearts")}>
            <Icon name="heart" />
          </button>
          <button className="icon-button bag-button" aria-label={`Shopping bag, ${cartCount} items`} onClick={() => setCartOpen(true)}>
            <Icon name="bag" />
            {cartCount > 0 && <span className="bag-count">{cartCount}</span>}
          </button>
          {account ? (
            <button className="account-button" onClick={() => account.role === "seller" ? setSellerOpen(true) : setNotice(`Welcome back, ${account.name.split(" ")[0]}`)}>
              <span className="avatar">{account.name.slice(0, 1).toUpperCase()}</span>
              <span>{account.name.split(" ")[0]}</span>
            </button>
          ) : (
            <button className="login-button" onClick={() => openAuth("login")}>Log in</button>
          )}
          <button className="sell-button" onClick={() => account?.role === "seller" ? setSellerOpen(true) : openAuth("register", "seller")}>
            Start selling <Icon name="arrow" size={16} />
          </button>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-line" /> A LITTLE MORE JOY, EVERY DAY</div>
          <h1>Find your kind<br />of <em>good.</em></h1>
          <p>Thoughtful finds from local makers and<br className="desktop-break" /> brands you&apos;ll love coming back to.</p>
          <a className="hero-cta" href="#discover">Explore the edit <Icon name="arrow" size={17} /></a>
          <div className="hero-proof"><span className="proof-avatars"><i>☺</i><i>✿</i><i>◈</i></span><span>Loved by <b>12,000+</b> happy shoppers</span></div>
        </div>
        <div className="hero-art" aria-label="A curated collection of home and lifestyle products">
          <div className="art-sun" />
          <div className="hero-photo hero-photo-main" />
          <div className="hero-photo hero-photo-side" />
          <div className="hero-sticker"><span>made for</span><strong>your<br />everyday</strong><i>✳</i></div>
          <div className="hero-caption"><span className="caption-dot" /> THE SLOW LIVING EDIT <span>01 / 04</span></div>
        </div>
        <div className="hero-side-note">NEPAL, WITH LOVE <span>✳</span> 2025</div>
      </section>

      <section className="benefit-strip" aria-label="Shopping benefits">
        <div><span className="benefit-icon">↗</span><span><b>Made for your everyday</b><small>Little things, picked with care</small></span></div>
        <div><span className="benefit-icon">⌂</span><span><b>Local sellers, big heart</b><small>Support a small business today</small></span></div>
        <div><span className="benefit-icon">♡</span><span><b>Easy, happy delivery</b><small>To your door, across Nepal</small></span></div>
        <div><span className="benefit-icon">↺</span><span><b>Shopping, made simple</b><small>Easy returns, always</small></span></div>
      </section>

      <section className="discover section-shell" id="discover">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> THE GOOD STUFF</div>
            <h2>A few things we <em>love.</em></h2>
          </div>
          <a className="text-link" href="#all-finds">See the whole shop <Icon name="arrow" size={16} /></a>
        </div>
        <div className="category-row" aria-label="Product categories">
          {categories.map((category) => (
            <button
              key={category.name}
              className={`category-pill ${activeCategory === category.name ? "active" : ""}`}
              onClick={() => setActiveCategory(category.name)}
            >
              <span className="category-icon" style={{ backgroundColor: category.tint }}>{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>
        <div className="product-grid" id="all-finds">
          {visibleProducts.length ? visibleProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image" style={{ backgroundColor: product.color }}>
                <img src={product.image} alt={product.name} />
                {product.badge && <span className="product-badge">{product.badge}</span>}
                <button
                  className={`heart-button ${wishlist.includes(product.id) ? "is-saved" : ""}`}
                  aria-label={wishlist.includes(product.id) ? "Remove from saved items" : "Save item"}
                  onClick={() => setWishlist((current) => current.includes(product.id) ? current.filter((id) => id !== product.id) : [...current, product.id])}
                >
                  <Icon name="heart" size={18} />
                </button>
                <button className="quick-add" onClick={() => addToCart(product.id)}>Add to bag <Icon name="plus" size={16} /></button>
              </div>
              <div className="product-info">
                <div className="product-category">{product.category}</div>
                <h3>{product.name}</h3>
                <div className="product-bottom">
                  <div className="price-line"><b>{money(product.price)}</b>{product.oldPrice && <del>{money(product.oldPrice)}</del>}</div>
                  <span className="rating"><span>★</span> {product.rating} <small>({product.reviews})</small></span>
                </div>
              </div>
            </article>
          )) : (
            <div className="empty-results">
              <span>✳</span>
              <h3>No finds just yet</h3>
              <p>Try a different search or explore another category.</p>
              <button onClick={() => { setSearch(""); setActiveCategory("All finds"); }}>Show me everything</button>
            </div>
          )}
        </div>
        <button className="load-more" onClick={() => { setActiveCategory("All finds"); setSearch(""); }}>That&apos;s the good stuff <span>✳</span></button>
      </section>

      <section className="seller-banner">
        <div className="seller-banner-art"><span>✳</span><i>made<br />with love</i><b>♡</b></div>
        <div className="seller-banner-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> FOR THE MAKERS & DOERS</div>
          <h2>Your little shop<br />could be <em>here.</em></h2>
          <p>Meet your next customers. Share what you make with a community that cares about shopping small.</p>
          <button className="dark-cta" onClick={() => account?.role === "seller" ? setSellerOpen(true) : openAuth("register", "seller")}>Open your shop <Icon name="arrow" size={17} /></button>
        </div>
        <div className="seller-note">GOOD THINGS GROW HERE <span>✳</span></div>
      </section>

      <section className="newsletter">
        <span className="newsletter-flower">✳</span>
        <div><div className="eyebrow">A NOTE FROM US</div><h2>A little joy in your inbox.</h2><p>New finds, kind stories and the occasional very good deal.</p></div>
        <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); setNotice("You’re on the list. See you in your inbox!"); event.currentTarget.reset(); window.setTimeout(() => setNotice(""), 2800); }}>
          <label className="sr-only" htmlFor="newsletter-email">Your email address</label>
          <input id="newsletter-email" type="email" placeholder="Your email address" required />
          <button aria-label="Subscribe"><Icon name="arrow" size={19} /></button>
        </form>
      </section>
      <footer className="site-footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark">b</span><span>bazar<span className="brand-dot">.</span></span></a>
        <span>Good things, from Nepal with love. © 2025 Bazar</span>
        <div><a href="#discover">Shop</a><button onClick={() => openAuth("register", "seller")}>Sell on Bazar</button><a href="mailto:hello@bazar.example">Say hello</a></div>
      </footer>

      {notice && <div className="toast"><span className="toast-check"><Icon name="check" size={15} /></span>{notice}</div>}

      {authOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthOpen(false); }}>
          <section className="modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button className="modal-close" aria-label="Close" onClick={() => setAuthOpen(false)}><Icon name="close" /></button>
            <div className="modal-mark">✳</div>
            <div className="eyebrow">YOUR LITTLE CORNER OF BAZAR</div>
            <h2 id="auth-title">{authMode === "register" ? "Come on in." : "Lovely to see you."}</h2>
            <p className="modal-subtitle">{authMode === "register" ? "First, tell us how you’d like to join." : "This demo sign-in creates a temporary session."}</p>
            <div className="role-picker" aria-label="Choose account type">
              <button className={role === "buyer" ? "selected" : ""} onClick={() => setRole("buyer")}><span>♡</span><b>I’m here to shop</b><small>Discover your next favourite</small></button>
              <button className={role === "seller" ? "selected" : ""} onClick={() => setRole("seller")}><span>✿</span><b>I’m here to sell</b><small>Share what I make</small></button>
            </div>
            <form className="auth-form" onSubmit={handleAuth}>
              {authMode === "register" && <label>Your name<input name="name" placeholder="e.g. Samira Rai" required /></label>}
              <label>Email address<input name="email" type="email" placeholder="you@example.com" required /></label>
              <label>Password<input name="password" type="password" placeholder="At least 8 characters" minLength={8} required /></label>
              <button className="form-submit" type="submit">{authMode === "register" ? "Create my demo account" : "Sign in to demo"} <Icon name="arrow" size={17} /></button>
            </form>
            <p className="demo-disclaimer">Demo only — accounts aren’t saved. Connect an auth provider before launch.</p>
            <button className="mode-toggle" onClick={() => setAuthMode(authMode === "register" ? "login" : "register")}>{authMode === "register" ? "Already have an account? Log in" : "New to Bazar? Create an account"}</button>
          </section>
        </div>
      )}

      {cartOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Your shopping bag">
            <div className="drawer-heading"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Your bag <span>({cartCount})</span></h2></div><button className="modal-close" aria-label="Close bag" onClick={() => setCartOpen(false)}><Icon name="close" /></button></div>
            {cartItems.length ? <>
              <div className="cart-items">{cartItems.map((product) => (
                <div className="cart-item" key={product.id}>
                  <div className="cart-thumb" style={{ backgroundColor: product.color }}><img src={product.image} alt="" /></div>
                  <div className="cart-item-copy"><span>{product.category}</span><b>{product.name}</b><strong>{money(product.price)}</strong><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => updateQuantity(product.id, -1)}><Icon name="minus" size={14} /></button><span>{cart[product.id]}</span><button aria-label="Increase quantity" onClick={() => updateQuantity(product.id, 1)}><Icon name="plus" size={14} /></button></div></div>
                </div>
              ))}</div>
              <div className="cart-summary"><div><span>Subtotal</span><b>{money(cartTotal)}</b></div><small>Delivery calculated at checkout.</small><button className="form-submit" onClick={() => { setCartOpen(false); setNotice("Checkout will be available after backend setup"); window.setTimeout(() => setNotice(""), 3000); }}>Continue to checkout <Icon name="arrow" size={17} /></button><p className="demo-disclaimer">Demo storefront — payments and orders are not connected.</p></div>
            </> : <div className="empty-cart"><span>♡</span><h3>Your bag is taking a breather.</h3><p>Find something lovely and it’ll show up here.</p><button className="dark-cta" onClick={() => setCartOpen(false)}>Keep exploring <Icon name="arrow" size={16} /></button></div>}
          </aside>
        </div>
      )}

      {sellerOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSellerOpen(false); }}>
          <section className="modal seller-modal" role="dialog" aria-modal="true" aria-labelledby="seller-title">
            <button className="modal-close" aria-label="Close seller panel" onClick={() => setSellerOpen(false)}><Icon name="close" /></button>
            <div className="modal-mark">✿</div>
            <div className="eyebrow">YOUR DEMO SHOP</div>
            <h2 id="seller-title">A good place to start.</h2>
            <p className="modal-subtitle">Add a sample listing to see how your shop could look. Demo products aren’t saved between visits.</p>
            <form className="auth-form" onSubmit={handleAddProduct}>
              <label>Product name<input name="productName" placeholder="What are you making?" required /></label>
              <div className="form-row">
                <label>Price (Rs.)<input name="price" type="number" min="1" placeholder="1500" required /></label>
                <label>Category<select name="category" defaultValue="Home & Living"><option>Home & Living</option><option>Fashion</option><option>Electronics</option><option>Beauty</option></select></label>
              </div>
              <button className="form-submit" type="submit">Add demo listing <Icon name="arrow" size={17} /></button>
            </form>
            <p className="demo-disclaimer">Seller profiles, inventory and orders need a real backend before launch.</p>
          </section>
        </div>
      )}
    </main>
  );
}
