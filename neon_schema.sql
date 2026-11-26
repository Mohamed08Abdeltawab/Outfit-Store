-- ==============================================================================
-- Outfit Store - Fashion & Clothing E-Commerce Complete Schema & Initial Data
-- ==============================================================================

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  parent_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  image TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Brands Table
CREATE TABLE IF NOT EXISTS brands (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Colors Table
CREATE TABLE IF NOT EXISTS colors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  hex_code TEXT NOT NULL
);

-- 4. Products Table
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sub TEXT DEFAULT '',
  cat TEXT NOT NULL,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  subcategory TEXT DEFAULT '',
  brand_id TEXT REFERENCES brands(id) ON DELETE SET NULL,
  brand TEXT DEFAULT '',
  price NUMERIC NOT NULL CHECK (price > 0),
  old_price NUMERIC CHECK (old_price IS NULL OR old_price >= price),
  rating NUMERIC DEFAULT 4.9,
  reviews INTEGER DEFAULT 85,
  tag TEXT DEFAULT 'new',
  badge_text TEXT DEFAULT 'جديد',
  image TEXT NOT NULL,
  images JSONB DEFAULT '[]'::jsonb,
  overview TEXT DEFAULT '',
  description TEXT DEFAULT '',
  condition TEXT DEFAULT 'جديد',
  specifications JSONB DEFAULT '{}'::jsonb,
  colors JSONB DEFAULT '[]'::jsonb,
  variants JSONB DEFAULT '[]'::jsonb,
  in_stock INTEGER DEFAULT 1,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Product Colors Inventory Table
CREATE TABLE IF NOT EXISTS product_colors (
  id BIGSERIAL PRIMARY KEY,
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
  color_id TEXT REFERENCES colors(id) ON DELETE CASCADE,
  color_name TEXT NOT NULL,
  hex_code TEXT NOT NULL,
  quantity INTEGER DEFAULT 0,
  UNIQUE(product_id, color_id)
);

