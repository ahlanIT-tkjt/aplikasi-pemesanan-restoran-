
// ============================================
// RASA NUSANTARA - SISTEM PEMESANAN PELANGGAN
// ============================================


// ============================================
// 1. DATA MENU DEFAULT
// ============================================

const defaultMenus = [

    // MAKANAN

    {
        id: "M001",
        name: "Nasi Goreng Spesial",
        category: "Makanan",
        price: 18000,
        description: "Nasi goreng dengan bumbu khas dan topping pilihan.",
        image: "assets/nasigoreng1.jpg",
        active: true
    },

    {
        id: "M002",
        name: "Ayam Goreng",
        category: "Makanan",
        price: 22000,
        description: "Ayam goreng renyah dengan bumbu rempah pilihan.",
        image: "assets/ayamgoreng.jpg",
        active: true
    },

    {
        id: "M003",
        name: "Mie Goreng",
        category: "Makanan",
        price: 15000,
        description: "Mie goreng lezat dengan sayuran dan bumbu spesial.",
        image: "assets/miegoreng.jpg",
        active: true
    },

    {
        id: "M004",
        name: "Soto Ayam",
        category: "Makanan",
        price: 17000,
        description: "Soto ayam hangat dengan kuah gurih dan segar.",
        image: "assets/sotoayam.jpg",
        active: true
    },


    // MINUMAN

    {
        id: "D001",
        name: "Es Teh Manis",
        category: "Minuman",
        price: 5000,
        description: "Teh segar dengan perpaduan rasa manis yang pas.",
        image: "assets/esteh.jpg",
        active: true
    },

    {
        id: "D002",
        name: "Es Jeruk",
        category: "Minuman",
        price: 7000,
        description: "Minuman jeruk segar untuk menemani santapan Anda.",
        image: "assets/esjeruk.jpg",
        active: true
    },

    {
        id: "D003",
        name: "Kopi Susu",
        category: "Minuman",
        price: 12000,
        description: "Perpaduan kopi dan susu dengan rasa yang nikmat.",
        image: "assets/kopisusu.jpg",
        active: true
    },

    {
        id: "D004",
        name: "Jus Alpukat",
        category: "Minuman",
        price: 13000,
        description: "Jus alpukat creamy dan menyegarkan.",
        image: "assets/jusalpukat.jpg",
        active: true
    }

];


// ============================================
// 2. PENYIMPANAN DATA
// ============================================

const MENU_KEY = "menuRestoran";
const ORDER_KEY = "pesananRestoran";
const TABLE_KEY = "nomorMeja";

function getStoredData(key, fallback) {

    try {

        const data = localStorage.getItem(key);

        return data ? JSON.parse(data) : fallback;

    } catch (error) {

        console.error("Gagal membaca penyimpanan:", error);

        return fallback;

    }

}


// Inisialisasi menu hanya jika belum ada.
// Menu yang sudah dikelola admin tidak akan ditimpa.

if (localStorage.getItem(MENU_KEY) === null) {

    localStorage.setItem(
        MENU_KEY,
        JSON.stringify(defaultMenus)
    );

}


// ============================================
// 3. VARIABEL APLIKASI
// ============================================

let menus = getStoredData(MENU_KEY, defaultMenus);

let cart = {};

let activeCategory = "Semua";

let searchKeyword = "";

let toastTimer;


// ============================================
// 4. ELEMEN HTML
// ============================================

const menuGrid = document.getElementById("menuGrid");

const searchMenu = document.getElementById("searchMenu");

const filterButtons = document.querySelectorAll(".filter-btn");

const openCartButton = document.getElementById("openCart");

const closeCartButton = document.getElementById("closeCart");

const cartSidebar = document.getElementById("cartSidebar");

const cartOverlay = document.getElementById("cartOverlay");

const cartItems = document.getElementById("cartItems");

const cartCount = document.getElementById("cartCount");

const cartSubtotal = document.getElementById("cartSubtotal");

const floatingTotal = document.getElementById("floatingTotal");

const checkoutButton = document.getElementById("checkoutButton");

const checkoutModal = document.getElementById("checkoutModal");

const closeCheckout = document.getElementById("closeCheckout");

const checkoutForm = document.getElementById("checkoutForm");

const checkoutTotal = document.getElementById("checkoutTotal");

const customerName = document.getElementById("customerName");

const customerTable = document.getElementById("customerTable");

const customerNote = document.getElementById("customerNote");

const toast = document.getElementById("toast");


// ============================================
// 5. FORMAT RUPIAH
// ============================================

function formatRupiah(number) {

    return new Intl.NumberFormat("id-ID", {

        style: "currency",

        currency: "IDR",

        minimumFractionDigits: 0

    }).format(number);

}


// ============================================
// 6. AMBIL NOMOR MEJA
// ============================================

