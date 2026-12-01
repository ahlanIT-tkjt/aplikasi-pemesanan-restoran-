
// ============================================
// RASA NUSANTARA - CASHIER SYSTEM
// ============================================


// ============================================
// 1. KONFIGURASI
// ============================================

const ORDER_KEY = "pesananRestoran";

const ORDER_STATUSES = [
    "Menunggu konfirmasi",
    "Diterima",
    "Sedang diproses",
    "Selesai"
];


// ============================================
// 2. VARIABEL
// ============================================

let orders = [];

let searchKeyword = "";

let selectedStatus = "Semua";

let toastTimer;


// ============================================
// 3. ELEMEN HTML
// ============================================

const dashboardPage = document.getElementById("dashboardPage");
const ordersPage = document.getElementById("ordersPage");

const pageTitle = document.getElementById("pageTitle");

const totalOrders = document.getElementById("totalOrders");
const pendingOrders = document.getElementById("pendingOrders");
const processingOrders = document.getElementById("processingOrders");
const completedOrders = document.getElementById("completedOrders");

const recentOrdersTable = document.getElementById("recentOrdersTable");

const ordersGrid = document.getElementById("ordersGrid");

const sidebarOrderCount = document.getElementById("sidebarOrderCount");

const orderSearch = document.getElementById("orderSearch");

const statusFilter = document.getElementById("statusFilter");

const refreshButton = document.getElementById("refreshButton");

const sidebarToggle = document.getElementById("sidebarToggle");

const sidebar = document.getElementById("sidebar");

const sidebarOverlay = document.getElementById("sidebarOverlay");

const detailModal = document.getElementById("detailModal");

const detailContent = document.getElementById("detailContent");

const closeDetail = document.getElementById("closeDetail");

const toast = document.getElementById("toast");


// ============================================
// 4. FUNGSI PENYIMPANAN
// ============================================

function getOrders() {

    try {

        const data = localStorage.getItem(ORDER_KEY);

        const parsedData = data ? JSON.parse(data) : [];

        return Array.isArray(parsedData) ? parsedData : [];

    } catch (error) {

        console.error("Gagal membaca pesanan:", error);

        return [];

    }

}


function saveOrders() {

    try {

        localStorage.setItem(
            ORDER_KEY,
            JSON.stringify(orders)
        );

        return true;

    } catch (error) {

        console.error("Gagal menyimpan pesanan:", error);

        showToast("Gagal menyimpan perubahan pesanan.");

        return false;

    }

}


// ============================================
// 5. FORMAT RUPIAH
// ============================================

function formatRupiah(number) {

    return new Intl.NumberFormat("id-ID", {

        style: "currency",

        currency: "IDR",

        minimumFractionDigits: 0

    }).format(Number(number) || 0);

}


// ============================================
// 6. KEAMANAN HTML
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
// 7. FORMAT TANGGAL
// ============================================

function formatDate(dateString) {

    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
        return "-";
    }

    return date.toLocaleString("id-ID", {

        day: "2-digit",

        month: "short",

        year: "numeric",

        hour: "2-digit",

        minute: "2-digit"

    });

}


// ============================================
// 8. STATUS BADGE
// ============================================

function getStatusClass(status) {

    switch (status) {

        case "Menunggu konfirmasi":
            return "status-pending";

        case "Diterima":
            return "status-accepted";

        case "Sedang diproses":
            return "status-processing";

        case "Selesai":
            return "status-completed";

        default:
            return "status-pending";

    }

}


function getStatusBadge(status) {

    return `
        <span class="status-badge ${getStatusClass(status)}">
            ${escapeHTML(status)}
        </span>
    `;

}


// ============================================
// 9. MEMPERBARUI TANGGAL
// ============================================

