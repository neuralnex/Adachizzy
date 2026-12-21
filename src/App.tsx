import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu, Plus, Search, ShoppingBag } from "lucide-react";
import {
  bagKey, featuredProducts, findProduct, formatPrice, navigation, readBag,
  type BagLine, type Product,
} from "./catalog";
import ShopPanel, { type Panel } from "./ShopPanel";
import Storefront from "./Storefront";

type Route = { name: "home"; anchor?: string } | { name: "store" } | { name: "product"; id: string };

function getRoute(): Route {
  const hash = window.location.hash;
  if (hash.startsWith("#/store/product/")) {
    return { name: "product", id: decodeURIComponent(hash.slice("#/store/product/".length).split("?")[0]) };
  }
  if (hash.startsWith("#/store")) return { name: "store" };
  if (hash.startsWith("#/#")) return { name: "home", anchor: hash.slice(3) };
  if (hash.startsWith("#")) return { name: "home", anchor: hash.slice(1) };
  return { name: "home" };
}

const ease = [0.22, 1, 0.36, 1] as const;
const entrance = {
  rest: { opacity: 0, y: 18 },
  arrive: { opacity: 1, y: 0, transition: { duration: 0.85, ease } },
};

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduced ? false : { y: 22 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.85, ease }}
    >
      {children}
    </motion.div>
  );
}