function initializeTable() {

    const urlParams = new URLSearchParams(
        window.location.search
    );

    const urlTable = urlParams.get("meja");

    let savedTable = localStorage.getItem(TABLE_KEY);

    if (
        urlTable &&
        /^[a-zA-Z0-9-]{1,20}$/.test(urlTable)
    ) {

        savedTable = urlTable;

        localStorage.setItem(TABLE_KEY, savedTable);

    }

    const tableNumber = document.getElementById("tableNumber");

    if (tableNumber) {

        tableNumber.textContent = savedTable
            ? "Meja " + savedTable
            : "Meja -";

    }

    if (customerTable) {

        customerTable.value = savedTable || "";

    }

}

initializeTable();


// ============================================
// 7. KEAMANAN TEKS HTML
// ============================================

function escapeHTML(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]
    );

}


// ============================================
// 8. TAMPILKAN MENU
// ============================================

function renderMenus() {

    menus = getStoredData(MENU_KEY, defaultMenus);

    const filteredMenus = menus.filter(menu => {

        const isActive = menu.active !== false;

        const matchesCategory =
            activeCategory === "Semua" ||
            menu.category === activeCategory;

        const matchesSearch =
            String(menu.name || "")
                .toLowerCase()
                .includes(searchKeyword.toLowerCase());

        return isActive && matchesCategory && matchesSearch;

    });


    if (filteredMenus.length === 0) {

        menuGrid.innerHTML = `
            <div class="no-menu">
                <h3>Menu tidak ditemukan</h3>
                <p>Coba cari dengan kata kunci lain.</p>
            </div>
        `;

        return;

    }


    menuGrid.innerHTML = filteredMenus.map(menu => {

        return `

            <article class="customer-menu-card">

                <div class="customer-menu-image">

                    <img
                        src="${escapeHTML(menu.image)}"
                        alt="${escapeHTML(menu.name)}"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='assets/nasigoreng1.jpg'"
                    >

                    <span class="menu-badge">
                        ${escapeHTML(menu.category)}
                    </span>

                </div>


                <div class="customer-menu-content">

                    <h3>
                        ${escapeHTML(menu.name)}
                    </h3>

                    <p>
                        ${escapeHTML(menu.description)}
                    </p>


                    <div class="menu-card-bottom">

                        <span class="menu-price">
                            ${formatRupiah(menu.price)}
                        </span>

                        <button
                            class="add-menu-btn"
                            data-action="add"
                            data-id="${escapeHTML(menu.id)}"
                            aria-label="Tambah ${escapeHTML(menu.name)}"
                        >
                            +
                        </button>

                    </div>

                </div>

            </article>

        `;

    }).join("");

}


// ============================================
// 9. FILTER KATEGORI
// ============================================

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        activeCategory = this.dataset.category;

        renderMenus();

    });

});


// ============================================
// 10. PENCARIAN MENU
// ============================================

if (searchMenu) {

    searchMenu.addEventListener("input", function () {

        searchKeyword = this.value.trim();

        renderMenus();

    });

}


// ============================================
// 11. TAMBAH MENU KE KERANJANG
// ============================================

menuGrid.addEventListener("click", function (event) {

    const button = event.target.closest(
        '[data-action="add"]'
    );

    if (!button) return;

    const menuId = button.dataset.id;

    const menu = menus.find(item => item.id === menuId);

    if (!menu || menu.active === false) return;

    if (!cart[menuId]) {

        cart[menuId] = {

            id: menu.id,

            name: menu.name,

            price: Number(menu.price),

            image: menu.image,

            quantity: 0

        };

    }

    cart[menuId].quantity++;

    renderCart();

    showToast(menu.name + " ditambahkan ke keranjang.");

});


// ============================================
// 12. HITUNG TOTAL KERANJANG
// ============================================

function getCartTotal() {

    return Object.values(cart).reduce(
        (total, item) => {

            return total + (
                item.price * item.quantity
            );

        },
        0
    );

}


function getCartCount() {

    return Object.values(cart).reduce(
        (total, item) => total + item.quantity,
        0
    );

}


// ============================================
// 13. TAMPILKAN KERANJANG
// ============================================

function renderCart() {

    const items = Object.values(cart);

    const total = getCartTotal();

    const count = getCartCount();


    cartCount.textContent = count;

    cartSubtotal.textContent = formatRupiah(total);

    floatingTotal.textContent = formatRupiah(total);

    checkoutButton.disabled = count === 0;


    if (items.length === 0) {

        cartItems.innerHTML = `

            <div class="empty-cart">

                <span>🛒</span>

                <h3>Keranjang masih kosong</h3>

                <p>Silakan pilih menu terlebih dahulu.</p>

            </div>

        `;

        return;

    }


    cartItems.innerHTML = items.map(item => {

        return `

            <div class="cart-item">

                <img
                    src="${escapeHTML(item.image)}"
                    alt="${escapeHTML(item.name)}"
                    onerror="this.onerror=null;this.src='assets/nasigoreng1.jpg'"
                >


                <div class="cart-item-info">

                    <h4>
                        ${escapeHTML(item.name)}
                    </h4>

                    <p>
                        ${formatRupiah(item.price)}
                    </p>


                    <div class="cart-item-controls">

                        <button
                            data-action="decrease"
                            data-id="${escapeHTML(item.id)}"
                        >
                            -
                        </button>

                        <span>${item.quantity}</span>

                        <button
                            data-action="increase"
                            data-id="${escapeHTML(item.id)}"
                        >
                            +
                        </button>

                    </div>

                </div>


                <div class="cart-item-subtotal">

                    ${formatRupiah(
                        item.price * item.quantity
                    )}

                </div>

            </div>

        `;

    }).join("");

}


