
/* ==========================================
   GLOBALSTEPPER
   COMPLETE WEBSITE JAVASCRIPT
   GLOBAL NOT LOCAL
   ESTABLISHED IN 2022
========================================== */

"use strict";

/* ==========================================
   SETTINGS AND STORAGE KEYS
========================================== */

const CART_STORAGE_KEY = "globalstepperCart";
const WISHLIST_STORAGE_KEY = "globalstepperWishlist";
const THEME_STORAGE_KEY = "globalstepperTheme";

/* ==========================================
   SOLD OUT ARCHIVE PRODUCTS
========================================== */

const ARCHIVE_SOLD_OUT_IDS = new Set([
    "1",
    "2",
    "3",
    "4"
]);

/* ==========================================
   GLOBALSTEPPER PRODUCT DATABASE
========================================== */

const products = [

    {
        id: "1",
        name: "Grey No Love Lost Tracksuit",
        price: 195,
        image: "images/global tracksuit 1.jpeg",
        category: "Tracksuits",
        description:
            "A premium grey tracksuit featuring the GLOBALSTEPPER No Love Lost design.",
        soldOut: true
    },

    {
        id: "2",
        name: "Black Been Da Goat Tracksuit",
        price: 195,
        image: "images/global tracksuit 2.jpeg",
        category: "Tracksuits",
        description:
            "A statement black tracksuit featuring the GLOBALSTEPPER Been Da Goat design.",
        soldOut: true
    },

    {
        id: "3",
        name: "Signature Tracksuit",
        price: 195,
        image: "images/global tracksuit 3.jpeg",
        category: "Tracksuits",
        description:
            "A signature GLOBALSTEPPER tracksuit made for a bold streetwear look.",
        soldOut: true
    },

    {
        id: "4",
        name: "Grey Logo Short Set",
        price: 130,
        image: "images/shortset.jpeg",
        category: "Short Sets",
        description:
            "A matching grey T-shirt and shorts set with GLOBALSTEPPER branding.",
        soldOut: true
    }

];

/* ==========================================
   PRODUCT HELPER FUNCTIONS
========================================== */

function getProductById(id) {

    return products.find(
        product => String(product.id) === String(id)
    ) || null;

}

function isArchiveSoldOut(id) {

    return ARCHIVE_SOLD_OUT_IDS.has(String(id));

}

function formatPrice(price) {

    return new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "GBP"
    }).format(Number(price) || 0);

}

/* ==========================================
   SAFE LOCAL STORAGE
========================================== */

function readStorage(key) {

    try {

        const storedValue = localStorage.getItem(key);

        if (!storedValue) {
            return [];
        }

        const parsedValue = JSON.parse(storedValue);

        return Array.isArray(parsedValue)
            ? parsedValue
            : [];

    } catch (error) {

        console.warn(
            "GLOBALSTEPPER storage read error:",
            error
        );

        return [];

    }

}

function writeStorage(key, value) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch (error) {

        console.warn(
            "GLOBALSTEPPER storage write error:",
            error
        );

        return false;

    }

}

/* ==========================================
   SAFE HTML TEXT
========================================== */

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}

/* ==========================================
   SHOPPING CART STORAGE
========================================== */

function getCart() {

    const cart = readStorage(CART_STORAGE_KEY);

    return cart.filter(item =>

        item &&
        !isArchiveSoldOut(item.id) &&
        Number.isFinite(Number(item.price)) &&
        Number(item.quantity) > 0

    );

}

function saveCart(cart) {

    const availableItems = cart.filter(item =>

        item &&
        !isArchiveSoldOut(item.id)

    );

    const saved = writeStorage(
        CART_STORAGE_KEY,
        availableItems
    );

    if (!saved) {
        return false;
    }

    updateCartCount();

    document.dispatchEvent(
        new CustomEvent("globalstepper:cart-changed")
    );

    return true;

}

/* ==========================================
   REMOVE SOLD OUT ITEMS FROM CART
========================================== */

function removeSoldOutFromCart() {

    const originalCart = readStorage(
        CART_STORAGE_KEY
    );

    const availableCart = originalCart.filter(item =>

        item &&
        !isArchiveSoldOut(item.id)

    );

    if (
        availableCart.length !== originalCart.length
    ) {

        saveCart(availableCart);

    }

}

/* ==========================================
   UPDATE CART COUNTER
========================================== */

function updateCartCount() {

    const cart = getCart();

    const total = cart.reduce(
        (sum, item) =>
            sum + (Number(item.quantity) || 0),
        0
    );

    document.querySelectorAll(
        "#cart-count, .cart-count, [data-cart-count]"
    ).forEach(element => {

        element.textContent = String(total);

    });

}

/* ==========================================
   COPYRIGHT YEAR
========================================== */

function updateCopyrightYear() {

    const currentYear = new Date().getFullYear();

    document.querySelectorAll(
        "#current-year, .current-year, [data-current-year]"
    ).forEach(element => {

        element.textContent = String(currentYear);

    });

}

/* ==========================================
   END OF PART 1
========================================== */

/* ==========================================
   GLOBALSTEPPER WISHLIST SYSTEM
========================================== */

/* GET SAVED PRODUCTS */

function getWishlist() {

    const savedItems = readStorage(
        WISHLIST_STORAGE_KEY
    );

    const validIds = savedItems
        .map(item => {

            if (item && typeof item === "object") {
                return String(item.id);
            }

            return String(item);

        })
        .filter(id => getProductById(id));

    return [...new Set(validIds)];

}

/* ==========================================
   SAVE WISHLIST
========================================== */

function saveWishlist(wishlist) {

    const cleanWishlist = [...new Set(
        wishlist.map(String)
    )].filter(id => getProductById(id));

    const saved = writeStorage(
        WISHLIST_STORAGE_KEY,
        cleanWishlist
    );

    if (!saved) {
        return false;
    }

    updateWishlistCount();
    updateWishlistButtons();

    document.dispatchEvent(
        new CustomEvent(
            "globalstepper:wishlist-changed",
            { bubbles: true }
        )
    );

    return true;

}

/* ==========================================
   CHECK IF PRODUCT IS SAVED
========================================== */

function isInWishlist(productId) {

    return getWishlist().includes(
        String(productId)
    );

}

/* ==========================================
   ADD PRODUCT TO WISHLIST
========================================== */

function addToWishlist(productId) {

    const id = String(productId);

    if (!getProductById(id)) {
        return false;
    }

    const wishlist = getWishlist();

    if (!wishlist.includes(id)) {

        wishlist.push(id);

        return saveWishlist(wishlist);

    }

    return true;

}

