
// =====================================
// NAVBAR MOBILE
// =====================================

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", function () {

        menuToggle.classList.toggle("active");
        navMenu.classList.toggle("active");

        const isOpen = navMenu.classList.contains("active");

        menuToggle.setAttribute("aria-expanded", isOpen);
    });

    // Tutup menu ketika link diklik
    navMenu.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", function () {

            menuToggle.classList.remove("active");
            navMenu.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        });

    });

}


// =====================================
// TAHUN OTOMATIS FOOTER
// =====================================

const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}


// =====================================
// ANIMASI SCROLL
// =====================================

const revealElements = document.querySelectorAll(
    ".about-container, .menu-card, .feature-card, .section-heading, .cta-container"
);

revealElements.forEach(element => {
    element.classList.add("reveal");
});

if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("active");

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.12
        }
    );

    revealElements.forEach(element => {
        observer.observe(element);
    });

} else {

    revealElements.forEach(element => {
        element.classList.add("active");
    });

}


// =====================================
// MEMBACA NOMOR MEJA DARI QR CODE
// =====================================

// Contoh URL QR Code:
// index.html?meja=01
// index.html?meja=02
// index.html?meja=03

const urlParams = new URLSearchParams(window.location.search);

const nomorMeja = urlParams.get("meja");

if (nomorMeja && /^[a-zA-Z0-9-]{1,20}$/.test(nomorMeja)) {

    localStorage.setItem("nomorMeja", nomorMeja);

    console.log("Nomor meja:", nomorMeja);

} else {

    console.log(
        "Pengunjung membuka halaman tanpa nomor meja."
    );

}


// =====================================
// INFORMASI HALAMAN
// =====================================

console.log("Rasa Nusantara Restaurant");
console.log("Website berhasil dijalankan.");

// =====================================
// MEMUAT INFORMASI RESTORAN
// =====================================

function loadRestaurantInformation() {

    const savedSettings = localStorage.getItem("infoRestoran");

    if (!savedSettings) return;

    let settings;

    try {
        settings = JSON.parse(savedSettings);
    } catch (error) {
        console.error("Data restoran tidak valid:", error);
        return;
    }

    const updateText = (id, value) => {
        const element = document.getElementById(id);

        if (element && value) {
            element.textContent = value;
        }
    };

    updateText("restaurantNameNav", settings.name);
    updateText("restaurantNameFooter", settings.name);

    updateText("restaurantTaglineNav", settings.tagline);
    updateText("restaurantTaglineFooter", settings.tagline);

    updateText("restaurantDescriptionHome", settings.description);

    updateText("restaurantAddressHome", "📍 " + settings.address);
    updateText("restaurantPhoneHome", "📞 " + settings.phone);
    updateText("restaurantEmailHome", "✉️ " + settings.email);

    const heroImage = document.getElementById("restaurantHeroImage");

    if (heroImage && settings.heroImage) {
        heroImage.src = settings.heroImage;
    }
}

loadRestaurantInformation();
