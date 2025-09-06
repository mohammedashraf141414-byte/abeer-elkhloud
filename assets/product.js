// Initialize cart from localStorage or create new empty array
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Function to save cart to localStorage and update UI
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    updateCartCount();
}

// DOM Elements
const cartSidebar = document.querySelector('.cart-sidebar');
const cartItemsContainer = document.querySelector('.cart-items');
const cartTotalAmount = document.querySelector('.cart-total-amount');
const emptyCartMessage = document.querySelector('.empty-cart');
const cartContent = document.querySelector('.cart-content');
const closeCartBtn = document.querySelector('.close-cart');
const cartIcon = document.querySelector('.cart-icon');
const overlay = document.createElement('div');
overlay.className = 'overlay';
document.body.appendChild(overlay);

// Function to completely reset the cart
function resetCart() {
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    updateCartCount();
}

// Initialize the page
// Initialize product image carousel
function initProductCarousel() {
    const carousel = document.querySelector('.carousel-container');
    if (!carousel) return;

    const slides = document.querySelectorAll('.carousel-slide');
    const indicators = document.querySelectorAll('.indicator');
    const prevBtn = document.querySelector('.carousel-control.prev');
    const nextBtn = document.querySelector('.carousel-control.next');
    
    let currentSlide = 0;
    const totalSlides = slides.length;

    // Set initial active slide
    updateCarousel();

    // Go to specific slide
    function goToSlide(index) {
        if (index < 0) index = totalSlides - 1;
        if (index >= totalSlides) index = 0;
        
        // Update current slide
        currentSlide = index;
        updateCarousel();
    }

    // Update carousel state
    function updateCarousel() {
        // Update slides
        slides.forEach((slide, index) => {
            if (index === currentSlide) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });

        // Update indicators
        indicators.forEach((indicator, index) => {
            if (index === currentSlide) {
                indicator.classList.add('active');
            } else {
                indicator.classList.remove('active');
            }
        });
    }

    // Event listeners for controls
    if (prevBtn) {
        prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    }

    // Event listeners for indicators
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => goToSlide(index));
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
            goToSlide(currentSlide + 1);
        } else if (e.key === 'ArrowLeft') {
            goToSlide(currentSlide - 1);
        }
    });

    // Auto-advance slides (optional)
    let slideInterval = setInterval(() => {
        goToSlide(currentSlide + 1);
    }, 5000);

    // Pause auto-advance on hover
    carousel.addEventListener('mouseenter', () => {
        clearInterval(slideInterval);
    });

    carousel.addEventListener('mouseleave', () => {
        slideInterval = setInterval(() => {
            goToSlide(currentSlide + 1);
        }, 5000);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    // Completely reset the cart
    resetCart();
    
    // Initialize components
    setupEventListeners();
    initProductCarousel();
    
    // Override addToCart to prevent static products
    const originalAddToCart = window.addToCart || function() {};
    window.addToCart = function(product) {
        if (!product) return;
        
        // Skip static products
        const isStatic = (
            product.isStatic === true ||
            product.id === 'fixed-product' ||
            (product.price === 0 && product.quantity === 1) ||
            (product.id && product.id.toString().includes('static')) ||
            (product.name && product.name.toString().toLowerCase().includes('static'))
        );
        
        if (isStatic) {
            console.log('Blocked static product from being added:', product);
            return;
        }
        
        return originalAddToCart.apply(this, arguments);
    };
    
    // Clean up any existing cart items
    const currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
    if (currentCart.length > 0) {
        console.log('Cleaning up existing cart items');
        resetCart();
    }
    
    // Cart icon click handler
    if (cartIcon) {
        cartIcon.addEventListener('click', toggleCart);
    }
    
    // Close cart handlers
    closeCartBtn.addEventListener('click', closeCart);
    overlay.addEventListener('click', closeCart);
    
    // Handle checkout button
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
    
    // Back to top button
    const backToTopBtn = document.querySelector('.back-to-top');
    if (backToTopBtn) {
        // Show/hide button on scroll
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });

        // Smooth scroll to top with custom animation
        backToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const duration = 1000; // milliseconds
            const start = window.pageYOffset;
            const startTime = performance.now();
            
            function scrollStep(timestamp) {
                const currentTime = timestamp - startTime;
                const progress = Math.min(currentTime / duration, 1);
                
                // Ease in out function
                const easeInOutCubic = t => t < 0.5 
                    ? 4 * t * t * t 
                    : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
                
                window.scrollTo(0, start * (1 - easeInOutCubic(progress)));
                
                if (currentTime < duration) {
                    window.requestAnimationFrame(scrollStep);
                }
            }
            
            window.requestAnimationFrame(scrollStep);
        });
    }
    
    // Thumbnail click handler
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.getElementById('mainImage');
    
    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            // Remove active class from all thumbnails
            thumbnails.forEach(t => t.classList.remove('active'));
            // Add active class to clicked thumbnail
            this.classList.add('active');
            // Update main image
            const newSrc = this.querySelector('img').src;
            mainImage.style.opacity = '0';
            setTimeout(() => {
                mainImage.src = newSrc;
                mainImage.style.opacity = '1';
            }, 200);
        });
    });

    // Quantity selector
    const minusBtn = document.querySelector('.quantity-btn.minus');
    const plusBtn = document.querySelector('.quantity-btn.plus');
    const quantityInput = document.querySelector('.quantity-input');

    if (minusBtn && plusBtn && quantityInput) {
        minusBtn.addEventListener('click', () => {
            let value = parseInt(quantityInput.value);
            if (value > 1) {
                quantityInput.value = value - 1;
            }
        });

        plusBtn.addEventListener('click', () => {
            let value = parseInt(quantityInput.value);
            quantityInput.value = value + 1;
        });
    }

    // Add to cart functionality
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const productName = document.querySelector('.product-title-r').textContent;
            const priceText = document.querySelector('.product-price').textContent;
            const price = parseFloat(priceText.replace(/[^0-9.]/g, ''));
            const quantity = parseInt(quantityInput.value);
            const productId = window.location.pathname.split('/').pop().replace('.html', '');
            
            // Create product object
            const product = {
                id: productId,
                name: productName,
                price: price,
                quantity: quantity,
                image: mainImage.src
            };
            
            // Create flying animation
            createFlyingCartAnimation(this, product);
            
            // Add to cart after a short delay to sync with animation
            setTimeout(() => {
                addToCart(product);
                updateCartUI();
                updateCartCount();
            }, 1000);
            
            // Show success animation on button
            const originalHtml = this.innerHTML;
            this.innerHTML = '<i class="fas fa-check"></i> تمت الإضافة';
            this.style.background = '#4CAF50';
            
            // Reset button after 2 seconds
            setTimeout(() => {
                this.innerHTML = originalHtml;
                this.style.background = '';
            }, 2000);
        });
    }
    
    // Load related products
    loadRelatedProducts();
});

