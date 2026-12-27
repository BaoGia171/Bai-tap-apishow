const firebaseEnabled = false;
const firebaseConfig = {
    apiKey: "AIzaSyCRDYFptWQtQBG2MKLTfsYr-FqyApAqgdI",
    authDomain: "shopping-7b8d6.firebaseapp.com",
    projectId: "shopping-7b8d6",
    storageBucket: "shopping-7b8d6.firebasestorage.app",
    messagingSenderId: "53328705922",
    appId: "1:53328705922:web:9f7c677853e995615cf79b",
};
let saveFirebaseCart;

const summary = document.querySelector(".summary");
const showData = document.querySelector(".showData");
const product_url_api = "https://dummyjson.com/products"; // folder > file > biến api-
const cartCount = document.querySelector("#cart-count");
const cartItems = document.querySelector("#cart-items");
const cartItemTemplate = document.querySelector("#cart-item-template");

const supabaseUrl = "https://faawdwgoryvvalzapimn.supabase.co";
const publishableKey = "sb_publishable_-FjDHoP3zn3sYJyzTjLVZw__03MX1Gt.";
const cartStatus = document.querySelector('#cart-status');
// Giữ dữ liệu API để bạn sử dụng khi viết chức năng giỏ hàng.
let products = [];
const formatPrice = (value) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(value);
const getSalePrice = (product) =>
    Math.round(product.price * (1 - product.discountPercentage / 100) * 100) /
    100;
const escapeHTML = (value) =>
    String(value).replace(
        /[&<>"']/g,
        (character) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
            })[character],
    );

async function getData(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Không thể tải sản phẩm từ API.");
    const data = await res.json();
    if (!Array.isArray(data.products))
        throw new Error("Dữ liệu sản phẩm không hợp lệ.");
    return data;
}

async function render() {
    showData.innerHTML = '<p class="state">Đang tải sản phẩm…</p>';
    showData.setAttribute("aria-busy", "true");
    try {
        const data = await getData(product_url_api);
        products = data.products;
        document.querySelector("#product-count").textContent =
            `(${products.length})`;
        if (!products.length) {
            showData.innerHTML = '<p class="state">Chưa có sản phẩm.</p>';
            summary.textContent =
                "Giá hiển thị bằng USD · Dữ liệu từ DummyJSON";
            return;
        }

        showData.innerHTML = products
            .map((product) => {
                const title = escapeHTML(product.title);
                const price = getSalePrice(product);
                return `
                <article class="product" data-product-id="${product.id}">
                    <div class="product-image">
                        <span class="discount">−${product.discountPercentage}%</span>
                        <img src="${escapeHTML(product.thumbnail)}" alt="${title}" loading="lazy">
                    </div>
                    <div class="product-info">
                        <div class="product-meta">
                            <span>${escapeHTML(product.category.replaceAll("-", " "))}</span>
                            <span class="rating" aria-label="Đánh giá ${product.rating} trên 5">★ ${product.rating.toFixed(1)}</span>
                        </div>
                        <h3>${title}</h3>
                        <div class="prices"><strong>${formatPrice(price)}</strong><del>${formatPrice(product.price)}</del></div>
                        <div class="product-actions">
                            <button class="button secondary" type="button" data-action="add-to-cart" onclick ="addToCart(${product.id})" data-product-id="${product.id}">Add to cart +</button>
                            <button class="button primary" type="button" data-action="buy-now" data-product-id="${product.id}">Buy now ↗</button>
                        </div>
                    </div>
                </article>`;
            })
            .join("");

        // Giữ phần thống kê từ code ban đầu, thu gọn trong mục có thể mở ra.
        const tongGia = products.reduce(
            (total, product) => total + product.price,
            0,
        );
        const tongGiaSauGiam = products.reduce(
            (total, product) => total + getSalePrice(product),
            0,
        );
        const giaReNhat = products.reduce((min, product) =>
            product.price < min.price ? product : min,
        );
        const giaMacNhat = products.reduce((max, product) =>
            product.price > max.price ? product : max,
        );
        summary.innerHTML = `<span>Giá hiển thị bằng USD · Dữ liệu từ DummyJSON</span>
            <details class="catalog-stats"><summary>Thống kê sản phẩm</summary>
                <p>Tổng giá ban đầu: ${formatPrice(tongGia)}</p>
                <p>Tổng giá sau giảm: ${formatPrice(tongGiaSauGiam)}</p>
                <p>Giá trung bình trước giảm: ${formatPrice(tongGia / products.length)}</p>
                <p>Giá trung bình sau giảm: ${formatPrice(tongGiaSauGiam / products.length)}</p>
                <p>Giá gốc cao nhất: ${formatPrice(giaMacNhat.price)}</p>
                <p>Giá gốc thấp nhất: ${formatPrice(giaReNhat.price)}</p>
            </details>`;
    } catch (error) {
        showData.innerHTML =
            '<p class="state">Không thể tải sản phẩm. Vui lòng kiểm tra kết nối mạng và tải lại trang.</p>';
        console.error(error);
    } finally {
        showData.setAttribute("aria-busy", "false");
    }
}