function Header({ count, onOpen }: { count: number; onOpen: (panel: Panel) => void }) {
  return (
    <header className="site-header">
      <div className="site-header-inner page-shell">
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <button className="icon-button menu-toggle" type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => onOpen({ type: "menu" })}>
          <Menu size={22} strokeWidth={1.4} aria-hidden="true" />
        </button>
        <a className="wordmark header-wordmark" href="#top" aria-label="Adachizzy home">Adachizzy</a>
        <div className="header-actions flex items-center justify-end">
          <button className="icon-button header-search" type="button" aria-label="Search" aria-haspopup="dialog" onClick={() => onOpen({ type: "search" })}>
            <Search size={19} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button className="icon-button bag-toggle" type="button" aria-haspopup="dialog" onClick={() => onOpen({ type: "bag" })}>
            <ShoppingBag size={19} strokeWidth={1.45} aria-hidden="true" />
            <span className="sr-only">Shopping bag, items:</span>
            <span>{count}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const reduced = useReducedMotion();

  return (
    <section className="hero" aria-labelledby="hero-title">
      <motion.img
        className="hero-image"
        src="/images/hero.webp"
        alt="A woman in Adachizzy's champagne satin dress standing in a sunlit stone interior"
        width={1280}
        height={720}
        fetchPriority="high"
        initial={reduced ? false : { scale: 1.045 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.9, ease }}
      />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-layout page-shell">
        <motion.div
          className="hero-copy"
          initial={reduced ? false : "rest"}
          animate="arrive"
          variants={{ arrive: { transition: { staggerChildren: 0.105, delayChildren: 0.08 } } }}
        >
          <motion.p className="eyebrow hero-eyebrow" variants={entrance}>The Signature Collection</motion.p>
          <motion.h1 id="hero-title" className="hero-title" variants={entrance}>Adachizzy</motion.h1>
          <motion.p className="hero-tagline" variants={entrance}>Quiet luxury, made personal.</motion.p>
          <motion.p className="hero-intro" variants={entrance}>
            Considered womenswear and accessories for a wardrobe that lasts.
          </motion.p>
          <motion.div className="hero-action" variants={entrance}>
            <a className="button button-light" href="#/store">
              Explore the store <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

const landingFilters = ["All pieces", "Clothing", "Bags", "Jewelry"] as const;
type LandingFilter = (typeof landingFilters)[number];

function Collection({ onProduct }: { onProduct: (product: Product) => void }) {
  const [filter, setFilter] = useState<LandingFilter>("All pieces");
  const reduced = useReducedMotion();
  const visible = filter === "All pieces" ? featuredProducts : featuredProducts.filter(({ category }) => category === filter);

  return (
    <section id="collection" className="collection page-shell" aria-labelledby="collection-title">
      <Reveal className="collection-head">
        <div>
          <p className="eyebrow">Shop the edit</p>
          <h2 id="collection-title" className="display-title">The Signature <em>Edit</em></h2>
        </div>
        <div className="collection-filters" role="group" aria-label="Filter the featured collection">
          {landingFilters.map((name) => (
            <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>
              {name}
            </button>
          ))}
        </div>
      </Reveal>
      <p className="sr-only" role="status">{visible.length} featured pieces shown</p>
      <ul className="product-grid" aria-label="Featured collection prices in Nigerian naira">
        {visible.map((product, index) => (
          <motion.li
            key={product.id}
            layout={reduced ? false : "position"}
            initial={reduced ? false : { y: 17 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, margin: "0px 0px 72px 0px" }}
            transition={{ duration: 0.7, delay: index * 0.055, ease }}
          >
            <button className="product-link" type="button" aria-haspopup="dialog" onClick={() => onProduct(product)}>
              <span className="sr-only">View </span>
              <span className="product-media" aria-hidden="true">
                <img src={product.image} alt={product.alt} width={912} height={1136} loading="lazy" decoding="async" />
                <span className="product-quick" aria-hidden="true"><Plus size={18} strokeWidth={1.45} /></span>
              </span>
              <span className="product-info">
                <span className="product-name">{product.name}</span>
                <span className="product-price">{formatPrice(product.price)}</span>
              </span>
              <span className="product-color">{product.color}</span>
            </button>
          </motion.li>
        ))}
      </ul>
      <Reveal>
        <a className="button button-dark collection-store-link" href="#/store">
          View all pieces in the store <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
        </a>
      </Reveal>
    </section>
  );
}

const details = [
  { name: "Materials with intention", text: "Fluid satin, tactile wool, and metals chosen for their texture and warmth." },
  { name: "Silhouettes that move with you", text: "Soft draping and precise tailoring, with room to feel like yourself." },
  { name: "Designed to be worn again", text: "Pieces that feel as right on an ordinary day as they do on a special one." },
];

function Story() {
  return (
    <section id="story" className="story" aria-labelledby="story-title">
      <div className="story-image">
        <img src="/images/atelier.webp" alt="An atelier hand checking the drape of champagne satin on a travertine worktop" width={1024} height={1024} loading="lazy" decoding="async" />
      </div>
      <Reveal className="story-content">
        <p className="eyebrow">The Adachizzy standard</p>
        <h2 id="story-title" className="display-title">Luxury in <em>the details.</em></h2>
        <p className="story-intro">We start with the drape, the weight, and the way a piece feels on. The little things are what make it yours.</p>
        <ol className="detail-list">
          {details.map(({ name, text }, index) => (
            <li key={name}>
              <span className="detail-index" aria-hidden="true">0{index + 1}</span>
              <div>
                <h3>{name}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

const testimonials = [
  {
    quote: "The Sol\u00e8ne feels like something I'll still reach for in ten years. The drape is even more beautiful in person.",
    name: "Amara O.",
    location: "New York",
  },
  {
    quote: "I bought the Nola for evenings out, but it goes with everything. A month later, it's the bag I carry every day.",
    name: "Leila M.",
    location: "London",
  },
  {
    quote: "The Mara has just the right amount of structure. I can put it on over a white tee and feel completely dressed.",
    name: "Sofia R.",
    location: "Los Angeles",
  },
];

function Testimonials() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const { quote, name, location } = testimonials[active];
  const move = (by: number) => setActive((current) => (current + by + testimonials.length) % testimonials.length);

  return (
    <section id="reviews" className="testimonials" aria-labelledby="reviews-title">
      <Reveal className="testimonial-content page-shell">
        <h2 id="reviews-title" className="eyebrow">In their words</h2>
        <span className="quote-mark" aria-hidden="true">&ldquo;</span>
        <div className="quote-stage" aria-live="polite" aria-atomic="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure
              key={name}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reduced ? 0 : 0.25, ease }}
            >
              <blockquote>{quote}</blockquote>
              <figcaption><span>{name}</span><span className="caption-divider" aria-hidden="true" />{location}</figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
        <div className="quote-controls" aria-label="Testimonial controls">
          <button className="icon-button" type="button" aria-label="Previous testimonial" onClick={() => move(-1)}>
            <ArrowLeft size={18} strokeWidth={1.45} aria-hidden="true" />
          </button>
          <span aria-hidden="true">0{active + 1} <span>/</span> 0{testimonials.length}</span>
          <button className="icon-button" type="button" aria-label="Next testimonial" onClick={() => move(1)}>
            <ArrowRight size={18} strokeWidth={1.45} aria-hidden="true" />
          </button>
        </div>
        <p className="sample-note">Illustrative testimonials</p>
      </Reveal>
    </section>
  );
}

function Footer() {
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");

  function joinList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address) return;

    try {
      const key = "adachizzy:private-list";
      const exists = localStorage.getItem(key) === address;
      localStorage.setItem(key, address);
      setFeedback(exists ? "This address is already saved on this device." : "Email saved on this device. This preview does not send emails.");
      setEmail("");
    } catch {
      setFeedback("Your email could not be saved on this device.");
    }
  }

  return (
    <footer className="site-footer">
      <Reveal className="newsletter page-shell">
        <div>
          <p className="eyebrow">The private list</p>
          <h2 className="display-title">Notes from <em>the house.</em></h2>
          <p className="newsletter-copy">First looks at new pieces and occasional notes from the atelier.</p>
        </div>
        <form className="newsletter-form" onSubmit={joinList}>
          <label htmlFor="private-email" className="sr-only">Email address</label>
          <div className="newsletter-field">
            <input id="private-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" autoComplete="email" required />
            <button type="submit">Join the list <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" /></button>
          </div>
          <p className="newsletter-status" role="status">{feedback}</p>
        </form>
      </Reveal>
      <div className="footer-bar page-shell">
        <a className="wordmark footer-wordmark" href="#/" aria-label="Adachizzy home">Adachizzy</a>
        <nav aria-label="Footer navigation">
          {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <button className="back-top" type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          Back to top <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <div className="footer-base page-shell">
        <span>&copy; {new Date().getFullYear()} Adachizzy</span>
        <span>Prices in Nigerian naira (NGN)</span>
      </div>
    </footer>
  );
}

export default function App() {
  const [route, setRoute] = useState<Route>(getRoute);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [bag, setBag] = useState<BagLine[]>(readBag);
  const count = bag.reduce((total, line) => total + line.quantity, 0);

  useEffect(() => {
    const onHashChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    setPanel(null);
    if (route.name === "store") {
      document.title = "Adachizzy Store | Shop luxury womenswear and accessories";
    } else if (route.name === "product") {
      document.title = `${findProduct(route.id)?.name ?? "Product"} | Adachizzy Store`;
    } else {
      document.title = "Adachizzy | The Signature Collection";
    }

    if (route.name === "home" && route.anchor) {
      const target = document.getElementById(route.anchor);
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [route]);

  useEffect(() => {
    try {
      localStorage.setItem(bagKey, JSON.stringify(bag));
    } catch {
      // The bag still works for the current visit if storage is unavailable.
    }
  }, [bag]);

  function addToBag(product: Product, size: string) {
    const matches = (line: BagLine) => line.productId === product.id && line.size === size;
    setBag((current) => current.some(matches)
      ? current.map((line) => matches(line) ? { ...line, quantity: Math.min(line.quantity + 1, 99) } : line)
      : [...current, { productId: product.id, size, quantity: 1 }]);
    setPanel({ type: "bag" });
  }

  function changeQuantity(target: BagLine, delta: number) {
    setBag((current) => current.map((line) => line.productId === target.productId && line.size === target.size
      ? { ...line, quantity: Math.max(1, Math.min(line.quantity + delta, 99)) }
      : line));
  }

  function removeLine(target: BagLine) {
    setBag((current) => current.filter((line) => line.productId !== target.productId || line.size !== target.size));
  }

  return (
    <div id="top">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header count={count} onOpen={setPanel} />
      <main id="main">
        {route.name === "home" ? (
          <>
            <Hero />
            <Collection onProduct={(product) => setPanel({ type: "product", product })} />
            <Story />
            <Testimonials />
          </>
        ) : (
          <Storefront route={route} onOpenPanel={setPanel} onAdd={addToBag} />
        )}
      </main>
      <Footer />
      <ShopPanel
        panel={panel}
        bag={bag}
        onOpen={setPanel}
        onClose={() => setPanel(null)}
        onAdd={addToBag}
        onQuantity={changeQuantity}
        onRemove={removeLine}
        onOrder={() => {
          setBag([]);
          setPanel({ type: "confirmation" });
        }}
      />
    </div>
  );
}