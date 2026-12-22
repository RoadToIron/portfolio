const GROUPS = [
  {
    name: "Catalog",
    tone: "cobalt",
    tables: [
      { name: "brand", note: "Seller accounts, approval status, storefront profile" },
      { name: "product", note: "Listings, soft delete, gender, status" },
      { name: "product_variant", note: "Color / size lines with own price, stock, SKU, hidden flag" },
      { name: "product_image", note: "Ordered gallery per product" },
      { name: "category", note: "Department tree with code and parent" },
      { name: "product_categories", note: "Many-to-many product ↔ category" },
      { name: "category_request", note: "Brand-proposed categories awaiting admin review" },
    ],
  },
  {
    name: "Commerce",
    tone: "ink",
    tables: [
      { name: "cart_item", note: "Unique per user + product + variant; quantity" },
      { name: "wishlist", note: "Saved products / variants per user" },
      { name: "address", note: "Saved shipping addresses with recipient + phone" },
      { name: "orders", note: "Snapshot shipping fields, totals, COD method, LOC-{id} number" },
      { name: "order_item", note: "Per-line snapshot and fulfillment status (brand-owned)" },
      { name: "payment", note: "Payment record linked to orders" },
    ],
  },
  {
    name: "Platform",
    tone: "muted",
    tables: [
      { name: "users", note: "Clerk identity mapped to local user with role" },
      { name: "activity_log", note: "Audit trail for signups, moderation, admin actions" },
    ],
  },
] as const;

export default function SchemaMap() {
  return (
    <figure className="not-prose my-8 overflow-hidden rounded-2xl border border-line-strong/70 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4 sm:px-6">
        <p className="eyebrow">PostgreSQL schema — 15 tables</p>
        <p className="font-mono text-[10.5px] text-muted">backend/src/app/models.py</p>
      </div>
      <div className="grid gap-px bg-line lg:grid-cols-3">
        {GROUPS.map((group) => (
          <div key={group.name} className="bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-[2px] ${
                  group.tone === "cobalt"
                    ? "bg-cobalt"
                    : group.tone === "ink"
                      ? "bg-ink"
                      : "bg-line-strong"
                }`}
              />
              <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-ink">{group.name}</h3>
              <span className="font-mono text-[10.5px] text-muted">{group.tables.length} tables</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {group.tables.map((table) => (
                <li key={table.name} className="rounded-lg border border-line bg-[#fafaf9] px-3 py-2.5">
                  <p className="font-mono text-[12px] font-medium text-ink">{table.name}</p>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{table.note}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </figure>
  );
}
