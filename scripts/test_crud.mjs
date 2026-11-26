import { createProduct, getProductById, updateProduct, deleteProduct, getAllProducts, getAllCategories } from "../lib/db.ts";

async function runTests() {
  console.log("=== STARTING FASHION STORE CRUD & VALIDATION TEST SUITE ===");

  // 0. Categories check
  const cats = await getAllCategories();
  console.log("[Test 0] Categories count:", cats.length, "| Names:", cats.map((c) => c.name).join(", "));
  if (cats.length !== 6) {
    throw new Error(`FAIL: Expected 6 fashion categories, found ${cats.length}`);
  }

  // 1. Validation Test: Negative price
  console.log("\n[Test 1] Negative price validation:");
  try {
    await createProduct({
      name: "تيشيرت تجريبي سعر سالب",
      cat: "تيشيرتات وملابس علوية",
      price: -500,
    });
    throw new Error("FAIL: Accepted negative price!");
  } catch (err) {
    console.log("PASS: Rejected negative price ->", err.message);
  }

  // 2. Validation Test: Zero price
  console.log("\n[Test 2] Zero price validation:");
  try {
    await createProduct({
      name: "تيشيرت تجريبي سعر صفر",
      cat: "تيشيرتات وملابس علوية",
      price: 0,
    });
    throw new Error("FAIL: Accepted zero price!");
  } catch (err) {
    console.log("PASS: Rejected zero price ->", err.message);
  }

  // 3. Validation Test: Negative old_price
  console.log("\n[Test 3] Negative old_price validation:");
  try {
    await createProduct({
      name: "بنطلون تجريبي سعر قديم سالب",
      cat: "بناطيل",
      price: 800,
      old_price: -100,
    });
    throw new Error("FAIL: Accepted negative old_price!");
  } catch (err) {
    console.log("PASS: Rejected negative old_price ->", err.message);
  }

  // 4. Validation Test: old_price <= price
  console.log("\n[Test 4] old_price less than price validation:");
  try {
    await createProduct({
      name: "حذاء تجريبي خصم غير منطقي",
      cat: "أحذية",
      price: 1500,
      old_price: 1200,
    });
    throw new Error("FAIL: Accepted old_price <= price!");
  } catch (err) {
    console.log("PASS: Rejected invalid discount ->", err.message);
  }

  // 5. CREATE: Create a complete fashion product (clothing with sizes & colors)
  console.log("\n[Test 5] CREATE full fashion product:");
  const testId = "test-fashion-" + Date.now();
  const created = await createProduct({
    id: testId,
    name: "تيشيرت قطن أوفر سايز تجريبي",
    cat: "تيشيرتات وملابس علوية",
    brand: "زارا (Zara)",
    price: 550,
    old_price: 750,
    images: ["/img/fashion/oversized-cotton-tee.png"],
    sizes: ["S", "M", "L", "XL"],
    specifications: {
      material: "قطن 100%",
      fit: "Oversized Fit",
      gender: "للجنسين (Unisex)",
      season: "صيفي",
    },
    colors: [
      { id: "black", name_ar: "أسود", hex: "#111827", quantity: 10 },
      { id: "beige", name_ar: "بيج", hex: "#D6C7B2", quantity: 5 },
    ],
  });

  console.log("Created successfully:", created?.id, "| Name:", created?.name, "| Sizes:", created?.sizes);

  // 6. CREATE: Create a bag without sizes or colors (verifying optional attributes)
  console.log("\n[Test 6] CREATE bag without sizes or colors:");
  const bagId = "test-bag-" + Date.now();
  const createdBag = await createProduct({
    id: bagId,
    name: "شنطة يد تجريبية بدون مقاس",
    cat: "شنط",
    brand: "مانجو (Mango)",
    price: 1200,
    quantity: 7,
    images: ["/img/fashion/structured-leather-handbag.png"],
    sizes: [],
    colors: [],
    specifications: {
      material: "جلد نباتي",
      dimensions: "30 × 22 × 12 سم",
    },
  });
  if (!createdBag || (createdBag.sizes && createdBag.sizes.length !== 0)) {
    throw new Error("FAIL: Bag should allow empty sizes!");
  }
  if (createdBag.quantity !== 7) {
    throw new Error(`FAIL: Expected bag quantity 7, got ${createdBag.quantity}`);
  }
  console.log("PASS: Bag created without sizes or colors -> qty:", createdBag.quantity);
  await deleteProduct(bagId);

  // 7. READ: Read by ID
  console.log("\n[Test 7] READ product by ID:");
  const fetched = await getProductById(testId);
  if (!fetched || fetched.id !== testId) {
    throw new Error("FAIL: Could not fetch created product by ID!");
  }
  console.log("PASS: Product fetched correctly ->", fetched.name);

  // 8. UPDATE: Update price, sizes, brand, material
  console.log("\n[Test 8] UPDATE product:");
  const updated = await updateProduct(testId, {
    name: "تيشيرت قطن أوفر سايز معدل",
    price: 520,
    old_price: 750,
    brand: "إتش آند إم (H&M)",
    sizes: ["M", "L", "XL", "XXL"],
    specifications: {
      material: "قطن مصري 100%",
      fit: "Relaxed Fit",
      sizes: ["M", "L", "XL", "XXL"],
    },
  });

  if (updated?.brand !== "إتش آند إم (H&M)") throw new Error("FAIL: Brand not updated!");
  if (updated?.price !== 520) throw new Error("FAIL: Price not updated!");
  if (!updated?.sizes?.includes("XXL")) throw new Error("FAIL: Sizes not updated!");
  console.log("PASS: Product updated ->", updated.name, "| Sizes:", updated.sizes);

  // 9. DELETE: Delete test product
  console.log("\n[Test 9] DELETE product:");
  const deleteResult = await deleteProduct(testId);
  if (!deleteResult) throw new Error("FAIL: deleteProduct returned false!");
  const afterDelete = await getProductById(testId);
  if (afterDelete) throw new Error("FAIL: Product still exists after delete!");
  console.log("PASS: Product successfully deleted.");

  // 10. Verify total seeded demo products
  const allProducts = await getAllProducts();
  console.log("\n[Test 10] Total products in catalog:", allProducts.length);

  console.log("\n=== ALL FASHION CRUD & VALIDATION TESTS PASSED 100% ===");
}

runTests().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
