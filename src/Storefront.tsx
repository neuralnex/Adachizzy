import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Plus, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { categories, findProduct, formatPrice, products, type Product } from "./catalog";
import type { Panel } from "./ShopPanel";

type StoreRoute = { name: "store" } | { name: "product"; id: string };

type StorefrontProps = {
  route: StoreRoute;
  onOpenPanel: (panel: Panel) => void;
  onAdd: (product: Product, size: string) => void;
};

const priceRanges = [
  { id: "all", label: "All prices", min: 0, max: Number.POSITIVE_INFINITY },
  { id: "under-150k", label: "Under \u20a6150,000", min: 0, max: 150000 },
  { id: "150k-300k", label: "\u20a6150,000 \u2013 \u20a6300,000", min: 150000, max: 300000 },
  { id: "300k-450k", label: "\u20a6300,000 \u2013 \u20a6450,000", min: 300000, max: 450000 },
  { id: "450k-plus", label: "\u20a6450,000 and above", min: 450000, max: Number.POSITIVE_INFINITY },
] as const;

type PriceRangeId = (typeof priceRanges)[number]["id"];
type SortId = "featured" | "price-asc" | "price-desc" | "name" | "newest";

const sortOptions: { id: SortId; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name: A to Z" },
  { id: "newest", label: "Newest" },
];

const normalize = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function badgeFor(product: Product) {
  if (product.stock <= 3) return `Only ${product.stock} left`;
  if (product.isNew) return "New";
  if (product.bestseller) return "Bestseller";
  return null;
}

function ProductCard({ product, onOpenPanel }: { product: Product; onOpenPanel: StorefrontProps["onOpenPanel"] }) {
  const badge = badgeFor(product);

  return (
    <li className="store-card">
      <a className="store-card-media" href={`#/store/product/${product.id}`} aria-label={`View ${product.name}`}>
        <img src={product.image} alt={product.alt} width={912} height={1136} loading="lazy" decoding="async" />
        {badge ? <span className="store-badge">{badge}</span> : null}
      </a>
      <div className="store-card-body">
        <div className="store-card-top">
          <p>{product.category}</p>
          <p>{product.stock > 0 ? "In stock" : "Sold out"}</p>
        </div>
        <a className="store-card-title" href={`#/store/product/${product.id}`}>{product.name}</a>
        <p className="store-card-meta">{product.color} · {product.material}</p>
        <div className="store-card-footer">
          <p className="store-card-price">{formatPrice(product.price)}</p>
          <button
            className="quick-add"
            type="button"
            aria-label={`Quick add ${product.name}`}
            onClick={() => onOpenPanel({ type: "product", product })}
          >
            <Plus size={16} strokeWidth={1.6} aria-hidden="true" /> Add
          </button>
        </div>
        <p className="store-card-sizes">{product.sizes.join(" · ")}</p>
      </div>
    </li>
  );
}

