// 試作用の商品データ（架空）
const PRODUCTS = [
  { id: "peach-gift", emoji: "🍑", bg: "#fde3e1", name: "【ギフト】白鳳 秀品 化粧箱入り", size: "約2kg（6〜8玉）", price: 5400, tags: ["ギフト", "予約"], origin: "山梨県笛吹市", ship: "冷蔵", deliver: "7月上旬〜7月下旬", rating: 4.8, reviews: 126 },
  { id: "peach-home", emoji: "🍑", bg: "#fde3e1", name: "【家庭用】川中島白桃 ご自宅用", size: "約3kg（9〜12玉）", price: 4200, tags: ["家庭用", "予約"], origin: "山梨県笛吹市", ship: "冷蔵", deliver: "8月中旬〜8月下旬", rating: 4.6, reviews: 88 },
  { id: "muscat-gift", emoji: "🍇", bg: "#e7f3d9", name: "【ギフト】シャインマスカット 2房 化粧箱", size: "約1.2kg（2房）", price: 6800, tags: ["ギフト"], origin: "長野県中野市", ship: "冷蔵", deliver: "9月上旬〜10月下旬", rating: 4.9, reviews: 214 },
  { id: "kyoho", emoji: "🍇", bg: "#ece3f5", name: "巨峰 種なし 家庭用", size: "約1kg（2〜3房）", price: 3300, tags: ["家庭用"], origin: "長野県中野市", ship: "冷蔵", deliver: "8月下旬〜9月下旬", rating: 4.5, reviews: 57 },
  { id: "apple-fuji", emoji: "🍎", bg: "#fde1dc", name: "サンふじ 蜜入り 贈答用", size: "約5kg（14〜18玉）", price: 5800, tags: ["ギフト"], origin: "長野県中野市", ship: "常温", deliver: "11月下旬〜1月下旬", rating: 4.7, reviews: 143 },
  { id: "apple-wake", emoji: "🍎", bg: "#fde1dc", name: "【訳あり】サンふじ キズあり", size: "約5kg（サイズ混合）", price: 2980, tags: ["訳あり", "家庭用"], origin: "長野県中野市", ship: "常温", deliver: "11月下旬〜1月下旬", rating: 4.3, reviews: 301 },
  { id: "pear", emoji: "🍐", bg: "#f2f0d6", name: "南水梨 家庭用", size: "約3kg（6〜8玉）", price: 3600, tags: ["家庭用"], origin: "長野県中野市", ship: "常温", deliver: "9月中旬〜10月中旬", rating: 4.4, reviews: 42 },
  { id: "peach-wake", emoji: "🍑", bg: "#fde3e1", name: "【訳あり】桃 形不揃い おまかせ品種", size: "約2kg", price: 2500, tags: ["訳あり", "予約"], origin: "山梨県笛吹市", ship: "冷蔵", deliver: "7月上旬〜8月下旬", rating: 4.2, reviews: 175 },
];
const SUBS = {
  "sub-s": { id: "sub-s", emoji: "📦", name: "定期便 おためし便（毎月）", price: 3980, freeShip: true },
  "sub-m": { id: "sub-m", emoji: "📦", name: "定期便 ファミリー便（毎月）", price: 5980, freeShip: true },
};
const SHIPPING = 900;
const FREE_SHIPPING_OVER = 10000;
const STORAGE_KEY = "minori-cart";

const yen = (n) => "¥" + n.toLocaleString("ja-JP");
const findItem = (id) => PRODUCTS.find((p) => p.id === id) || SUBS[id];
const tagClass = (t) => ({ "ギフト": "gift", "訳あり": "wake", "予約": "yoyaku" }[t] || "");
const tagLabel = (t) => (t === "予約" ? "予約販売" : t);

let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
const saveCart = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));

