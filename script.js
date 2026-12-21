"use strict";

// ========== 1. بيانات المنتجات: عدّل الأسماء والتصنيفات من هنا ==========
// الصور توضيحية من غلاف الشركة. لا توجد أسعار أو شهادات حماية مفترضة.
const products = [
  { id: 1, name: "زي الطاهي", category: "مطاعم", photo: "chef", description: "جاكيت طاهٍ مع إمكانية اختيار اللون وإضافة شعار المطعم." },
  { id: 2, name: "مريول المطبخ والخدمة", category: "مطاعم", photo: "kitchen", description: "مريول مهني بتصميم قابل للتخصيص للمطبخ وطاقم الخدمة." },
  { id: 3, name: "الزي الطبي", category: "مشافي", photo: "medical", description: "ألبسة طبية للأطباء وطاقم التمريض حسب المقاسات المطلوبة." },
  { id: 4, name: "ألبسة الفنادق والاستقبال", category: "فنادق", photo: "hotel", description: "خيارات أزياء لموظفي الاستقبال والخدمة في الفنادق." },
  { id: 5, name: "ألبسة المعامل والشركات", category: "معامل وشركات", photo: "worker", description: "أزياء مهنية للعمال وفرق التشغيل حسب احتياج المؤسسة." },
  { id: 6, name: "خوذ وألبسة السلامة", category: "أمن وسلامة", photo: "worker", description: "استفسر عن معدات وألبسة السلامة المطلوبة ومواصفاتها." },
  { id: 7, name: "شراشف الطاولات", category: "بياضات", photo: "fabric", description: "تفصيل شراشف وبياضات للطاولات حسب المقاسات والألوان." },
  { id: 8, name: "بياضات وشراشف الأسرة", category: "بياضات", photo: "fabric", description: "شراشف أسرة وبياضات للمشافي والفنادق وفق الطلب." },
  { id: 9, name: "ألبسة رجال الإطفاء", category: "إطفاء", photo: "detail", description: "اطلب استفسارًا عن ألبسة الإطفاء ومعايير الحماية المطلوبة." },
  { id: 10, name: "التطريز والطباعة", category: "خدمات خاصة", photo: "tailor", description: "إضافة شعار المؤسسة والاسم على الألبسة المهنية." },
  { id: 11, name: "تصميم موديل حسب الطلب", category: "خدمات خاصة", photo: "detail", description: "تفصيل موديل خاص حسب الصورة أو التصميم الذي تختاره." }
];
const categories = ["الكل", "مطاعم", "فنادق", "مشافي", "معامل وشركات", "أمن وسلامة", "بياضات", "إطفاء", "خدمات خاصة"];
const companyPhone = "963956600826"; // رقم واتساب، دون + أو 00.
const sizes = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "مقاس خاص", "حسب الطلب"];
const colors = ["أبيض", "أسود", "أزرق داكن", "أزرق فاتح", "رمادي", "أخضر", "حسب الطلب"];
const cartKey = "alfajr-uniform-cart-v1";

// ========== 2. متغيرات الصفحة ومساعدات بسيطة ==========
const get = id => document.getElementById(id);
let category = "الكل";
let accountName = "";
let toastTimer;
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter(item => products.some(p => p.id === item.id) &&
      sizes.includes(item.size) && colors.includes(item.color) &&
      Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 100000);
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch (error) { /* السلة تستمر في الذاكرة */ }
  get("cartCount").textContent = cart.reduce((total, item) => total + item.quantity, 0).toLocaleString("ar");
}