/* ==========================================
   REMOVE PRODUCT FROM WISHLIST
========================================== */

function removeFromWishlist(productId) {

    const id = String(productId);

    const wishlist = getWishlist().filter(
        item => item !== id
    );

    return saveWishlist(wishlist);

}

/* ==========================================
   TOGGLE WISHLIST PRODUCT
========================================== */

function toggleWishlist(productId) {

    const id = String(productId);

    if (!getProductById(id)) {
        return false;
    }

    if (isInWishlist(id)) {

        return removeFromWishlist(id);

    }

    return addToWishlist(id);

}

/* ==========================================
   CLEAR WISHLIST
========================================== */

function clearWishlist() {

    return saveWishlist([]);

}

/* ==========================================
   UPDATE WISHLIST COUNTER
========================================== */

function updateWishlistCount() {

    const total = getWishlist().length;

    document.querySelectorAll(
        "#wishlist-count, " +
        ".wishlist-count, " +
        "[data-wishlist-count]"
    ).forEach(element => {

        element.textContent = String(total);

    });

}

/* ==========================================
   GET PRODUCT ID FROM BUTTON
========================================== */

function getWishlistButtonId(button) {

    const productCard = button.closest(
        "[data-product-id], [data-id]"
    );

    return String(

        button.dataset.productId ||
        button.dataset.id ||
        productCard?.dataset.productId ||
        productCard?.dataset.id ||
        ""

    );

}

/* ==========================================
   UPDATE WISHLIST HEARTS
========================================== */

function updateWishlistButtons() {

    const wishlist = getWishlist();

    document.querySelectorAll(
        ".wishlist-button, " +
        ".wishlist-btn, " +
        ".gs-wishlist-button, " +
        "[data-wishlist-toggle]"
    ).forEach(button => {

        const id = getWishlistButtonId(button);

        if (!getProductById(id)) {
            return;
        }

        const active = wishlist.includes(id);

        button.classList.toggle(
            "active",
            active
        );

        button.classList.toggle(
            "is-active",
            active
        );

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

        button.setAttribute(
            "aria-label",
            active
                ? "Remove from wishlist"
                : "Add to wishlist"
        );

        button.setAttribute(
            "title",
            active
                ? "Remove from wishlist"
                : "Add to wishlist"
        );

        const heartIcon = button.querySelector(
            ".heart-icon, .wishlist-icon"
        );

        if (heartIcon) {

            heartIcon.textContent =
                active ? "♥" : "♡";

        } else if (!button.querySelector("svg, i")) {

            button.textContent =
                active ? "♥" : "♡";

        }

        const svgHeart = button.querySelector("svg");

        if (svgHeart) {

            svgHeart.style.fill =
                active ? "currentColor" : "none";

        }

        const icon = button.querySelector(
            ".fa-heart"
        );

        if (icon) {

            icon.classList.toggle(
                "fa-solid",
                active
            );

            icon.classList.toggle(
                "fa-regular",
                !active
            );

            icon.classList.toggle(
                "fas",
                active
            );

            icon.classList.toggle(
                "far",
                !active
            );

        }

    });

}

/* ==========================================
   WISHLIST NOTIFICATIONS
========================================== */

let wishlistNotificationTimer;

function showWishlistNotification(message) {

    let notification = document.getElementById(
        "gs-wishlist-notification"
    );

    if (!notification) {

        notification = document.createElement("div");

        notification.id =
            "gs-wishlist-notification";

        notification.setAttribute(
            "role",
            "status"
        );

        notification.setAttribute(
            "aria-live",
            "polite"
        );

        Object.assign(notification.style, {

            position: "fixed",
            bottom: "25px",
            right: "20px",
            maxWidth: "calc(100vw - 40px)",
            padding: "16px 22px",
            background: "#111111",
            color: "#ffffff",
            border: "1px solid #333333",
            fontFamily: "Inter, Arial, sans-serif",
            fontSize: "12px",
            fontWeight: "600",
            letterSpacing: "1px",
            textTransform: "uppercase",
            zIndex: "99999",
            pointerEvents: "none",
            opacity: "0",
            transition: "opacity 0.25s ease"

        });

        document.body.appendChild(notification);

    }

    clearTimeout(wishlistNotificationTimer);

    notification.textContent = message;

    notification.style.opacity = "1";

    wishlistNotificationTimer = setTimeout(() => {

        notification.style.opacity = "0";

    }, 2500);

}

/* ==========================================
   INITIALISE WISHLIST FUNCTIONALITY
========================================== */

let wishlistInitialised = false;

function initialiseWishlist() {

    updateWishlistCount();
    updateWishlistButtons();

    if (wishlistInitialised) {
        return;
    }

    wishlistInitialised = true;

    document.addEventListener("click", event => {

        const button = event.target.closest(

            ".wishlist-button, " +
            ".wishlist-btn, " +
            ".gs-wishlist-button, " +
            "[data-wishlist-toggle]"

        );

        if (!button) {
            return;
        }

        const productId = getWishlistButtonId(
            button
        );

        if (!getProductById(productId)) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const wasSaved = isInWishlist(productId);

        const success = toggleWishlist(productId);

        if (!success) {

            showWishlistNotification(
                "Unable to update wishlist"
            );

            return;

        }

        showWishlistNotification(

            wasSaved
                ? "Removed from wishlist"
                : "Added to wishlist"

        );

    });

    /* UPDATE WHEN STORAGE CHANGES */

    window.addEventListener("storage", event => {

        if (
            event.key === WISHLIST_STORAGE_KEY ||
            event.key === null
        ) {

            updateWishlistCount();
            updateWishlistButtons();

        }

    });

    /* UPDATE AFTER RETURNING TO A PAGE */

    window.addEventListener("pageshow", () => {

        updateWishlistCount();
        updateWishlistButtons();

    });

    /* UPDATE AFTER WISHLIST PAGE CHANGES */

    window.addEventListener(
        "globalstepper:wishlist-changed",
        () => {

            updateWishlistCount();
            updateWishlistButtons();

        }
    );

}

/* ==========================================
   END OF PART 2
========================================== */

/* ==========================================
   GLOBALSTEPPER MOBILE NAVIGATION
========================================== */

