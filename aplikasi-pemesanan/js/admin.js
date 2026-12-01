
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

const MENU_KEY = "menuRestoran";
const SESSION_KEY = "adminLogin";

// Elemen halaman
const loginPage = document.getElementById("loginPage");
const adminDashboard = document.getElementById("adminDashboard");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

// Tampilkan dashboard jika sesi login masih aktif
function checkLogin() {
    const isLoggedIn = sessionStorage.getItem(SESSION_KEY) === "true";

    loginPage.classList.toggle("hidden", isLoggedIn);
    adminDashboard.classList.toggle("hidden", !isLoggedIn);

    if (isLoggedIn) {
        renderAdminMenu();
    }
}

checkLogin();

// PROSES LOGIN
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (
        username === ADMIN_USERNAME &&
        password === ADMIN_PASSWORD
    ) {
        sessionStorage.setItem(SESSION_KEY, "true");

        loginError.textContent = "";
        loginForm.reset();

        checkLogin();
        showToast("Login berhasil. Selamat datang!");
    } else {
        loginError.textContent = "Username atau password salah!";
    }
});

// LOGOUT
document.getElementById("logoutButton").addEventListener("click", function () {
    sessionStorage.removeItem(SESSION_KEY);
    checkLogin();
    showToast("Anda berhasil keluar.");
});

// Ambil menu
function getMenu() {
    return JSON.parse(localStorage.getItem(MENU_KEY)) || [];
}

// Simpan menu
function saveMenu(menu) {
    localStorage.setItem(MENU_KEY, JSON.stringify(menu));
}