function Catalog({ onOpenPanel }: Pick<StorefrontProps, "onOpenPanel">) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All pieces");
  const [color, setColor] = useState("All colours");
  const [priceRange, setPriceRange] = useState<PriceRangeId>("all");
  const [size, setSize] = useState("All sizes");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortId>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const colors = useMemo(() => [...new Set(products.flatMap((product) => product.colors))].sort(), []);
  const sizes = useMemo(() => [...new Set(products.flatMap((product) => product.sizes))], []);

  const filtered = useMemo(() => {
    const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
    const range = priceRanges.find((option) => option.id === priceRange) ?? priceRanges[0];

    const matches = products.filter((product) => {
      const searchable = normalize(
        `${product.name} ${product.category} ${product.color} ${product.colors.join(" ")} ${product.material} ${product.description} ${product.tags.join(" ")}`,
      );
      const matchesQuery = words.every((word) => searchable.includes(word));
      const matchesCategory = category === "All pieces" || product.category === category;
      const matchesColor = color === "All colours" || product.colors.includes(color);
      const matchesPrice = product.price >= range.min && product.price < range.max;
      const matchesSize = size === "All sizes" || product.sizes.includes(size);
      const matchesStock = !inStockOnly || product.stock > 0;
      return matchesQuery && matchesCategory && matchesColor && matchesPrice && matchesSize && matchesStock;
    });

    return [...matches].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "newest") return Number(b.isNew ?? false) - Number(a.isNew ?? false) || a.name.localeCompare(b.name);
      return Number(b.featured ?? false) - Number(a.featured ?? false) || a.name.localeCompare(b.name);
    });
  }, [category, color, inStockOnly, priceRange, query, size, sort]);

  const activeFilters = [
    category !== "All pieces" ? category : null,
    color !== "All colours" ? color : null,
    priceRange !== "all" ? priceRanges.find((option) => option.id === priceRange)?.label : null,
    size !== "All sizes" ? `Size ${size}` : null,
    inStockOnly ? "In stock only" : null,
  ].filter(Boolean).length;

  function clearFilters() {
    setQuery("");
    setCategory("All pieces");
    setColor("All colours");
    setPriceRange("all");
    setSize("All sizes");
    setInStockOnly(false);
    setSort("featured");
  }

  return (
    <div className="store-page">
      <section className="store-hero" aria-labelledby="store-title">
        <div className="store-hero-copy">
          <p className="eyebrow">Adachizzy Store</p>
          <h1 id="store-title" className="display-title">Shop the <em>collection.</em></h1>
          <p>
            Search dresses, bags, jewellery, shoes and accessories. Every price is shown in Nigerian naira.
          </p>
          <p className="store-hero-note">Demo storefront · No payment is collected</p>
        </div>
        <div className="store-hero-image" aria-hidden="true">
          <img src="/images/atelier.webp" alt="" width={1024} height={1024} loading="lazy" decoding="async" />
        </div>
      </section>

      <section className="store-main page-shell" aria-labelledby="catalog-title">
        <div className="store-toolbar">
          <label className="store-search">
            <Search size={18} strokeWidth={1.5} aria-hidden="true" />
            <span className="sr-only">Search products</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search satin, leather, gold, heels..."
            />
            {query ? (
              <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
                <X size={16} strokeWidth={1.6} aria-hidden="true" />
              </button>
            ) : null}
          </label>
          <div className="store-toolbar-actions">
            <button className="filter-toggle" type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>
              <SlidersHorizontal size={17} strokeWidth={1.5} aria-hidden="true" />
              Filters{activeFilters ? ` (${activeFilters})` : ""}
            </button>
            <label className="sort-field">
              <span>Sort</span>
              <select value={sort} onChange={(event) => setSort(event.target.value as SortId)}>
                {sortOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
            </label>
          </div>
        </div>

        <div className="store-layout">
          <aside className={`store-filters${filtersOpen ? " open" : ""}`} aria-label="Product filters">
            <div className="filters-head">
              <h2 id="catalog-title">Refine</h2>
              <button type="button" onClick={clearFilters} disabled={activeFilters === 0 && !query}>
                <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" /> Clear
              </button>
            </div>

            <fieldset className="filter-section">
              <legend>Category</legend>
              {categories.map((option) => {
                const count = option === "All pieces" ? products.length : products.filter((product) => product.category === option).length;
                return (
                  <label className="filter-radio" key={option}>
                    <input type="radio" name="category" value={option} checked={category === option} onChange={() => setCategory(option)} />
                    <span>{option}</span>
                    <small>{count}</small>
                  </label>
                );
              })}
            </fieldset>

            <fieldset className="filter-section">
              <legend>Price</legend>
              {priceRanges.map((option) => (
                <label className="filter-radio" key={option.id}>
                  <input type="radio" name="price" value={option.id} checked={priceRange === option.id} onChange={() => setPriceRange(option.id)} />
                  <span>{option.label}</span>
                </label>
              ))}
            </fieldset>

            <label className="filter-select">
              <span>Colour</span>
              <select value={color} onChange={(event) => setColor(event.target.value)}>
                <option>All colours</option>
                {colors.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>

            <label className="filter-select">
              <span>Size</span>
              <select value={size} onChange={(event) => setSize(event.target.value)}>
                <option>All sizes</option>
                {sizes.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>

            <label className="filter-check">
              <input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} />
              <span>In stock only</span>
            </label>
          </aside>

          <div className="store-results">
            <p className="result-count" role="status">
              Showing {filtered.length} of {products.length} pieces
              {query ? ` for \u201c${query}\u201d` : ""}
            </p>
            {filtered.length ? (
              <ul className="store-grid" aria-label="Filtered products">
                {filtered.map((product) => <ProductCard key={product.id} product={product} onOpenPanel={onOpenPanel} />)}
              </ul>
            ) : (
              <div className="store-empty">
                <h2>No pieces match those filters.</h2>
                <p>Try a different search term, or clear the filters to see the full collection.</p>
                <button className="button button-dark" type="button" onClick={clearFilters}>
                  Clear filters <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

type ProductPageProps = {
  id: string;
  onOpenPanel: StorefrontProps["onOpenPanel"];
  onAdd: StorefrontProps["onAdd"];
};

function ProductPage({ id, onOpenPanel, onAdd }: ProductPageProps) {
  const product = findProduct(id);
  const [size, setSize] = useState(product?.sizes.length === 1 ? product.sizes[0] : "");

  if (!product) {
    return (
      <div className="product-page page-shell">
        <a className="back-link" href="#/store"><ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" /> Back to store</a>
        <div className="store-empty">
          <h1>We could not find that piece.</h1>
          <p>It may have sold out or the link may be incomplete.</p>
          <a className="button button-dark" href="#/store">Browse the store <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" /></a>
        </div>
      </div>
    );
  }

  const related = [
    ...products.filter((item) => item.id !== product.id && item.category === product.category),
    ...products.filter((item) => item.id !== product.id && item.category !== product.category),
  ].slice(0, 3);

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product) return;
    if (product.sizes.includes(size) && product.stock > 0) onAdd(product, size);
  }

  return (
    <div className="product-page page-shell">
      <a className="back-link" href="#/store"><ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" /> Back to store</a>
      <div className="product-detail-layout">
        <div className="product-detail-media">
          <img src={product.image} alt={product.alt} width={912} height={1136} />
          {badgeFor(product) ? <span className="store-badge product-badge">{badgeFor(product)}</span> : null}
        </div>
        <form className="product-detail-info" onSubmit={add}>
          <p className="eyebrow">{product.category} · {product.color}</p>
          <h1 className="display-title">{product.name}</h1>
          <p className="product-detail-price">{formatPrice(product.price)} <span>NGN</span></p>
          <p className="product-detail-copy">{product.description}</p>
          <dl className="product-facts">
            <div><dt>Material</dt><dd>{product.material}</dd></div>
            <div><dt>Colours</dt><dd>{product.colors.join(", ")}</dd></div>
            <div><dt>Availability</dt><dd>{product.stock > 0 ? `${product.stock} in stock` : "Sold out"}</dd></div>
          </dl>
          {product.sizes.length > 1 ? (
            <fieldset className="size-field product-size-field">
              <legend>Size</legend>
              <div className="size-options flex flex-wrap gap-2">
                {product.sizes.map((option) => (
                  <label className="size-option" key={option}>
                    <input className="sr-only" type="radio" name="product-size" value={option} checked={size === option} onChange={() => setSize(option)} required />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : <p className="one-size">One size</p>}
          {!size ? <p className="size-hint" role="status">Choose a size to continue.</p> : null}
          <button className="button button-dark product-add-button" type="submit" disabled={!size || product.stock === 0}>
            Add to bag <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <p className="product-delivery">Demo checkout · Prices in Nigerian naira · No payment is collected</p>
        </form>
      </div>

      <section className="related-section" aria-labelledby="related-title">
        <h2 id="related-title" className="display-title">You may also <em>like.</em></h2>
        <ul className="store-grid related-grid">
          {related.map((item) => <ProductCard key={item.id} product={item} onOpenPanel={onOpenPanel} />)}
        </ul>
      </section>
    </div>
  );
}

export default function Storefront({ route, onOpenPanel, onAdd }: StorefrontProps) {
  if (route.name === "product") return <ProductPage key={route.id} id={route.id} onOpenPanel={onOpenPanel} onAdd={onAdd} />;
  return <Catalog onOpenPanel={onOpenPanel} />;
}