function renderProducts(filter = "all") {
  const grid = document.getElementById("productGrid");
  const list = filter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.tags.includes(filter));
  grid.innerHTML = list.map((p) => `
    <article class="card">
      <div class="card-img" style="--bg:${p.bg}" aria-hidden="true">${p.emoji}</div>
      <div class="card-body">
        <div class="tags">${p.tags.map((t) => `<span class="tag ${tagClass(t)}">${tagLabel(t)}</span>`).join("")}
          <span class="tag">${p.ship === "冷蔵" ? "❄️ クール便" : "常温便"}</span></div>
        <h3>${p.name}</h3>
        <p class="meta">${p.size}</p>
        <p class="meta">📍 ${p.origin}</p>
        <p class="meta">🗓️ お届け予定 ${p.deliver}</p>
        <p class="rating">★ ${p.rating.toFixed(1)}（${p.reviews}件）</p>
        <div class="price-row"><div><strong>${yen(p.price)}</strong> <small>税込</small></div>
          <button class="btn add" data-id="${p.id}">カートに入れる</button></div>
      </div>
    </article>`).join("");
}

function cartTotals() {
  let subtotal = 0, needsShipping = false;
  for (const [id, qty] of Object.entries(cart)) {
    const item = findItem(id);
    if (!item) continue;
    subtotal += item.price * qty;
    if (!item.freeShip) needsShipping = true;
  }
  const shipping = needsShipping && subtotal < FREE_SHIPPING_OVER ? SHIPPING : 0;
  return { subtotal, shipping, total: subtotal + shipping };
}

function renderCart() {
  const ids = Object.keys(cart).filter((id) => findItem(id));
  document.getElementById("cartCount").textContent = ids.reduce((n, id) => n + cart[id], 0);
  const box = document.getElementById("cartItems");
  box.innerHTML = ids.length ? ids.map((id) => {
    const it = findItem(id);
    return `<div class="cart-item">
      <div class="emoji">${it.emoji}</div>
      <div><div class="name">${it.name}</div><div class="meta">${yen(it.price)}</div></div>
      <div class="qty"><button data-dec="${id}" aria-label="減らす">−</button>${cart[id]}<button data-inc="${id}" aria-label="増やす">＋</button></div>
    </div>`;
  }).join("") : `<p class="empty">カートは空です</p>`;
  const t = cartTotals();
  document.getElementById("subtotal").textContent = yen(t.subtotal);
  document.getElementById("shipping").textContent = t.subtotal && t.shipping === 0 ? "無料" : yen(t.shipping);
  document.getElementById("total").textContent = yen(t.total);
  document.getElementById("toCheckout").disabled = !ids.length;
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove("show"), 1800);
}

function setDrawer(open) {
  document.getElementById("cartDrawer").classList.toggle("open", open);
  document.getElementById("cartDrawer").setAttribute("aria-hidden", String(!open));
  document.getElementById("overlay").classList.toggle("show", open);
}

document.addEventListener("click", (e) => {
  const add = e.target.closest(".add");
  if (add) {
    const id = add.dataset.id;
    cart[id] = (cart[id] || 0) + 1;
    saveCart(); renderCart();
    toast(`「${findItem(id).name}」をカートに追加しました`);
    return;
  }
  const inc = e.target.dataset.inc, dec = e.target.dataset.dec;
  if (inc) { cart[inc]++; saveCart(); renderCart(); }
  if (dec) { if (--cart[dec] <= 0) delete cart[dec]; saveCart(); renderCart(); }

  const f = e.target.closest(".filter");
  if (f) {
    document.querySelectorAll(".filter").forEach((b) => b.classList.toggle("active", b === f));
    renderProducts(f.dataset.filter);
  }
});

document.getElementById("cartOpen").addEventListener("click", () => setDrawer(true));
document.getElementById("cartClose").addEventListener("click", () => setDrawer(false));
document.getElementById("overlay").addEventListener("click", () => setDrawer(false));

const dialog = document.getElementById("checkout");
document.getElementById("toCheckout").addEventListener("click", () => { setDrawer(false); dialog.showModal(); });
document.getElementById("checkoutCancel").addEventListener("click", () => dialog.close());
document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  dialog.close();
  cart = {}; saveCart(); renderCart();
  e.target.reset();
  toast("ご注文ありがとうございました（デモのため実際の注文は行われません）");
});

renderProducts();
renderCart();