// Tampilkan menu
function renderAdminMenu() {
    const menuList = document.getElementById("adminMenuList");
    const menu = getMenu();

    if (menu.length === 0) {
        menuList.innerHTML = "<p>Belum ada menu tersedia.</p>";
        return;
    }

    menuList.innerHTML = menu.map(item => `
        <div class="admin-menu-card">
            <img
                src="${escapeHTML(item.image || "")}"
                alt="${escapeHTML(item.name)}"
                onerror="this.src='assets/placeholder.jpg'"
            >

            <div class="admin-menu-info">
                <h3>${escapeHTML(item.name)}</h3>
                <p>Rp ${Number(item.price).toLocaleString("id-ID")}</p>
                <small>${escapeHTML(item.category)}</small>

                <div class="menu-actions">
                    <button class="edit-button"
                        onclick="editMenu('${escapeHTML(item.id)}')">
                        Edit
                    </button>

                    <button class="delete-button"
                        onclick="deleteMenu('${escapeHTML(item.id)}')">
                        Hapus
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

// Melindungi teks yang dimasukkan ke HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Buka modal tambah menu
document.getElementById("addMenuButton").addEventListener("click", function () {
    document.getElementById("menuForm").reset();
    document.getElementById("menuId").value = "";
    document.getElementById("menuModalTitle").textContent = "Tambah Menu";
    document.getElementById("menuModal").classList.remove("hidden");
});

// Tutup modal
document.getElementById("closeMenuModal").addEventListener("click", closeMenuModal);

function closeMenuModal() {
    document.getElementById("menuModal").classList.add("hidden");
}

// Simpan menu baru atau edit menu
document.getElementById("menuForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const id = document.getElementById("menuId").value;
    const name = document.getElementById("menuName").value.trim();
    const category = document.getElementById("menuCategory").value;
    const price = Number(document.getElementById("menuPrice").value);
    const image = document.getElementById("menuImage").value.trim();

    if (!name || !image || !Number.isFinite(price) || price <= 0) {
        showToast("Periksa kembali data menu.");
        return;
    }

    let menu = getMenu();

    if (id) {
        menu = menu.map(item =>
            item.id === id
                ? { ...item, name, category, price, image }
                : item
        );

        showToast("Menu berhasil diperbarui.");
    } else {
        menu.push({
            id: "M" + Date.now(),
            name,
            category,
            price,
            image
        });

        showToast("Menu berhasil ditambahkan.");
    }

    saveMenu(menu);
    renderAdminMenu();
    closeMenuModal();
});

// Edit menu
function editMenu(id) {
    const item = getMenu().find(menu => menu.id === id);

    if (!item) return;

    document.getElementById("menuId").value = item.id;
    document.getElementById("menuName").value = item.name;
    document.getElementById("menuCategory").value = item.category;
    document.getElementById("menuPrice").value = item.price;
    document.getElementById("menuImage").value = item.image;

    document.getElementById("menuModalTitle").textContent = "Edit Menu";
    document.getElementById("menuModal").classList.remove("hidden");
}

// Hapus menu
function deleteMenu(id) {
    if (!confirm("Apakah Anda yakin ingin menghapus menu ini?")) {
        return;
    }

    const menu = getMenu().filter(item => item.id !== id);

    saveMenu(menu);
    renderAdminMenu();

    showToast("Menu berhasil dihapus.");
}

// Notifikasi
function showToast(message) {
    const toast = document.getElementById("adminToast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Perbarui tampilan jika menu diubah dari tab lain
window.addEventListener("storage", function (event) {
    if (event.key === MENU_KEY) {
        renderAdminMenu();
    }
});

// =====================================
// PENGATURAN INFORMASI RESTORAN
// =====================================

const RESTAURANT_KEY = "infoRestoran";

// Data bawaan
const defaultRestaurant = {
    name: "Rasa Nusantara",
    tagline: "Restaurant & Coffee",
    description: "Sajian makanan dan minuman pilihan dengan cita rasa istimewa. Hadirkan pengalaman makan yang nyaman, lezat, dan berkesan bersama kami.",
    address: "Alamat Restoran",
    phone: "08xxxxxxxxxx",
    email: "info@restoran.com",
    heroImage: "assets/nasigoreng1.jpg"
};

// Mengambil pengaturan
function getRestaurantSettings() {
    try {
        return {
            ...defaultRestaurant,
            ...(JSON.parse(localStorage.getItem(RESTAURANT_KEY)) || {})
        };
    } catch (error) {
        return { ...defaultRestaurant };
    }
}

// Menampilkan pengaturan pada form
function loadRestaurantSettings() {
    const settings = getRestaurantSettings();

    document.getElementById("restaurantName").value = settings.name;
    document.getElementById("restaurantTagline").value = settings.tagline;
    document.getElementById("restaurantDescription").value = settings.description;
    document.getElementById("restaurantAddress").value = settings.address;
    document.getElementById("restaurantPhone").value = settings.phone;
    document.getElementById("restaurantEmail").value = settings.email;
    document.getElementById("restaurantHeroImage").value = settings.heroImage;
}

// Simpan pengaturan
document.getElementById("restaurantSettingsForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const settings = {
        name: document.getElementById("restaurantName").value.trim(),
        tagline: document.getElementById("restaurantTagline").value.trim(),
        description: document.getElementById("restaurantDescription").value.trim(),
        address: document.getElementById("restaurantAddress").value.trim(),
        phone: document.getElementById("restaurantPhone").value.trim(),
        email: document.getElementById("restaurantEmail").value.trim(),
        heroImage: document.getElementById("restaurantHeroImage").value.trim()
    };

    if (!settings.name) {
        showToast("Nama restoran wajib diisi.");
        return;
    }

    localStorage.setItem(
        RESTAURANT_KEY,
        JSON.stringify(settings)
    );

    showToast("Pengaturan restoran berhasil disimpan!");
});

// Muat pengaturan ketika admin membuka dashboard
const originalCheckLogin = checkLogin;

checkLogin = function() {
    originalCheckLogin();

    if (sessionStorage.getItem(SESSION_KEY) === "true") {
        loadRestaurantSettings();
    }
};

// Muat pengaturan jika halaman sudah login
if (sessionStorage.getItem(SESSION_KEY) === "true") {
    loadRestaurantSettings();
}

/* ==========================================
   GENERATOR QR CODE MEJA RESTORAN
========================================== */

const generateQRButton = document.getElementById("generateQRButton");
const qrGrid = document.getElementById("qrGrid");
const qrResultInfo = document.getElementById("qrResultInfo");

if (generateQRButton) {

    generateQRButton.addEventListener("click", function () {

        // Pastikan library tersedia
        if (typeof QRCode === "undefined") {
            showToast("Library QR Code gagal dimuat. Periksa internet.");
            return;
        }

        const baseInput = document.getElementById("qrBaseUrl").value.trim();

        const tableCount = Number(
            document.getElementById("qrTableCount").value
        );

        // Validasi jumlah meja
        if (
            !Number.isInteger(tableCount) ||
            tableCount < 1 ||
            tableCount > 100
        ) {
            showToast("Jumlah meja harus antara 1 sampai 100.");
            return;
        }

        // Validasi alamat website
        let baseUrl;

        try {

            if (!baseInput) {
                throw new Error("Alamat website belum diisi.");
            }

            const normalizedBase = baseInput.endsWith("/")
                ? baseInput
                : baseInput + "/";

            baseUrl = new URL(normalizedBase);

            if (
                !["http:", "https:"].includes(baseUrl.protocol) ||
                baseUrl.search ||
                baseUrl.hash
            ) {
                throw new Error("Alamat website tidak valid.");
            }

        } catch (error) {

            showToast(error.message || "Alamat website tidak valid.");
            return;

        }

        // Bersihkan hasil sebelumnya
        qrGrid.innerHTML = "";

        // Buat QR Code setiap meja
        for (let i = 1; i <= tableCount; i++) {

            const tableNumber = String(i).padStart(2, "0");

            // Buat alamat tujuan QR Code
            const targetUrl = new URL("index.html", baseUrl);

            targetUrl.searchParams.set("meja", tableNumber);

            // Buat kartu meja
            const card = document.createElement("div");

            card.className = "qr-card";

            card.innerHTML = `
                <h3>Meja ${tableNumber}</h3>

                <div class="qr-image"></div>

                <p class="qr-url"></p>

                <button class="qr-download" type="button">
                    ↓ Unduh QR Code
                </button>
            `;

            const qrImage = card.querySelector(".qr-image");

            const qrUrl = card.querySelector(".qr-url");

            qrUrl.textContent = targetUrl.href;

            // Generate QR
            try {

                new QRCode(qrImage, {
                    text: targetUrl.href,
                    width: 180,
                    height: 180,
                    colorDark: "#000000",
                    colorLight: "#ffffff",
                    correctLevel: QRCode.CorrectLevel.H
                });

            } catch (error) {

                console.error("QR gagal dibuat:", error);

                showToast("Gagal membuat QR Code.");
                return;

            }

            // Tombol unduh
            const downloadButton = card.querySelector(".qr-download");

            downloadButton.addEventListener("click", function () {

                const canvas = qrImage.querySelector("canvas");

                const image = qrImage.querySelector("img");

                let imageUrl = "";

                if (canvas) {
                    imageUrl = canvas.toDataURL("image/png");
                } else if (image && image.src) {
                    imageUrl = image.src;
                }

                if (!imageUrl) {
                    showToast("Gambar QR belum siap.");
                    return;
                }

                const link = document.createElement("a");

                link.href = imageUrl;

                link.download = `QR-Meja-${tableNumber}.png`;

                document.body.appendChild(link);

                link.click();

                link.remove();

            });

            qrGrid.appendChild(card);

        }

        qrResultInfo.textContent =
            `${tableCount} QR Code berhasil dibuat.`;

        showToast("QR Code berhasil dibuat!");

    });

}