function initialiseMobileNavigation() {

    const menuToggle = document.getElementById(
        "menu-toggle"
    );

    const navLinks = document.getElementById(
        "nav-links"
    );

    if (!menuToggle || !navLinks) {
        return;
    }

    function openMenu() {

        navLinks.classList.add("show");

        menuToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        menuToggle.setAttribute(
            "aria-label",
            "Close navigation menu"
        );

        menuToggle.textContent = "✕";

    }

    function closeMenu() {

        navLinks.classList.remove(
            "show",
            "active",
            "open"
        );

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

        menuToggle.textContent = "☰";

    }

    menuToggle.addEventListener("click", event => {

        event.preventDefault();

        const isOpen =
            menuToggle.getAttribute(
                "aria-expanded"
            ) === "true";

        if (isOpen) {

            closeMenu();

        } else {

            openMenu();

        }

    });

    /* CLOSE AFTER SELECTING A PAGE */

    navLinks.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", closeMenu);

    });

    /* CLOSE WHEN CLICKING OUTSIDE */

    document.addEventListener("click", event => {

        if (
            !navLinks.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {

            closeMenu();

        }

    });

    /* CLOSE USING ESCAPE KEY */

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            menuToggle.getAttribute(
                "aria-expanded"
            ) === "true"
        ) {

            closeMenu();

            menuToggle.focus();

        }

    });

    /* RESET ON DESKTOP */

    window.addEventListener("resize", () => {

        if (window.innerWidth > 900) {

            closeMenu();

        }

    });

    closeMenu();

}

/* ==========================================
   ACTIVE NAVIGATION LINKS
========================================== */

function initialiseActiveNavigation() {

    const currentPage =

        window.location.pathname
            .split("/")
            .pop() || "index.html";

    document.querySelectorAll(
        "#nav-links a, .unified-links a"
    ).forEach(link => {

        const linkPage = new URL(
            link.href,
            window.location.href
        ).pathname.split("/").pop() || "index.html";

        const isActive =
            linkPage === currentPage;

        link.classList.toggle(
            "active",
            isActive
        );

        if (isActive) {

            link.setAttribute(
                "aria-current",
                "page"
            );

        } else {

            link.removeAttribute(
                "aria-current"
            );

        }

    });

}

/* ==========================================
   GLOBALSTEPPER LOADING SCREEN
========================================== */

function initialiseLoader() {

    const loader = document.querySelector(

        "#loader, " +
        "#page-loader, " +
        "#globalstepper-loader, " +
        ".gs-loader, " +
        ".loading-screen"

    );

    if (!loader) {
        return;
    }

    const startTime = Date.now();

    const minimumDuration = 500;

    let loaderFinished = false;

    function hideLoader() {

        if (loaderFinished) {
            return;
        }

        loaderFinished = true;

        const elapsedTime =
            Date.now() - startTime;

        const remainingTime = Math.max(
            0,
            minimumDuration - elapsedTime
        );

        setTimeout(() => {

            loader.style.transition =
                "opacity 0.4s ease";

            loader.style.opacity = "0";

            loader.style.pointerEvents = "none";

            loader.setAttribute(
                "aria-hidden",
                "true"
            );

            document.body.classList.remove(
                "loading",
                "is-loading"
            );

            document.documentElement.classList.remove(
                "loading",
                "is-loading"
            );

            setTimeout(() => {

                loader.classList.add(
                    "hidden",
                    "is-hidden"
                );

                loader.hidden = true;

                loader.style.display = "none";

            }, 400);

        }, remainingTime);

    }

    /* HIDE WHEN PAGE FINISHES LOADING */

    if (document.readyState === "complete") {

        hideLoader();

    } else {

        window.addEventListener(
            "load",
            hideLoader,
            { once: true }
        );

    }

    /* PREVENT LOADER GETTING STUCK */

    setTimeout(hideLoader, 3500);

}

/* ==========================================
   HERO VIDEO COMPATIBILITY
   IPHONE / SAFARI / DESKTOP
========================================== */

function initialiseHeroVideo() {

    const videos = document.querySelectorAll(

        ".hero-video, " +
        "#hero-video, " +
        ".hero video"

    );

    videos.forEach(video => {

        if (!(video instanceof HTMLVideoElement)) {
            return;
        }

        video.muted = true;

        video.defaultMuted = true;

        video.autoplay = true;

        video.loop = true;

        video.playsInline = true;

        video.setAttribute("muted", "");

        video.setAttribute("playsinline", "");

        video.setAttribute(
            "webkit-playsinline",
            ""
        );

        function playVideo() {

            if (document.hidden) {
                return;
            }

            const playPromise = video.play();

            if (playPromise !== undefined) {

                playPromise.catch(() => {

                    console.warn(
                        "Hero video autoplay unavailable."
                    );

                });

            }

        }

        playVideo();

        /* RETRY WHEN USER INTERACTS */

        document.addEventListener(
            "pointerdown",
            playVideo,
            { once: true }
        );

        /* RESUME AFTER RETURNING TO WEBSITE */

        document.addEventListener(
            "visibilitychange",
            () => {

                if (document.hidden) {

                    video.pause();

                } else {

                    playVideo();

                }

            }
        );

        window.addEventListener(
            "pageshow",
            playVideo
        );

    });

}

/* ==========================================
   SCROLL REVEAL ANIMATIONS
========================================== */

function initialiseScrollAnimations() {

    const elements = document.querySelectorAll(

        "[data-reveal], " +
        ".reveal-on-scroll, " +
        ".scroll-reveal"

    );

    if (!elements.length) {
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        reducedMotion ||
        !("IntersectionObserver" in window)
    ) {

        elements.forEach(element => {

            element.classList.add(
                "visible",
                "is-visible",
                "revealed"
            );

        });

        return;

    }

    const observer = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "visible",
                        "is-visible",
                        "revealed"
                    );

                    observer.unobserve(
                        entry.target
                    );

                }

            });

        },

        {
            threshold: 0.1
        }

    );

    elements.forEach(element => {

        observer.observe(element);

    });

}

/* ==========================================
   BACK TO TOP BUTTON
========================================== */

function initialiseBackToTop() {

    const button = document.querySelector(

        "#back-to-top, " +
        ".back-to-top, " +
        "#scroll-top"

    );

    if (!button) {
        return;
    }

    function updateButton() {

        const shouldShow =
            window.scrollY > 500;

        button.classList.toggle(
            "visible",
            shouldShow
        );

        button.classList.toggle(
            "show",
            shouldShow
        );

        button.hidden = !shouldShow;

    }

    window.addEventListener(
        "scroll",
        updateButton,
        { passive: true }
    );

    button.addEventListener("click", event => {

        event.preventDefault();

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        window.scrollTo({

            top: 0,

            behavior: reducedMotion
                ? "auto"
                : "smooth"

        });

    });

    updateButton();

}

