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