function updateDate() {

    const currentDate = document.getElementById("currentDate");

    if (currentDate) {

        currentDate.textContent = new Date().toLocaleDateString(
            "id-ID",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

    }

    const currentYear = document.getElementById("currentYear");

    if (currentYear) {

        currentYear.textContent = new Date().getFullYear();

    }

}


// ============================================
// 10. DASHBOARD STATISTIK
// ============================================

function renderStatistics() {

    const total = orders.length;

    const pending = orders.filter(order =>
        order.status === "Menunggu konfirmasi"
    ).length;

    const processing = orders.filter(order =>
        order.status === "Sedang diproses"
    ).length;

    const completed = orders.filter(order =>
        order.status === "Selesai"
    ).length;


    totalOrders.textContent = total;

    pendingOrders.textContent = pending;

    processingOrders.textContent = processing;

    completedOrders.textContent = completed;

    sidebarOrderCount.textContent = pending;

}


// ============================================
// 11. TABEL PESANAN TERBARU
// ============================================

function renderRecentOrders() {

    const recentOrders = [...orders]
        .sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        )
        .slice(0, 5);


    if (recentOrders.length === 0) {

        recentOrdersTable.innerHTML = `

            <tr>
                <td colspan="6" class="empty-table">
                    Belum ada pesanan yang masuk.
                </td>
            </tr>

        `;

        return;

    }


    recentOrdersTable.innerHTML = recentOrders.map(order => {

        return `

            <tr>

                <td class="order-id">
                    ${escapeHTML(order.id)}
                </td>

                <td class="customer-cell">
                    ${escapeHTML(order.customerName)}
                </td>

                <td>
                    Meja ${escapeHTML(order.tableNumber)}
                </td>

                <td>
                    ${formatRupiah(order.total)}
                </td>

                <td>
                    ${getStatusBadge(order.status)}
                </td>

                <td>
                    <button
                        class="view-button"
                        data-action="detail"
                        data-id="${escapeHTML(order.id)}"
                    >
                        Detail
                    </button>
                </td>

            </tr>

        `;

    }).join("");

}


// ============================================
// 12. DAFTAR PESANAN
// ============================================

function renderOrders() {

    const filteredOrders = [...orders]
        .sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        )
        .filter(order => {

            const keyword = searchKeyword.toLowerCase();

            const matchesSearch =

                String(order.id || "")
                    .toLowerCase()
                    .includes(keyword) ||

                String(order.customerName || "")
                    .toLowerCase()
                    .includes(keyword) ||

                String(order.tableNumber || "")
                    .toLowerCase()
                    .includes(keyword);


            const matchesStatus =

                selectedStatus === "Semua" ||
                order.status === selectedStatus;


            return matchesSearch && matchesStatus;

        });


    if (filteredOrders.length === 0) {

        ordersGrid.innerHTML = `

            <div class="empty-orders">

                <div>📋</div>

                <h3>Tidak Ada Pesanan</h3>

                <p>
                    Belum ada pesanan yang sesuai dengan pencarian Anda.
                </p>

            </div>

        `;

        return;

    }


    ordersGrid.innerHTML = filteredOrders.map(order => {

        const items = Array.isArray(order.items)
            ? order.items
            : [];


        const itemHTML = items.map(item => {

            return `

                <div class="order-item-row">

                    <span>
                        ${escapeHTML(item.name)}
                        × ${Number(item.quantity) || 0}
                    </span>

                    <span>
                        ${formatRupiah(
                            item.subtotal ??
                            (Number(item.price) * Number(item.quantity))
                        )}
                    </span>

                </div>

            `;

        }).join("");


        const currentIndex = ORDER_STATUSES.indexOf(order.status);

        const nextStatus = ORDER_STATUSES[currentIndex + 1];

        const isCompleted = order.status === "Selesai";


        return `

            <article class="order-card">

                <div class="order-card-header">

                    <div>

                        <h3>
                            ${escapeHTML(order.id)}
                        </h3>

                        <small>
                            ${formatDate(order.createdAt)}
                        </small>

                    </div>

                    ${getStatusBadge(order.status)}

                </div>


                <div class="order-customer">

                    <strong>
                        ${escapeHTML(order.customerName)}
                    </strong>

                    <p>
                        Nomor Meja: ${escapeHTML(order.tableNumber)}
                    </p>

                </div>


                <div class="order-items-list">

                    ${itemHTML}

                </div>


                <div class="order-total">

                    <span>Total Pembayaran</span>

                    <strong>
                        ${formatRupiah(order.total)}
                    </strong>

                </div>


                ${order.note ? `

                    <div class="order-note">

                        <strong>Catatan:</strong>
                        ${escapeHTML(order.note)}

                    </div>

                ` : ""}


                <div class="order-actions">

                    <button
                        class="action-detail"
                        data-action="detail"
                        data-id="${escapeHTML(order.id)}"
                    >
                        Lihat Detail
                    </button>


                    <button
                        class="action-next"
                        data-action="next"
                        data-id="${escapeHTML(order.id)}"
                        ${isCompleted ? "disabled" : ""}
                    >

                        ${isCompleted
                            ? "Pesanan Selesai ✓"
                            : "✓ " + escapeHTML(nextStatus)
                        }

                    </button>

                </div>

            </article>

        `;

    }).join("");

}