/* ==========================================
   CONSISTENT WEBSITE THEME
========================================== */

function initialiseWebsiteTheme() {

    document.documentElement.classList.remove(
        "dark-mode",
        "dark-theme"
    );

    document.body.classList.remove(
        "dark-mode",
        "dark-theme"
    );

    document.documentElement.setAttribute(
        "data-theme",
        "light"
    );

    document.body.setAttribute(
        "data-theme",
        "light"
    );

}

/* ==========================================
   END OF PART 3
========================================== */

/* ==========================================
   GLOBALSTEPPER PRODUCT QUICK VIEW
========================================== */

function initialiseQuickView() {

    /* Avoid duplicating page-specific popups */

    if (
        document.querySelector(
            "#quick-view-modal, " +
            "#quickViewModal, " +
            ".quick-view-modal, " +
            ".gs-quick-view-modal"
        )
    ) {
        return;
    }

    let activeButton = null;

    const modal = document.createElement("dialog");

    modal.id = "gs-shared-quick-view";

    modal.setAttribute(
        "aria-label",
        "Product quick view"
    );

    Object.assign(modal.style, {
        width: "min(900px, 92vw)",
        maxHeight: "90vh",
        padding: "0",
        border: "1px solid #dddddd",
        background: "#ffffff",
        color: "#111111",
        overflow: "auto"
    });

    modal.innerHTML = `
        <div style="
            position:relative;
            padding:25px;
        ">

            <button
                type="button"
                id="gs-quick-close"
                aria-label="Close quick view"
                style="
                    position:absolute;
                    top:12px;
                    right:12px;
                    z-index:5;
                    background:#111;
                    color:#fff;
                    border:0;
                    width:40px;
                    height:40px;
                    font-size:24px;
                    cursor:pointer;
                "
            >×</button>

            <div style="
                display:grid;
                grid-template-columns:
                    repeat(auto-fit,minmax(min(100%,260px),1fr));
                gap:30px;
                align-items:center;
            ">

                <div style="background:#f5f5f5;">

                    <img
                        id="gs-quick-image"
                        src=""
                        alt=""
                        style="
                            display:block;
                            width:100%;
                            max-height:500px;
                            object-fit:contain;
                        "
                    >

                </div>

                <div>

                    <p
                        id="gs-quick-category"
                        style="
                            font-size:11px;
                            letter-spacing:2px;
                            text-transform:uppercase;
                        "
                    ></p>

                    <h2
                        id="gs-quick-name"
                        style="
                            font-family:'Barlow Condensed',sans-serif;
                            font-size:38px;
                            font-weight:900;
                            line-height:1;
                            text-transform:uppercase;
                            margin:15px 0;
                        "
                    ></h2>

                    <p
                        id="gs-quick-price"
                        style="
                            font-size:22px;
                            font-weight:700;
                            margin:15px 0;
                        "
                    ></p>

                    <p
                        id="gs-quick-description"
                        style="
                            font-size:14px;
                            line-height:1.8;
                            color:#666;
                            margin-bottom:25px;
                        "
                    ></p>

                    <button
                        type="button"
                        disabled
                        style="
                            width:100%;
                            padding:15px;
                            background:#ddd;
                            color:#666;
                            border:0;
                            font-weight:700;
                            cursor:not-allowed;
                        "
                    >
                        SOLD OUT
                    </button>

                    <a
                        id="gs-quick-details"
                        href="products.html"
                        style="
                            display:block;
                            margin-top:12px;
                            padding:15px;
                            background:#111;
                            color:#fff;
                            text-align:center;
                            text-decoration:none;
                            font-weight:700;
                            font-size:12px;
                            letter-spacing:1px;
                        "
                    >
                        VIEW PRODUCT DETAILS
                    </a>

                </div>

            </div>

        </div>
    `;

    document.body.appendChild(modal);

    const backdropStyle = document.createElement(
        "style"
    );

    backdropStyle.textContent = `
        #gs-shared-quick-view::backdrop {
            background: rgba(0,0,0,0.75);
        }
    `;

    document.head.appendChild(backdropStyle);

    function closeQuickView() {

        if (modal.open) {
            modal.close();
        }

    }

    function openQuickView(productId, button) {

        const product = getProductById(productId);

        if (!product) {
            return;
        }

        activeButton = button;

        const image = modal.querySelector(
            "#gs-quick-image"
        );

        image.src = product.image;
        image.alt = product.name;

        modal.querySelector(
            "#gs-quick-category"
        ).textContent = product.category;

        modal.querySelector(
            "#gs-quick-name"
        ).textContent = product.name;

        modal.querySelector(
            "#gs-quick-price"
        ).textContent = formatPrice(product.price);

        modal.querySelector(
            "#gs-quick-description"
        ).textContent = product.description;

        modal.querySelector(
            "#gs-quick-details"
        ).href =
            "product-details.html?id=" +
            encodeURIComponent(product.id);

        if (typeof modal.showModal === "function") {

            if (!modal.open) {
                modal.showModal();
            }

        } else {

            window.location.href =
                "product-details.html?id=" +
                encodeURIComponent(product.id);

        }

    }

    modal.querySelector(
        "#gs-quick-close"
    ).addEventListener(
        "click",
        closeQuickView
    );

    modal.addEventListener("click", event => {

        if (event.target === modal) {
            closeQuickView();
        }

    });

    modal.addEventListener("close", () => {

        if (activeButton) {
            activeButton.focus();
        }

    });

    document.addEventListener("click", event => {

        const button = event.target.closest(

            ".gs-quick-view, " +
            ".quick-view, " +
            ".quick-view-btn, " +
            ".quick-view-button"

        );

        if (!button || event.defaultPrevented) {
            return;
        }

        const card = button.closest(
            "[data-product-id], [data-id]"
        );

        const productId =

            button.dataset.productId ||
            button.dataset.id ||
            card?.dataset.productId ||
            card?.dataset.id;

        if (!getProductById(productId)) {
            return;
        }

        event.preventDefault();

        openQuickView(productId, button);

    });

}

/* ==========================================
   PRODUCT SEARCH & FILTERING
========================================== */

