import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Search, ShoppingBag, X } from "lucide-react";
import { findProduct, formatPrice, navigation, products, type BagLine, type Product } from "./catalog";

export type Panel =
  | { type: "menu" | "search" | "bag" | "checkout" | "confirmation" }
  | { type: "product"; product: Product };

type ShopPanelProps = {
  panel: Panel | null;
  bag: BagLine[];
  onOpen: (panel: Panel) => void;
  onClose: () => void;
  onAdd: (product: Product, size: string) => void;
  onQuantity: (target: BagLine, delta: number) => void;
  onRemove: (target: BagLine) => void;
  onOrder: () => void;
};

function SearchCollection({ onProduct }: { onProduct: (product: Product) => void }) {
  const [query, setQuery] = useState("");
  const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const matches = products.filter(({ name, color, category, description }) => {
    const copy = normalize(`${name} ${color} ${category} ${description}`);
    return words.every((word) => copy.includes(word));
  });

  return (
    <>
      <label className="search-field">
        <Search size={18} strokeWidth={1.5} aria-hidden="true" />
        <span className="sr-only">Search products</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try satin, blazer, or gold" data-initial-focus />
      </label>
      <p className="drawer-kicker" role="status">
        {words.length ? `${matches.length} ${matches.length === 1 ? "result" : "results"}` : "The Signature Edit"}
      </p>
      {matches.length ? (
        <ul className="search-results">
          {matches.map((product) => (
            <li key={product.id}>
              <button type="button" onClick={() => onProduct(product)}>
                <img src={product.image} alt="" width={60} height={74} />
                <span><strong>{product.name}</strong><small>{product.color} / {formatPrice(product.price)}</small></span>
                <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="drawer-copy">No pieces match your search. Try a color, material, or product name.</p>}
    </>
  );
}

function ProductDetails({ product, onAdd, onClose }: { product: Product; onAdd: ShopPanelProps["onAdd"]; onClose: () => void }) {
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : "");

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (product.sizes.includes(size)) onAdd(product, size);
  }

  return (
    <form className="product-detail" onSubmit={add}>
      <img className="detail-photo" data-category={product.category} src={product.image} alt={product.alt} width={912} height={1136} />
      <div className="detail-summary flex items-baseline justify-between gap-3">
        <p className="eyebrow">{product.color}</p>
        <p>{formatPrice(product.price)} <span>NGN</span></p>
      </div>
      <p className="drawer-copy">{product.description}</p>
      <p className="product-panel-meta">{product.material} · {product.stock > 0 ? `${product.stock} in stock` : "Sold out"}</p>
      {product.sizes.length > 1 ? (
        <fieldset className="size-field">
          <legend>Size</legend>
          <div className="size-options flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <label className="size-option" key={option}>
                <input className="sr-only" type="radio" name="size" value={option} checked={size === option} onChange={() => setSize(option)} required />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : <p className="one-size">One size</p>}
      <button className="button button-dark drawer-button" type="submit" disabled={!size || product.stock === 0}>
        Add to bag <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <a className="text-button product-store-link" href={`#/store/product/${product.id}`} onClick={onClose}>
        View in store <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
      </a>
    </form>
  );
}

function Bag({ bag, onClose, onOpen, onQuantity, onRemove }: Omit<ShopPanelProps, "panel" | "onAdd" | "onOrder">) {
  if (!bag.length) {
    return (
      <div className="drawer-empty">
        <ShoppingBag size={31} strokeWidth={1.1} aria-hidden="true" />
        <p>Your bag is empty.</p>
        <a className="button button-dark" href="#/store" onClick={onClose}>Explore the store <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" /></a>
      </div>
    );
  }

  const subtotal = bag.reduce((total, line) => total + (findProduct(line.productId)?.price ?? 0) * line.quantity, 0);

  return (
    <>
      <ul className="bag-list" aria-label="Items in your bag">
        {bag.map((line) => {
          const product = findProduct(line.productId);
          if (!product) return null;

          return (
            <li className="bag-line" key={`${line.productId}-${line.size}`}>
              <img src={product.image} alt="" width={76} height={96} />
              <div>
                <div className="bag-line-title flex justify-between gap-2">
                  <h3>{product.name}</h3>
                  <span>{formatPrice(product.price * line.quantity)}</span>
                </div>
                <p className="bag-line-color">{product.color} / {line.size}</p>
                <div className="bag-line-actions flex flex-wrap items-center justify-between gap-2">
                  <div className="quantity-control" aria-label={`Quantity for ${product.name}, ${line.size}`}>
                    <button type="button" aria-label={`Decrease quantity of ${product.name}`} onClick={() => onQuantity(line, -1)} disabled={line.quantity === 1}>
                      <Minus size={14} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                    <output aria-live="polite">{line.quantity}</output>
                    <button type="button" aria-label={`Increase quantity of ${product.name}`} onClick={() => onQuantity(line, 1)} disabled={line.quantity === 99}>
                      <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                  <button className="text-button" type="button" onClick={() => onRemove(line)} aria-label={`Remove ${product.name}, ${line.size}`}>Remove</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="bag-summary">
        <div className="flex items-center justify-between gap-3"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
        <button className="button button-dark drawer-button" type="button" onClick={() => onOpen({ type: "checkout" })}>
          Review order <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <a className="text-button bag-continue" href="#/store" onClick={onClose}>Continue shopping</a>
      </div>
    </>
  );
}

function ReviewOrder({ bag, onBack, onOrder }: { bag: BagLine[]; onBack: () => void; onOrder: () => void }) {
  const total = bag.reduce((sum, line) => sum + (findProduct(line.productId)?.price ?? 0) * line.quantity, 0);

  return (
    <div className="order-review">
      <button className="back-link" onClick={onBack} type="button"><ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" /> Back to your bag</button>
      <p className="drawer-copy">This is a preview checkout. No payment will be collected and no items will ship.</p>
      <ul className="order-lines">
        {bag.map(({ productId, size, quantity }) => {
          const product = findProduct(productId);
          if (!product) return null;

          return (
            <li key={`${productId}-${size}`} className="flex items-baseline justify-between gap-4">
              <span>{product.name}<small>{size} / Qty {quantity}</small></span>
              <span>{formatPrice(product.price * quantity)}</span>
            </li>
          );
        })}
      </ul>
      <div className="bag-summary">
        <div className="flex items-center justify-between gap-3"><span>Demo total</span><strong>{formatPrice(total)}</strong></div>
        <button type="button" className="button button-dark drawer-button" onClick={onOrder} disabled={!bag.length}>
          Place demo order <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function ShopPanel({ panel, bag, onOpen, onClose, onAdd, onQuantity, onRemove, onOrder }: ShopPanelProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const view = panel?.type;
  const count = bag.reduce((total, line) => total + line.quantity, 0);

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;

    if (view) {
      if (!node.open) node.showModal();
      document.body.classList.add("drawer-open");
      const focus = node.querySelector<HTMLElement>("[data-initial-focus]") ?? title.current;
      focus?.focus({ preventScroll: true });
    } else if (node.open) {
      document.body.classList.remove("drawer-open");
      node.close();
    }

    return () => document.body.classList.remove("drawer-open");
  }, [view]);

  const heading = panel?.type === "product" ? panel.product.name : {
    menu: "Adachizzy",
    search: "Search the collection",
    bag: `Your bag (${count})`,
    checkout: "Review your order",
    confirmation: "Preview complete",
  }[panel?.type ?? "menu"];

  return (
    <dialog
      ref={dialog}
      className="shop-drawer"
      aria-labelledby="drawer-title"
      aria-modal="true"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="drawer-inner">
        <div className="drawer-header flex items-center justify-between gap-4">
          <h2 id="drawer-title" ref={title} tabIndex={-1}>{heading}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close panel">
            <X size={22} strokeWidth={1.4} aria-hidden="true" />
          </button>
        </div>
        <div className="drawer-body" key={view}>
          {view === "menu" && (
            <nav className="drawer-nav" aria-label="Mobile navigation">
              {navigation.map(({ href, label }) => (
                <a key={href} href={href} onClick={onClose}>{label} <ArrowRight size={19} strokeWidth={1.5} aria-hidden="true" /></a>
              ))}
              <button type="button" onClick={() => onOpen({ type: "search" })}>Search <Search size={19} strokeWidth={1.5} aria-hidden="true" /></button>
            </nav>
          )}
          {view === "search" && <SearchCollection onProduct={(product) => onOpen({ type: "product", product })} />}
          {panel?.type === "product" && <ProductDetails key={panel.product.id} product={panel.product} onAdd={onAdd} onClose={onClose} />}
          {view === "bag" && <Bag bag={bag} onOpen={onOpen} onClose={onClose} onQuantity={onQuantity} onRemove={onRemove} />}
          {view === "checkout" && <ReviewOrder bag={bag} onBack={() => onOpen({ type: "bag" })} onOrder={onOrder} />}
          {view === "confirmation" && (
            <div className="drawer-empty">
              <Check size={31} strokeWidth={1.2} aria-hidden="true" />
              <p>Thank you for exploring Adachizzy.</p>
              <p className="drawer-copy">Your demo order is complete. No payment was taken.</p>
              <a className="button button-dark" href="#/store" onClick={onClose}>Back to the store <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" /></a>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}