// ============================================
// 13. PERBARUI SEMUA TAMPILAN
// ============================================

function renderAll() {

    orders = getOrders();

    renderStatistics();

    renderRecentOrders();

    renderOrders();

}


// ============================================
// 14. UPDATE STATUS PESANAN
// ============================================

function updateOrderStatus(orderId) {

    const orderIndex = orders.findIndex(
        order => order.id === orderId
    );

    if (orderIndex === -1) {

        showToast("Pesanan tidak ditemukan.");

        return;

    }


    const order = orders[orderIndex];

    const currentIndex = ORDER_STATUSES.indexOf(order.status);


    if (
        currentIndex === -1 ||
        currentIndex === ORDER_STATUSES.length - 1
    ) {

        showToast("Status pesanan sudah selesai.");

        return;

    }


    const nextStatus = ORDER_STATUSES[currentIndex + 1];


    const previousStatus = order.status;

    order.status = nextStatus;

    order.updatedAt = new Date().toISOString();


    if (!saveOrders()) {

        order.status = previousStatus;

        return;

    }


    renderAll();

    showToast(
        "Status pesanan berhasil diperbarui: " + nextStatus
    );


    console.log(
        "Status pesanan diperbarui:",
        orderId,
        nextStatus
    );

}


// ============================================
// 15. AKSI PADA KARTU DAN TABEL
// ============================================

function handleOrderAction(event) {

    const button = event.target.closest("[data-action]");

    if (!button) return;


    const action = button.dataset.action;

    const orderId = button.dataset.id;


    if (action === "next") {

        updateOrderStatus(orderId);

    }


    if (action === "detail") {

        showOrderDetail(orderId);

    }

}


ordersGrid.addEventListener("click", handleOrderAction);

recentOrdersTable.addEventListener("click", handleOrderAction);


// ============================================
// 16. DETAIL PESANAN
// ============================================

