// Default related products data
const defaultRelatedProducts = [
    {
        id: 1,
        name: "Chanel No 5",
        price: 899,
        image: "img/chanel.jpg",
        page: "chanel-no5.html"
    },
    {
        id: 2,
        name: "Dior J'adore",
        price: 950,
        image: "img/dior.jpg",
        page: "dior-jadore.html"
    },
    {
        id: 3,
        name: "Byredo La Vie En Rose",
        price: 750,
        image: "img/La-Vie-en-Rose.jfif",
        page: "la-vie-en-rose.html"
    },
    {
        id: 4,
        name: "YSL Black Opium",
        price: 1100,
        image: "img/black-opium.jfif",
        page: "black-opium.html"
    },
    {
        id: 5,
        name: "Tom Ford Black Orchid",
        price: 1200,
        image: "img/tomford.jfif",
        page: "tomford-black-orchid.html"
    },
    {
        id: 6,
        name: "Santal 33",
        price: 850,
        image: "img/santal 33.jfif",
        page: "santal-33.html"
    },
    {
        id: 7,
        name: "YSL Opium",
        price: 850,
        image: "img/saint-opium.jfif",
        page: "saint-opium.html"
    },
    {
        id: 8,
        name: "Viktor & Rolf Spicebomb Extreme",
        price: 980,
        image: "img/spicebomb.jfif",
        page: "spicebomb-extreme.html"
    }
];

function loadRelatedProducts() {
    try {
        // Get current page path
        const currentPage = window.location.pathname.split('/').pop();
        
        // Filter out current product and get 4 random products
        const relatedProducts = defaultRelatedProducts
            .filter(p => p.page !== currentPage)  // Exclude current product page
            .sort(() => 0.5 - Math.random())
            .slice(0, 4);
        
        const container = document.querySelector('.related-products-grid');
        if (!container) return;
        
        container.innerHTML = relatedProducts.map(product => `
            <div class="product-card" style="cursor: pointer;" onclick="window.location.href='${product.page || '#'}'">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                </div>
                <div class="product-details">
                    <h3 class="product-title-r">${product.name}</h3>
                    <div class="product-price">
                        <span class="price">${product.price}</span>
                        <span class="currency"> ج.م</span>
                    </div>
                    <button class="add-to-cart-btn" data-product-id="${product.id}" onclick="event.stopPropagation()">
                        <i class="fas fa-shopping-cart"></i>
                        <span>أضف إلى السلة</span>
                    </button>
                </div>
            </div>
        `).join('');
        
        // Initialize any necessary event listeners for the new product cards
        if (typeof addProductCardEventListeners === 'function') {
            addProductCardEventListeners();
        }
        
    } catch (error) {
        console.error('Error loading related products:', error);
    }
}

// Load related products when the page loads
document.addEventListener('DOMContentLoaded', loadRelatedProducts);