function notify(message) {
  get("toast").textContent = message;
  get("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => get("toast").classList.remove("show"), 3000);
}

function openWhatsApp(message) {
  // تجهيز رسالة فقط. المستخدم هو من يقرر إرسالها.
  window.open("https://wa.me/" + companyPhone + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
}

// ========== 3. عرض المنتجات، البحث والتصنيف ==========
function drawCategories() {
  const box = get("categories");
  box.replaceChildren();
  categories.forEach(name => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.className = "category" + (category === name ? " active" : "");
    button.setAttribute("aria-pressed", String(category === name));
    button.addEventListener("click", () => {
      category = name;
      drawCategories();
      drawProducts();
    });
    box.append(button);
  });
}

function drawProducts() {
  const search = get("search").value.trim().toLowerCase();
  let filtered = products.filter(product =>
    (category === "الكل" || product.category === category) &&
    (product.name + " " + product.category + " " + product.description).toLowerCase().includes(search)
  );
  if (get("sort").value === "name") filtered.sort((a, b) => a.name.localeCompare(b.name, "ar"));
  get("results").textContent = "عرض " + filtered.length + " منتج / خدمة";
  const grid = get("productGrid");
  grid.replaceChildren();
  if (!filtered.length) {
    grid.innerHTML = '<div class="empty">لا توجد نتائج مطابقة. جرّب كلمة أخرى أو اختر تصنيف الكل.</div>';
    return;
  }
  filtered.forEach(product => {
    const article = document.createElement("article");
    article.className = "product-card";
    // البيانات من مصفوفة المنتجات الثابتة، وليست من إدخال المستخدم.
    article.innerHTML = `
      <div class="product-photo photo-${product.photo}" role="img" aria-label="صورة توضيحية من غلاف الشركة"></div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-bottom"><strong>حسب الطلب</strong><button class="gold" type="button">اختر المنتج</button></div>
      </div>`;
    article.querySelector("button").addEventListener("click", () => showProduct(product));
    grid.append(article);
  });
}

get("search").addEventListener("input", drawProducts);
get("sort").addEventListener("change", drawProducts);

// ========== 4. تفاصيل المنتج والإضافة للسلة ==========
function showProduct(product) {
  get("productTitle").textContent = product.name;
  get("productContent").innerHTML = `
    <form class="dialog-product" id="productForm">
      <div class="product-photo photo-${product.photo}" role="img" aria-label="صورة توضيحية من غلاف الشركة"></div>
      <p>${product.description} — السعر عند طلب عرض السعر.</p>
      <div class="fields">
        <label for="productSize">المقاس<select id="productSize">${sizes.map(s => "<option>" + s + "</option>").join("")}</select></label>
        <label for="productColor">اللون<select id="productColor">${colors.map(c => "<option>" + c + "</option>").join("")}</select></label>
        <label for="productQuantity">الكمية<input id="productQuantity" type="number" min="1" max="100000" value="1" required></label>
        <label class="check"><input id="productLogo" type="checkbox"> مع شعار المؤسسة</label>
      </div>
      <button class="gold wide" type="submit">أضف إلى سلة طلبات عرض السعر</button>
    </form>`;
  get("productForm").addEventListener("submit", event => {
    event.preventDefault();
    addToCart({
      id: product.id,
      size: get("productSize").value,
      color: get("productColor").value,
      quantity: Number(get("productQuantity").value),
      logo: get("productLogo").checked
    });
    get("productDialog").close();
    notify("تمت إضافة المنتج إلى سلة الطلبات");
  });
  get("productDialog").showModal();
}

function addToCart(item) {
  const existing = cart.find(i => i.id === item.id && i.size === item.size && i.color === item.color && i.logo === item.logo);
  if (existing) existing.quantity = Math.min(100000, existing.quantity + item.quantity);
  else cart.push(item);
  saveCart();
}

function drawCart() {
  const container = get("cartItems");
  container.replaceChildren();
  if (cart.length === 0) {
    container.innerHTML = '<p class="empty">السلة فارغة. اختر منتجًا من الكتالوج.</p>';
  }
  cart.forEach((item, index) => {
    const product = products.find(p => p.id === item.id);
    const row = document.createElement("div");
    row.className = "cart-item";
    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = product.name;
    const sub = document.createElement("small");
    sub.textContent = "المقاس: " + item.size + " • اللون: " + item.color + (item.logo ? " • مع شعار" : "");
    details.append(title, sub);
    const qty = document.createElement("input");
    qty.type = "number";
    qty.min = "1";
    qty.max = "100000";
    qty.value = item.quantity;
    qty.setAttribute("aria-label", "كمية " + product.name);
    qty.addEventListener("change", () => {
      item.quantity = Math.min(100000, Math.max(1, Math.floor(Number(qty.value) || 1)));
      qty.value = item.quantity;
      saveCart();
      updateCartSummary();
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "حذف";
    remove.addEventListener("click", () => {
      cart.splice(index, 1);
      saveCart();
      drawCart();
    });
    row.append(details, qty, remove);
    container.append(row);
  });
  updateCartSummary();
}

function updateCartSummary() {
  get("cartSummary").textContent = "إجمالي الكمية: " + cart.reduce((total, item) => total + item.quantity, 0).toLocaleString("ar") + " • السعر عند التواصل";
  get("sendCart").disabled = cart.length === 0;
}

get("cartButton").addEventListener("click", () => {
  drawCart();
  get("cartDialog").showModal();
});
get("sendCart").addEventListener("click", () => {
  if (cart.length === 0) return;
  const lines = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    return product.name + " | المقاس: " + item.size + " | اللون: " + item.color + " | الكمية: " + item.quantity + " | الشعار: " + (item.logo ? "نعم" : "لا");
  });
  openWhatsApp("مرحبًا الفجر للألبسة المهنية، أود طلب عرض سعر:\n\n" + lines.join("\n") + "\n\nيرجى تزويدي بالسعر والتوفر.");
});

// ========== 5. نموذج تصميم خاص ==========
get("customForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const reference = get("referenceFile").files[0];
  const message = [
    "مرحبًا الفجر للألبسة المهنية، أريد طلب تصميم خاص:",
    "الاسم / المؤسسة: " + data.get("name"),
    "الهاتف: " + data.get("phone"),
    "البريد: " + (data.get("email") || "غير محدد"),
    "المجال: " + data.get("category"),
    "الكمية: " + data.get("quantity"),
    "اللون: " + data.get("color"),
    "تاريخ التسليم المرغوب: " + (data.get("date") || "حسب الاتفاق"),
    "التطريز أو الطباعة: " + (get("logoOption").checked ? "نعم" : "لا"),
    "التفاصيل: " + data.get("details"),
    reference ? "صورة مرجعية: سأرفقها يدويًا داخل واتساب." : ""
  ].filter(Boolean).join("\n");
  openWhatsApp(message);
});

