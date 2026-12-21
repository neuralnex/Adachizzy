export const categories = ["All pieces", "Clothing", "Bags", "Jewelry", "Shoes", "Accessories"] as const;

export type Category = Exclude<(typeof categories)[number], "All pieces">;

export type Product = {
  id: string;
  name: string;
  category: Category;
  color: string;
  colors: readonly string[];
  price: number;
  image: string;
  alt: string;
  description: string;
  material: string;
  sizes: readonly string[];
  stock: number;
  featured?: boolean;
  isNew?: boolean;
  bestseller?: boolean;
  tags: readonly string[];
};

const clothingSizes = ["XS", "S", "M", "L", "XL"] as const;
const shoeSizes = ["36", "37", "38", "39", "40", "41"] as const;

export const products: Product[] = [
  {
    id: "solene",
    name: "The Sol\u00e8ne Dress",
    category: "Clothing",
    color: "Champagne",
    colors: ["Champagne", "Ivory"],
    price: 425000,
    image: "/images/solene.webp",
    alt: "One-shoulder champagne satin dress with a softly draped waist",
    description:
      "A one-shoulder satin dress with a soft fold at the waist and an easy, fluid hem. Wear it with sculptural gold or nothing but a simple heel.",
    material: "Fluid satin",
    sizes: clothingSizes,
    stock: 6,
    featured: true,
    bestseller: true,
    tags: ["dress", "satin", "champagne", "evening", "one shoulder"],
  },
  {
    id: "nola",
    name: "The Nola Bag",
    category: "Bags",
    color: "Oxblood",
    colors: ["Oxblood", "Espresso"],
    price: 295000,
    image: "/images/nola.webp",
    alt: "Oxblood crescent shoulder bag on a limestone plinth",
    description:
      "Smooth oxblood leather, a clean crescent shape, and a strap that sits close to the shoulder. Just enough room for the things you reach for most.",
    material: "Smooth calf leather",
    sizes: ["One size"],
    stock: 8,
    featured: true,
    bestseller: true,
    tags: ["bag", "leather", "crescent", "shoulder", "oxblood"],
  },
  {
    id: "mara",
    name: "The Mara Blazer",
    category: "Clothing",
    color: "Espresso",
    colors: ["Espresso", "Charcoal"],
    price: 485000,
    image: "/images/mara.webp",
    alt: "Tailored espresso wool blazer with a structured shoulder",
    description:
      "An espresso wool blazer with a defined shoulder and a softly shaped waist. Its relaxed cut leaves room for a fine knit underneath.",
    material: "Italian wool blend",
    sizes: clothingSizes,
    stock: 5,
    featured: true,
    tags: ["blazer", "tailoring", "wool", "espresso", "outerwear"],
  },
  {
    id: "amani",
    name: "The Amani Hoops",
    category: "Jewelry",
    color: "Brushed gold",
    colors: ["Brushed gold"],
    price: 125000,
    image: "/images/amani.webp",
    alt: "Two sculptural brushed gold hoop earrings on travertine",
    description:
      "Organic curves and a brushed gold finish catch the light as you move. Substantial in shape, light enough to wear all day.",
    material: "Brushed gold-tone metal",
    sizes: ["One size"],
    stock: 12,
    featured: true,
    tags: ["earrings", "hoops", "gold", "jewellery", "jewelry"],
  },
  {
    id: "zuri",
    name: "The Zuri Coat",
    category: "Clothing",
    color: "Camel",
    colors: ["Camel", "Cocoa"],
    price: 520000,
    image: "/images/zuri.webp",
    alt: "Long camel wool wrap coat with a soft belt over a cream dress",
    description:
      "A long wrap coat in double-faced wool with a soft belt and a clean collar. It layers over dresses and tailoring without adding bulk.",
    material: "Double-faced wool",
    sizes: clothingSizes,
    stock: 4,
    isNew: true,
    tags: ["coat", "wrap", "camel", "wool", "outerwear"],
  },
  {
    id: "lina",
    name: "The Lina Knit Dress",
    category: "Clothing",
    color: "Oxblood",
    colors: ["Oxblood", "Black"],
    price: 310000,
    image: "/images/lina.webp",
    alt: "Oxblood ribbed knit midi dress with long sleeves and a cowl neckline",
    description:
      "A ribbed knit midi dress with long sleeves and a soft cowl neckline. The fluid cut skims the body and moves with ease.",
    material: "Ribbed knit",
    sizes: clothingSizes,
    stock: 7,
    tags: ["dress", "knit", "midi", "oxblood", "long sleeve"],
  },
  {
    id: "kemi",
    name: "The Kemi Scarf",
    category: "Accessories",
    color: "Emerald",
    colors: ["Emerald", "Gold"],
    price: 95000,
    image: "/images/kemi.webp",
    alt: "Folded emerald silk scarf with a subtle gold line pattern on travertine",
    description:
      "A silk twill scarf in deep emerald with a fine gold line. Tie it at the neck, wrist, or handle of your favourite bag.",
    material: "Silk twill",
    sizes: ["One size"],
    stock: 10,
    tags: ["scarf", "silk", "emerald", "accessories", "gold"],
  },
  {
    id: "dara",
    name: "The Dara Sunglasses",
    category: "Accessories",
    color: "Tortoiseshell",
    colors: ["Tortoiseshell", "Black"],
    price: 110000,
    image: "/images/dara.webp",
    alt: "Sculptural tortoiseshell sunglasses resting on a travertine block",
    description:
      "Rounded oval frames in tortoiseshell acetate with slim temples. A quiet statement for bright days and long lunches.",
    material: "Acetate",
    sizes: ["One size"],
    stock: 9,
    tags: ["sunglasses", "tortoiseshell", "eyewear", "accessories"],
  },
  {
    id: "imani",
    name: "The Imani Heels",
    category: "Shoes",
    color: "Champagne",
    colors: ["Champagne", "Nude"],
    price: 240000,
    image: "/images/imani.webp",
    alt: "Champagne satin heeled sandals with sculptural block heels on travertine",
    description:
      "Slim straps and a sculptural block heel in champagne satin. Dress them up for evening or down with tailoring.",
    material: "Satin",
    sizes: shoeSizes,
    stock: 6,
    tags: ["heels", "sandals", "satin", "shoes", "champagne"],
  },
  {
    id: "binta",
    name: "The Binta Clutch",
    category: "Bags",
    color: "Cognac",
    colors: ["Cognac", "Tan"],
    price: 260000,
    image: "/images/binta.webp",
    alt: "Structured woven cognac leather clutch on a travertine plinth",
    description:
      "A structured woven leather clutch with a smooth tab closure. Compact, tactile, and made for evenings that run long.",
    material: "Woven leather",
    sizes: ["One size"],
    stock: 5,
    isNew: true,
    tags: ["clutch", "woven", "leather", "cognac", "bag"],
  },
];

export const featuredProducts = products.filter((product) => product.featured);

export const navigation = [
  { label: "Shop", href: "#/store" },
  { label: "Our Story", href: "#/#story" },
  { label: "Reviews", href: "#/#reviews" },
] as const;

const money = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export const formatPrice = (amount: number) => money.format(amount);
export const findProduct = (id: string) => products.find((product) => product.id === id);

export type BagLine = { productId: string; size: string; quantity: number };
export const bagKey = "adachizzy:bag";

export function readBag(): BagLine[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(bagKey) ?? "[]");
    if (!Array.isArray(stored)) return [];

    return stored.filter((entry): entry is BagLine => {
      if (!entry || typeof entry !== "object") return false;
      const { productId, size, quantity } = entry as Partial<BagLine>;
      const product = typeof productId === "string" ? findProduct(productId) : undefined;

      return Boolean(
        typeof size === "string" && product?.sizes.includes(size) &&
        typeof quantity === "number" && Number.isInteger(quantity) && quantity > 0 && quantity <= 99,
      );
    });
  } catch {
    return [];
  }
}
