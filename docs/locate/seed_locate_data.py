"""Seed the local LOCATE demo database and image cache for screenshot capture.

Runs against a LOCATE backend checkout without editing its source files.
See docs/locate/demo-runbook.md for prerequisites (the demo users must already
exist in the database before this script runs).

Environment variables:
  LOCATE_BACKEND_DIR  Path to the LOCATE backend checkout (default: C:\\PROJECT\\back-end)
  LOCATE_SEED_CACHE   Cache directory for downloaded Pexels photos (default: <temp>/locate-seed)

The script is idempotent for the seeded brands, products, orders, wishlist,
cart, addresses and category requests: those are removed and recreated on each
run. It calls the Pexels image CDN to embed product photos as base64 data URLs,
which is how LOCATE stores product media. No secrets are read or written.
"""
import base64
import json
import os
import random
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from decimal import Decimal

BACKEND_DIR = os.environ.get("LOCATE_BACKEND_DIR", r"C:\PROJECT\back-end")
sys.path.insert(0, BACKEND_DIR)
os.chdir(BACKEND_DIR)

from src.app.database import SessionLocal
from src.app.models import (
    Address, Brand, CartItem, Category, CategoryRequest, Order, OrderItem,
    Product, ProductCategory, ProductImage, ProductVariant, User, Wishlist,
)
from src.app.sku import unique_variant_sku, unique_product_sku, product_base
from src.app.api.deps import log_activity

TMP = os.environ.get("LOCATE_SEED_CACHE", os.path.join(os.environ.get("TEMP", "/tmp"), "locate-seed"))
os.makedirs(TMP, exist_ok=True)
random.seed(20261222)

PHOTOS = {
    "tee_black": 4066293, "tee_white": 9558581,
    "shirt_stripe": 1462637, "shirt_collar": 297933,
    "parka_blue": 6764033, "hoodie_yellow": 1183266,
    "jeans_folded": 934070, "jeans_blue": 1082529, "jeans_red": 1306248,
    "hoodie_grey": 6311392,
    "sneaker_white": 1598505, "sneaker_pair": 2529148,
    "loafer_grey": 267320, "loafer_tan": 298863,
    "boot_yellow": 1159670,
    "bag_tan": 1152077, "bag_floral": 904350, "bag_pink": 1126993,
    "earrings": 266621,
    "dress_green": 985635, "dress_camel": 1926769,
    "dress_red": 1755428, "coat_pink": 2043590,
    "top_pink": 2065195, "top_yellow": 1375845,
    "jacket_denim": 1040945, "jacket_chair": 4210864,
    "coat_burgundy": 291762,
    "blazer_man": 532220, "blazer_woman": 1181686,
    "rack_men": 7679720, "rack_store": 994517, "hangers": 996329,
    "shelves": 1884581, "tailor": 7697323,
}

def fetch_b64(key, w=640, h=800):
    path = os.path.join(TMP, f"{key}_{w}x{h}.b64")
    if os.path.exists(path):
        return open(path, "r", encoding="utf-8").read()
    pid = PHOTOS[key]
    url = f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w={w}&h={h}&fit=crop"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=40) as resp:
        raw = resp.read()
    url_b64 = "data:image/jpeg;base64," + base64.b64encode(raw).decode("ascii")
    open(path, "w", encoding="utf-8").write(url_b64)
    print(f"  cached {key} {w}x{h} ({len(raw)//1024} KB)")
    return url_b64

def logo_svg(initials, bg, fg="#ffffff"):
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">'
        f'<rect width="160" height="160" rx="80" fill="{bg}"/>'
        f'<text x="80" y="80" text-anchor="middle" dominant-baseline="central" '
        f'font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="58" letter-spacing="-1" fill="{fg}">{initials}</text>'
        f'</svg>'
    )
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode("utf-8")).decode("ascii")