function initialiseProductFilters() {

    if (
        !document.body.classList.contains(
            "gs-page-products"
        )
    ) {
        return;
    }

    const grid = document.querySelector(

        "#productGrid, " +
        "#product-grid, " +
        ".gs-shared-grid, " +
        ".product-grid"

    );

    if (!grid) {
        return;
    }

    const cards = Array.from(grid.children)
        .filter(card => card.matches(

            ".gs-shared-card, " +
            ".product, " +
            ".product-card, " +
            ".shop-product-card"

        ));

    if (!cards.length) {
        return;
    }

    const searchInput = document.querySelector(

        "#product-search, " +
        "#search-input, " +
        "#searchInput, " +
        "#productSearch"

    );

    const sortSelect = document.querySelector(

        "#sort-products, " +
        "#sort-select, " +
        "#sortSelect"

    );

    const categorySelect = document.querySelector(

        "#category-filter, " +
        "#categoryFilter"

    );

    const filterButtons = document.querySelectorAll(

        ".filter-button, " +
        ".filter-btn, " +
        ".archive-filter"

    );

    let activeCategory = "all";

    const originalOrder = [...cards];

    function normalise(value) {

        return String(value || "")
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]/g, "");

    }

    function getCardProduct(card) {

        const button = card.querySelector(
            "[data-product-id], [data-id]"
        );

        const id =

            card.dataset.productId ||
            card.dataset.id ||
            button?.dataset.productId ||
            button?.dataset.id;

        return getProductById(id);

    }

    function getCardPrice(card) {

        const product = getCardProduct(card);

        if (product) {
            return product.price;
        }

        const price =

            card.dataset.price ||
            card.querySelector(
                ".product-price"
            )?.textContent ||
            "0";

        return Number(
            price.replace(/[^0-9.]/g, "")
        ) || 0;

    }

    function applyFilters() {

        const query = (
            searchInput?.value || ""
        ).toLowerCase().trim();

        let visibleCount = 0;

        cards.forEach(card => {

            const product = getCardProduct(card);

            const name =

                product?.name ||
                card.dataset.name ||
                card.textContent;

            const category =

                product?.category ||
                card.dataset.category ||
                "";

            const matchesSearch =
                name.toLowerCase().includes(query) ||
                category.toLowerCase().includes(query);

            const categoryKey = normalise(
                category
            );

            const filterKey = normalise(
                activeCategory
            );

            const matchesCategory =

                filterKey === "all" ||
                filterKey === "" ||
                categoryKey === filterKey ||
                categoryKey.replace(/s$/, "") ===
                    filterKey.replace(/s$/, "");

            const visible =
                matchesSearch && matchesCategory;

            card.hidden = !visible;

            if (visible) {
                visibleCount++;
            }

        });

        const resultCount = document.querySelector(

            "#result-count, " +
            "#results-count, " +
            "#resultCount"

        );

        if (resultCount) {

            resultCount.textContent =
                visibleCount + " PRODUCTS";

        }

        const emptyMessage = document.querySelector(

            "#no-results, " +
            "#noResults, " +
            ".no-results"

        );

        if (emptyMessage) {

            emptyMessage.hidden =
                visibleCount !== 0;

        }

    }

    function applySorting() {

        const sortValue = normalise(
            sortSelect?.value || "default"
        );

        const sortedCards = [...originalOrder];

        if (

            [
                "priceasc",
                "pricelow",
                "lowtohigh",
                "priceascending"
            ].includes(sortValue)

        ) {

            sortedCards.sort(
                (a, b) =>
                    getCardPrice(a) -
                    getCardPrice(b)
            );

        } else if (

            [
                "pricedesc",
                "pricehigh",
                "hightolow",
                "pricedescending"
            ].includes(sortValue)

        ) {

            sortedCards.sort(
                (a, b) =>
                    getCardPrice(b) -
                    getCardPrice(a)
            );

        } else if (

            [
                "nameasc",
                "az",
                "name"
            ].includes(sortValue)

        ) {

            sortedCards.sort((a, b) => {

                const nameA =
                    getCardProduct(a)?.name ||
                    a.textContent;

                const nameB =
                    getCardProduct(b)?.name ||
                    b.textContent;

                return nameA.localeCompare(nameB);

            });

        }

        sortedCards.forEach(card => {

            grid.appendChild(card);

        });

        applyFilters();

    }

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            applyFilters
        );

    }

    if (sortSelect) {

        sortSelect.addEventListener(
            "change",
            applySorting
        );

    }

    if (categorySelect) {

        activeCategory =
            categorySelect.value || "all";

        categorySelect.addEventListener(
            "change",
            () => {

                activeCategory =
                    categorySelect.value;

                applyFilters();

            }
        );

    }

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            activeCategory =

                button.dataset.filter ||
                button.dataset.category ||
                "all";

            filterButtons.forEach(item => {

                item.classList.toggle(
                    "active",
                    item === button
                );

                item.setAttribute(
                    "aria-pressed",
                    String(item === button)
                );

            });

            applyFilters();

        });

    });

    applyFilters();

}

/* ==========================================
   PROTECT SOLD OUT ARCHIVE PRODUCTS
========================================== */

function initialiseArchiveProtection() {

    const buttons = document.querySelectorAll(

        "#detail-add-to-cart, " +
        ".add-to-cart-btn, " +
        ".add-to-cart, " +
        "[data-add-to-cart]"

    );

    buttons.forEach(button => {

        const card = button.closest(
            "[data-product-id], [data-id]"
        );

        const urlId = new URLSearchParams(
            window.location.search
        ).get("id");

        const productId =

            button.dataset.productId ||
            button.dataset.id ||
            card?.dataset.productId ||
            card?.dataset.id ||
            urlId;

        if (isArchiveSoldOut(productId)) {

            button.disabled = true;

            button.textContent = "SOLD OUT";

            button.setAttribute(
                "aria-disabled",
                "true"
            );

        }

    });

    document.addEventListener(
        "click",
        event => {

            const button = event.target.closest(

                "#detail-add-to-cart, " +
                ".add-to-cart-btn, " +
                ".add-to-cart, " +
                "[data-add-to-cart]"

            );

            if (!button) {
                return;
            }

            const card = button.closest(
                "[data-product-id], [data-id]"
            );

            const productId =

                button.dataset.productId ||
                button.dataset.id ||
                card?.dataset.productId ||
                card?.dataset.id ||
                new URLSearchParams(
                    window.location.search
                ).get("id");

            if (isArchiveSoldOut(productId)) {

                event.preventDefault();

                event.stopImmediatePropagation();

            }

        },
        true
    );

}

/* ==========================================
   END OF PART 4
========================================== */

/* ==========================================
   GLOBALSTEPPER SHOPPING CART
========================================== */