// Cart functions
function addToCart(product) {
    // Check if product is already in cart
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += product.quantity;
    } else {
        cart.push({...product});
    }
    
    // Save cart and update UI
    saveCart();
    
    // Show success message
    showNotification(`تمت إضافة ${product.name} إلى السلة`);
    
    // Don't show cart sidebar automatically - let user open it manually
}

function updateCartUI() {
    // Reload cart from localStorage to ensure we have the latest data
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    // Update cart count in header
    updateCartCount();

    const cartItemsContainer = document.querySelector('.cart-items');
    const emptyCartMessage = document.querySelector('.empty-cart-message');
    const cartContent = document.querySelector('.cart-content');
    const cartTotalAmount = document.querySelector('.cart-total-amount');
    
    if (cartItemsContainer) {
        if (cart.length === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-cart';
            emptyDiv.textContent = 'سلة التسوق فارغة';
            cartItemsContainer.innerHTML = '';
            cartItemsContainer.appendChild(emptyDiv);

            emptyCartMessage && (emptyCartMessage.style.display = 'block');
            cartContent && (cartContent.style.display = 'block');
            
            // Reset total to zero when cart is empty
            if (cartTotalAmount) {
                cartTotalAmount.textContent = '0.00 ج.م';
            }
            
            // Clear all thumbnails from cart icon
            const cartIcon = document.querySelector('.cart-icon');
            if (cartIcon) {
                const stackItems = cartIcon.querySelectorAll('.cart-stack-item');
                stackItems.forEach(item => item.remove());
            }
            
            return; // Exit the function early when cart is empty
        } else {
            emptyCartMessage && (emptyCartMessage.style.display = 'none');
            cartContent && (cartContent.style.display = 'block');
            
            // Update cart items
            cartItemsContainer.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">${item.price} ج.م × ${item.quantity}</div>
                        <div class="cart-item-total">${(item.price * item.quantity).toFixed(2)} ج.م</div>
                    </div>
                    <div class="cart-item-actions">
                        <div class="quantity-controls">
                        <button class="quantity-btn minus" data-id="${item.id}" type="button">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}" type="button">+</button>
                        </div>
                        <div class="remove-item">
                        <button class="remove-item-btn" data-id="${item.id}">
                        <i class="fas fa-trash"></i> إزالة
                        </button>
                        </div>
                    </div>
                </div>
            `).join('');
            
            // Update total
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotalAmount.textContent = `${total.toFixed(2)} ج.م`;
            
            // Add event listeners to cart items
            document.querySelectorAll('.remove-item-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const productId = btn.getAttribute('data-id');
                    removeFromCart(productId);
                });
            });
            
            document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const productId = btn.getAttribute('data-id');
                    updateQuantity(productId, 1);
                });
            });
            
            document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const productId = btn.getAttribute('data-id');
                    updateQuantity(productId, -1);
                });
            });
        }
    }
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            updateCartUI();
            
            // Update cart icon thumbnail if it exists
            const cartIcon = document.querySelector('.cart-icon');
            if (cartIcon) {
                const stackItem = cartIcon.querySelector(`.cart-stack-item[data-product-id="${productId}"]`);
                if (stackItem) {
                    const quantitySpan = stackItem.querySelector('.cart-stack-quantity');
                    if (quantitySpan) {
                        quantitySpan.textContent = item.quantity;
                    }
                }
            }
        }
    }
}

function removeFromCart(productId) {
    // Make sure we have a valid product ID
    if (!productId) return;
    
    // Find the product index
    const productIndex = cart.findIndex(item => item.id === productId);
    if (productIndex === -1) return;
    
    // Get the product before removing it
    const product = cart[productIndex];
    
    // Remove the item from the cart
    cart.splice(productIndex, 1);
    
    // Update localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Remove the product thumbnail from cart icon
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        const stackItem = cartIcon.querySelector(`.cart-stack-item[data-product-id="${productId}"]`);
        if (stackItem) {
            stackItem.remove();
        }
    }
    
    // Show notification
    if (product) {
        showNotification(`تمت إزالة ${product.name} من السلة`);
    } else {
        showNotification('تمت إزالة المنتج من السلة');
    }
    
    // Update the UI and cart count
    updateCartCount();
    updateCartUI();
}

// Function to remove the fixed product from cart
function removeFixedProduct() {
    // Get the current cart from localStorage
    const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Filter out any potential static products
    const filteredCart = currentCart.filter(item => {
        // Keep only items that are definitely not static
        return !(
            item.isStatic === true ||
            item.id === 'fixed-product' ||
            item.name === 'Static Product' ||
            (item.price === 0 && item.quantity === 1) ||
            (item.id && item.id.toString().includes('static')) ||
            (item.name && item.name.toString().toLowerCase().includes('static'))
        );
    });
    
    // If any items were removed, update the cart
    if (filteredCart.length < currentCart.length) {
        console.log('Removed', currentCart.length - filteredCart.length, 'static products from cart');
        cart = [...filteredCart];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartUI();
        return true;
    }
    
    return false;
}

function updateCartCount() {
    const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = currentCart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = count;
        el.style.display = count > 0 ? 'flex' : 'none';
    });
}

function toggleCart() {
    cartSidebar.classList.toggle('active');
    overlay.classList.toggle('active');
    document.body.style.overflow = cartSidebar.classList.contains('active') ? 'hidden' : '';
}

function closeCart() {
    cartSidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function handleCheckout() {
    if (cart.length === 0) {
        showNotification('سلة التسوق فارغة');
        return;
    }
    window.location.href = 'checkout.html';
}

function showNotification(message) {
    const notification = document.querySelector('.notification');
    if (notification) {
        notification.textContent = message;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
}

async function loadRelatedProducts() {
    try {
        // Fetch the main products list from app.js
        const response = await fetch('/script/app.js');
        const appJs = await response.text();
        
        // Extract the products array using regex
        const productsMatch = appJs.match(/const products = \[([\s\S]*?)\];/);
        if (!productsMatch) throw new Error('Could not find products in app.js');
        
        // Create a temporary function to evaluate the products array
        const products = new Function(`return ${productsMatch[0].replace('const products =', '')}`)();
        
        // Get current page path
        const currentPage = window.location.pathname.split('/').pop();
        
        // Filter out current product and get 4 random products
        const relatedProducts = products
            .filter(p => p.page !== currentPage)  // Exclude current product page
            .filter((p, i, arr) => {
                // Also filter out by ID for extra safety
                const currentPageId = currentPage.replace('.html', '');
                return p.id.toString() !== currentPageId;
            })
            .sort(() => 0.5 - Math.random())
            .slice(0, 4);
        
        const container = document.querySelector('.related-products-grid');
        if (!container) return;
        
        container.innerHTML = relatedProducts.map(product => `
            <div class="product-card" style="cursor: pointer;" onclick="window.location.href='${product.page || '#'}'">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.displayName || product.name}" loading="lazy">
                </div>
                <div class="product-details">
                    <h3 class="product-title-r">${product.displayName || product.name}</h3>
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
        
        // Add event listeners to the new product cards
        addProductCardEventListeners();
        
    } catch (error) {
        console.error('Error loading related products:', error);
    }
}

