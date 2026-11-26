// Safe dynamic loading of SQLite for serverless / Cloudflare compatibility
import path from "node:path";
import fs from "node:fs/promises";
import bcrypt from "bcryptjs";
import { getNeonSql, isNeonConfigured, getEnvVar } from "./neon";
import {
  Product,
  Order,
  Category,
  Brand,
  PredefinedColor,
  PREDEFINED_COLORS,
  StoreSettings,
  DEFAULT_STORE_SETTINGS,
  FASHION_CATEGORIES,
} from "./types";

let sqliteInstance: any = null;
let DatabaseSyncClass: any = null;

function getDatabaseSync() {
  if (DatabaseSyncClass) return DatabaseSyncClass;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const sqlite = require("node:sqlite");
    DatabaseSyncClass = sqlite.DatabaseSync;
    return DatabaseSyncClass;
  } catch {
    return null;
  }
}

// ==============================================================================
// SQLite Fallback Layer (Seamless local database without external dependencies)
// ==============================================================================

function getSqliteDb() {
  if (sqliteInstance) return sqliteInstance;

  const dbPath = path.join(process.cwd(), "mobile_store.db");
  const DatabaseSync = getDatabaseSync();
  if (!DatabaseSync) {
    throw new Error(
      "SQLite is not supported in this runtime. Please configure DATABASE_URL for Neon in environment variables."
    );
  }
  let db: any;
  try {
    db = new DatabaseSync(dbPath);
  } catch (err: any) {
    throw new Error(
      "SQLite is not supported in this runtime. Please configure DATABASE_URL for Neon in environment variables: " +
        (err?.message || "")
    );
  }
  db.exec("PRAGMA journal_mode = WAL;");

  // 1. Categories Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      parent_id TEXT DEFAULT NULL,
      image TEXT DEFAULT '',
      is_active INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0
    );
  `);

  // 2. Brands Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS brands (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category_id TEXT DEFAULT NULL
    );
  `);

  // 3. Colors Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS colors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      hex_code TEXT NOT NULL
    );
  `);

  // 4. Products Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sub TEXT DEFAULT '',
      cat TEXT NOT NULL,
      category_id TEXT DEFAULT '',
      subcategory TEXT DEFAULT '',
      brand_id TEXT DEFAULT '',
      brand TEXT DEFAULT '',
      price REAL NOT NULL,
      old_price REAL DEFAULT NULL,
      rating REAL DEFAULT 4.9,
      reviews INTEGER DEFAULT 85,
      tag TEXT DEFAULT 'new',
      badge_text TEXT DEFAULT 'جديد',
      image TEXT NOT NULL,
      overview TEXT DEFAULT '',
      description TEXT DEFAULT '',
      condition TEXT DEFAULT 'جديد',
      specifications TEXT DEFAULT '{}',
      colors TEXT DEFAULT '[]',
      variants TEXT DEFAULT '[]',
      in_stock INTEGER DEFAULT 1,
      is_featured INTEGER DEFAULT 0,
      images TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // 5. Product Colors Inventory Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS product_colors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL,
      color_id TEXT NOT NULL,
      color_name TEXT NOT NULL,
      hex_code TEXT NOT NULL,
      quantity INTEGER DEFAULT 0,
      UNIQUE(product_id, color_id)
    );
  `);

  // 6. Orders Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_ref TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      governorate TEXT NOT NULL,
      address TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      items TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT DEFAULT 'قيد المراجعة',
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // 7. Admins Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // 8. Store Settings Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS store_settings (
      id TEXT PRIMARY KEY DEFAULT 'default',
      settings TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Detect legacy electronics template seed in local SQLite and migrate to Fashion Store seed
  try {
    const legacyCheck = db
      .prepare("SELECT COUNT(*) as count FROM categories WHERE id IN ('phones', 'tablets', 'chargers-cables')")
      .get() as any;
    if (legacyCheck && legacyCheck.count > 0) {
      db.exec("DELETE FROM product_colors;");
      db.exec("DELETE FROM products;");
      db.exec("DELETE FROM brands;");
      db.exec("DELETE FROM categories;");
      db.exec("DELETE FROM colors;");
      db.exec("DELETE FROM store_settings;");
    }
  } catch (err) {
    console.error("Error checking legacy electronics seed:", err);
  }

  // Seed default store settings
  try {
    const settingsCheck = db.prepare("SELECT COUNT(*) as count FROM store_settings WHERE id = 'default'").get() as any;
    if (!settingsCheck || settingsCheck.count === 0) {
      db.prepare("INSERT INTO store_settings (id, settings) VALUES ('default', ?)").run(
        JSON.stringify(DEFAULT_STORE_SETTINGS)
      );
    }
  } catch (err) {
    console.error("Error checking/seeding store_settings:", err);
  }

  // Seed default admin
  const adminCheck = db.prepare("SELECT COUNT(*) as count FROM admins").get() as any;
  if (!adminCheck || adminCheck.count === 0) {
    const defaultPassword = process.env.ADMIN_PASSWORD;
    if (defaultPassword) {
      const salt = bcrypt.genSaltSync(10);
      const hash = bcrypt.hashSync(defaultPassword, salt);
      const adminUser = process.env.ADMIN_USERNAME || "admin";
      db.prepare("INSERT INTO admins (username, password_hash) VALUES (?, ?)").run(adminUser, hash);
    }
  }

  // Seed predefined fashion colors
  const colorCheck = db.prepare("SELECT COUNT(*) as count FROM colors").get() as any;
  if (!colorCheck || colorCheck.count === 0) {
    const insertColor = db.prepare("INSERT INTO colors (id, name, hex_code) VALUES (?, ?, ?)");
    for (const c of PREDEFINED_COLORS) {
      insertColor.run(c.id, c.name, c.hex_code);
    }
  }

  // Seed 6 Fashion Categories
  const catCheck = db.prepare("SELECT COUNT(*) as count FROM categories").get() as any;
  if (!catCheck || catCheck.count === 0) {
    const insertCat = db.prepare(
      "INSERT INTO categories (id, name, parent_id, sort_order) VALUES (?, ?, NULL, ?)"
    );
    FASHION_CATEGORIES.forEach((cat, idx) => {
      insertCat.run(cat.id, cat.name, idx + 1);
    });
  }

  // Seed Fashion Brands
  const brandCheck = db.prepare("SELECT COUNT(*) as count FROM brands").get() as any;
  if (!brandCheck || brandCheck.count === 0) {
    const initialBrands = [
      { id: "zara", name: "زارا (Zara)", category_id: "tops" },
      { id: "hm", name: "إتش آند إم (H&M)", category_id: "tops" },
      { id: "pullbear", name: "بول آند بير (Pull&Bear)", category_id: "pants" },
      { id: "bershka", name: "بيرشكا (Bershka)", category_id: "tops" },
      { id: "lcwaikiki", name: "إل سي وايكيكي (LC Waikiki)", category_id: "pants" },
      { id: "defacto", name: "ديفاكتو (Defacto)", category_id: "dresses-suits" },
      { id: "nike", name: "نايك (Nike)", category_id: "shoes" },
      { id: "adidas", name: "أديداس (Adidas)", category_id: "shoes" },
      { id: "polo", name: "بولو (Polo)", category_id: "tops" },
      { id: "mango", name: "مانجو (Mango)", category_id: "bags" },
      { id: "massimo", name: "ماسيمو دوتي (Massimo Dutti)", category_id: "dresses-suits" },
      { id: "outfit-studio", name: "أوتفيت ستوديو (Outfit Studio)", category_id: "accessories" },
    ];
    const insertBrand = db.prepare("INSERT INTO brands (id, name, category_id) VALUES (?, ?, ?)");
    for (const b of initialBrands) {
      insertBrand.run(b.id, b.name, b.category_id);
    }
  }

  // Seed 25 Fashion Products
  const productCheck = db.prepare("SELECT COUNT(*) as count FROM products").get() as any;
  if (!productCheck || productCheck.count === 0) {
    seedInitialProducts(db);
  }

  sqliteInstance = db;
  return sqliteInstance;
}

