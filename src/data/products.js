export const UNIT_OPTIONS = ["Nos.", "Sq. Mtr.", "Ft."];

export const DISCOUNT_TYPES = [
  { value: "percentage", label: "%", name: "Percentage (%)" },
  { value: "fixed", label: "₹", name: "Fixed Amount (₹)" },
];

export const PRODUCTS = [
  {
    id: "tata-prisma-050-grey",
    name: "TATA Prisma 0.50mm",
    brand: "Tata",
    category: "Color Coated Sheet (Sq. Mtr.)",
    thickness: "0.50mm",
    color: "Grey",
    defaultUnit: "Sq. Mtr.",
    defaultWidth: 1.08,
    variants: [
      {
        sku: "TP-G-8",
        name: "TATA Prisma 0.50mm Grey 8'",
        size: "8'",
        width: 1.08,
        length: 2.44,
        isMixSize: false,
      },
      {
        sku: "TP-G-10",
        name: "TATA Prisma 0.50mm Grey 10'",
        size: "10'",
        width: 1.08,
        length: 3.05,
        isMixSize: false,
      },
      {
        sku: "TP-G-12",
        name: "TATA Prisma 0.50mm Grey 12'",
        size: "12'",
        width: 1.08,
        length: 3.66,
        isMixSize: false,
      },
      {
        sku: "TP-G-14",
        name: "TATA Prisma 0.50mm Grey 14'",
        size: "14'",
        width: 1.08,
        length: 4.27,
        isMixSize: false,
      },
      {
        sku: "TP-G-16",
        name: "TATA Prisma 0.50mm Grey 16'",
        size: "16'",
        width: 1.08,
        length: 4.88,
        isMixSize: false,
      },
      {
        sku: "TP-G-18",
        name: "TATA Prisma 0.50mm Grey 18'",
        size: "18'",
        width: 1.08,
        length: 5.49,
        isMixSize: false,
      },
      {
        sku: "TP-G-20",
        name: "TATA Prisma 0.50mm Grey 20'",
        size: "20'",
        width: 1.08,
        length: 6.1,
        isMixSize: false,
      },
      {
        sku: "TP-G-MS",
        name: "TATA Prisma 0.50mm Grey Mix Sizes",
        size: "Mix Sizes",
        width: 1.08,
        length: null,
        isMixSize: true,
      },
    ],
  },
];

/**
 * Flattened list of selectable variants enriched with parent product metadata.
 */
export const PRODUCT_VARIANTS = PRODUCTS.flatMap((product) =>
  product.variants.map((variant) => ({
    ...variant,
    productId: product.id,
    productName: product.name,
    brand: product.brand,
    category: product.category,
    thickness: product.thickness,
    color: product.color,
    defaultUnit: product.defaultUnit,
  })),
);