function addProductCardEventListeners() {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        // Add hover effect
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-5px)';
            card.style.boxShadow = '0 10px 25px rgba(212, 175, 55, 0.2)';
            card.style.borderColor = 'var(--accent-color)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.boxShadow = '';
            card.style.borderColor = '';
        });
        
        // Add to cart functionality
        const addToCartBtn = card.querySelector('.add-to-cart-btn');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Get product details
                const productCard = this.closest('.product-card');
                const productName = productCard.querySelector('.product-title-r').textContent;
                const priceText = productCard.querySelector('.price').textContent;
                const price = parseFloat(priceText.replace(/[^0-9.]/g, ''));
                const productId = this.getAttribute('data-product-id');
                
                // Create flying animation
                createFlyingCartAnimation(this, {
                    id: productId,
                    name: productName,
                    price: price,
                    image: productCard.querySelector('img').src,
                    quantity: 1
                });
                
                // Add to cart after a short delay to sync with animation
                setTimeout(() => {
                    addToCart({
                        id: productId,
                        name: productName,
                        price: price,
                        image: productCard.querySelector('img').src,
                        quantity: 1
                    });
                    
                    // Update cart UI and count
                    updateCartUI();
                    updateCartCount();
                    
                    // Show success message
                    showNotification('تمت إضافة المنتج إلى السلة');
                }, 1000);
                
                // Show success animation on button
                const originalHtml = this.innerHTML;
                this.innerHTML = '<i class="fas fa-check"></i> تمت الإضافة';
                this.style.background = '#4CAF50';
                
                // Reset button after 2 seconds
                setTimeout(() => {
                    this.innerHTML = originalHtml;
                    this.style.background = '';
                }, 2000);
            });
        }
    });
}