BRAND_META = {
    "atlas": {
        "desc": "Contemporary essentials cut for Cairo heat and long days. Heavyweight jersey, washed denim, and outerwear built to be worn hard.",
        "instagram": "atlas.studio.eg", "website": "https://atlasstudio.example", "featured": True,
        "bg": "#18181b", "initials": "AS", "banner": "rack_men",
    },
    "nile": {
        "desc": "Footwear and leather goods made for the city — court sneakers, suede loafers, and carryalls that age well.",
        "instagram": "nilesupply.eg", "website": "https://nilesupply.example", "featured": True,
        "bg": "#92400e", "initials": "NS", "banner": "shelves",
    },
    "sahara": {
        "desc": "Fluid silhouettes and natural fabrics for warm evenings. Cut in Cairo, designed to move between seasons.",
        "instagram": "saharathreads", "website": "https://saharathreads.example", "featured": True,
        "bg": "#9f1239", "initials": "ST", "banner": "hangers",
    },
    "cairo": {
        "desc": "Everyday training layers and performance footwear for runs along the Nile and everything after.",
        "instagram": "cairoathletic", "website": "https://cairoathletic.example", "featured": False,
        "bg": "#0f766e", "initials": "CA", "banner": "tailor",
    },
    "loom": {
        "desc": "Small-batch home textiles woven in Mahalla. Waiting for review.",
        "instagram": "loomandco.eg", "website": "https://loomandco.example", "featured": False,
        "bg": "#4d7c0f", "initials": "LC", "banner": None,
    },
}

