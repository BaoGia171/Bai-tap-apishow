const summary = document.querySelector('.summary');
const showData = document.querySelector('.showData');
const product_url_api = 'https://dummyjson.com/products'; // folder > file > biến api-
const cartCount = document.querySelector('#cart-count')
const cartItems = document.querySelector('#cart-items')
const cartItemTemplate = document.querySelector('#cart-item-template')

// Giữ dữ liệu API để bạn sử dụng khi viết chức năng giỏ hàng.
let products = [];
const formatPrice = value => new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD'
}).format(value);
const getSalePrice = product => Math.round(
    product.price * (1 - product.discountPercentage / 100) * 100
) / 100;
const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

async function getData(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Không thể tải sản phẩm từ API.');
    const data = await res.json();
    if (!Array.isArray(data.products)) throw new Error('Dữ liệu sản phẩm không hợp lệ.');
    return data;
}

async function render() {
    showData.innerHTML = '<p class="state">Đang tải sản phẩm…</p>';
    showData.setAttribute('aria-busy', 'true');
    try {
        const data = await getData(product_url_api);
        products = data.products;
        document.querySelector('#product-count').textContent = `(${products.length})`;
        if (!products.length) {
            showData.innerHTML = '<p class="state">Chưa có sản phẩm.</p>';
            summary.textContent = 'Giá hiển thị bằng USD · Dữ liệu từ DummyJSON';
            return;
        }

        showData.innerHTML = products.map(product => {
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
                            <span>${escapeHTML(product.category.replaceAll('-', ' '))}</span>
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
        }).join('');


        // Giữ phần thống kê từ code ban đầu, thu gọn trong mục có thể mở ra.
        const tongGia = products.reduce((total, product) => total + product.price, 0);
        const tongGiaSauGiam = products.reduce((total, product) => total + getSalePrice(product), 0);
        const giaReNhat = products.reduce((min, product) => product.price < min.price ? product : min);
        const giaMacNhat = products.reduce((max, product) => product.price > max.price ? product : max);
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
        showData.innerHTML = '<p class="state">Không thể tải sản phẩm. Vui lòng kiểm tra kết nối mạng và tải lại trang.</p>';
        console.error(error);
    } finally {
        showData.setAttribute('aria-busy', 'false');
    }
}

// Bạn tự viết các sự kiện add-to-cart, 

render();
let cart =[]
function addToCart(productId){
    console.log(productId)
    let daCo = -1
    for(let i = 0;i<cart.length;i++){
        if(cart[i].id===productId){
            daCo = i
        }
    }
    if(daCo === -1){
        for(let i = 0;i<products.length ; i++){
        if(products[i].id === productId){
           cart.push({...products[i], quantity : 1})
        }
    }
    }
    else{
        cart[daCo].quantity += 1
    }
    let tongSoLuong = 0
    for(let i = 0; i < cart.length; i++){
    tongSoLuong += cart[i].quantity
    cartCount.textContent = tongSoLuong
}

console.log(cart)
} 

function renderCart(){
    cartItems.innerHTML = '' 
    for(let i = 0; i < cart.length; i++){
        
    }
}
//kiem tra san pham ton tai hay ko roi + vao 
//so luong gio hang tang khi nhap nut add to cart 
//add san pham vao popup gio hang