// Setup event listeners for the page
function setupEventListeners() {
    // Hamburger menu functionality
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const body = document.body;
    
    if (hamburger && navLinks) {
        // Toggle menu on hamburger click
        hamburger.addEventListener('click', function(e) {
            e.stopPropagation();
            this.classList.toggle('active');
            navLinks.classList.toggle('active');
            
            // Toggle body scroll when menu is open
            if (navLinks.classList.contains('active')) {
                body.classList.add('menu-open');
            } else {
                body.classList.remove('menu-open');
            }
        });
        
        // Close menu when clicking on a nav link
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
                body.classList.remove('menu-open');
            });
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-links') && !e.target.closest('.hamburger')) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
                body.classList.remove('menu-open');
            }
        });
        
        // Prevent menu from closing when clicking inside it
        navLinks.addEventListener('click', (e) => {
            e.stopPropagation();
        });
        
        // Handle window resize
        const handleResize = () => {
            if (window.innerWidth > 992) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
                body.classList.remove('menu-open');
            }
        };
        
        // Add debounce to resize event
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(handleResize, 250);
        });
    }

    // Add to cart button functionality
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    const quantityInput = document.querySelector('.quantity-input');
    const plusBtn = document.querySelector('.quantity-btn.plus');
    const minusBtn = document.querySelector('.quantity-btn.minus');

    // Handle quantity changes with proper event handling
    const handleQuantityClick = (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        
        const isPlus = e.target.classList.contains('plus');
        const currentValue = parseInt(quantityInput.value) || 1;
        
        // Update value directly without using the step behavior
        if (isPlus) {
            quantityInput.value = currentValue + 1;
        } else if (currentValue > 1) {
            quantityInput.value = currentValue - 1;
        }
    };
    
    // Set up new event listeners with proper options
    if (plusBtn && quantityInput) {
        // Remove any existing event listeners
        const newPlusBtn = plusBtn.cloneNode(true);
        plusBtn.parentNode.replaceChild(newPlusBtn, plusBtn);
        
        // Add new event listener with capture phase and passive false
        newPlusBtn.addEventListener('click', handleQuantityClick, { 
            capture: true,
            passive: false
        });
    }
    
    if (minusBtn && quantityInput) {
        // Remove any existing event listeners
        const newMinusBtn = minusBtn.cloneNode(true);
        minusBtn.parentNode.replaceChild(newMinusBtn, minusBtn);
        
        // Add new event listener with capture phase and passive false
        newMinusBtn.addEventListener('click', handleQuantityClick, { 
            capture: true,
            passive: false
        });
    }
    
    // Prevent wheel event on number input to avoid accidental changes
    if (quantityInput) {
        quantityInput.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
    }

    // Handle add to cart button click
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Save original button text
            const originalText = addToCartBtn.innerHTML;
            
            // Show loading/added state using class instead of inline styles
            addToCartBtn.classList.add('added-to-cart');
            addToCartBtn.innerHTML = '<i class="fas fa-check"></i> تمت الإضافة';
            
            // Get product details from the page
            const productImage = document.querySelector('.product-gallery img.active') || 
                               document.querySelector('.product-gallery img') ||
                               document.querySelector('.product-image');
            
            const product = {
                id: addToCartBtn.dataset.id || '1',
                name: document.querySelector('.product-title')?.textContent.trim() || 'منتج',
                price: parseFloat(document.querySelector('.product-price')?.textContent.replace(/[^0-9.]/g, '') || 0),
                quantity: parseInt(quantityInput?.value) || 1,
                image: productImage?.src || ''
            };

            // Add to cart
            addToCart(product);
            
            // Show success message
            showNotification('تمت إضافة المنتج إلى السلة');
            
            // Update cart UI
            updateCartUI();
            updateCartCount();
            
            // Create flying animation
            createFlyingCartAnimation(e.target, product);
            
            // Reset button after 2 seconds
            setTimeout(() => {
                addToCartBtn.innerHTML = originalText;
                addToCartBtn.classList.remove('added-to-cart');
            }, 2000);
        });
    }
}