function renderCart() {

    const cartItems = document.getElementById(
        "cart-items"
    );

    const emptyMessage = document.getElementById(
        "empty-cart-message"
    );

    const subtotal = document.getElementById(
        "cart-subtotal"
    );

    const total = document.getElementById(
        "cart-total"
    );

    const checkoutButton = document.getElementById(
        "checkout-button"
    );

    const clearButton = document.getElementById(
        "clear-cart-button"
    );

    const cart = getCart();

    const totalPrice = cart.reduce(
        (sum, item) =>
            sum + Number(item.price) *
            Number(item.quantity),
        0
    );

    if (cartItems) {

        cartItems.innerHTML = "";

        cart.forEach(item => {

            const product = getProductById(item.id);

            if (!product || product.soldOut) {
                return;
            }

            const element = document.createElement(
                "article"
            );

            element.className = "cart-item";

            element.innerHTML = `
                <img
                    class="cart-item-image"
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.name)}"
                >

                <div class="cart-item-details">

                    <h3>
                        ${escapeHTML(product.name)}
                    </h3>

                    <p>
                        Size: ${escapeHTML(item.size || "N/A")}
                    </p>

                    <p>
                        Quantity: ${escapeHTML(item.quantity)}
                    </p>

                    <p class="cart-item-price">
                        ${formatPrice(
                            item.price * item.quantity
                        )}
                    </p>

                </div>
            `;

            cartItems.appendChild(element);

        });

    }

    if (emptyMessage) {

        emptyMessage.hidden = cart.length > 0;

    }

    if (subtotal) {

        subtotal.textContent =
            formatPrice(totalPrice);

    }

    if (total) {

        total.textContent =
            formatPrice(totalPrice);

    }

    if (checkoutButton) {

        checkoutButton.disabled = true;

        checkoutButton.setAttribute(
            "aria-disabled",
            "true"
        );

    }

    if (clearButton) {

        clearButton.disabled =
            cart.length === 0;

    }

    updateCartCount();

}

/* ==========================================
   INITIALISE CART
========================================== */

function initialiseCart() {

    removeSoldOutFromCart();

    updateCartCount();

    const clearButton = document.getElementById(
        "clear-cart-button"
    );

    const checkoutButton = document.getElementById(
        "checkout-button"
    );

    const cartMessage = document.getElementById(
        "cart-page-message"
    );

    if (clearButton) {

        clearButton.addEventListener(
            "click",
            () => {

                if (saveCart([])) {

                    renderCart();

                    if (cartMessage) {

                        cartMessage.textContent =
                            "Your shopping cart has been cleared.";

                    }

                }

            }
        );

    }

    if (checkoutButton) {

        checkoutButton.disabled = true;

        checkoutButton.addEventListener(
            "click",
            event => {

                event.preventDefault();

            }
        );

    }

    if (
        document.body.classList.contains(
            "gs-page-cart"
        )
    ) {

        saveCart([]);

        renderCart();

    }

    document.addEventListener(
        "globalstepper:cart-changed",
        renderCart
    );

    window.addEventListener(
        "storage",
        event => {

            if (
                event.key === CART_STORAGE_KEY ||
                event.key === null
            ) {

                updateCartCount();

                if (
                    document.body.classList.contains(
                        "gs-page-cart"
                    )
                ) {

                    renderCart();

                }

            }

        }
    );

}

/* ==========================================
   GLOBALSTEPPER EMAIL VALIDATION
========================================== */

function isValidEmail(email) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(String(email).trim());

}

/* ==========================================
   CONTACT FORM VALIDATION
========================================== */

function initialiseContactForm() {

    const form = document.getElementById(
        "contact-form"
    );

    if (!form) {
        return;
    }

    const nameInput = document.getElementById(
        "contact-name"
    );

    const emailInput = document.getElementById(
        "contact-email"
    );

    const subjectInput = document.getElementById(
        "contact-subject"
    );

    const messageInput = document.getElementById(
        "contact-message"
    );

    const consentInput = document.getElementById(
        "contact-consent"
    );

    const formMessage = document.getElementById(
        "contact-form-message"
    );

    const characterCount = document.getElementById(
        "character-count"
    );

    /* DISPLAY FIELD ERRORS */

    function setFieldError(
        input,
        errorId,
        message
    ) {

        const errorElement =
            document.getElementById(errorId);

        if (errorElement) {

            errorElement.textContent =
                message || "";

        }

        if (input) {

            input.classList.toggle(
                "invalid",
                Boolean(message)
            );

            input.setAttribute(
                "aria-invalid",
                String(Boolean(message))
            );

        }

    }

    /* CHARACTER COUNTER */

    function updateCharacterCount() {

        if (!messageInput || !characterCount) {
            return;
        }

        const maximum =
            messageInput.maxLength > 0
                ? messageInput.maxLength
                : 1000;

        characterCount.textContent =

            messageInput.value.length +
            " / " +
            maximum;

    }

    if (messageInput) {

        messageInput.addEventListener(
            "input",
            updateCharacterCount
        );

        updateCharacterCount();

    }

    /* CLEAR ERRORS WHILE TYPING */

    const fields = [

        [nameInput, "name-error"],
        [emailInput, "email-error"],
        [subjectInput, "subject-error"],
        [messageInput, "message-error"],
        [consentInput, "consent-error"]

    ];

    fields.forEach(([input, errorId]) => {

        if (!input) {
            return;
        }

        input.addEventListener(
            "input",
            () => {

                setFieldError(
                    input,
                    errorId,
                    ""
                );

            }
        );

        input.addEventListener(
            "change",
            () => {

                setFieldError(
                    input,
                    errorId,
                    ""
                );

            }
        );

    });

    /* VALIDATE FORM ON SUBMISSION */

    form.addEventListener("submit", event => {

        event.preventDefault();

        let valid = true;

        let firstInvalidField = null;

        if (formMessage) {

            formMessage.textContent = "";

            formMessage.classList.remove(
                "success",
                "error"
            );

        }

        function validate(
            input,
            errorId,
            condition,
            message
        ) {

            if (!input) {
                return;
            }

            if (!condition) {

                valid = false;

                setFieldError(
                    input,
                    errorId,
                    message
                );

                if (!firstInvalidField) {

                    firstInvalidField = input;

                }

            } else {

                setFieldError(
                    input,
                    errorId,
                    ""
                );

            }

        }

        validate(

            nameInput,
            "name-error",

            Boolean(
                nameInput?.value.trim().length >= 2
            ),

            "Please enter your name."

        );

        validate(

            emailInput,
            "email-error",

            isValidEmail(
                emailInput?.value || ""
            ),

            "Please enter a valid email address."

        );

        validate(

            subjectInput,
            "subject-error",

            Boolean(
                subjectInput?.value.trim()
            ),

            "Please select or enter a subject."

        );

        validate(

            messageInput,
            "message-error",

            Boolean(
                messageInput?.value.trim().length >= 10
            ),

            "Please enter at least 10 characters."

        );

        if (consentInput) {

            validate(

                consentInput,
                "consent-error",
                consentInput.checked,

                "Please confirm your consent."

            );

        }

        if (!valid) {

            firstInvalidField?.focus();

            if (formMessage) {

                formMessage.textContent =
                    "Please check the highlighted fields.";

                formMessage.classList.add(
                    "error"
                );

            }

            return;

        }

        /* CONTACT SERVICE NOT CONNECTED */

        if (formMessage) {

            formMessage.textContent =

                "Online contact submissions are currently " +
                "unavailable. Please contact us directly " +
                "using the email address on this page.";

            formMessage.classList.add(
                "error"
            );

            formMessage.setAttribute(
                "role",
                "status"
            );

        }

    });

}