-- 6. Product Variants Table (Size & Color combinations)
CREATE TABLE IF NOT EXISTS product_variants (
  id BIGSERIAL PRIMARY KEY,
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
  size TEXT DEFAULT '',
  color_id TEXT REFERENCES colors(id) ON DELETE SET NULL,
  price NUMERIC NOT NULL,
  quantity INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY,
  order_ref TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  governorate TEXT NOT NULL,
  address TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'cod',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC NOT NULL,
  shipping NUMERIC NOT NULL,
  total NUMERIC NOT NULL,
  status TEXT DEFAULT 'قيد المراجعة',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  variant_id BIGINT REFERENCES product_variants(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  variant_name TEXT DEFAULT '',
  color_name TEXT DEFAULT '',
  size TEXT DEFAULT '',
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC NOT NULL,
  total_price NUMERIC NOT NULL
);

-- 9. Admin Users Table
CREATE TABLE IF NOT EXISTS admins (
  id BIGSERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Default admin user (admin / admin)
INSERT INTO admins (username, password_hash)
VALUES ('admin', '$2b$10$rzmW8Z9S9SZzkc6vpTKcJeLdoghftshEu.TvIa7yaWxR8nOslVHzK')
ON CONFLICT (username) DO UPDATE
SET password_hash = '$2b$10$rzmW8Z9S9SZzkc6vpTKcJeLdoghftshEu.TvIa7yaWxR8nOslVHzK';

-- 10. Store Settings Table
CREATE TABLE IF NOT EXISTS store_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Colors Seed
INSERT INTO colors (id, name, hex_code) VALUES
('black', 'أسود', '#111827'),
('white', 'أبيض', '#FFFFFF'),
('beige', 'بيج', '#D6C7B2'),
('camel', 'جملي', '#C19A6B'),
('navy', 'كحلي', '#1E3A5F'),
('gray', 'رمادي', '#6B7280'),
('brown', 'بني', '#6F4E37'),
('olive', 'زيتوني', '#556B2F'),
('burgundy', 'نبيتي', '#7F1D1D'),
('blue', 'أزرق دنيم', '#2563EB'),
('sky', 'سماوي', '#60A5FA'),
('green', 'أخضر', '#10B981'),
('pink', 'وردي', '#EC4899'),
('red', 'أحمر', '#DC2626'),
('gold', 'ذهبي', '#D4AF37'),
('silver', 'فضي', '#D1D5DB')
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name, hex_code = EXCLUDED.hex_code;

-- 12. Categories Seed (6 Main Fashion Categories)
INSERT INTO categories (id, name, parent_id, sort_order) VALUES
('tops', 'تيشيرتات وملابس علوية', NULL, 1),
('pants', 'بناطيل', NULL, 2),
('dresses-suits', 'فساتين وبدل', NULL, 3),
('shoes', 'أحذية', NULL, 4),
('bags', 'شنط', NULL, 5),
('accessories', 'إكسسوارات', NULL, 6)
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name, sort_order = EXCLUDED.sort_order;

-- 13. Brands Seed
INSERT INTO brands (id, name, category_id) VALUES
('zara', 'زارا (Zara)', 'tops'),
('hm', 'إتش آند إم (H&M)', 'tops'),
('pullbear', 'بول آند بير (Pull&Bear)', 'pants'),
('bershka', 'بيرشكا (Bershka)', 'tops'),
('lcwaikiki', 'إل سي وايكيكي (LC Waikiki)', 'pants'),
('defacto', 'ديفاكتو (Defacto)', 'dresses-suits'),
('nike', 'نايك (Nike)', 'shoes'),
('adidas', 'أديداس (Adidas)', 'shoes'),
('polo', 'بولو (Polo)', 'tops'),
('mango', 'مانجو (Mango)', 'bags'),
('massimo', 'ماسيمو دوتي (Massimo Dutti)', 'dresses-suits'),
('outfit-studio', 'أوتفيت ستوديو (Outfit Studio)', 'accessories')
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name, category_id = EXCLUDED.category_id;

-- 14. Initial Fashion Products Seed
INSERT INTO products (
  id, name, sub, cat, category_id, subcategory, brand_id, brand,
  price, old_price, rating, reviews, tag, badge_text, image, images,
  overview, description, condition, specifications, colors, in_stock, is_featured
) VALUES
(
  'oversized-cotton-tee',
  'تيشيرت أوفر سايز قطن مصري 100%',
  'قصة أوفر سايز عصرية · خامة قطن ثقيل مريح وجيد التهوية',
  'تيشيرتات وملابس علوية', 'tops', 'Oversized T-shirts', 'pullbear', 'بول آند بير (Pull&Bear)',
  490, 650, 4.95, 184, 'best', 'الأكثر طلباً 🔥',
  '/img/fashion/oversized-cotton-tee.png', '["/img/fashion/oversized-cotton-tee.png"]'::jsonb,
  'قطن مصري ممشط 240 جرام · قصة Oversized مريحة · ثبات لون عالي مع الغسيل',
  'تيشيرت أوفر سايز مصنوع من القطن المصري الفاخر بوزن 240 جرام ليمنحك مظهراً متماسكاً ومريحاً طوال اليوم. مناسب للإطلالات اليومية الكاجوال وتنسيقه مع الجينز أو الجوجرز.',
  'جديد',
  '{"sizes": ["XS", "S", "M", "L", "XL", "XXL"], "material": "قطن مصري 100%", "fit": "Oversized Fit", "gender": "للجنسين (Unisex)", "season": "ربيع وصيف", "care": "غسيل آلي بماء بارد 30°"}'::jsonb,
  '[{"color_id": "black", "color_name": "أسود", "hex_code": "#111827", "quantity": 18}, {"color_id": "white", "color_name": "أبيض", "hex_code": "#FFFFFF", "quantity": 15}, {"color_id": "beige", "color_name": "بيج", "hex_code": "#D6C7B2", "quantity": 12}]'::jsonb,
  1, true
),
(
  'slim-fit-selvedge-jeans',
  'بنطلون جينز سليم فيت مطاطي (Slim Fit Jeans)',
  'دنيم مرن ومريح للحركة اليومية · تقفيل متين وخياطة احترافية',
  'بناطيل', 'pants', 'Jeans', 'zara', 'زارا (Zara)',
  950, 1200, 4.91, 142, 'best', 'الأكثر مبيعاً 💯',
  '/img/fashion/slim-fit-selvedge-jeans.png', '["/img/fashion/slim-fit-selvedge-jeans.png"]'::jsonb,
  'دنيم قطني مع نسبة إيلاستين لمرونة فائقة · قصة Slim Fit عصرية · 5 جيوب كلاسيكية',
  'بنطلون جينز بتصميم سليم فيت أنيق يناسب العمل والخروجات اليومية، مصنوع من خامة دنيم عالية الجودة لا تتمدد بشكل مبالغ فيه وتحافظ على شكلها.',
  'جديد',
  '{"sizes": ["S", "M", "L", "XL", "XXL"], "material": "98% قطن دنيم + 2% إيلاستين", "fit": "Slim Fit", "gender": "رجالي", "season": "طوال العام", "care": "غسيل مقلوب بماء بارد"}'::jsonb,
  '[{"color_id": "blue", "color_name": "أزرق دنيم", "hex_code": "#2563EB", "quantity": 14}, {"color_id": "black", "color_name": "أسود", "hex_code": "#111827", "quantity": 10}]'::jsonb,
  1, true
),
(
  'summer-linen-midi-dress',
  'فستان ميدي كتان صيفي أنيق (Linen Midi Dress)',
  'تصميم انسيابي مريح · خامة كتان طبيعية باردة لإطلالة صيفية راقية',
  'فساتين وبدل', 'dresses-suits', 'Casual Dresses', 'mango', 'مانجو (Mango)',
  1450, 1790, 4.94, 118, 'new', 'تشكيلة الصيف ✨',
  '/img/fashion/summer-linen-midi-dress.png', '["/img/fashion/summer-linen-midi-dress.png"]'::jsonb,
  'كتان طبيعي 100% · قصة ميدي مع حزام خصر قابل للتعديل · مبطن بالكامل',
  'فستان صيفي ناعم بطول ميدي وتصميم عملي يناسب الخروجات النهارية والمناسبات الكاجوال، بخامة كتان طبيعي تسمح بمرور الهواء وتمنحك راحة وأناقة.',
  'جديد',
  '{"sizes": ["XS", "S", "M", "L", "XL"], "material": "كتان طبيعي مخلوط بالقطن", "fit": "Regular Fit", "gender": "حريمي", "season": "صيفي", "care": "غسيل لطيف وكي بالبخار"}'::jsonb,
  '[{"color_id": "beige", "color_name": "بيج", "hex_code": "#D6C7B2", "quantity": 9}, {"color_id": "sky", "color_name": "سماوي", "hex_code": "#60A5FA", "quantity": 7}]'::jsonb,
  1, true
),
(
  'urban-leather-sneakers',
  'سنيكرز جلد أبيض كلاسيك (Urban White Sneakers)',
  'نعل طبي خفيف ومرن · تصميم مينيمال يناسب جميع الإطلالات الكاجوال',
  'أحذية', 'shoes', 'Sneakers', 'nike', 'نايك (Nike)',
  1490, 1800, 4.96, 210, 'best', 'الأعلى تقييماً ⭐',
  '/img/fashion/urban-leather-sneakers.png', '["/img/fashion/urban-leather-sneakers.png"]'::jsonb,
  'جلد طبيعي معالج · نعل مبطن مريح للمشي الطويل · مقاوم للانزلاق',
  'حذاء رياضي يومي بتصميم نظيف وعصري يجمع بين الراحة الفائقة وسهولة التنسيق مع البناطيل الجينز والتشينو والفساتين الكاجوال.',
  'جديد',
  '{"sizes": ["39", "40", "41", "42", "43", "44", "45"], "material": "جلد طبيعي + نعل مطاطي مرن", "gender": "للجنسين (Unisex)", "season": "طوال العام", "care": "تنظيف بقطعة قماش مبللة"}'::jsonb,
  '[{"color_id": "white", "color_name": "أبيض", "hex_code": "#FFFFFF", "quantity": 16}, {"color_id": "black", "color_name": "أسود", "hex_code": "#111827", "quantity": 10}]'::jsonb,
  1, true
),
(
  'structured-leather-handbag',
  'شنطة يد جلد كلاسيكية فاخرة (Structured Handbag)',
  'تصميم عملي أنيق مع حزام كتف قابل للإزالة · جيوب تنظيم داخلية',
  'شنط', 'bags', 'Handbags', 'mango', 'مانجو (Mango)',
  1390, 1690, 4.92, 95, 'best', 'الأكثر طلباً',
  '/img/fashion/structured-leather-handbag.png', '["/img/fashion/structured-leather-handbag.png"]'::jsonb,
  'جلد نباتي فاخر مقاوم للخدش · إكسسوارات معدنية ذهبية · مناسبة للعمل والمناسبات',
  'شنطة يد بتصميم هندسي راقٍ توفر مساحة منظمة لمستلزماتك اليومية مع مقبض يد مريح وحزام كروس قابل للتعديل.',
  'جديد',
  '{"material": "جلد نباتي فاخر (PU Premium)", "gender": "حريمي", "dimensions": "30 × 22 × 12 سم", "season": "طوال العام", "care": "تنظيف جاف بقطعة ناعمة"}'::jsonb,
  '[{"color_id": "black", "color_name": "أسود", "hex_code": "#111827", "quantity": 8}, {"color_id": "camel", "color_name": "جملي", "hex_code": "#C19A6B", "quantity": 6}, {"color_id": "burgundy", "color_name": "نبيتي", "hex_code": "#7F1D1D", "quantity": 5}]'::jsonb,
  1, true
),
(
  'minimalist-analog-watch',
  'ساعة يد كلاسيك ستانلس ستيل (Minimalist Watch)',
  'مينا أنيقة مقاومة للماء · حركة كوارتز دقيقة وسوار معدني متين',
  'إكسسوارات', 'accessories', 'Watches', 'outfit-studio', 'أوتفيت ستوديو (Outfit Studio)',
  1750, 2150, 4.93, 76, 'sale', 'خصم مميز 💥',
  '/img/fashion/minimalist-analog-watch.png', '["/img/fashion/minimalist-analog-watch.png"]'::jsonb,
  'ستانلس ستيل مقاوم للصدأ · زجاج مقاوم للخدش · مقاومة ماء 3ATM',
  'ساعة يد عصرية بتفاصيل بسيطة وفخمة تكمل إطلالتك الرسمية والكاجوال، تأتي في علبة هدايا أنيقة.',
  'جديد',
  '{"material": "ستانلس ستيل 316L", "gender": "للجنسين (Unisex)", "dimensions": "قطر المينا 40 ملم", "season": "طوال العام", "warranty": "ضمان سنة على الماكينة"}'::jsonb,
  '[{"color_id": "silver", "color_name": "فضي", "hex_code": "#D1D5DB", "quantity": 7}, {"color_id": "gold", "color_name": "ذهبي", "hex_code": "#D4AF37", "quantity": 5}]'::jsonb,
  1, false
)
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  sub = EXCLUDED.sub,
  cat = EXCLUDED.cat,
  category_id = EXCLUDED.category_id,
  brand = EXCLUDED.brand,
  brand_id = EXCLUDED.brand_id,
  price = EXCLUDED.price,
  old_price = EXCLUDED.old_price,
  specifications = EXCLUDED.specifications,
  colors = EXCLUDED.colors;