// ========== 6. تسجيل دخول تدريبي (ليس نظام حسابات حقيقي) ==========
get("accountButton").addEventListener("click", () => get("accountDialog").showModal());
get("showPassword").addEventListener("change", event => {
  get("accountPassword").type = event.target.checked ? "text" : "password";
});
get("accountForm").addEventListener("submit", event => {
  event.preventDefault();
  accountName = get("accountName").value.trim();
  if (!accountName) return;
  // لا نحفظ البريد أو كلمة المرور. نحفظ الاسم في الذاكرة فقط أثناء فتح الصفحة.
  get("accountForm").reset();
  get("accountPassword").type = "password";
  get("accountForm").hidden = true;
  get("accountWelcome").hidden = false;
  get("welcomeText").textContent = "أهلًا " + accountName + "، أنت تستخدم حسابًا تجريبيًا.";
  get("accountButton").textContent = "حسابي";
  get("accountDialog").close();
  notify("مرحبًا " + accountName + "!");
});
get("logout").addEventListener("click", () => {
  accountName = "";
  get("accountForm").hidden = false;
  get("accountWelcome").hidden = true;
  get("accountDialog").close();
  notify("تم تسجيل الخروج من الحساب التجريبي");
});

// ========== 7. القائمة والنوافذ وبدء الموقع ==========
document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => get(button.dataset.close).close());
});
get("menuToggle").addEventListener("click", () => {
  const open = get("navLinks").classList.toggle("open");
  get("menuToggle").setAttribute("aria-expanded", String(open));
});
get("navLinks").querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  get("navLinks").classList.remove("open");
  get("menuToggle").setAttribute("aria-expanded", "false");
}));
get("year").textContent = new Date().getFullYear();
drawCategories();
drawProducts();
saveCart();