/* ==========================================
   GLOBALSTEPPER NEWSLETTER
========================================== */

function initialiseNewsletter() {

    const forms = document.querySelectorAll(

        "#newsletter-form, " +
        ".newsletter-form"

    );

    forms.forEach(form => {

        if (!(form instanceof HTMLFormElement)) {
            return;
        }

        const emailInput = form.querySelector(

            'input[type="email"], ' +
            'input[name="email"]'

        );

        let message =

            form.querySelector(
                ".newsletter-message"
            ) ||

            document.getElementById(
                "newsletter-message"
            );

        if (!message) {

            message = document.createElement("p");

            message.className =
                "newsletter-message";

            message.style.marginTop = "15px";

            message.style.fontSize = "13px";

            form.insertAdjacentElement(
                "afterend",
                message
            );

        }

        message.setAttribute(
            "role",
            "status"
        );

        form.addEventListener(
            "submit",
            event => {

                event.preventDefault();

                const email =
                    emailInput?.value.trim() || "";

                if (!isValidEmail(email)) {

                    message.textContent =
                        "Please enter a valid email address.";

                    message.style.color =
                        "#ef4444";

                    emailInput?.focus();

                    return;

                }

                /* NEWSLETTER SERVICE NOT CONNECTED */

                message.textContent =

                    "Newsletter registration is currently " +
                    "unavailable. Please check back soon.";

                message.style.color =
                    "#999999";

            }
        );

    });

}

/* ==========================================
   END OF PART 5
========================================== */

/* ==========================================
   GLOBALSTEPPER PRODUCT DETAILS
========================================== */

function initialiseProductDetails() {

    if (
        !document.body.classList.contains(
            "gs-page-product-details"
        )
    ) {
        return;
    }

    const productId = new URLSearchParams(
        window.location.search
    ).get("id");

    const product = getProductById(productId);

    if (!product) {
        return;
    }

    const fields = {

        "detail-product-name": product.name,

        "detail-product-category": product.category,

        "detail-product-price": formatPrice(
            product.price
        ),

        "detail-product-description":
            product.description,

        "breadcrumb-product": product.name

    };

    Object.entries(fields).forEach(
        ([id, value]) => {

            const element =
                document.getElementById(id);

            if (element) {
                element.textContent = value;
            }

        }
    );

    const image = document.getElementById(
        "detail-product-image"
    );

    if (image) {

        image.src = product.image;

        image.alt = product.name;

    }

    const size = document.getElementById(
        "product-size"
    );

    const quantity = document.getElementById(
        "product-quantity"
    );

    const addToCart = document.getElementById(
        "detail-add-to-cart"
    );

    if (product.soldOut) {

        if (size) {
            size.disabled = true;
        }

        if (quantity) {
            quantity.disabled = true;
        }

        if (addToCart) {

            addToCart.disabled = true;

            addToCart.textContent = "SOLD OUT";

            addToCart.setAttribute(
                "aria-disabled",
                "true"
            );

        }

    }

}

/* ==========================================
   IMAGE LOADING
========================================== */

function initialiseImages() {

    document.querySelectorAll("img").forEach(image => {

        image.addEventListener("error", () => {

            console.warn(
                "GLOBALSTEPPER image unavailable:",
                image.getAttribute("src")
            );

        });

    });

}

/* ==========================================
   RESPONSIVE PRODUCT IMAGES
========================================== */

function initialiseProductImages() {

    const images = document.querySelectorAll(

        ".gs-shared-image img, " +
        ".product-image img, " +
        ".product-image-wrapper img, " +
        ".shop-product-image img, " +
        "#detail-product-image"

    );

    images.forEach(image => {

        image.style.setProperty(
            "object-fit",
            "contain",
            "important"
        );

        image.style.setProperty(
            "object-position",
            "center",
            "important"
        );

        image.style.setProperty(
            "transform",
            "none",
            "important"
        );

    });

}

/* ==========================================
   INTERNAL LINK VALIDATION
========================================== */

function initialiseLinks() {

    document.querySelectorAll(
        'a[target="_blank"]'
    ).forEach(link => {

        const existing = (
            link.getAttribute("rel") || ""
        ).split(/\s+/).filter(Boolean);

        const values = new Set([
            ...existing,
            "noopener",
            "noreferrer"
        ]);

        link.setAttribute(
            "rel",
            [...values].join(" ")
        );

    });

}

/* ==========================================
   SAFE FEATURE INITIALISATION
========================================== */

function initialiseFeature(name, callback) {

    try {

        callback();

    } catch (error) {

        console.error(
            "GLOBALSTEPPER feature error:",
            name,
            error
        );

    }

}

/* ==========================================
   MAIN WEBSITE INITIALISATION
========================================== */

let globalstepperInitialised = false;