function seedInitialProducts(db: any) {
  const seedItems = [
    // ==================== 1. T-shirts & Tops (5 products) ====================
    {
      id: "oversized-cotton-tee",
      name: "تيشيرت أوفر سايز قطن مصري 100%",
      sub: "قصة أوفر سايز عصرية · قطن ثقيل مريح 240 جرام",
      cat: "تيشيرتات وملابس علوية",
      category_id: "tops",
      subcategory: "تيشيرتات أوفر سايز",
      brand_id: "pullbear",
      brand: "بول آند بير (Pull&Bear)",
      price: 490,
      old_price: 650,
      rating: 4.95,
      reviews: 184,
      tag: "best",
      badge_text: "الأكثر طلباً 🔥",
      image: "/img/fashion/oversized-cotton-tee.png",
      images: JSON.stringify(["/img/fashion/oversized-cotton-tee.png"]),
      description:
        "تيشيرت أوفر سايز مصنوع من القطن المصري الممشط بنسبة 100% بوزن 240 جرام ليمنحك ثباتاً في الشكل وراحة فائقة طوال اليوم. تصميم عصري يناسب الخروجات اليومية وسهل التنسيق مع الجينز أو البناطيل الكارجو.",
      overview: "قطن مصري 100% · قصة Oversized Fit · رقبة دائرية محكمة لا تتمدد · ثبات عالي للألوان",
      specifications: JSON.stringify({
        sizes: ["XS", "S", "M", "L", "XL", "XXL"],
        material: "قطن مصري ممشط 100%",
        fit: "Oversized Fit",
        gender: "للجنسين (Unisex)",
        season: "ربيع وصيف",
        care: "غسيل آلي بماء بارد 30°",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 18 },
        { color_id: "white", color_name: "أبيض", hex_code: "#FFFFFF", quantity: 15 },
        { color_id: "beige", color_name: "بيج", hex_code: "#D6C7B2", quantity: 12 },
        { color_id: "olive", color_name: "زيتوني", hex_code: "#556B2F", quantity: 9 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "classic-pique-polo",
      name: "تيشيرت بولو بيكيه كلاسيك (Classic Polo Shirt)",
      sub: "خامة بيكيه قطنية فاخرة · ياقة متماسكة وأزرار أنيقة",
      cat: "تيشيرتات وملابس علوية",
      category_id: "tops",
      subcategory: "تيشيرتات بولو",
      brand_id: "polo",
      brand: "بولو (Polo)",
      price: 680,
      old_price: 850,
      rating: 4.9,
      reviews: 132,
      tag: "best",
      badge_text: "الأعلى تقييماً ⭐",
      image: "/img/fashion/classic-pique-polo.png",
      images: JSON.stringify(["/img/fashion/classic-pique-polo.png"]),
      description:
        "تيشيرت بولو سمارت كاجوال من خامة البيكيه القطنية المسامية عالية الجودة، مثالي للعمل واللقاءات الرسمية الخفيفة والخروجات المسائية.",
      overview: "قطن بيكيه 100% · قصة Regular Fit · أكمام مضلعة مريحة · خياطة مزدوجة متينة",
      specifications: JSON.stringify({
        sizes: ["S", "M", "L", "XL", "XXL"],
        material: "قطن بيكيه 100%",
        fit: "Regular Fit",
        gender: "رجالي",
        season: "ربيع وصيف",
        care: "غسيل لطيف بدرجة حرارة متوسطة",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "navy", color_name: "كحلي", hex_code: "#1E3A5F", quantity: 14 },
        { color_id: "white", color_name: "أبيض", hex_code: "#FFFFFF", quantity: 12 },
        { color_id: "burgundy", color_name: "نبيتي", hex_code: "#7F1D1D", quantity: 8 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 11 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "linen-oxford-shirt",
      name: "قميص كتان أوكسفورد صيفي (Linen Oxford Shirt)",
      sub: "خامة كتان طبيعية باردة · تصميم أنيق للعمل والخروجات",
      cat: "تيشيرتات وملابس علوية",
      category_id: "tops",
      subcategory: "قمصان",
      brand_id: "zara",
      brand: "زارا (Zara)",
      price: 890,
      old_price: 1100,
      rating: 4.88,
      reviews: 96,
      tag: "new",
      badge_text: "وصل حديثاً ⚡",
      image: "/img/fashion/linen-oxford-shirt.png",
      images: JSON.stringify(["/img/fashion/linen-oxford-shirt.png"]),
      description:
        "قميص كتان مخلوط بالقطن يوفر تهوية ممتازة في الأجواء الحارة مع مظهر مرتب وأنيق طوال اليوم. يمكن ارتداؤه مغلقاً للإطلالات الرسمية أو مفتوحاً فوق تيشيرت أبيض بيزيك.",
      overview: "مزيج الكتان والقطن الطبيعي · قصة Tailored Regular · أزرار صدفية أنيقة",
      specifications: JSON.stringify({
        sizes: ["S", "M", "L", "XL", "XXL"],
        material: "55% كتان طبيعي + 45% قطن",
        fit: "Regular Fit",
        gender: "رجالي",
        season: "صيفي",
        care: "كي بالبخار على درجة متوسطة",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "white", color_name: "أبيض", hex_code: "#FFFFFF", quantity: 10 },
        { color_id: "sky", color_name: "سماوي", hex_code: "#60A5FA", quantity: 9 },
        { color_id: "beige", color_name: "بيج", hex_code: "#D6C7B2", quantity: 7 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },
    {
      id: "heavyweight-fleece-hoodie",
      name: "هودي ميلتون ثقيل مبطن (Heavyweight Hoodie)",
      sub: "دفء ونعومة فائقة · جيب كنغر أمامي وكابيشو مبطن",
      cat: "تيشيرتات وملابس علوية",
      category_id: "tops",
      subcategory: "هوديز وسويت شيرت",
      brand_id: "bershka",
      brand: "بيرشكا (Bershka)",
      price: 1150,
      old_price: 1400,
      rating: 4.94,
      reviews: 164,
      tag: "best",
      badge_text: "الأكثر مبيعاً 💯",
      image: "/img/fashion/heavyweight-fleece-hoodie.png",
      images: JSON.stringify(["/img/fashion/heavyweight-fleece-hoodie.png"]),
      description:
        "هودي شتوي مصنوع من قطن ميلتون ثقيل الوزن مبطن من الداخل بطبقة ناعمة مانحة للدفء، بدون وبر مع الغسيل المتكرر، وبقصة عصرية مريحة.",
      overview: "قطن ميلتون 380 جرام · مقاوم للوبر · قصة مريحة مناسبة للشتاء والخريف",
      specifications: JSON.stringify({
        sizes: ["XS", "S", "M", "L", "XL", "XXL"],
        material: "85% قطن ميلتون + 15% بوليستر مبطن",
        fit: "Relaxed Fit",
        gender: "للجنسين (Unisex)",
        season: "شتوي وخريفي",
        care: "غسيل بماء بارد وتجفيف هوائي",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 14 },
        { color_id: "gray", color_name: "رمادي", hex_code: "#6B7280", quantity: 10 },
        { color_id: "olive", color_name: "زيتوني", hex_code: "#556B2F", quantity: 8 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "denim-trucker-jacket",
      name: "جاكيت جينز كلاسيك (Classic Denim Jacket)",
      sub: "تصميم خالٍ لا يبطل · دنيم سميك متين وتفاصيل معدنية فاخرة",
      cat: "تيشيرتات وملابس علوية",
      category_id: "tops",
      subcategory: "جواكت",
      brand_id: "hm",
      brand: "إتش آند إم (H&M)",
      price: 1650,
      old_price: 1950,
      rating: 4.92,
      reviews: 88,
      tag: "new",
      badge_text: "قطعة مميزة ✨",
      image: "/img/fashion/denim-trucker-jacket.png",
      images: JSON.stringify(["/img/fashion/denim-trucker-jacket.png"]),
      description:
        "جاكيت جينز كلاسيكي عملي يناسب الفصول الانتقالية والشتاء الخفيف، مزود بجيوب صدر بأزرار معدنية وجيوب جانبية مريحة.",
      overview: "دنيم قطني 100% متين · أزرار معدنية مقاومة للصدأ · سهل التنسيق فوق التيشيرتات والهوديز",
      specifications: JSON.stringify({
        sizes: ["S", "M", "L", "XL", "XXL"],
        material: "100% قطن دنيم سميك",
        fit: "Regular Fit",
        gender: "للجنسين (Unisex)",
        season: "خريف وشتاء",
        care: "غسيل مقلوب بماء بارد",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "blue", color_name: "أزرق دنيم", hex_code: "#2563EB", quantity: 9 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 6 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },

    // ==================== 2. Pants (4 products) ====================
    {
      id: "slim-fit-selvedge-jeans",
      name: "بنطلون جينز سليم فيت مطاطي (Slim Fit Jeans)",
      sub: "دنيم مرن ومريح للحركة · ثبات لون وخياطة متينة",
      cat: "بناطيل",
      category_id: "pants",
      subcategory: "جينز",
      brand_id: "zara",
      brand: "زارا (Zara)",
      price: 950,
      old_price: 1200,
      rating: 4.91,
      reviews: 142,
      tag: "best",
      badge_text: "الأكثر طلباً 🔥",
      image: "/img/fashion/slim-fit-selvedge-jeans.png",
      images: JSON.stringify(["/img/fashion/slim-fit-selvedge-jeans.png"]),
      description:
        "بنطلون جينز بقصة سليم فيت عصرية تناسب العمل والخروجات اليومية، مصنوع من خامة دنيم مريحة تحتوي على 2% إيلاستين لمرونة الحركة.",
      overview: "98% قطن + 2% إيلاستين · قصة Slim Fit · 5 جيوب كلاسيكية · سحاب YKK متين",
      specifications: JSON.stringify({
        sizes: ["S", "M", "L", "XL", "XXL"],
        material: "98% قطن دنيم + 2% إيلاستين",
        fit: "Slim Fit",
        gender: "رجالي",
        season: "طوال العام",
        care: "غسيل مقلوب بماء بارد",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "blue", color_name: "أزرق دنيم", hex_code: "#2563EB", quantity: 14 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 11 },
        { color_id: "gray", color_name: "رمادي", hex_code: "#6B7280", quantity: 7 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "tailored-chino-pants",
      name: "بنطلون تشينو كاجوال مرن (Stretch Chino Pants)",
      sub: "إطلالة سمارت كاجوال أنيقة · قطن جابردين ناعم ومريح",
      cat: "بناطيل",
      category_id: "pants",
      subcategory: "بناطيل كاجوال",
      brand_id: "lcwaikiki",
      brand: "إل سي وايكيكي (LC Waikiki)",
      price: 890,
      old_price: 1100,
      rating: 4.89,
      reviews: 110,
      tag: "new",
      badge_text: "عملي وأنيق",
      image: "/img/fashion/tailored-chino-pants.png",
      images: JSON.stringify(["/img/fashion/tailored-chino-pants.png"]),
      description:
        "بنطلون تشينو كلاسيكي مثالي للمكتب والجامعة والخروجات، بخامة جابردين قطنية ناعمة مع مرونة خفيفة تمنحك حرية الحركة.",
      overview: "قطن جابردين مرن · مناسب للقمصان والتيشيرتات البولو · تقفيل داخلي أنيق",
      specifications: JSON.stringify({
        sizes: ["S", "M", "L", "XL", "XXL"],
        material: "97% قطن جابردين + 3% إيلاستين",
        fit: "Tapered Fit",
        gender: "رجالي",
        season: "طوال العام",
        care: "غسيل آلي 30° وكي بدرجة متوسطة",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "beige", color_name: "بيج", hex_code: "#D6C7B2", quantity: 13 },
        { color_id: "navy", color_name: "كحلي", hex_code: "#1E3A5F", quantity: 10 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 9 },
        { color_id: "camel", color_name: "جملي", hex_code: "#C19A6B", quantity: 8 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },
    {
      id: "relaxed-cargo-joggers",
      name: "بنطلون كارجو جوجرز عملي (Relaxed Cargo Joggers)",
      sub: "جيوب جانبية متعددة · خصر مطاطي برباط وأستك سفلي مريح",
      cat: "بناطيل",
      category_id: "pants",
      subcategory: "جوجرز",
      brand_id: "pullbear",
      brand: "بول آند بير (Pull&Bear)",
      price: 820,
      old_price: 990,
      rating: 4.93,
      reviews: 155,
      tag: "sale",
      badge_text: "خصم مميز 💥",
      image: "/img/fashion/relaxed-cargo-joggers.png",
      images: JSON.stringify(["/img/fashion/relaxed-cargo-joggers.png"]),
      description:
        "بنطلون كارجو ستريت وير بجيوب جانبية عملية وخامة قطن تويل مريحة، مثالي للإطلالات الشبابية والسفر والحركة اليومية.",
      overview: "قطن تويل متين · 6 جيوب عملية · خصر مريح قابل للتعديل",
      specifications: JSON.stringify({
        sizes: ["XS", "S", "M", "L", "XL", "XXL"],
        material: "100% قطن تويل",
        fit: "Relaxed Fit",
        gender: "للجنسين (Unisex)",
        season: "طوال العام",
        care: "غسيل آلي بماء بارد",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "olive", color_name: "زيتوني", hex_code: "#556B2F", quantity: 12 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 15 },
        { color_id: "beige", color_name: "بيج", hex_code: "#D6C7B2", quantity: 9 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "summer-linen-shorts",
      name: "شورت كتان صيفي مريح (Summer Linen Shorts)",
      sub: "خفيف ومثالي للصيف والسفر · خصر مطاطي برباط وجيوب جانبية",
      cat: "بناطيل",
      category_id: "pants",
      subcategory: "شورتات",
      brand_id: "defacto",
      brand: "ديفاكتو (Defacto)",
      price: 540,
      old_price: 690,
      rating: 4.86,
      reviews: 74,
      tag: "sale",
      badge_text: "عرض الصيف ☀️",
      image: "/img/fashion/summer-linen-shorts.png",
      images: JSON.stringify(["/img/fashion/summer-linen-shorts.png"]),
      description:
        "شورت كتان صيفي خفيف يسمح بالتهوية في الأيام الحارة، مناسب للشاطئ والخروجات الصيفية مع تيشيرت أو قميص كتان.",
      overview: "خامة كتان وقطن باردة · طول فوق الركبة · جيوب عميقة",
      specifications: JSON.stringify({
        sizes: ["S", "M", "L", "XL"],
        material: "60% كتان + 40% قطن",
        fit: "Regular Fit",
        gender: "رجالي",
        season: "صيفي",
        care: "غسيل بماء بارد",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "beige", color_name: "بيج", hex_code: "#D6C7B2", quantity: 10 },
        { color_id: "navy", color_name: "كحلي", hex_code: "#1E3A5F", quantity: 8 },
        { color_id: "white", color_name: "أبيض", hex_code: "#FFFFFF", quantity: 7 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },

    // ==================== 3. Dresses & Suits (4 products) ====================
    {
      id: "summer-linen-midi-dress",
      name: "فستان ميدي كتان صيفي أنيق (Linen Midi Dress)",
      sub: "تصميم انسيابي مريح · خامة كتان باردة وحزام خصر",
      cat: "فساتين وبدل",
      category_id: "dresses-suits",
      subcategory: "فساتين كاجوال",
      brand_id: "mango",
      brand: "مانجو (Mango)",
      price: 1450,
      old_price: 1790,
      rating: 4.94,
      reviews: 118,
      tag: "new",
      badge_text: "وصل حديثاً ⚡",
      image: "/img/fashion/summer-linen-midi-dress.png",
      images: JSON.stringify(["/img/fashion/summer-linen-midi-dress.png"]),
      description:
        "فستان كاجوال صيفي بطول ميدي وتصميم انسيابي ناعم، يأتي مع حزام خصر من نفس القماش وبطانة قطنية مريحة لإطلالة نهارية راقية.",
      overview: "كتان طبيعي مخلوط · مبطن بالكامل · قصة مريحة تبرز أناقتك",
      specifications: JSON.stringify({
        sizes: ["XS", "S", "M", "L", "XL"],
        material: "كتان طبيعي مخلوط بالقطن",
        fit: "Regular Fit",
        gender: "حريمي",
        season: "صيفي",
        care: "غسيل لطيف وكي بالبخار",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "beige", color_name: "بيج", hex_code: "#D6C7B2", quantity: 9 },
        { color_id: "sky", color_name: "سماوي", hex_code: "#60A5FA", quantity: 7 },
        { color_id: "pink", color_name: "وردي", hex_code: "#EC4899", quantity: 6 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "satin-evening-dress",
      name: "فستان سهرة ستان فاخر (Satin Evening Dress)",
      sub: "لمعة ستان راقية وانسيابية ناعمة · مناسب للحفلات والمناسبات",
      cat: "فساتين وبدل",
      category_id: "dresses-suits",
      subcategory: "فساتين سهرة",
      brand_id: "zara",
      brand: "زارا (Zara)",
      price: 2450,
      old_price: 2950,
      rating: 4.96,
      reviews: 84,
      tag: "best",
      badge_text: "إصدار سهرات 💎",
      image: "/img/fashion/satin-evening-dress.png",
      images: JSON.stringify(["/img/fashion/satin-evening-dress.png"]),
      description:
        "فستان سهرة أنيق من الستان الحريري الثقيل بقصة محددة للخصر وتفاصيل ثنيات ناعمة تمنحك إطلالة فاخرة في المناسبات والسهرات.",
      overview: "ستان حريري ثقيل · سحاب جانبي مخفي · بطانة ناعمة غير شفافة",
      specifications: JSON.stringify({
        sizes: ["XS", "S", "M", "L", "XL"],
        material: "ستان حريري ثقيل فاخر",
        fit: "Tailored Fit",
        gender: "حريمي",
        season: "طوال العام",
        care: "تنظيف جاف أو غسيل يدوي لطيف",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "burgundy", color_name: "نبيتي", hex_code: "#7F1D1D", quantity: 6 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 8 },
        { color_id: "green", color_name: "أخضر", hex_code: "#10B981", quantity: 5 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "tailored-slim-formal-suit",
      name: "بدلة رسمية سليم فيت قطعتين (Tailored Formal Suit)",
      sub: "بليزر وبنطلون بتفصيل احترافي · خامة صوف مخلوط مقاومة للتجعد",
      cat: "فساتين وبدل",
      category_id: "dresses-suits",
      subcategory: "بدل رسمية",
      brand_id: "massimo",
      brand: "ماسيمو دوتي (Massimo Dutti)",
      price: 4200,
      old_price: 4950,
      rating: 4.97,
      reviews: 67,
      tag: "best",
      badge_text: "فخامة رسمية 👔",
      image: "/img/fashion/tailored-slim-formal-suit.png",
      images: JSON.stringify(["/img/fashion/tailored-slim-formal-suit.png"]),
      description:
        "بدلة رسمية متكاملة من قطعتين (بليزر مبطن بالكامل + بنطلون كلاسيك)، مصممة بقصة سليم فيت أنيقة تناسب حفلات الزفاف واجتماعات العمل المهمة.",
      overview: "خامة صوف وفيسكوز إيطالية · بطانة ستان داخلية · تقفيل خياطة فاخر",
      specifications: JSON.stringify({
        sizes: ["S", "M", "L", "XL", "XXL"],
        material: "صوف مخلوط بالفيسكوز مقاوم للتجعد",
        fit: "Slim Fit",
        gender: "رجالي",
        season: "طوال العام",
        care: "تنظيف جاف (Dry Clean Only)",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "navy", color_name: "كحلي", hex_code: "#1E3A5F", quantity: 6 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 7 },
        { color_id: "gray", color_name: "رمادي", hex_code: "#6B7280", quantity: 4 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "premium-cotton-tracksuit",
      name: "ترينج سوت رياضي قطعتين (Premium Cotton Tracksuit)",
      sub: "طقم متناسق سويت شيرت وبنطلون · قطن ناعم مريح للنادي والسفر",
      cat: "فساتين وبدل",
      category_id: "dresses-suits",
      subcategory: "ترينج سوت وأطقم",
      brand_id: "adidas",
      brand: "أديداس (Adidas)",
      price: 1550,
      old_price: 1850,
      rating: 4.91,
      reviews: 129,
      tag: "sale",
      badge_text: "طقم كامل 🔥",
      image: "/img/fashion/premium-cotton-tracksuit.png",
      images: JSON.stringify(["/img/fashion/premium-cotton-tracksuit.png"]),
      description:
        "طقم رياضي متكامل (سويت شيرت بسحاب نصفي + بنطلون جوجرز) مصنوع من قطن فرينش تيري عالي الجودة يمنحك الراحة والأناقة في التمرين والسفر.",
      overview: "قطن French Terry ناعم · طقم قطعتين متطابقتين · جيوب بسحاب آمن",
      specifications: JSON.stringify({
        sizes: ["S", "M", "L", "XL", "XXL"],
        material: "80% قطن فرينش تيري + 20% بوليستر",
        fit: "Regular Fit",
        gender: "للجنسين (Unisex)",
        season: "خريف وشتاء وربيع",
        care: "غسيل آلي بماء بارد 30°",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "gray", color_name: "رمادي", hex_code: "#6B7280", quantity: 10 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 12 },
        { color_id: "olive", color_name: "زيتوني", hex_code: "#556B2F", quantity: 8 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },

    // ==================== 4. Shoes (4 products) ====================
    {
      id: "urban-leather-sneakers",
      name: "سنيكرز جلد أبيض كلاسيك (Urban White Sneakers)",
      sub: "نعل طبي خفيف ومبطن · تصميم مينيمال يناسب جميع الملابس",
      cat: "أحذية",
      category_id: "shoes",
      subcategory: "سنيكرز",
      brand_id: "nike",
      brand: "نايك (Nike)",
      price: 1490,
      old_price: 1800,
      rating: 4.96,
      reviews: 210,
      tag: "best",
      badge_text: "الأعلى تقييماً ⭐",
      image: "/img/fashion/urban-leather-sneakers.png",
      images: JSON.stringify(["/img/fashion/urban-leather-sneakers.png"]),
      description:
        "سنيكرز كاجوال يومي بتصميم أبيض ناصع نظيف مصنوع من جلد ناعم عالي المتانة مع فرش داخلي مبطن بتقنية امتصاص الصدمات لراحة القدمين طوال اليوم.",
      overview: "جلد معالج سهل التنظيف · نعل مطاطي مرن مضاد للانزلاق · مقاسات 39 إلى 45",
      specifications: JSON.stringify({
        sizes: ["39", "40", "41", "42", "43", "44", "45"],
        material: "جلد طبيعي معالج + نعل EVA مرن",
        gender: "للجنسين (Unisex)",
        season: "طوال العام",
        care: "تنظيف بقطعة قماش مبللة ومنظف أحذية",
        warranty: "استبدال المقاس مجاناً خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "white", color_name: "أبيض", hex_code: "#FFFFFF", quantity: 16 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 10 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "suede-casual-loafers",
      name: "حذاء كاجوال لوفر شمواه (Suede Casual Loafers)",
      sub: "خفة ومرونة استثنائية · مثالي مع التشينو والقمصان الصيفية",
      cat: "أحذية",
      category_id: "shoes",
      subcategory: "أحذية كاجوال",
      brand_id: "massimo",
      brand: "ماسيمو دوتي (Massimo Dutti)",
      price: 1350,
      old_price: 1650,
      rating: 4.9,
      reviews: 92,
      tag: "new",
      badge_text: "سمارت كاجوال",
      image: "/img/fashion/suede-casual-loafers.png",
      images: JSON.stringify(["/img/fashion/suede-casual-loafers.png"]),
      description:
        "حذاء لوفر أنيق بدون أربطة مصنوع من الشمواه الناعم مع بطانة جلدية مريحة ونعل مرن خفيف يناسب الإطلالات السمارت كاجوال والسفر.",
      overview: "شمواه فاخر · بطانة داخلية مريحة · سهل الارتداء وخفيف الوزن",
      specifications: JSON.stringify({
        sizes: ["40", "41", "42", "43", "44", "45"],
        material: "شمواه طبيعي ناعم + نعل مطاطي",
        gender: "رجالي",
        season: "ربيع وصيف وخريف",
        care: "فرشاة شمواه جافة",
        warranty: "استبدال المقاس خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "camel", color_name: "جملي", hex_code: "#C19A6B", quantity: 8 },
        { color_id: "brown", color_name: "بني", hex_code: "#6F4E37", quantity: 9 },
        { color_id: "navy", color_name: "كحلي", hex_code: "#1E3A5F", quantity: 6 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },
    {
      id: "oxford-formal-leather-shoes",
      name: "حذاء فورمال أوكسفورد جلد طبيعي (Oxford Formal Shoes)",
      sub: "جلد بقري طبيعي لامع · الخيار الأول للبدل والمناسبات الرسمية",
      cat: "أحذية",
      category_id: "shoes",
      subcategory: "أحذية رسمية",
      brand_id: "outfit-studio",
      brand: "أوتفيت ستوديو (Outfit Studio)",
      price: 1850,
      old_price: 2200,
      rating: 4.93,
      reviews: 78,
      tag: "best",
      badge_text: "جلد طبيعي 100%",
      image: "/img/fashion/oxford-formal-leather-shoes.png",
      images: JSON.stringify(["/img/fashion/oxford-formal-leather-shoes.png"]),
      description:
        "حذاء أوكسفورد رسمي مصنوع يدوياً من الجلد الطبيعي الفاخر مع فرش طبي مبطن يمنحك الثقة والراحة في المناسبات والعمل.",
      overview: "جلد طبيعي 100% · نعل متين مخيط · فرش طبي مريح",
      specifications: JSON.stringify({
        sizes: ["40", "41", "42", "43", "44", "45"],
        material: "جلد بقري طبيعي 100%",
        gender: "رجالي",
        season: "طوال العام",
        care: "تلميع بكريم الجلد الطبيعي",
        warranty: "ضمان 6 شهور ضد عيوب الصناعة",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 10 },
        { color_id: "brown", color_name: "بني", hex_code: "#6F4E37", quantity: 8 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },
    {
      id: "chelsea-leather-boots",
      name: "بوت تشيلسي جلد طبيعي (Chelsea Leather Boots)",
      sub: "أناقة شتوية كلاسيكية · جوانب مطاطية سهلة الارتداء ونعل سميك",
      cat: "أحذية",
      category_id: "shoes",
      subcategory: "بوت",
      brand_id: "zara",
      brand: "زارا (Zara)",
      price: 2150,
      old_price: 2600,
      rating: 4.95,
      reviews: 104,
      tag: "sale",
      badge_text: "خصم الشتاء 🔥",
      image: "/img/fashion/chelsea-leather-boots.png",
      images: JSON.stringify(["/img/fashion/chelsea-leather-boots.png"]),
      description:
        "بوت تشيلسي أنيق يجمع بين الفخامة والعملية، مصنوع من الجلد الطبيعي المقاوم للماء مع نعل سميك مانع للانزلاق مثالي للجينز والبناطيل الرسمية.",
      overview: "جلد طبيعي مقاوم للرطوبة · نعل مخيط متين · مقاسات 39 إلى 44",
      specifications: JSON.stringify({
        sizes: ["39", "40", "41", "42", "43", "44"],
        material: "جلد طبيعي + نعل مطاطي سميك",
        gender: "للجنسين (Unisex)",
        season: "خريف وشتاء",
        care: "تنظيف وتلميع بكريم الجلد",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "brown", color_name: "بني", hex_code: "#6F4E37", quantity: 7 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 9 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },

    // ==================== 5. Bags (4 products — NO sizes required) ====================
    {
      id: "structured-leather-handbag",
      name: "شنطة يد جلد كلاسيكية فاخرة (Structured Handbag)",
      sub: "تصميم هندسي أنيق · حزام كتف قابل للإزالة وجيوب داخلية منظمة",
      cat: "شنط",
      category_id: "bags",
      subcategory: "شنط يد",
      brand_id: "mango",
      brand: "مانجو (Mango)",
      price: 1390,
      old_price: 1690,
      rating: 4.92,
      reviews: 95,
      tag: "best",
      badge_text: "الأكثر طلباً 🔥",
      image: "/img/fashion/structured-leather-handbag.png",
      images: JSON.stringify(["/img/fashion/structured-leather-handbag.png"]),
      description:
        "شنطة يد نسائية أنيقة بتصميم متماسك يحافظ على شكله، مزودة بسحاب علوي آمن، تقسيم داخلي عملي، وحزام طويل لحملها على الكتف أو كروس.",
      overview: "جلد نباتي فاخر · إكسسوارات معدنية مقاومة للبهتان · مساحة تتسع لجميع مستلزماتك",
      specifications: JSON.stringify({
        sizes: [],
        material: "جلد نباتي فاخر (PU Premium)",
        gender: "حريمي",
        dimensions: "30 × 22 × 12 سم",
        season: "طوال العام",
        care: "تنظيف جاف بقطعة قماش ناعمة",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 10 },
        { color_id: "camel", color_name: "جملي", hex_code: "#C19A6B", quantity: 8 },
        { color_id: "burgundy", color_name: "نبيتي", hex_code: "#7F1D1D", quantity: 6 },
        { color_id: "beige", color_name: "بيج", hex_code: "#D6C7B2", quantity: 7 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "quilted-shoulder-bag",
      name: "شنطة كتف مبطنة أنيقة (Quilted Shoulder Bag)",
      sub: "تطريز مبطن كلاسيكي مع سلسلة معدنية ذهبية فاخرة",
      cat: "شنط",
      category_id: "bags",
      subcategory: "شنط كتف",
      brand_id: "zara",
      brand: "زارا (Zara)",
      price: 1190,
      old_price: 1450,
      rating: 4.9,
      reviews: 82,
      tag: "new",
      badge_text: "تصميم راقٍ ✨",
      image: "/img/fashion/quilted-shoulder-bag.png",
      images: JSON.stringify(["/img/fashion/quilted-shoulder-bag.png"]),
      description:
        "شنطة كتف مبطنة بتصميم عصري خفيف الوزن مناسبة للخروجات المسائية والمناسبات، مع قفل مغناطيسي محكم وجيب داخلي بسحاب.",
      overview: "خامة جلد ناعم مبطن · سلسلة كتف أنيقة · مثالية للفساتين والإطلالات المسائية",
      specifications: JSON.stringify({
        sizes: [],
        material: "جلد نباتي ناعم مبطن",
        gender: "حريمي",
        dimensions: "24 × 16 × 8 سم",
        season: "طوال العام",
        care: "حفظ في الكيس القماشي المرفق",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 11 },
        { color_id: "white", color_name: "أبيض", hex_code: "#FFFFFF", quantity: 8 },
        { color_id: "pink", color_name: "وردي", hex_code: "#EC4899", quantity: 5 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },
    {
      id: "minimalist-travel-backpack",
      name: "حقيبة ظهر عصرية للعمل والجامعة (Urban Backpack)",
      sub: "خامة طاردة للماء · جيب مبطن مخصص وتصميم مريح للظهر",
      cat: "شنط",
      category_id: "bags",
      subcategory: "شنط ظهر",
      brand_id: "hm",
      brand: "إتش آند إم (H&M)",
      price: 1250,
      old_price: 1500,
      rating: 4.88,
      reviews: 112,
      tag: "sale",
      badge_text: "عملية للجامعة",
      image: "/img/fashion/minimalist-travel-backpack.png",
      images: JSON.stringify(["/img/fashion/minimalist-travel-backpack.png"]),
      description:
        "شنطة ظهر أنيقة ومريحة بتصميم مينيمال عملي تناسب الجامعة والعمل والسفر، مصنوعة من قماش أوكسفورد عالي المتانة طارد لرذاذ الماء.",
      overview: "قماش طارد للماء · حمالات كتف مبطنة · سحابات مزدوجة متينة",
      specifications: JSON.stringify({
        sizes: [],
        material: "قماش أوكسفورد معالج مقاوم للماء",
        gender: "للجنسين (Unisex)",
        dimensions: "44 × 30 × 15 سم",
        season: "طوال العام",
        care: "تنظيف بقطعة مبللة",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 14 },
        { color_id: "navy", color_name: "كحلي", hex_code: "#1E3A5F", quantity: 9 },
        { color_id: "gray", color_name: "رمادي", hex_code: "#6B7280", quantity: 7 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },
    {
      id: "compact-crossbody-bag",
      name: "شنطة كروس بودي عملية (Compact Crossbody Bag)",
      sub: "خفيفة ومناسبة للحركة اليومية · عدة جيوب بسحابات آمنة",
      cat: "شنط",
      category_id: "bags",
      subcategory: "شنط كروس",
      brand_id: "pullbear",
      brand: "بول آند بير (Pull&Bear)",
      price: 790,
      old_price: 950,
      rating: 4.89,
      reviews: 105,
      tag: "best",
      badge_text: "الأكثر مبيعاً",
      image: "/img/fashion/compact-crossbody-bag.png",
      images: JSON.stringify(["/img/fashion/compact-crossbody-bag.png"]),
      description:
        "شنطة كروس يومية بتصميم رياضي عصري تحفظ أغراضك الأساسية بأمان وتمنحك حرية حركة كاملة في المشاوير والسفر.",
      overview: "حزام قابل للتعديل · 3 جيوب بسحاب · خامة خفيفة ومقاومة للاهتراء",
      specifications: JSON.stringify({
        sizes: [],
        material: "نايلون باليستي متين مقاوم للماء",
        gender: "للجنسين (Unisex)",
        dimensions: "22 × 15 × 7 سم",
        season: "طوال العام",
        care: "مسح بقطعة قماش رطبة",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 16 },
        { color_id: "olive", color_name: "زيتوني", hex_code: "#556B2F", quantity: 10 },
        { color_id: "brown", color_name: "بني", hex_code: "#6F4E37", quantity: 7 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },

    // ==================== 6. Accessories (4 products — flexible sizes/colors) ====================
    {
      id: "cotton-baseball-cap",
      name: "كاب بيسبول قطن مطرز (Cotton Baseball Cap)",
      sub: "قطن 100% مريح للرأس · حزام خلفي قابل لتعديل المقاس",
      cat: "إكسسوارات",
      category_id: "accessories",
      subcategory: "كابات",
      brand_id: "nike",
      brand: "نايك (Nike)",
      price: 290,
      old_price: 380,
      rating: 4.9,
      reviews: 148,
      tag: "best",
      badge_text: "سعر مميز",
      image: "/img/fashion/cotton-baseball-cap.png",
      images: JSON.stringify(["/img/fashion/cotton-baseball-cap.png"]),
      description:
        "كاب كاجوال مصنوع من القطن الطبيعي المتين مع فتحات تهوية وحزام خلفي معدني قابل للتعديل ليناسب جميع المقاسات.",
      overview: "مقاس واحد قابل للتعديل · قطن 100% · حماية ممتازة من الشمس",
      specifications: JSON.stringify({
        sizes: [],
        material: "قطن تويل 100%",
        gender: "للجنسين (Unisex)",
        season: "طوال العام",
        care: "تنظيف يدوي لطيف",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 20 },
        { color_id: "beige", color_name: "بيج", hex_code: "#D6C7B2", quantity: 15 },
        { color_id: "navy", color_name: "كحلي", hex_code: "#1E3A5F", quantity: 12 },
        { color_id: "olive", color_name: "زيتوني", hex_code: "#556B2F", quantity: 10 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },
    {
      id: "italian-leather-belt",
      name: "حزام جلد طبيعي إيطالي (Full-Grain Leather Belt)",
      sub: "جلد طبيعي قطعة واحدة بدون تشقق · إبزيم معدني كلاسيكي أنيق",
      cat: "إكسسوارات",
      category_id: "accessories",
      subcategory: "أحزمة",
      brand_id: "massimo",
      brand: "ماسيمو دوتي (Massimo Dutti)",
      price: 490,
      old_price: 620,
      rating: 4.94,
      reviews: 89,
      tag: "new",
      badge_text: "جلد طبيعي",
      image: "/img/fashion/italian-leather-belt.png",
      images: JSON.stringify(["/img/fashion/italian-leather-belt.png"]),
      description:
        "حزام رجالي فاخر مصنوع من الجلد البقري الطبيعي الكامل بسمك متين لا يتقشر مع الاستخدام، مناسب للبناطيل الجينز والتشينو والبدل الرسمية.",
      overview: "جلد طبيعي قطعة واحدة · عرض 3.5 سم · إبزيم ستانلس ستيل مقاوم للخدش",
      specifications: JSON.stringify({
        sizes: ["M", "L", "XL"],
        material: "جلد بقري طبيعي 100%",
        gender: "رجالي",
        dimensions: "العرض 3.5 سم",
        season: "طوال العام",
        care: "يحفظ بعيداً عن الرطوبة المباشرة",
        warranty: "ضمان سنة ضد التقشير",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 14 },
        { color_id: "brown", color_name: "بني", hex_code: "#6F4E37", quantity: 12 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },
    {
      id: "minimalist-analog-watch",
      name: "ساعة يد كلاسيك ستانلس ستيل (Minimalist Watch)",
      sub: "مينا أنيقة مقاومة للماء · ماكينة كوارتز دقيقة وسوار فولاذي",
      cat: "إكسسوارات",
      category_id: "accessories",
      subcategory: "ساعات يد",
      brand_id: "outfit-studio",
      brand: "أوتفيت ستوديو (Outfit Studio)",
      price: 1750,
      old_price: 2150,
      rating: 4.95,
      reviews: 76,
      tag: "sale",
      badge_text: "خصم 19% 💥",
      image: "/img/fashion/minimalist-analog-watch.png",
      images: JSON.stringify(["/img/fashion/minimalist-analog-watch.png"]),
      description:
        "ساعة يد كلاسيكية فائقة الأناقة مصنوعة من الستانلس ستيل المقاوم للصدأ مع زجاج معدني مقاوم للخدوش وتأتي داخل علبة هدايا فاخرة.",
      overview: "ستانلس ستيل 316L · مقاومة ماء 3ATM · علبة هدايا مرفقة",
      specifications: JSON.stringify({
        sizes: [],
        material: "ستانلس ستيل 316L مقاوم للصدأ",
        gender: "للجنسين (Unisex)",
        dimensions: "قطر المينا 40 ملم",
        season: "طوال العام",
        warranty: "ضمان سنة على الماكينة",
      }),
      colors: JSON.stringify([
        { color_id: "silver", color_name: "فضي", hex_code: "#D1D5DB", quantity: 8 },
        { color_id: "gold", color_name: "ذهبي", hex_code: "#D4AF37", quantity: 6 },
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 7 },
      ]),
      in_stock: 1,
      is_featured: 1,
    },
    {
      id: "polarized-uv-sunglasses",
      name: "نظارة شمسية بولارايزد UV400 (Polarized Sunglasses)",
      sub: "عدسات مستقطبة مانعة للوهج · حماية كاملة من الأشعة فوق البنفسجية",
      cat: "إكسسوارات",
      category_id: "accessories",
      subcategory: "نظارات شمسية",
      brand_id: "outfit-studio",
      brand: "أوتفيت ستوديو (Outfit Studio)",
      price: 650,
      old_price: 850,
      rating: 4.91,
      reviews: 94,
      tag: "new",
      badge_text: "حماية UV400 🕶️",
      image: "/img/fashion/polarized-uv-sunglasses.png",
      images: JSON.stringify(["/img/fashion/polarized-uv-sunglasses.png"]),
      description:
        "نظارة شمسية عصرية بإطار أسيتات خفيف الوزن وعدسات بولارايزد تمنع انعكاس أشعة الشمس وتوفر رؤية واضحة ومريحة أثناء القيادة والنزهات.",
      overview: "عدسات Polarized UV400 · إطار أسيتات خفيف · تأتي مع جراب ومنديل تنظيف",
      specifications: JSON.stringify({
        sizes: [],
        material: "إطار أسيتات فاخر + عدسات Polarized",
        gender: "للجنسين (Unisex)",
        season: "صيفي وطوال العام",
        care: "تنظيف بمنديل المايكروفايبر المرفق",
        warranty: "استبدال واسترجاع خلال 14 يوم",
      }),
      colors: JSON.stringify([
        { color_id: "black", color_name: "أسود", hex_code: "#111827", quantity: 14 },
        { color_id: "brown", color_name: "بني", hex_code: "#6F4E37", quantity: 10 },
      ]),
      in_stock: 1,
      is_featured: 0,
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO products (
      id, name, sub, cat, category_id, subcategory, brand_id, brand,
      price, old_price, rating, reviews, tag, badge_text, image, images,
      overview, description, condition, specifications, colors, variants,
      in_stock, is_featured
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?
    )
  `);

  const colorStmt = db.prepare(`
    INSERT OR REPLACE INTO product_colors (product_id, color_id, color_name, hex_code, quantity)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const item of seedItems) {
    stmt.run(
      item.id,
      item.name,
      item.sub,
      item.cat,
      item.category_id,
      item.subcategory,
      item.brand_id,
      item.brand,
      item.price,
      item.old_price,
      item.rating,
      item.reviews,
      item.tag,
      item.badge_text,
      item.image,
      item.images,
      item.overview,
      item.description,
      "جديد",
      item.specifications,
      item.colors,
      "[]",
      item.in_stock,
      item.is_featured
    );

    try {
      const parsedColors = JSON.parse(item.colors);
      for (const col of parsedColors) {
        colorStmt.run(item.id, col.color_id, col.color_name, col.hex_code, col.quantity);
      }
    } catch {}
  }
}

// Helpers & Normalizers
export const BRAND_MAPPING: { id: string; ar: string; en: string }[] = [
  { id: "zara", ar: "زارا", en: "Zara" },
  { id: "hm", ar: "إتش آند إم", en: "H&M" },
  { id: "pullbear", ar: "بول آند بير", en: "Pull&Bear" },
  { id: "bershka", ar: "بيرشكا", en: "Bershka" },
  { id: "lcwaikiki", ar: "إل سي وايكيكي", en: "LC Waikiki" },
  { id: "defacto", ar: "ديفاكتو", en: "Defacto" },
  { id: "nike", ar: "نايك", en: "Nike" },
  { id: "adidas", ar: "أديداس", en: "Adidas" },
  { id: "polo", ar: "بولو", en: "Polo" },
  { id: "mango", ar: "مانجو", en: "Mango" },
  { id: "massimo", ar: "ماسيمو دوتي", en: "Massimo Dutti" },
  { id: "outfit-studio", ar: "أوتفيت ستوديو", en: "Outfit Studio" },
  { id: "other", ar: "أخرى", en: "Other" },
];

export function formatBrandWithEnglish(brandName: string): string {
  if (!brandName) return "";
  const trimmed = brandName.trim();
  if (trimmed.includes("(") && trimmed.includes(")")) return trimmed;
  const lower = trimmed.toLowerCase();
  for (const b of BRAND_MAPPING) {
    if (
      b.id === lower ||
      b.en.toLowerCase() === lower ||
      b.ar === trimmed ||
      b.ar.replace(/[أإآ]/g, "ا") === trimmed.replace(/[أإآ]/g, "ا")
    ) {
      return `${b.ar} (${b.en})`;
    }
  }
  return trimmed;
}

export function resolveBrandId(brandName: string): string | null {
  if (!brandName) return null;
  const lower = brandName.toLowerCase();
  for (const b of BRAND_MAPPING) {
    if (lower.includes(b.id) || lower.includes(b.en.toLowerCase()) || brandName.includes(b.ar)) {
      return b.id;
    }
  }
  return null;
}

export const CATEGORY_ID_MAP: Record<string, string> = {
  "تيشيرتات وملابس علوية": "tops",
  "T-shirts & Tops": "tops",
  "بناطيل": "pants",
  "Pants": "pants",
  "فساتين وبدل": "dresses-suits",
  "Dresses & Suits": "dresses-suits",
  "أحذية": "shoes",
  "Shoes": "shoes",
  "شنط": "bags",
  "Bags": "bags",
  "إكسسوارات": "accessories",
  "Accessories": "accessories",
};

export function resolveCategoryId(categoryName: string): string | null {
  if (!categoryName) return "tops";
  return CATEGORY_ID_MAP[categoryName] || null;
}

function formatProduct(r: any): Product | null {
  if (!r) return null;
  let images: string[] = [];
  if (Array.isArray(r.images)) {
    images = r.images;
  } else if (typeof r.images === "string") {
    try {
      images = JSON.parse(r.images);
    } catch {
      images = [];
    }
  }
  if (!Array.isArray(images) || images.length === 0) {
    images = r.image ? [r.image] : [];
  }

  let rawColors: any[] = [];
  if (Array.isArray(r.colors)) {
    rawColors = r.colors;
  } else if (typeof r.colors === "string") {
    try {
      rawColors = JSON.parse(r.colors);
    } catch {
      rawColors = [];
    }
  }

  // Normalize colors (kept optional — empty array when product has no color variants)
  const colors = rawColors.map((c: any) => {
    const id = c.color_id || c.id || "black";
    const name = c.color_name || c.name_ar || c.name || "أسود";
    const hex = c.hex_code || c.hex || "#111827";
    const quantity = c.quantity !== undefined ? Number(c.quantity) : 5;
    return {
      id,
      color_id: id,
      name,
      name_ar: name,
      color_name: name,
      hex,
      hex_code: hex,
      quantity,
    };
  });

  let variants: any[] = [];
  if (Array.isArray(r.variants)) {
    variants = r.variants;
  } else if (typeof r.variants === "string") {
    try {
      variants = JSON.parse(r.variants);
    } catch {
      variants = [];
    }
  }

  let specifications: any = {};
  if (typeof r.specifications === "object" && r.specifications !== null) {
    specifications = r.specifications;
  } else if (typeof r.specifications === "string") {
    try {
      specifications = JSON.parse(r.specifications);
    } catch {
      specifications = {};
    }
  }

  const sizes: string[] = Array.isArray(r.sizes)
    ? r.sizes
    : Array.isArray(specifications?.sizes)
    ? specifications.sizes
    : [];

  const brandFormatted = formatBrandWithEnglish(r.brand || "");
  const priceNum = Number(r.price);
  const oldPriceNum = r.old_price
    ? Number(r.old_price)
    : r.original_price
    ? Number(r.original_price)
    : null;

  const totalColorQty = colors.reduce((sum, c) => sum + (Number(c.quantity) || 0), 0);
  const qty =
    totalColorQty > 0
      ? totalColorQty
      : r.quantity !== undefined
      ? Number(r.quantity)
      : specifications?.quantity !== undefined
      ? Number(specifications.quantity)
      : 10;

  return {
    ...r,
    cat: r.cat || r.category || "تيشيرتات وملابس علوية",
    category: r.cat || r.category || "تيشيرتات وملابس علوية",
    brand: brandFormatted,
    price: priceNum,
    old_price: oldPriceNum,
    original_price: oldPriceNum,
    quantity: qty,
    rating: r.rating ? Number(r.rating) : 4.9,
    reviews: r.reviews ? Number(r.reviews) : 0,
    in_stock: r.in_stock === 1 || r.in_stock === true,
    is_featured: r.is_featured === 1 || r.is_featured === true,
    image: images[0] || r.image || "/img/placeholder.png",
    images: images.slice(0, 10),
    sizes,
    colors,
    variants,
    specifications,
  };
}

function formatOrder(r: any): Order | null {
  if (!r) return null;
  let items: any[] = [];
  if (Array.isArray(r.items)) {
    items = r.items;
  } else if (typeof r.items === "string") {
    try {
      items = JSON.parse(r.items);
    } catch {
      items = [];
    }
  }
  return {
    ...r,
    subtotal: Number(r.subtotal),
    shipping: Number(r.shipping),
    total: Number(r.total),
    items,
  };
}

// ==============================================================================
// Products API Operations
// ==============================================================================

export async function getAllProducts(): Promise<Product[]> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`SELECT * FROM products ORDER BY created_at DESC`;
    return (rows || []).map(formatProduct) as Product[];
  }

  const db = getSqliteDb();
  const rows = db.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
  return rows.map(formatProduct) as Product[];
}

export async function getProductById(id: string): Promise<Product | null> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`SELECT * FROM products WHERE id = ${id} LIMIT 1`;
    return rows && rows.length > 0 ? formatProduct(rows[0]) : null;
  }

  const db = getSqliteDb();
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  return formatProduct(row);
}

export async function createProduct(prod: any): Promise<Product | null> {
  const id = prod.id || "item-" + Date.now();

  const name = (prod.name || "").trim();
  if (!name) {
    throw new Error("اسم المنتج بالكامل مطلوب");
  }

  const price = Number(prod.price);
  if (isNaN(price) || price <= 0) {
    throw new Error("السعر يجب أن يكون أكبر من صفر.");
  }

  const rawOldPrice = prod.old_price !== undefined ? prod.old_price : prod.original_price;
  let oldPrice: number | null = null;
  if (rawOldPrice !== undefined && rawOldPrice !== null && rawOldPrice !== "") {
    oldPrice = Number(rawOldPrice);
    if (isNaN(oldPrice) || oldPrice < 0) {
      throw new Error("السعر قبل الخصم لا يمكن أن يكون رقمًا سالبًا.");
    }
    if (oldPrice <= price) {
      throw new Error("السعر قبل الخصم يجب أن يكون أكبر من سعر البيع الحالي.");
    }
  }

  const catName = prod.cat || prod.category || "تيشيرتات وملابس علوية";
  const catId = resolveCategoryId(catName);
  const brandName = formatBrandWithEnglish(prod.brand || "أوتفيت ستوديو (Outfit Studio)");
  const brandId = resolveBrandId(prod.brand || prod.brand_id || "");

  let imagesList = Array.isArray(prod.images)
    ? prod.images.filter(Boolean).slice(0, 10)
    : prod.image
    ? [prod.image]
    : [];

  if (imagesList.length === 0 && prod.image) imagesList = [prod.image];
  if (imagesList.length === 0) imagesList = ["/img/placeholder.png"];

  const mainImage = imagesList[0];
  const desc = prod.description || prod.overview || "";

  let colorsList: any[] = [];
  if (Array.isArray(prod.colors)) {
    colorsList = prod.colors;
  } else if (typeof prod.colors === "string") {
    try {
      colorsList = JSON.parse(prod.colors);
    } catch {
      colorsList = [];
    }
  }

  let variantsList: any[] = [];
  if (Array.isArray(prod.variants)) {
    variantsList = prod.variants;
  } else if (typeof prod.variants === "string") {
    try {
      variantsList = JSON.parse(prod.variants);
    } catch {
      variantsList = [];
    }
  }

  let specsObj = prod.specifications || {};
  if (typeof specsObj === "string") {
    try {
      specsObj = JSON.parse(specsObj);
    } catch {
      specsObj = {};
    }
  }

  // Persist optional sizes and standalone quantity inside specifications
  if (Array.isArray(prod.sizes)) {
    specsObj = { ...specsObj, sizes: prod.sizes };
  }
  if (prod.quantity !== undefined) {
    specsObj = { ...specsObj, quantity: Number(prod.quantity) };
  }

  const randomReviews = Math.floor(Math.random() * (150 - 20 + 1)) + 20;
  const randomRating = Math.round((4.0 + Math.random() * 0.95) * 10) / 10;

  const generatedRating = prod.rating && Number(prod.rating) > 0 ? Number(prod.rating) : randomRating;
  const generatedReviews = prod.reviews && Number(prod.reviews) > 0 ? Number(prod.reviews) : randomReviews;

  const badgeText =
    prod.badge_text !== undefined ? (prod.badge_text ? String(prod.badge_text).trim() : null) : null;

  const newProduct = {
    id,
    name,
    sub: prod.sub || prod.overview || "",
    cat: catName,
    category_id: catId,
    subcategory: prod.subcategory || "",
    brand_id: brandId,
    brand: brandName,
    price,
    old_price: oldPrice,
    rating: generatedRating,
    reviews: generatedReviews,
    tag: prod.tag || "new",
    badge_text: badgeText,
    image: mainImage,
    images: imagesList,
    description: desc,
    overview: prod.overview || desc,
    condition: "جديد",
    specifications: specsObj,
    colors: colorsList,
    variants: variantsList,
    in_stock: prod.in_stock !== undefined ? (prod.in_stock ? 1 : 0) : 1,
    is_featured: prod.is_featured ? 1 : 0,
  };

  const saveToSqlite = () => {
    const db = getSqliteDb();
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO products (
        id, name, sub, cat, category_id, subcategory, brand_id, brand,
        price, old_price, rating, reviews, tag, badge_text, image, images,
        overview, description, condition, specifications, colors, variants,
        in_stock, is_featured
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?
      )
    `);

    stmt.run(
      id,
      name,
      newProduct.sub,
      catName,
      catId || "",
      newProduct.subcategory,
      brandId || "",
      brandName,
      price,
      oldPrice,
      newProduct.rating,
      newProduct.reviews,
      newProduct.tag,
      newProduct.badge_text,
      mainImage,
      JSON.stringify(imagesList),
      newProduct.overview,
      desc,
      newProduct.condition,
      JSON.stringify(specsObj),
      JSON.stringify(colorsList),
      JSON.stringify(variantsList),
      newProduct.in_stock,
      newProduct.is_featured
    );

    const colorStmt = db.prepare(`
      INSERT OR REPLACE INTO product_colors (product_id, color_id, color_name, hex_code, quantity)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const c of colorsList) {
      if (c.color_id || c.id) {
        colorStmt.run(
          id,
          c.color_id || c.id,
          c.color_name || c.name_ar || c.name || "",
          c.hex_code || c.hex || "#111827",
          c.quantity || 0
        );
      }
    }
  };

  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`
      INSERT INTO products (
        id, name, sub, cat, category_id, subcategory, brand_id, brand,
        price, old_price, rating, reviews, tag, badge_text, image, images,
        overview, description, condition, specifications, colors, variants,
        in_stock, is_featured
      ) VALUES (
        ${id}, ${name}, ${newProduct.sub}, ${catName}, ${catId}, ${newProduct.subcategory}, ${brandId}, ${brandName},
        ${price}, ${oldPrice}, ${newProduct.rating}, ${newProduct.reviews}, ${newProduct.tag}, ${newProduct.badge_text}, ${mainImage}, ${JSON.stringify(imagesList)}::jsonb,
        ${newProduct.overview}, ${desc}, ${newProduct.condition}, ${JSON.stringify(specsObj)}::jsonb, ${JSON.stringify(colorsList)}::jsonb, ${JSON.stringify(variantsList)}::jsonb,
        ${newProduct.in_stock}, ${Boolean(newProduct.is_featured)}
      )
      RETURNING *
    `;

    if (colorsList.length > 0) {
      for (const c of colorsList) {
        const cId = c.color_id || c.id || "black";
        const cName = c.color_name || c.name_ar || c.name || "أسود";
        const cHex = c.hex_code || c.hex || "#111827";
        const cQty = Number(c.quantity || 0);
        try {
          await sql`
            INSERT INTO product_colors (product_id, color_id, color_name, hex_code, quantity)
            VALUES (${id}, ${cId}, ${cName}, ${cHex}, ${cQty})
            ON CONFLICT (product_id, color_id) DO UPDATE
            SET color_name = EXCLUDED.color_name, hex_code = EXCLUDED.hex_code, quantity = EXCLUDED.quantity
          `;
        } catch (cErr) {
          console.warn("[Neon] Could not sync product_colors:", cErr);
        }
      }
    }

    return formatProduct(rows[0]);
  }

  saveToSqlite();
  return getProductById(id);
}

export async function updateProduct(id: string, prod: any): Promise<Product | null> {
  const existing = await getProductById(id);
  if (!existing) return null;

  const name = prod.name !== undefined ? String(prod.name).trim() : existing.name;
  if (!name) {
    throw new Error("اسم المنتج بالكامل مطلوب");
  }

  let price = existing.price;
  if (prod.price !== undefined) {
    price = Number(prod.price);
    if (isNaN(price) || price <= 0) {
      throw new Error("السعر يجب أن يكون أكبر من صفر.");
    }
  }

  let oldPrice = existing.old_price ?? existing.original_price ?? null;
  const rawOldPrice = prod.old_price !== undefined ? prod.old_price : prod.original_price;
  if (rawOldPrice !== undefined) {
    if (rawOldPrice !== null && rawOldPrice !== "") {
      oldPrice = Number(rawOldPrice);
      if (isNaN(oldPrice) || oldPrice < 0) {
        throw new Error("السعر قبل الخصم لا يمكن أن يكون رقمًا سالبًا.");
      }
      if (oldPrice <= price) {
        throw new Error("السعر قبل الخصم يجب أن يكون أكبر من سعر البيع الحالي.");
      }
    } else {
      oldPrice = null;
    }
  }

  const catName = prod.cat !== undefined ? prod.cat : prod.category !== undefined ? prod.category : existing.cat;
  const catId = resolveCategoryId(catName);
  const brandName = prod.brand !== undefined ? formatBrandWithEnglish(prod.brand) : existing.brand;
  const brandId = resolveBrandId(brandName || "");

  let imagesList =
    prod.images !== undefined
      ? Array.isArray(prod.images)
        ? prod.images.filter(Boolean).slice(0, 10)
        : [prod.image].filter(Boolean)
      : existing.images || [existing.image];

  if (imagesList.length === 0) {
    imagesList = [prod.image || existing.image || "/img/placeholder.png"];
  }

  const mainImage = imagesList[0] || prod.image || existing.image;
  const desc = prod.description !== undefined ? prod.description : existing.description || "";

  let colorsList = existing.colors || [];
  if (prod.colors !== undefined) {
    if (Array.isArray(prod.colors)) {
      colorsList = prod.colors;
    } else if (typeof prod.colors === "string") {
      try {
        colorsList = JSON.parse(prod.colors);
      } catch {
        colorsList = [];
      }
    }
  }

  let variantsList = existing.variants || [];
  if (prod.variants !== undefined) {
    if (Array.isArray(prod.variants)) {
      variantsList = prod.variants;
    } else if (typeof prod.variants === "string") {
      try {
        variantsList = JSON.parse(prod.variants);
      } catch {
        variantsList = [];
      }
    }
  }

  let specsObj = prod.specifications !== undefined ? prod.specifications : existing.specifications || {};
  if (typeof specsObj === "string") {
    try {
      specsObj = JSON.parse(specsObj);
    } catch {
      specsObj = {};
    }
  }

  if (Array.isArray(prod.sizes)) {
    specsObj = { ...specsObj, sizes: prod.sizes };
  }
  if (prod.quantity !== undefined) {
    specsObj = { ...specsObj, quantity: Number(prod.quantity) };
  }

  const updateData = {
    name,
    sub: prod.sub !== undefined ? prod.sub : existing.sub,
    cat: catName,
    category_id: catId,
    subcategory: prod.subcategory !== undefined ? prod.subcategory : existing.subcategory,
    brand_id: brandId,
    brand: brandName,
    price,
    old_price: oldPrice,
    tag: prod.tag !== undefined ? prod.tag : existing.tag,
    badge_text:
      prod.badge_text !== undefined
        ? prod.badge_text
          ? String(prod.badge_text).trim()
          : null
        : existing.badge_text || null,
    image: mainImage,
    images: imagesList,
    description: desc,
    overview: prod.overview !== undefined ? prod.overview : existing.overview || desc,
    condition: "جديد",
    specifications: specsObj,
    colors: colorsList,
    variants: variantsList,
    in_stock: prod.in_stock !== undefined ? (prod.in_stock ? 1 : 0) : existing.in_stock ? 1 : 0,
    is_featured: prod.is_featured !== undefined ? (prod.is_featured ? 1 : 0) : existing.is_featured ? 1 : 0,
  };

  const updateSqlite = () => {
    const db = getSqliteDb();
    const stmt = db.prepare(`
      UPDATE products SET
        name = ?, sub = ?, cat = ?, category_id = ?, subcategory = ?, brand_id = ?, brand = ?,
        price = ?, old_price = ?, tag = ?, badge_text = ?, image = ?, images = ?,
        overview = ?, description = ?, condition = ?, specifications = ?, colors = ?, variants = ?,
        in_stock = ?, is_featured = ?
      WHERE id = ?
    `);

    stmt.run(
      name,
      updateData.sub,
      catName,
      catId || "",
      updateData.subcategory,
      brandId || "",
      brandName,
      price,
      oldPrice,
      updateData.tag,
      updateData.badge_text,
      mainImage,
      JSON.stringify(imagesList),
      updateData.overview,
      desc,
      updateData.condition,
      JSON.stringify(specsObj),
      JSON.stringify(colorsList),
      JSON.stringify(variantsList),
      updateData.in_stock,
      updateData.is_featured,
      id
    );

    db.prepare("DELETE FROM product_colors WHERE product_id = ?").run(id);
    const colorStmt = db.prepare(`
      INSERT OR REPLACE INTO product_colors (product_id, color_id, color_name, hex_code, quantity)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const c of colorsList) {
      if (c.color_id || c.id) {
        colorStmt.run(
          id,
          c.color_id || c.id,
          c.color_name || c.name_ar || c.name || "",
          c.hex_code || c.hex || "#111827",
          c.quantity || 0
        );
      }
    }
  };

  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`
      UPDATE products SET
        name = ${name},
        sub = ${updateData.sub},
        cat = ${catName},
        category_id = ${catId},
        subcategory = ${updateData.subcategory},
        brand_id = ${brandId},
        brand = ${brandName},
        price = ${price},
        old_price = ${oldPrice},
        tag = ${updateData.tag},
        badge_text = ${updateData.badge_text},
        image = ${mainImage},
        images = ${JSON.stringify(imagesList)}::jsonb,
        overview = ${updateData.overview},
        description = ${desc},
        condition = ${updateData.condition},
        specifications = ${JSON.stringify(specsObj)}::jsonb,
        colors = ${JSON.stringify(colorsList)}::jsonb,
        variants = ${JSON.stringify(variantsList)}::jsonb,
        in_stock = ${updateData.in_stock},
        is_featured = ${Boolean(updateData.is_featured)}
      WHERE id = ${id}
      RETURNING *
    `;

    try {
      await sql`DELETE FROM product_colors WHERE product_id = ${id}`;
      for (const c of colorsList) {
        const cId = c.color_id || c.id || "black";
        const cName = c.color_name || c.name_ar || c.name || "أسود";
        const cHex = c.hex_code || c.hex || "#111827";
        const cQty = Number(c.quantity || 0);
        await sql`
          INSERT INTO product_colors (product_id, color_id, color_name, hex_code, quantity)
          VALUES (${id}, ${cId}, ${cName}, ${cHex}, ${cQty})
          ON CONFLICT (product_id, color_id) DO UPDATE
          SET color_name = EXCLUDED.color_name, hex_code = EXCLUDED.hex_code, quantity = EXCLUDED.quantity
        `;
      }
    } catch (cErr) {
      console.warn("[Neon] Could not sync product_colors:", cErr);
    }

    return rows && rows.length > 0 ? formatProduct(rows[0]) : null;
  }

  updateSqlite();
  return getProductById(id);
}

export async function deleteProduct(id: string): Promise<boolean> {
  const existing = await getProductById(id);
  if (!existing) return false;

  try {
    const images = Array.isArray(existing.images) ? existing.images : existing.image ? [existing.image] : [];
    for (const imgUrl of images) {
      if (typeof imgUrl === "string" && (imgUrl.startsWith("/uploads/") || imgUrl.includes("/uploads/"))) {
        const filename = path.basename(imgUrl.split("?")[0]);
        const filePath = path.join(process.cwd(), "public", "uploads", filename);
        try {
          await fs.unlink(filePath);
        } catch {}
      }
    }
  } catch (err) {
    console.error("Error cleaning up product images on delete:", err);
  }

  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    try {
      await sql`DELETE FROM product_colors WHERE product_id = ${id}`;
      await sql`DELETE FROM product_variants WHERE product_id = ${id}`;
      await sql`UPDATE order_items SET product_id = NULL WHERE product_id = ${id}`;
    } catch {}
    const rows = await sql`DELETE FROM products WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }

  const db = getSqliteDb();
  try {
    db.prepare("DELETE FROM product_colors WHERE product_id = ?").run(id);
    db.prepare("UPDATE order_items SET product_id = NULL WHERE product_id = ?").run(id);
  } catch {}

  const stmt = db.prepare("DELETE FROM products WHERE id = ?");
  const result = stmt.run(id);
  return result.changes > 0;
}

// ==============================================================================
// Categories & Brands API Operations
// ==============================================================================

export async function getAllCategories(): Promise<Category[]> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`SELECT * FROM categories ORDER BY sort_order ASC`;
    return rows as Category[];
  }

  const db = getSqliteDb();
  return db.prepare("SELECT * FROM categories ORDER BY sort_order ASC").all() as Category[];
}

export async function createCategory(cat: {
  id: string;
  name: string;
  parent_id?: string | null;
  sort_order?: number;
}): Promise<Category> {
  const sort = cat.sort_order || 0;
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`
      INSERT INTO categories (id, name, parent_id, sort_order, is_active)
      VALUES (${cat.id}, ${cat.name}, ${cat.parent_id || null}, ${sort}, true)
      RETURNING *
    `;
    return rows[0] as Category;
  }

  const db = getSqliteDb();
  db.prepare("INSERT INTO categories (id, name, parent_id, sort_order, is_active) VALUES (?, ?, ?, ?, 1)").run(
    cat.id,
    cat.name,
    cat.parent_id || null,
    sort
  );
  return db.prepare("SELECT * FROM categories WHERE id = ?").get(cat.id) as Category;
}

export async function deleteCategory(id: string): Promise<boolean> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`DELETE FROM categories WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }

  const db = getSqliteDb();
  const res = db.prepare("DELETE FROM categories WHERE id = ?").run(id);
  return res.changes > 0;
}

export async function getAllBrands(): Promise<Brand[]> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`SELECT * FROM brands ORDER BY name ASC`;
    return rows as Brand[];
  }

  const db = getSqliteDb();
  return db.prepare("SELECT * FROM brands ORDER BY name ASC").all() as Brand[];
}

export async function createBrand(brand: {
  id: string;
  name: string;
  category_id?: string | null;
}): Promise<Brand> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`
      INSERT INTO brands (id, name, category_id)
      VALUES (${brand.id}, ${brand.name}, ${brand.category_id || null})
      RETURNING *
    `;
    return rows[0] as Brand;
  }

  const db = getSqliteDb();
  db.prepare("INSERT INTO brands (id, name, category_id) VALUES (?, ?, ?)").run(
    brand.id,
    brand.name,
    brand.category_id || null
  );
  return db.prepare("SELECT * FROM brands WHERE id = ?").get(brand.id) as Brand;
}

export async function deleteBrand(id: string): Promise<boolean> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`DELETE FROM brands WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }

  const db = getSqliteDb();
  const res = db.prepare("DELETE FROM brands WHERE id = ?").run(id);
  return res.changes > 0;
}

// ==============================================================================
// Colors & Inventory Operations
// ==============================================================================

export async function getAllColors(): Promise<PredefinedColor[]> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`SELECT * FROM colors ORDER BY name ASC`;
    return rows.length > 0 ? (rows as PredefinedColor[]) : PREDEFINED_COLORS;
  }

  const db = getSqliteDb();
  const rows = db.prepare("SELECT * FROM colors ORDER BY name ASC").all() as PredefinedColor[];
  return rows.length > 0 ? rows : PREDEFINED_COLORS;
}

export async function updateColorQuantity(productId: string, colorId: string, quantity: number): Promise<boolean> {
  const prod = await getProductById(productId);
  if (!prod) return false;

  const updatedColors = (prod.colors || []).map((c) => {
    if (c.color_id === colorId) {
      return { ...c, quantity };
    }
    return c;
  });

  await updateProduct(productId, { colors: updatedColors });
  return true;
}

// ==============================================================================
// Orders Operations
// ==============================================================================

export async function createOrder(data: any): Promise<Order | null> {
  const year = new Date().getFullYear();
  const randNum = Math.floor(10000 + Math.random() * 90000);
  const orderRef = `OUT-${year}-${randNum}`;

  let itemsList = [];
  if (Array.isArray(data.items)) {
    itemsList = data.items;
  } else if (typeof data.items === "string") {
    try {
      itemsList = JSON.parse(data.items);
    } catch {
      itemsList = [];
    }
  }

  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`
      INSERT INTO orders (
        order_ref, customer_name, customer_phone, governorate, address,
        payment_method, items, subtotal, shipping, total, status
      ) VALUES (
        ${orderRef}, ${data.customer_name}, ${data.customer_phone}, ${data.governorate}, ${data.address},
        ${data.payment_method || "cod"}, ${JSON.stringify(itemsList)}::jsonb, ${Number(data.subtotal)}, ${Number(data.shipping)}, ${Number(data.total)}, ${"قيد المراجعة"}
      )
      RETURNING *
    `;
    return rows && rows.length > 0 ? formatOrder(rows[0]) : null;
  }

  const db = getSqliteDb();
  const stmt = db.prepare(`
    INSERT INTO orders (
      order_ref, customer_name, customer_phone, governorate, address,
      payment_method, items, subtotal, shipping, total, status
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);

  stmt.run(
    orderRef,
    data.customer_name,
    data.customer_phone,
    data.governorate,
    data.address,
    data.payment_method || "cod",
    JSON.stringify(itemsList),
    Number(data.subtotal),
    Number(data.shipping),
    Number(data.total),
    "قيد المراجعة"
  );

  return getOrderByRef(orderRef);
}

export async function getAllOrders(): Promise<Order[]> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
    return (rows || []).map(formatOrder) as Order[];
  }

  const db = getSqliteDb();
  const rows = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
  return rows.map(formatOrder) as Order[];
}

export async function getOrderByRef(orderRef: string): Promise<Order | null> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`SELECT * FROM orders WHERE order_ref = ${orderRef} LIMIT 1`;
    return rows && rows.length > 0 ? formatOrder(rows[0]) : null;
  }

  const db = getSqliteDb();
  const row = db.prepare("SELECT * FROM orders WHERE order_ref = ?").get(orderRef);
  return formatOrder(row);
}

export async function updateOrderStatus(orderRef: string, status: string): Promise<boolean> {
  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`UPDATE orders SET status = ${status} WHERE order_ref = ${orderRef} RETURNING order_ref`;
    return rows.length > 0;
  }

  const db = getSqliteDb();
  const stmt = db.prepare("UPDATE orders SET status = ? WHERE order_ref = ?");
  const res = stmt.run(status, orderRef);
  return res.changes > 0;
}

// ==============================================================================
// Admin Auth
// ==============================================================================

export async function verifyAdmin(username: string, password: string): Promise<boolean> {
  const adminPassword = await getEnvVar("ADMIN_PASSWORD");
  const adminUsername = (await getEnvVar("ADMIN_USERNAME")) || "admin";

  if (adminPassword && password === adminPassword && username === adminUsername) {
    return true;
  }

  if (await isNeonConfigured()) {
    const sql = await getNeonSql();
    const rows = await sql`SELECT * FROM admins WHERE username = ${username} LIMIT 1`;
    if (!rows || rows.length === 0) return false;
    const row = rows[0] as any;
    if (row.password_hash === password) return true;
    try {
      return bcrypt.compareSync(password, row.password_hash);
    } catch {
      return false;
    }
  }

  const db = getSqliteDb();
  const row = db.prepare("SELECT * FROM admins WHERE username = ?").get(username) as any;
  if (!row) return false;
  if (row.password_hash === password) return true;
  try {
    return bcrypt.compareSync(password, row.password_hash);
  } catch {
    return false;
  }
}

// ==============================================================================
// Store Settings
// ==============================================================================

let memorySettings: StoreSettings = { ...DEFAULT_STORE_SETTINGS };

export async function getStoreSettings(): Promise<StoreSettings> {
  if (await isNeonConfigured()) {
    try {
      const sql = await getNeonSql();
      const rows = await sql`SELECT settings FROM store_settings WHERE id = 'default' LIMIT 1`;
      if (rows && rows.length > 0 && rows[0].settings) {
        const parsed = typeof rows[0].settings === "string" ? JSON.parse(rows[0].settings) : rows[0].settings;
        memorySettings = {
          ...DEFAULT_STORE_SETTINGS,
          ...parsed,
          shipping_cities:
            Array.isArray(parsed.shipping_cities) && parsed.shipping_cities.length > 0
              ? parsed.shipping_cities
              : parsed.shipping_cities ?? DEFAULT_STORE_SETTINGS.shipping_cities,
          hero_slides:
            Array.isArray(parsed.hero_slides) && parsed.hero_slides.length > 0
              ? parsed.hero_slides
              : parsed.hero_slides ?? DEFAULT_STORE_SETTINGS.hero_slides,
          phone_countries:
            Array.isArray(parsed.phone_countries) && parsed.phone_countries.length > 0
              ? parsed.phone_countries
              : parsed.phone_countries ?? DEFAULT_STORE_SETTINGS.phone_countries,
        };
        return memorySettings;
      } else {
        await sql`
          INSERT INTO store_settings (id, settings, updated_at)
          VALUES ('default', ${JSON.stringify(DEFAULT_STORE_SETTINGS)}::jsonb, NOW())
          ON CONFLICT (id) DO NOTHING
        `;
        return { ...DEFAULT_STORE_SETTINGS };
      }
    } catch (e) {
      console.error("[Neon getStoreSettings Error]:", e);
    }
  }

  try {
    const db = getSqliteDb();
    const row = db.prepare("SELECT settings FROM store_settings WHERE id = 'default'").get() as any;
    if (row && row.settings) {
      const parsed = typeof row.settings === "string" ? JSON.parse(row.settings) : row.settings;
      memorySettings = {
        ...DEFAULT_STORE_SETTINGS,
        ...parsed,
        shipping_cities: parsed.shipping_cities || DEFAULT_STORE_SETTINGS.shipping_cities,
        hero_slides: parsed.hero_slides || DEFAULT_STORE_SETTINGS.hero_slides,
        phone_countries:
          Array.isArray(parsed.phone_countries) && parsed.phone_countries.length > 0
            ? parsed.phone_countries
            : DEFAULT_STORE_SETTINGS.phone_countries,
      };
      return memorySettings;
    }
  } catch (e) {
    console.error("[SQLite getStoreSettings Error]:", e);
  }

  return memorySettings;
}

export async function updateStoreSettings(newSettings: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getStoreSettings();
  const merged: StoreSettings = {
    ...current,
    ...newSettings,
    updated_at: new Date().toISOString(),
  };
  memorySettings = merged;

  if (await isNeonConfigured()) {
    try {
      const sql = await getNeonSql();
      await sql`
        INSERT INTO store_settings (id, settings, updated_at)
        VALUES ('default', ${JSON.stringify(merged)}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE SET settings = EXCLUDED.settings, updated_at = NOW()
      `;
      return merged;
    } catch (e) {
      console.error("[Neon updateStoreSettings Error]:", e);
    }
  }

  try {
    const db = getSqliteDb();
    const stmt = db.prepare(`
      INSERT INTO store_settings (id, settings, updated_at)
      VALUES ('default', ?, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET settings = excluded.settings, updated_at = datetime('now')
    `);
    stmt.run(JSON.stringify(merged));
    return merged;
  } catch (e) {
    console.error("[SQLite updateStoreSettings Error]:", e);
  }

  return merged;
}