// Function to create flying cart animation
function createFlyingCartAnimation(buttonElement, product) {
    // Create flying element with random stacking
    const flyElement = document.createElement('div');
    flyElement.className = 'flying-item';
    
    // Set product image
    flyElement.innerHTML = `<img src="${product.image}" alt="${product.name}">`;
    
    // Position at the clicked button
    const buttonRect = buttonElement.getBoundingClientRect();
    const startX = buttonRect.left + buttonRect.width / 2;
    const startY = buttonRect.top + window.scrollY;
    
    // Generate random offsets for stacking effect
    const randomX = (Math.random() * 20) - 10; // -10 to 10px
    const randomY = (Math.random() * 15) - 15; // -15 to 0px
    const randomRotate = (Math.random() * 25) - 12.5; // -12.5 to 12.5 degrees
    const randomScale = 0.8 + Math.random() * 0.2; // 0.8 to 1.0 scale
    
    // Initial position
    flyElement.style.cssText = `
        left: ${startX}px;
        top: ${startY}px;
        transform: scale(0.5);
        opacity: 0;
    `;
    
    document.body.appendChild(flyElement);
    
    // Get cart position
    const cartIcon = document.querySelector('.cart-icon');
    const cartRect = cartIcon.getBoundingClientRect();
    const cartX = cartRect.left + cartRect.width / 2 + randomX;
    const cartY = cartRect.top + cartRect.height / 2 + randomY + window.scrollY;
    
    // Create a stack item that will stay on the cart
    const stackItem = document.createElement('div');
    stackItem.className = 'cart-stack-item';
    stackItem.setAttribute('data-product-id', product.id); // ربط العنصر بمعرف المنتج
    stackItem.innerHTML = `<img src="${product.image}" alt="${product.name}">`;
    
    // Set random transform for the stack item
    stackItem.style.setProperty('--tx', `${randomX}px`);
    stackItem.style.setProperty('--ty', `${randomY}px`);
    stackItem.style.setProperty('--r', `${randomRotate}deg`);
    stackItem.style.setProperty('--scale', randomScale);
    
    // Add stack item to cart icon
    cartIcon.appendChild(stackItem);
    
    // Update cart count position
    updateCartCountPosition();
    
    // Animation sequence
    requestAnimationFrame(() => {
        // Initial pop-up animation
        const popUp = flyElement.animate([
            { transform: 'scale(0.5)', opacity: 0 },
            { transform: 'scale(1.2)', opacity: 1 },
            { transform: 'scale(1)', opacity: 1 }
        ], {
            duration: 300,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
        });
        
        // After pop-up, start flying to cart
        popUp.onfinish = () => {
            // Calculate control points for bezier curve (higher arc)
            const controlX = startX + (cartX - startX) * 0.5 + (Math.random() * 60 - 30);
            const controlY = Math.min(startY, cartY) - 150; // Higher arc
            
            // Fly to cart with curve
            const flyAnimation = flyElement.animate([
                {
                    transform: 'translate(0, 0) scale(1)',
                    opacity: 1
                },
                {
                    transform: `translate(${controlX - startX}px, ${controlY - startY}px) scale(0.8)`,
                    opacity: 0.9
                },
                {
                    transform: `translate(${cartX - startX - 20}px, ${cartY - startY + 10}px) scale(0.6)`,
                    opacity: 0.7
                },
                {
                    transform: `translate(${cartX - startX}px, ${cartY - startY}px) scale(0.4)`,
                    opacity: 0
                }
            ], {
                duration: 1000,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                fill: 'forwards'
            });
            
            // Add slight rotation during flight
            flyElement.animate([
                { transform: 'rotate(0deg)' },
                { transform: 'rotate(180deg)' }
            ], {
                duration: 1000,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
            });
            
            // After animation completes
            flyAnimation.onfinish = () => {
                // Remove flying element
                flyElement.remove();
                
                // Add a small bounce effect to the cart icon
                cartIcon.animate([
                    { transform: 'scale(1)' },
                    { transform: 'scale(1.2)' },
                    { transform: 'scale(1)' }
                ], {
                    duration: 300,
                    easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
                });
            };
        };
    });
    
    return flyElement;
}