async function getGuestSession() {
    if (guestSession && guestSession.expires_at * 1000 > Date.now()) {
        return guestSession;
    }

    const authPath = guestSession ? "token?grant_type=refresh_token" : "signup";
    const body = guestSession
        ? { refresh_token: guestSession.refresh_token }
        : {};
    const response = await fetch(`${supabaseUrl}/auth/v1/${authPath}`, {
        method: "POST",
        headers: {
            apikey: publishableKey,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) throw new Error(await response.text());
    guestSession = await response.json();
    guestSession.expires_at ??=
        Math.floor(Date.now() / 1000) + guestSession.expires_in;
    sessionStorage.setItem("guestSession", JSON.stringify(guestSession));
    return guestSession;
}

// Bạn tự viết các sự kiện add-to-cart,


let cart = [];
let pendingCartUpdate = Promise.resolve();
async function addToCart(productId) {
    pendingCartUpdate = pendingCartUpdate.then(async () => {
        if (!saveFirebaseCart) await connectFirebaseCart();
        cart = await saveFirebaseCart((cart) => {
            let daCo = -1;
            for (let i = 0; i < cart.length; i++) {
                if (cart[i].id === productId) {
                    daCo = i;
                    break;
                }
            }
            if (daCo === -1) {
                for (let i = 0; i < products.length; i++) {
                    if (products[i].id === productId) {
                        cart.push({ ...products[i], quantity: 1 });
                        return true;
                    }
                }
                return false;
            } else {
                cart[daCo].quantity += 1;
                return true;
            }
        });
        renderCart();
    }).catch(error =>{
        console.error("khong th luu vao gio hang" , error )
    });
    return pendingCartUpdate
}

function renderCart() {
    const rows = document.createDocumentFragment();
    let totalQuantity = 0;
    let subtotalCents = 0;

    for (let i = 0; i < cart.length; i++) {
        const item = cart[i];
        const row = cartItemTemplate.content.firstElementChild.cloneNode(true);
        const unitPrice = getSalePrice(item);
        const lineCents = Math.round(unitPrice * 100) * item.quantity;
        const image = row.querySelector('.cart-item-image');

        row.dataset.productId = item.id;
        image.src = item.thumbnail;
        image.alt = item.title;
        row.querySelector('[data-role="title"]').textContent = item.title;
        row.querySelector('[data-role="category"]').textContent = item.category.replaceAll('-', ' ');
        row.querySelector('[data-role="unit-price"]').textContent = formatPrice(unitPrice);
        row.querySelector('.cart-item-controls').textContent = `Số lượng: ${item.quantity}`;
        row.querySelector('[data-role="price-calculation"]').textContent = `(${item.quantity} × ${formatPrice(unitPrice)})`;
        row.querySelector('[data-role="line-total"]').textContent = formatPrice(lineCents / 100);
        rows.append(row);

        totalQuantity += item.quantity;
        subtotalCents += lineCents;
    }

    cartItems.replaceChildren(rows);
    cartCount.textContent = totalQuantity;
    document.querySelector('#cart-item-count').textContent = `(${totalQuantity})`;
    document.querySelector('#cart-empty').hidden = cart.length > 0;
    const formattedTotal = formatPrice(subtotalCents / 100);
    document.querySelector('#cart-subtotal').textContent = formattedTotal;
    document.querySelector('#cart-total').textContent = formattedTotal;
}


async function connectFirebaseCart() {
    const [
        { initializeApp },
        { getAuth, signInAnonymously },
        { getFirestore, doc, getDoc, runTransaction },
    ] = await Promise.all([
        import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
        import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js"),
    ]);

    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);
    await auth.authStateReady();
    const user = auth.currentUser || (await signInAnonymously(auth)).user;

    const cartRef = doc(db, "carts", user.uid);
    const savedCart = await getDoc(cartRef);
    cart = savedCart.data()?.items ?? [];

    // Đọc số lượng mới nhất rồi tăng một đơn vị trong cùng giao dịch Firestore.
    saveFirebaseCart = (product) =>
        runTransaction(db, async (transaction) => {
            const snapshot = await transaction.get(cartRef);
            const items = snapshot.data()?.items ?? [];
            const existingItem = items.find((item) => item.id === product.id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                const {
                    id,
                    title,
                    thumbnail,
                    category,
                    price,
                    discountPercentage,
                } = product;
                items.push({
                    id,
                    title,
                    thumbnail,
                    category,
                    price,
                    discountPercentage,
                    quantity: 1,
                });
            }
            transaction.set(cartRef, { items });
            return items;
        });
}

async function start() {
    try {
        await connectFirebaseCart();
        renderCart();
    } catch (error) {
        cartStatus.textContent =
            "Chưa tải được giỏ hàng từ Firebase. Bạn có thể thử thêm sản phẩm lại.";
        console.error("Không thể tải giỏ hàng từ Firebase:", error);
    }

    await render();
}

window.addToCart = addToCart;
start().catch((error) => console.error("Không tải được giỏ hàng:", error));
//kiem tra san pham ton tai hay ko roi + vao
//so luong gio hang tang khi nhap nut add to cart
//add san pham vao popup gio hang