# (key, title, brand, category_id, gender, price, sale_price, colors, sizes, image pairs, description, featured?)
PRODUCTS = [
    ("boxy-tee", "Boxy Heavyweight Tee", "atlas", 3, "unisex", 890, None,
     [("Black", ["S", "M", "L", "XL"], ["tee_black", "tee_white"], 14), ("White", ["S", "M", "L", "XL"], ["tee_white", "tee_black"], 11)],
     "A 240gsm combed-cotton tee with a dropped shoulder and boxy body. Pre-shrunk, garment-washed, and cut to keep its shape.", True),
    ("striped-oxford", "Striped Oxford Shirt", "atlas", 4, "men", 1450, 1190,
     [("Blue", ["S", "M", "L", "XL"], ["shirt_stripe", "shirt_collar"], 9), ("White", ["S", "M", "L", "XL"], ["shirt_collar", "shirt_stripe"], 7)],
     "Relaxed-fit oxford cotton with a soft button-down collar. A warm-weather staple that works open over a tee or buttoned with tailoring.", True),
    ("canvas-parka", "Hooded Canvas Parka", "atlas", 6, "unisex", 3200, None,
     [("Cobalt", ["M", "L", "XL"], ["parka_blue", "hoodie_yellow"], 6), ("Mustard", ["M", "L", "XL"], ["hoodie_yellow", "parka_blue"], 5)],
     "Water-repellent cotton canvas parka with a jersey-lined hood, internal utility pocket, and a two-way zip.", True),
    ("relaxed-jeans", "Relaxed Straight Jeans", "atlas", 8, "unisex", 1650, 1390,
     [("Indigo", ["30", "32", "34", "36"], ["jeans_blue", "jeans_folded"], 10), ("Stone Wash", ["30", "32", "34", "36"], ["jeans_folded", "jeans_blue"], 8)],
     "Mid-rise rigid denim with a straight leg and a slightly longer inseam. Washed once for a clean, dry hand.", True),
    ("terry-hoodie", "Terry Zip Hoodie", "atlas", 6, "unisex", 1850, None,
     [("Heather Grey", ["S", "M", "L", "XL"], ["hoodie_grey", "hoodie_yellow"], 12), ("Mustard", ["S", "M", "L", "XL"], ["hoodie_yellow", "hoodie_grey"], 7)],
     "Loopback French terry zip hoodie with a double-layer hood, ribbed cuffs, and a boxy fit that layers cleanly.", False),
    ("tailored-blazer", "Tailored Travel Blazer", "atlas", 6, "men", 3100, None,
     [("Black", ["M", "L", "XL"], ["blazer_man", "blazer_woman"], 5), ("Slate", ["M", "L", "XL"], ["blazer_woman", "blazer_man"], 4)],
     "Unstructured blazer in a crease-resistant wool blend. Half-lined for airflow with patch pockets and a soft shoulder.", False),
    ("court-sneaker", "Court Low Leather Sneaker", "nile", 21, "unisex", 2400, 1990,
     [("White", ["40", "41", "42", "43", "44", "45"], ["sneaker_pair", "sneaker_white"], 9), ("Grey", ["40", "41", "42", "43", "44", "45"], ["sneaker_white", "sneaker_pair"], 7)],
     "Full-grain leather upper on a cupsole with a padded collar. A clean court silhouette that wears in, not out.", True),
    ("suede-loafer", "Suede Driving Loafer", "nile", 27, "men", 2100, None,
     [("Grey", ["40", "41", "42", "43", "44", "45"], ["loafer_grey", "loafer_tan"], 8), ("Tan", ["40", "41", "42", "43", "44", "45"], ["loafer_tan", "loafer_grey"], 8)],
     "Soft suede loafer with a pebbled rubber sole and hand-stitched apron. Made for the commute and long dinners.", True),
    ("trail-boot", "Trail Ankle Boot", "nile", 23, "unisex", 2750, None,
     [("Mustard", ["40", "41", "42", "43", "44", "45"], ["boot_yellow", "loafer_tan"], 6), ("Brown", ["40", "41", "42", "43", "44", "45"], ["loafer_tan", "boot_yellow"], 5)],
     "Lace-up ankle boot with a lugged sole, padded tongue, and water-resistant nubuck upper.", False),
    ("weekender-bag", "Leather Weekender Bag", "nile", 30, "unisex", 3400, None,
     [("Tan", ["One Size"], ["bag_tan", "bag_pink"], 7)],
     "Full-grain leather holdall with a wide zip opening, reinforced base, and detachable webbing strap. Fits a 16-inch laptop and two days of clothes.", True),
    ("mini-bag", "Structured Mini Bag", "nile", 30, "women", 1950, 1650,
     [("Floral", ["One Size"], ["bag_floral", "bag_pink"], 8), ("Pink", ["One Size"], ["bag_pink", "bag_floral"], 6)],
     "Compact top-handle bag with a detachable chain strap and structured base. Fits a phone, cardholder, and keys.", False),
    ("drop-earrings", "Sculptural Drop Earrings", "nile", 32, "women", 650, None,
     [("Silver", ["One Size"], ["earrings", "bag_tan"], 15), ("Gold", ["One Size"], ["earrings", "bag_floral"], 10)],
     "Hand-finished brass earrings with a brushed satin plating and secure butterfly backs. Lightweight enough for all-day wear.", False),
    ("garden-dress", "Pleated Garden Dress", "sahara", 13, "women", 2650, None,
     [("Olive", ["XS", "S", "M", "L"], ["dress_green", "dress_camel"], 7), ("Black", ["XS", "S", "M", "L"], ["dress_red", "dress_green"], 5)],
     "Fit-and-flare midi with a gathered waist and a full pleated skirt. Cut from crisp cotton poplin that holds volume without weight.", True),
    ("linen-wrap", "Linen Wrap Dress", "sahara", 13, "women", 2200, 1850,
     [("Sand", ["XS", "S", "M", "L"], ["dress_camel", "top_yellow"], 8), ("Ochre", ["XS", "S", "M", "L"], ["top_yellow", "dress_camel"], 6)],
     "Belted wrap dress in washed European linen. Adjustable tie waist, deep V-neck, and side pockets.", True),
    ("satin-gown", "Satin Evening Gown", "sahara", 13, "women", 3800, None,
     [("Crimson", ["XS", "S", "M", "L"], ["dress_red", "dress_green"], 4), ("Black", ["XS", "S", "M", "L"], ["coat_pink", "dress_red"], 4)],
     "Floor-sweeping satin with a fitted bodice and a dramatic gathered skirt. Fully lined with a hidden side zip.", False),
    ("rose-coat", "Rose Wool Coat", "sahara", 6, "women", 3450, 2950,
     [("Rose", ["XS", "S", "M", "L"], ["coat_pink", "dress_camel"], 5), ("Camel", ["XS", "S", "M", "L"], ["dress_camel", "coat_pink"], 4)],
     "Double-faced wool-blend coat with a relaxed drop shoulder and self-tie belt. Mid-calf length with deep patch pockets.", True),
    ("ruffle-top", "Ruffle Poplin Top", "sahara", 5, "women", 1150, None,
     [("Pink", ["XS", "S", "M", "L"], ["top_pink", "top_yellow"], 10), ("White", ["XS", "S", "M", "L"], ["top_yellow", "top_pink"], 8)],
     "Cropped cotton poplin top with a layered ruffle neckline and smocked back for an easy fit.", False),
    ("denim-overshirt", "Denim Overshirt", "sahara", 6, "women", 2050, None,
     [("Denim", ["XS", "S", "M", "L"], ["jacket_denim", "jacket_chair"], 7), ("Light Blue", ["XS", "S", "M", "L"], ["jacket_chair", "jacket_denim"], 6)],
     "Mid-weight rigid denim overshirt with a boxy cut, chest flap pockets, and corozo buttons. Layer it or wear it buttoned.", False),
    ("burgundy-coat", "Burgundy Wrap Coat", "sahara", 6, "women", 3650, None,
     [("Burgundy", ["XS", "S", "M", "L"], ["coat_burgundy", "dress_camel"], 5), ("Black", ["XS", "S", "M", "L"], ["blazer_woman", "coat_burgundy"], 4)],
     "A softly tailored wrap coat in a brushed wool blend with wide lapels and a belted waist. Unlined through the back for movement.", False),
    ("training-tee", "Training Day Tee", "cairo", 3, "men", 750, None,
     [("Black", ["S", "M", "L", "XL"], ["tee_white", "tee_black"], 18), ("White", ["S", "M", "L", "XL"], ["tee_black", "tee_white"], 16)],
     "Lightweight sweat-wicking jersey with flatlock seams and a slightly longer back hem. Built for repeat sessions.", True),
    ("fleece-jogger", "Fleece Jogger", "cairo", 54, "unisex", 1250, 990,
     [("Grey", ["S", "M", "L", "XL"], ["hoodie_grey", "jeans_folded"], 12), ("Black", ["S", "M", "L", "XL"], ["jeans_folded", "hoodie_grey"], 10)],
     "Tapered jogger in brushed-back fleece with a drawcord waist, zip side pockets, and ribbed ankle cuffs.", True),
    ("running-sneaker", "Lightweight Running Sneaker", "cairo", 21, "unisex", 2250, None,
     [("White", ["40", "41", "42", "43", "44", "45"], ["sneaker_white", "sneaker_pair"], 11), ("Volt", ["40", "41", "42", "43", "44", "45"], ["sneaker_pair", "sneaker_white"], 8)],
     "Engineered mesh runner with a foam midsole and 8mm drop. Breathable enough for Cairo mornings, cushioned enough for long days.", True),
    ("wind-shell", "Wind Shell Jacket", "cairo", 6, "unisex", 2900, 2490,
     [("Blue", ["S", "M", "L", "XL"], ["parka_blue", "hoodie_yellow"], 7), ("Yellow", ["S", "M", "L", "XL"], ["hoodie_yellow", "parka_blue"], 5)],
     "Packable ripstop shell with taped seams and a zip-away hood. Packs into its own chest pocket.", False),
    ("crew-socks", "Everyday Crew Socks — 3 Pack", "cairo", 16, "unisex", 350, None,
     [("White", ["One Size"], ["loafer_tan", "loafer_grey"], 25), ("Black", ["One Size"], ["loafer_grey", "loafer_tan"], 22)],
     "Combed cotton crew socks with a reinforced heel and toe, plus arch support. Three pairs per pack.", False),
]