// ============================================
// 14. TAMBAH DAN KURANGI JUMLAH
// ============================================

cartItems.addEventListener("click", function (event) {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;

    if (!cart[id]) return;


    if (action === "increase") {

        cart[id].quantity++;

    }


    if (action === "decrease") {

        cart[id].quantity--;

        if (cart[id].quantity <= 0) {

            delete cart[id];

        }

    }

    renderCart();

});


// ============================================
// 15. BUKA DAN TUTUP KERANJANG
// ============================================

function openCart() {

    cartSidebar.classList.add("active");

    cartOverlay.classList.add("active");

    document.body.style.overflow = "hidden";

}


function closeCart() {

    cartSidebar.classList.remove("active");

    cartOverlay.classList.remove("active");

    document.body.style.overflow = "";

}


openCartButton.addEventListener("click", openCart);

closeCartButton.addEventListener("click", closeCart);

cartOverlay.addEventListener("click", closeCart);


// ============================================
// 16. BUKA CHECKOUT
// ============================================

checkoutButton.addEventListener("click", function () {

    if (getCartCount() === 0) return;

    closeCart();

    checkoutTotal.textContent = formatRupiah(
        getCartTotal()
    );

    checkoutModal.classList.add("active");

    document.body.style.overflow = "hidden";

});


function closeCheckoutModal() {

    checkoutModal.classList.remove("active");

    document.body.style.overflow = "";

}


closeCheckout.addEventListener(
    "click",
    closeCheckoutModal
);


checkoutModal.addEventListener("click", function (event) {

    if (event.target === checkoutModal) {

        closeCheckoutModal();

    }

});


// ============================================
// 17. KIRIM PESANAN KE SISTEM KASIR
// ============================================

checkoutForm.addEventListener("submit", function (event) {

    event.preventDefault();


    const name = customerName.value.trim();

    const table = customerTable.value.trim();

    const note = customerNote.value.trim();


    if (!name || !table) {

        showToast("Nama dan nomor meja wajib diisi.");

        return;

    }


    if (!/^[a-zA-Z0-9-]{1,20}$/.test(table)) {

        showToast("Nomor meja tidak valid.");

        return;

    }


    if (getCartCount() === 0) {

        showToast("Keranjang masih kosong.");

        return;

    }


    // Ambil data pesanan sebelumnya

    const orders = getStoredData(ORDER_KEY, []);


    // Buat ID pesanan

    const orderId =
        "ORD-" +
        Date.now().toString().slice(-8);


    // Salin detail pesanan

    const orderItems = Object.values(cart).map(item => ({

        id: item.id,

        name: item.name,

        price: item.price,

        quantity: item.quantity,

        subtotal: item.price * item.quantity,

        image: item.image

    }));


    // Buat data pesanan baru

    const newOrder = {

        id: orderId,

        customerName: name,

        tableNumber: table,

        note: note,

        items: orderItems,

        total: getCartTotal(),

        status: "Menunggu konfirmasi",

        createdAt: new Date().toISOString()

    };


    // Simpan pesanan

    try {

        orders.push(newOrder);

        localStorage.setItem(
            ORDER_KEY,
            JSON.stringify(orders)
        );

        localStorage.setItem(
            TABLE_KEY,
            table
        );

    } catch (error) {

        console.error("Gagal menyimpan pesanan:", error);

        showToast("Pesanan gagal disimpan. Periksa penyimpanan browser.");

        return;

    }


    // Kosongkan keranjang

    cart = {};

    renderCart();

    closeCheckoutModal();

    checkoutForm.reset();


    // Tampilkan nomor meja terbaru

    initializeTable();


    // Notifikasi berhasil

    showToast(
        "Pesanan berhasil dikirim! Nomor: " + orderId
    );


    console.log("Pesanan berhasil dikirim:", newOrder);


    // Perbarui halaman kasir jika dibuka
    // pada browser yang sama

});


// ============================================
// 18. NOTIFIKASI TOAST
// ============================================

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// ============================================
// 19. SINKRONISASI MENU DARI ADMIN
// ============================================

// Jika admin mengubah menu melalui tab/browser
// yang memiliki origin dan penyimpanan sama,
// halaman pelanggan akan memperbarui menu.

window.addEventListener("storage", function (event) {

    if (event.key === MENU_KEY) {

        renderMenus();

        showToast("Daftar menu telah diperbarui.");

    }

});


// ============================================
// 20. TAHUN FOOTER
// ============================================

const currentYear = document.getElementById("currentYear");

if (currentYear) {

    currentYear.textContent = new Date().getFullYear();

}


// ============================================
// 21. JALANKAN APLIKASI
// ============================================

renderMenus();

renderCart();

console.log("Sistem pemesanan pelanggan berhasil dijalankan.");