function initialiseGlobalstepper() {

    if (globalstepperInitialised) {
        return;
    }

    globalstepperInitialised = true;

    /* WEBSITE APPEARANCE */

    initialiseFeature(
        "Website theme",
        initialiseWebsiteTheme
    );

    initialiseFeature(
        "Loading screen",
        initialiseLoader
    );

    initialiseFeature(
        "Copyright year",
        updateCopyrightYear
    );

    /* NAVIGATION */

    initialiseFeature(
        "Mobile navigation",
        initialiseMobileNavigation
    );

    initialiseFeature(
        "Active navigation",
        initialiseActiveNavigation
    );

    /* PRODUCT FUNCTIONALITY */

    initialiseFeature(
        "Wishlist",
        initialiseWishlist
    );

    initialiseFeature(
        "Shopping cart",
        initialiseCart
    );

    initialiseFeature(
        "Product details",
        initialiseProductDetails
    );

    initialiseFeature(
        "Archive protection",
        initialiseArchiveProtection
    );

    initialiseFeature(
        "Quick view",
        initialiseQuickView
    );

    initialiseFeature(
        "Product filters",
        initialiseProductFilters
    );

    /* IMAGES AND VIDEOS */

    initialiseFeature(
        "Image loading",
        initialiseImages
    );

    initialiseFeature(
        "Product images",
        initialiseProductImages
    );

    initialiseFeature(
        "Hero video",
        initialiseHeroVideo
    );

    /* ANIMATIONS */

    initialiseFeature(
        "Scroll animations",
        initialiseScrollAnimations
    );

    initialiseFeature(
        "Back to top",
        initialiseBackToTop
    );

    /* CONTACT AND NEWSLETTER */

    initialiseFeature(
        "Contact form",
        initialiseContactForm
    );

    initialiseFeature(
        "Newsletter",
        initialiseNewsletter
    );

    initialiseFeature(
        "External link security",
        initialiseLinks
    );

    console.info(
        "GLOBALSTEPPER — GLOBAL NOT LOCAL"
    );

}

/* ==========================================
   START WEBSITE WHEN DOCUMENT IS READY
========================================== */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initialiseGlobalstepper,

        { once: true }

    );

} else {

    initialiseGlobalstepper();

}

/* ==========================================
   REFRESH COUNTERS WHEN RETURNING TO PAGE
========================================== */

window.addEventListener("pageshow", () => {

    updateWishlistCount();

    updateWishlistButtons();

    updateCartCount();

});

/* ==========================================
   GLOBALSTEPPER PUBLIC FUNCTIONS
========================================== */

window.Globalstepper = {

    products: products,

    getProductById: getProductById,

    formatPrice: formatPrice,

    getWishlist: getWishlist,

    addToWishlist: addToWishlist,

    removeFromWishlist: removeFromWishlist,

    toggleWishlist: toggleWishlist,

    clearWishlist: clearWishlist,

    updateWishlistCount: updateWishlistCount,

    updateWishlistButtons: updateWishlistButtons,

    getCart: getCart,

    updateCartCount: updateCartCount

};

/* ==========================================
   GLOBALSTEPPER
   GLOBAL NOT LOCAL
   THE WORLD IS YOURS. STEP INTO IT.
   ESTABLISHED IN 2022

   END OF JAVASCRIPT
========================================== */

/* ==========================================
   GLOBALSTEPPER CINEMATIC PAGE TRANSITIONS
========================================== */

(function () {

    "use strict";

    function initialisePageTransitions() {

        if (!document.body.classList.contains("gs-unified")) {
            return;
        }

        if (document.getElementById("gs-page-transition")) {
            return;
        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        if (reducedMotion.matches) {
            return;
        }

        const transition = document.createElement("div");

        transition.id = "gs-page-transition";

        transition.setAttribute("aria-hidden", "true");

        transition.innerHTML = `

            <div class="gs-transition-content">

                <img
                    src="media/images/globalstepper-loader.png"
                    class="gs-transition-logo"
                    alt=""
                >

                <p class="gs-transition-slogan">
                    GLOBAL NOT LOCAL.
                </p>

                <div class="gs-transition-progress">
                    <span></span>
                </div>

                <p class="gs-transition-reference">
                    ESTABLISHED IN 2022
                </p>

            </div>

        `;

        document.body.appendChild(transition);

        let navigating = false;

        const allowedPages = new Set([
            "index.html",
            "products.html",
            "about.html",
            "contact.html",
            "wishlist.html",
            "cart.html",
            "product-details.html"
        ]);

        document.addEventListener("click", function (event) {

            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey ||
                reducedMotion.matches
            ) {
                return;
            }

            if (!(event.target instanceof Element)) {
                return;
            }

            const link = event.target.closest("a[href]");

            if (!link) {
                return;
            }

            if (
                link.hasAttribute("download") ||
                (link.target && link.target !== "_self")
            ) {
                return;
            }

            const href = link.getAttribute("href");

            if (!href || href.startsWith("#")) {
                return;
            }

            const destination = new URL(
                link.href,
                window.location.href
            );

            if (destination.origin !== window.location.origin) {
                return;
            }

            const pageName =
                destination.pathname.split("/").pop()
                || "index.html";

            if (!allowedPages.has(pageName)) {
                return;
            }

            if (
                destination.pathname === window.location.pathname &&
                destination.search === window.location.search
            ) {
                return;
            }

            event.preventDefault();

            if (navigating) {
                return;
            }

            navigating = true;

            try {

                sessionStorage.setItem(
                    "gs-page-transition-next",
                    "1"
                );

            } catch (error) {

                /* Navigation still works without storage. */

            }

            transition.classList.remove(
                "gs-transition-exit"
            );

            transition.classList.add(
                "gs-transition-active"
            );

            setTimeout(function () {

                window.location.assign(destination.href);

            }, 450);

        });

        /* ENTRANCE ANIMATION */

        let arriving = false;

        try {

            arriving = sessionStorage.getItem(
                "gs-page-transition-next"
            ) === "1";

            sessionStorage.removeItem(
                "gs-page-transition-next"
            );

        } catch (error) {

            arriving = false;

        }

        const existingLoader = document.querySelector(
            "#loader, #page-loader, " +
            "#globalstepper-loader, .gs-loader, .loading-screen"
        );

        const loaderVisible = existingLoader &&
            !existingLoader.hidden &&
            getComputedStyle(existingLoader).display !== "none" &&
            getComputedStyle(existingLoader).visibility !== "hidden" &&
            getComputedStyle(existingLoader).opacity !== "0";

        if (arriving && !loaderVisible) {

            transition.style.transition = "none";

            transition.classList.add(
                "gs-transition-active"
            );

            requestAnimationFrame(function () {

                requestAnimationFrame(function () {

                    transition.style.transition = "";

                    transition.classList.remove(
                        "gs-transition-active"
                    );

                    transition.classList.add(
                        "gs-transition-exit"
                    );

                    setTimeout(function () {

                        transition.classList.remove(
                            "gs-transition-exit"
                        );

                    }, 400);

                });

            });

        }

        /* RESET WHEN USING BROWSER BACK BUTTON */

        window.addEventListener("pageshow", function (event) {

            if (event.persisted) {

                navigating = false;

                transition.classList.remove(
                    "gs-transition-active",
                    "gs-transition-exit"
                );

            }

        });

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialisePageTransitions
        );

    } else {

        initialisePageTransitions();

    }

})();