def get_brand(db, key):
    emails = {
        "atlas": "atlas.demo+clerk_test@example.com",
        "nile": "nile.demo+clerk_test@example.com",
        "sahara": "sahara.demo+clerk_test@example.com",
        "cairo": "cairo.demo+clerk_test@example.com",
        "loom": "loom.demo+clerk_test@example.com",
    }
    return db.query(Brand).filter(Brand.email == emails[key]).first()


def main():
    print("Fetching photos from Pexels into the local cache...")
    for key in PHOTOS:
        fetch_b64(key)
    print("Preparing banners...")
    banners = {k: fetch_b64(k, 1400, 480) for k in ["rack_men", "shelves", "hangers", "tailor"]}

    db = SessionLocal()
    try:
        test_brand_ids = [b.id for b in db.query(Brand).filter(Brand.email.like("%+clerk_test@example.com")).all()]
        customer = db.query(User).filter(User.email == "shopper.demo+clerk_test@example.com").first()
        admin = db.query(User).filter(User.email == "admin.demo+clerk_test@example.com").first()
        assert customer and admin, "demo accounts must exist before seeding"

        # clean previous seed
        old_products = [p.id for p in db.query(Product).filter(Product.brand_id.in_(test_brand_ids)).all()]
        if old_products:
            db.query(ProductVariant).filter(ProductVariant.product_id.in_(old_products)).delete(synchronize_session=False)
            db.query(ProductImage).filter(ProductImage.product_id.in_(old_products)).delete(synchronize_session=False)
            db.query(ProductCategory).filter(ProductCategory.product_id.in_(old_products)).delete(synchronize_session=False)
            db.query(Product).filter(Product.id.in_(old_products)).delete(synchronize_session=False)
        old_orders = [o.id for o in db.query(Order).filter(Order.user_id == customer.id).all()]
        if old_orders:
            db.query(OrderItem).filter(OrderItem.order_id.in_(old_orders)).delete(synchronize_session=False)
            db.query(Order).filter(Order.id.in_(old_orders)).delete(synchronize_session=False)
        db.query(Wishlist).filter(Wishlist.user_id == customer.id).delete(synchronize_session=False)
        db.query(CartItem).filter(CartItem.user_id == customer.id).delete(synchronize_session=False)
        db.query(Address).filter(Address.user_id == customer.id).delete(synchronize_session=False)
        db.query(CategoryRequest).filter(CategoryRequest.brand_id.in_(test_brand_ids)).delete(synchronize_session=False)
        db.commit()

        # brand profiles + approvals (Loom stays pending for admin moderation demo)
        brands = {}
        for key, meta in BRAND_META.items():
            b = get_brand(db, key)
            assert b, f"brand {key} not found"
            b.name = {"atlas": "Atlas Studio", "nile": "Nile Supply", "sahara": "Sahara Threads", "cairo": "Cairo Athletic", "loom": "Loom & Co."}[key]
            b.description = meta["desc"]
            b.instagram = meta["instagram"]
            b.website = meta["website"]
            b.is_featured = meta["featured"]
            b.status = "pending" if key == "loom" else "approved"
            b.logo = logo_svg(meta["initials"], meta["bg"])
            b.banner = banners.get(meta["banner"]) if meta["banner"] else None
            brands[key] = b
        db.commit()
        for key in ("atlas", "nile", "sahara", "cairo"):
            b = brands[key]
            db.add(__import__("src.app.models", fromlist=["ActivityLog"]).ActivityLog(
                actor_type="admin", actor_label=admin.email, action="brand.approve",
                target_type="brand", target_id=b.id, detail=b.name,
            ))
        db.commit()
        print("Brands approved:", [b.name for b in brands.values() if b.status == "approved"])

        img_cache = {}
        def img(key):
            if key not in img_cache:
                img_cache[key] = fetch_b64(key)
            return img_cache[key]

        created = []
        for idx, (slug, title, bkey, cat_id, gender, price, sale_price, colors, desc, featured) in enumerate(PRODUCTS):
            b = brands[bkey]
            base = product_base(db, cat_id, [cat_id], gender)
            sku = unique_product_sku(db, b.id, base)
            # the live DB still carries a legacy global product_sku_key constraint;
            # qualify cross-brand collisions with the brand code so the seed fits it
            bcode = "".join(ch for ch in b.slug.title() if ch.isalnum())[:3].upper()
            if db.query(Product.id).filter(Product.sku == sku).first() is not None:
                sku = f"{sku}-{bcode}"
                n = 2
                root = sku
                while db.query(Product.id).filter(Product.sku == sku).first() is not None:
                    sku = f"{root}-{n}"; n += 1
            p = Product(
                brand_id=b.id, title=title, description=desc, sku=sku,
                price=Decimal(str(price)), sale_price=Decimal(str(sale_price)) if sale_price else None,
                stock=0, color=colors[0][0], gender=gender, status="active",
                created_at=datetime.now(timezone.utc) - timedelta(days=35 - idx * 1.2),
            )
            db.add(p)
            db.flush()
            # Product-level gallery: first image of each colorway, then secondary angles
            gallery = []
            for color, sizes, imgs, stock in colors:
                for im in imgs:
                    u = img(im)
                    if u not in gallery:
                        gallery.append(u)
            for i, u in enumerate(gallery):
                db.add(ProductImage(product_id=p.id, image_url=u, display_order=i))
            db.add(ProductCategory(product_id=p.id, category_id=cat_id))
            used = set()
            total_stock = 0
            created_variants = []
            for color, sizes, imgs, stock in colors:
                vimgs = [img(k) for k in imgs]
                for size in sizes:
                    vs = stock + ((idx + len(size)) % 4)
                    total_stock += vs
                    vs_sku = unique_variant_sku(db, sku, {"Color": color, "Size": size}, used)
                    v = ProductVariant(
                        product_id=p.id, sku=vs_sku, price=Decimal(str(price)),
                        sale_price=Decimal(str(sale_price)) if sale_price else None,
                        stock=vs, attributes={"Color": color, "Size": size},
                        image_urls=vimgs, hidden=False,
                    )
                    db.add(v)
                    db.flush()
                    created_variants.append(v)
            p.stock = total_stock
            db.commit()
            created.append({"product": p, "brand": b, "variants": created_variants, "price": price, "sale_price": sale_price, "title": title, "gender": gender, "featured": featured})
            print(f"  product {p.id:>2} {p.sku:<14} {title} ({len(created_variants)} variants)")

        # addresses — the live table's governorate column is a Postgres enum, so
        # insert through raw SQL with an explicit cast (the model declares String)
        db.commit()
        with db.get_bind().begin() as conn:
            conn.execute(__import__("sqlalchemy").text("""
                INSERT INTO address (user_id, label, governorate, city, street, building, apartment, is_default, recipient_name, phone)
                VALUES (:uid, 'Home', CAST('Giza' AS governorate), 'Dokki', '12 Tahrir Street', '4', '7', TRUE, 'Layla Hassan', '+20 100 555 0142')
            """), {"uid": customer.id})
            conn.execute(__import__("sqlalchemy").text("""
                INSERT INTO address (user_id, label, governorate, city, street, building, apartment, is_default, recipient_name, phone)
                VALUES (:uid, 'Work', CAST('Cairo' AS governorate), 'Zamalek', '18 Brazil Street', '2', '3', FALSE, 'Layla Hassan', '+20 100 555 0142')
            """), {"uid": customer.id})
        db.expire_all()
        home = db.query(Address).filter(Address.user_id == customer.id, Address.is_default.is_(True)).first()

        # wishlist entries (colorway buckets)
        def pick(pred):
            return [c for c in created if pred(c)]
        wish_specs = [
            ("pleated garden dress", "Olive"),
            ("court low leather sneaker", "White"),
            ("burgundy wrap coat", "Burgundy"),
            ("leather weekender bag", "Tan"),
            ("hooded canvas parka", "Cobalt"),
            ("rose wool coat", "Rose"),
        ]
        for title, color in wish_specs:
            c = next(x for x in created if x["title"].lower() == title.lower())
            v = next((v for v in c["variants"] if v.attributes.get("Color") == color), c["variants"][0])
            db.add(Wishlist(user_id=customer.id, product_id=c["product"].id, variant_id=v.id, created_at=datetime.now(timezone.utc) - timedelta(days=random.randint(1, 20))))
        db.commit()

        # cart: two saved lines for the logged-in demo shopper
        cart_specs = [("linen wrap dress", "Sand", "M", 1), ("suede driving loafer", "Tan", "42", 1), ("sculptural drop earrings", "Silver", "One Size", 2)]
        for title, color, size, qty in cart_specs:
            c = next(x for x in created if x["title"].lower() == title.lower())
            v = next(v for v in c["variants"] if v.attributes.get("Color") == color and v.attributes.get("Size") == size)
            db.add(CartItem(user_id=customer.id, product_id=c["product"].id, variant_id=v.id, quantity=qty))
        db.commit()

        # orders across the last 40 days
        now = datetime.now(timezone.utc)
        def by_title(t):
            return next(x for x in created if x["title"] == t)
        def var(c, color, size=None):
            vs = [v for v in c["variants"] if v.attributes.get("Color") == color]
            if size: return next(v for v in vs if v.attributes.get("Size") == size)
            return vs[0]
        def unit(c, v):
            return float(v.sale_price) if v.sale_price is not None and float(v.sale_price) < float(v.price) else float(v.price)

        # (days_ago, line specs [(title, color, size, qty, status)], notes)
        order_specs = [
            (32, [("Pleated Garden Dress", "Olive", "M", 1, "delivered"), ("Sculptural Drop Earrings", "Silver", "One Size", 1, "delivered")], None),
            (28, [("Court Low Leather Sneaker", "White", "42", 1, "delivered"), ("Everyday Crew Socks — 3 Pack", "White", "One Size", 1, "delivered")], None),
            (25, [("Hooded Canvas Parka", "Cobalt", "L", 1, "delivered"), ("Boxy Heavyweight Tee", "Black", "L", 2, "delivered")], "Leave with the doorman if I am out."),
            (21, [("Leather Weekender Bag", "Tan", "One Size", 1, "delivered")], None),
            (18, [("Rose Wool Coat", "Rose", "M", 1, "delivered"), ("Ruffle Poplin Top", "Pink", "S", 1, "delivered")], None),
            (16, [("Lightweight Running Sneaker", "Volt", "43", 1, "delivered"), ("Training Day Tee", "Black", "L", 1, "cancelled")], None),
            (13, [("Striped Oxford Shirt", "Blue", "M", 1, "delivered"), ("Relaxed Straight Jeans", "Indigo", "32", 1, "delivered")], None),
            (11, [("Satin Evening Gown", "Crimson", "S", 1, "shipped"), ("Sculptural Drop Earrings", "Gold", "One Size", 1, "shipped")], "Event on Friday — please call on arrival."),
            (9, [("Fleece Jogger", "Grey", "L", 1, "shipped"), ("Wind Shell Jacket", "Blue", "L", 1, "confirmed")], None),
            (8, [("Linen Wrap Dress", "Ochre", "M", 2, "shipped")], None),
            (6, [("Suede Driving Loafer", "Tan", "42", 1, "confirmed"), ("Structured Mini Bag", "Floral", "One Size", 1, "cancelled")], None),
            (5, [("Tailored Travel Blazer", "Black", "L", 1, "confirmed"), ("Boxy Heavyweight Tee", "White", "M", 1, "confirmed")], None),
            (4, [("Denim Overshirt", "Denim", "M", 1, "confirmed")], None),
            (3, [("Terry Zip Hoodie", "Mustard", "L", 1, "confirmed"), ("Fleece Jogger", "Black", "M", 1, "pending")], None),
            (2, [("Trail Ankle Boot", "Mustard", "43", 1, "pending")], None),
            (1, [("Burgundy Wrap Coat", "Burgundy", "M", 1, "pending"), ("Ruffle Poplin Top", "White", "M", 1, "pending")], None),
            (0, [("Lightweight Running Sneaker", "White", "42", 1, "pending")], None),
            (7, [("Satin Evening Gown", "Black", "M", 1, "cancelled")], None),
            (20, [("Everyday Crew Socks — 3 Pack", "Black", "One Size", 2, "delivered")], None),
            (15, [("Structured Mini Bag", "Pink", "One Size", 1, "delivered"), ("Linen Wrap Dress", "Sand", "S", 1, "delivered")], None),
        ]
        flow = ["pending", "confirmed", "shipped", "delivered"]
        for n, (days_ago, lines, notes) in enumerate(order_specs):
            created_at = now - timedelta(days=days_ago, hours=random.randint(1, 9), minutes=random.randint(0, 59))
            statuses = []
            prepared = []
            subtotal = 0.0
            for title, color, size, qty, status in lines:
                c = by_title(title); v = var(c, color, size)
                up = unit(c, v)
                subtotal += up * qty
                statuses.append(status)
                prepared.append((c, v, title, color, size, qty, status, up))
            if set(statuses) == {"cancelled"}: agg = "cancelled"
            else:
                active = [s for s in statuses if s != "cancelled"]
                agg = "delivered" if active and all(s == "delivered" for s in active) else min(active, key=flow.index)
            fee = 60.0
            o = Order(number="", user_id=customer.id, status=agg, payment_method="cod",
                      subtotal=Decimal(str(round(subtotal, 2))), shipping_fee=Decimal(str(fee)),
                      total=Decimal(str(round(subtotal + fee, 2))), address_id=home.id,
                      ship_name="Layla Hassan", ship_phone="+20 100 555 0142",
                      ship_street="12 Tahrir Street", ship_city="Dokki", ship_governorate="Giza",
                      notes=notes, created_at=created_at, updated_at=created_at)
            db.add(o); db.flush()
            o.number = f"LOC-{o.id}"
            for c, v, title, color, size, qty, status, up in prepared:
                vimgs = v.image_urls or []
                db.add(OrderItem(order_id=o.id, brand_id=c["brand"].id, product_id=c["product"].id,
                                 variant_id=v.id, title=title, color=color, size=size,
                                 image_url=vimgs[0] if vimgs else None, unit_price=Decimal(str(up)),
                                 quantity=qty, status=status))
            db.commit()
            print(f"  order {o.number} {agg:<9} EGP {float(o.total):>7.0f} {created_at.date()}")

        # category requests
        db.add_all([
            CategoryRequest(brand_id=brands["sahara"].id, name="Abayas", parent_id=12, note="Modest full-length styles for summer drops.", status="pending"),
            CategoryRequest(brand_id=brands["atlas"].id, name="Cargo Trousers", parent_id=7, note="We have two wide-leg cargo styles in production.", status="pending"),
            CategoryRequest(brand_id=brands["cairo"].id, name="Recovery Slides", parent_id=19, note="Post-run slides, arriving next month.", status="pending"),
        ])
        db.commit()

        # clean, high-signal activity logs on top of old ones
        for label, action, ttype, tid, detail in [
            (customer.email, "order.create", "order", 1, "LOC-1 | EGP 2,760"),
            (brands["atlas"].email, "product.create", "product", 1, "Boxy Heavyweight Tee | TOP-TS-M"),
            (brands["nile"].email, "product.create", "product", 7, "Court Low Leather Sneaker | FOO-SNE2-U"),
            (brands["sahara"].email, "category.request", "category", None, "Abayas"),
            (admin.email, "brand.approve", "brand", brands["atlas"].id, "Atlas Studio"),
            (admin.email, "brand.approve", "brand", brands["nile"].id, "Nile Supply"),
            (customer.email, "wishlist.add", "product", created[0]["product"].id, created[0]["title"]),
        ]:
            db.add(__import__("src.app.models", fromlist=["ActivityLog"]).ActivityLog(
                actor_type="user" if label == customer.email else ("brand" if "@atlas" in label or "@nile" in label or "@sahara" in label else "admin"),
                actor_label=label, action=action, target_type=ttype, target_id=tid, detail=detail,
                changes={"seeded": True},
            ))
        db.commit()

        print("Seed complete.")
        print("counts:", {
            "products": db.query(Product).filter(Product.brand_id.in_(test_brand_ids)).count(),
            "variants": db.query(ProductVariant).filter(ProductVariant.product_id.in_([c['product'].id for c in created])).count(),
            "orders": db.query(Order).filter(Order.user_id == customer.id).count(),
            "wishlist": db.query(Wishlist).filter(Wishlist.user_id == customer.id).count(),
            "cart": db.query(CartItem).filter(CartItem.user_id == customer.id).count(),
        })
    finally:
        db.close()

if __name__ == "__main__":
    main()
