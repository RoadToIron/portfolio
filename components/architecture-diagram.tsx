const LAYERS = [
  {
    step: "01",
    title: "Portals",
    subtitle: "One Next.js app, three surfaces",
    items: [
      {
        name: "Storefront",
        detail: "Home, catalog (/search/[…slug]), product page, cart, checkout, orders, wishlist",
      },
      {
        name: "Brand console",
        detail: "/dashboard, analytics, products, product import, orders",
      },
      {
        name: "Admin console",
        detail: "/admin: overview, brands, products, orders, categories, activity log",
      },
    ],
  },
  {
    step: "02",
    title: "Next.js 16 · App Router",
    subtitle: "Server layout + client providers",
    items: [
      {
        name: "Layouts & route guards",
        detail: "/admin and /dashboard clients resolve the server profile and redirect",
      },
      {
        name: "Client providers",
        detail: "CartProvider, WishlistProvider, ShopperModeProvider, i18n (EN / AR)",
      },
      {
        name: "lib/api/* + rewrite",
        detail: "/api/* proxies to FastAPI via next.config.ts rewrites",
      },
    ],
  },
  {
    step: "03",
    title: "FastAPI",
    subtitle: "7 routers · Python 3.12",
    items: [
      { name: "public · brands · admin", detail: "Catalog queries, brand onboarding, moderation" },
      { name: "cart · wishlist · orders", detail: "Validated writes, checkout, fulfillment state machine" },
      { name: "analytics", detail: "Period totals, date_trunc series, top products, wishlist signals" },
      { name: "auth.py · deps.py", detail: "RS256 JWKS verification, role dependencies, rate limiting" },
    ],
  },
  {
    step: "04",
    title: "PostgreSQL",
    subtitle: "SQLAlchemy 2.0 · 15 tables",
    items: [
      { name: "Catalog", detail: "brand, product, product_variant, product_image, category, product_categories, category_request" },
      { name: "Commerce", detail: "cart_item, wishlist, address, orders, order_item, payment" },
      { name: "Platform", detail: "users, activity_log" },
    ],
  },
] as const;

export default function ArchitectureDiagram() {
  return (
    <figure className="not-prose my-8">
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-navy text-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-5 py-4 sm:px-6">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-400">
            LOCATE — request path, top to bottom
          </p>
          <p className="font-mono text-[10.5px] text-slate-400">Reconstructed from source files</p>
        </div>

        <div className="bg-grid-dark p-4 sm:p-6">
          <ol className="grid gap-3 lg:grid-cols-4 lg:gap-4">
            {LAYERS.map((layer, index) => (
              <li key={layer.step} className="relative flex">
                <div className="flex w-full flex-col rounded-xl border border-slate-800 bg-slate-800/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] tracking-[0.14em] text-teal">
                      {layer.step}
                    </span>
                    {index < LAYERS.length - 1 ? (
                      <span aria-hidden="true" className="hidden font-mono text-[13px] text-slate-500 lg:inline">
                        →
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-2 text-[15px] font-semibold tracking-[-0.01em] text-slate-100">
                    {layer.title}
                  </h3>
                  <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-slate-400">
                    {layer.subtitle}
                  </p>
                  <ul className="mt-4 space-y-3 border-t border-slate-800 pt-4">
                    {layer.items.map((item) => (
                      <li key={item.name}>
                        <p className="font-mono text-[11.5px] text-slate-200">{item.name}</p>
                        <p className="mt-0.5 text-[12.5px] leading-snug text-slate-400">{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-4 flex flex-col gap-2 rounded-xl border border-teal/25 bg-teal/[0.06] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-teal">
              Trust boundary — Clerk
            </p>
            <p className="text-[13px] leading-snug text-slate-300">
              Session JWT (RS256) → <code className="font-mono text-[12px] text-slate-100">auth.py</code>{" "}
              verifies against cached JWKS → role from DB and{" "}
              <code className="font-mono text-[12px] text-slate-100">ADMIN_EMAILS</code>, never from
              client-editable metadata.
            </p>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 flex gap-2 text-[13px] leading-relaxed text-slate-400">
        <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[2px] bg-teal" />
        <span>
          One repository per tier: the Next.js frontend owns rendering and client state; FastAPI
          owns validation, authorization and persistence.
        </span>
      </figcaption>
    </figure>
  );
}