// Function to update cart count position
function updateCartCountPosition() {
    const cartCount = document.querySelector('.cart-count');
    if (!cartCount) return;
    
    // Position the count on top of the stack
    cartCount.style.position = 'absolute';
    cartCount.style.top = '-10px';
    cartCount.style.right = '-10px';
    cartCount.style.zIndex = '10';
    cartCount.style.transform = 'scale(1.2)';
    
    // Add a small bounce effect
    cartCount.animate([
        { transform: 'scale(1.2)' },
        { transform: 'scale(1.5)' },
        { transform: 'scale(1.2)' }
    ], {
        duration: 300,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    });
}

// Initialize cart count on page load
document.addEventListener('DOMContentLoaded', updateCartCount);
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    ;


// Initialize cart count on page load
document.addEventListener('DOMContentLoaded', updateCartCount);
// Navbar scroll effect
function handleNavbarScroll() {
    const header = document.querySelector('.main-header');
    if (!header) return;
    
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// Initialize navbar state
document.addEventListener('DOMContentLoaded', function() {
    // Initialize navbar scroll state
    handleNavbarScroll();
    window.addEventListener('scroll', handleNavbarScroll);

    // Rest of your existing code
    // Add smooth scrolling to all navigation links and buttons with data-scroll attribute
    document.querySelectorAll('.nav-links a, [data-scroll]').forEach(link => {
        link.addEventListener('click', scrollToSection);
    })});