function showOrderDetail(orderId) {

    const order = orders.find(
        item => item.id === orderId
    );

    if (!order) return;


    const items = Array.isArray(order.items)
        ? order.items
        : [];


    const itemHTML = items.map(item => {

        return `

            <div class="order-item-row">

                <span>
                    ${escapeHTML(item.name)}
                    × ${Number(item.quantity) || 0}
                </span>

                <span>
                    ${formatRupiah(item.subtotal)}
                </span>

            </div>

        `;

    }).join("");


    detailContent.innerHTML = `

        <div class="detail-info">

            <div>
                <small>Nomor Pesanan</small>
                <strong>${escapeHTML(order.id)}</strong>
            </div>

            <div>
                <small>Nama Pelanggan</small>
                <strong>${escapeHTML(order.customerName)}</strong>
            </div>

            <div>
                <small>Nomor Meja</small>
                <strong>${escapeHTML(order.tableNumber)}</strong>
            </div>

            <div>
                <small>Waktu Pemesanan</small>
                <strong>${formatDate(order.createdAt)}</strong>
            </div>

        </div>


        <h3 class="detail-title">Rincian Pesanan</h3>

        <div class="detail-items">

            ${itemHTML}

        </div>


        <div class="detail-total">

            <span>Total Pembayaran</span>

            <strong>
                ${formatRupiah(order.total)}
            </strong>

        </div>


        <div style="margin-top:20px;">

            <p style="font-size:11px; color:#777; margin-bottom:8px;">
                Status Pesanan
            </p>

            ${getStatusBadge(order.status)}

        </div>


        ${order.note ? `

            <div class="order-note" style="margin-top:15px;">
                <strong>Catatan pelanggan:</strong>
                ${escapeHTML(order.note)}
            </div>

        ` : ""}

    `;


    detailModal.classList.add("active");

}


function closeDetailModal() {

    detailModal.classList.remove("active");

}


closeDetail.addEventListener("click", closeDetailModal);


detailModal.addEventListener("click", function(event) {

    if (event.target === detailModal) {

        closeDetailModal();

    }

});


// ============================================
// 17. PENCARIAN PESANAN
// ============================================

orderSearch.addEventListener("input", function() {

    searchKeyword = this.value.trim();

    renderOrders();

});


// ============================================
// 18. FILTER STATUS
// ============================================

statusFilter.addEventListener("change", function() {

    selectedStatus = this.value;

    renderOrders();

});


// ============================================
// 19. NAVIGASI DASHBOARD
// ============================================

function navigatePage(page) {

    const showDashboard = page !== "pesanan";

    dashboardPage.classList.toggle("hidden", !showDashboard);

    ordersPage.classList.toggle("hidden", showDashboard);

    pageTitle.textContent = showDashboard
        ? "Dashboard"
        : "Pesanan Masuk";


    document.querySelectorAll(".sidebar-link[data-page]")
        .forEach(link => {

            link.classList.toggle(
                "active",
                link.dataset.page === (
                    showDashboard ? "dashboard" : "pesanan"
                )
            );

        });


    closeSidebar();

}


function handleNavigation() {

    const page = window.location.hash.replace("#", "");

    navigatePage(page);

}


window.addEventListener("hashchange", handleNavigation);


// Navigasi pertama kali

handleNavigation();


// ============================================
// 20. SIDEBAR MOBILE
// ============================================

function openSidebar() {

    sidebar.classList.add("active");

    sidebarOverlay.classList.add("active");

}


function closeSidebar() {

    sidebar.classList.remove("active");

    sidebarOverlay.classList.remove("active");

}


sidebarToggle.addEventListener("click", openSidebar);

sidebarOverlay.addEventListener("click", closeSidebar);


// ============================================
// 21. TOMBOL REFRESH
// ============================================

refreshButton.addEventListener("click", function() {

    renderAll();

    showToast("Data pesanan berhasil diperbarui.");

});


// ============================================
// 22. SINKRONISASI DATA PESANAN
// ============================================

// Memperbarui tampilan jika ada perubahan
// LocalStorage dari halaman pelanggan atau kasir lain.

window.addEventListener("storage", function(event) {

    if (event.key === ORDER_KEY) {

        renderAll();

        showToast("Ada pembaruan data pesanan.");

    }

});


// ============================================
// 23. NOTIFIKASI
// ============================================

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function() {

        toast.classList.remove("show");

    }, 3000);

}


// ============================================
// 24. INISIALISASI APLIKASI
// ============================================

updateDate();

renderAll();

console.log("Dashboard kasir berhasil dijalankan.");

