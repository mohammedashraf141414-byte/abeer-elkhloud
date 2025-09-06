// Immediately clear the cart when this script loads
(function() {
    // Clear cart from localStorage
    localStorage.removeItem('cart');
    
    // Clear any existing cart data
    if (window.cart && Array.isArray(window.cart)) {
        window.cart.length = 0;
    } else {
        window.cart = [];
    }
    
    // Override addToCart to prevent static products
    const originalAddToCart = window.addToCart;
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
        
        if (originalAddToCart) {
            return originalAddToCart.apply(this, arguments);
        }
    };
    
    console.log('Cart has been cleared and protected');
})();

// Initialize empty cart
let cart = [];

// Function to save cart to localStorage and update UI
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    updateCartCount();
}
let currentStep = 0;
let userPreferences = { type: 'all', time: 'all', strength: 'all' };

const advisorSteps = [
    {
        key: 'type',
        question: "ما هو نوع العطر الذي تفضله؟",
        options: [
            { 
                text: "زهور", 
                image: "img/floral.jpg", 
                type: "floral",
                description: "عطور ناعمة وأنثوية بروائح الورود والياسمين والبنفسج"
            },
            { 
                text: "فواكه", 
                image: "img/fruity.jpg", 
                type: "fruity",
                description: "عطور منعشة بروائح الحمضيات والتوت والتفاح والفراولة"
            },
            { 
                text: "أخشاب", 
                image: "img/woody.jpg", 
                type: "woody",
                description: "عطور دافئة بروائح خشب الصندل والأرز والمسك"
            },
            { 
                text: "توابل", 
                image: "img/spicy.jpg", 
                type: "spicy",
                description: "عطور قوية وجريئة بروائح الفلفل والقرنفل والقرفة"
            }
        ]
    },
    {
        key: 'time',
        question: "ما هو وقت استخدامك المفضل للعطر؟",
        options: [
            { 
                text: "نهار", 
                image: "img/sunny.jpg",
                time: "day",
                description: "عطور منعشة وخفيفة تناسب ساعات النهار"
            },
            { 
                text: "ليل", 
                image: "img/night.jpg", 
                time: "night",
                description: "عطور قوية وجذابة تناسب سهرات الليل"
            },
            { 
                text: "كل الأوقات", 
                image: "img/all-times.jpg", 
                time: "all",
                description: "ععارف متعددة الاستخدامات تناسب كل الأوقات"
            }
        ]
    },
    {
        key: 'strength',
        question: "ما هي قوة العطر المفضلة لديك؟",
        options: [
            { 
                text: "خفيف", 
                image: "img/light.jpg",
                strength: "light",
                description: "عطور خفيفة تدوم لساعات قليلة"
            },
            { 
                text: "متوسط", 
                image: "img/medium.jpg",
                strength: "medium",
                description: "عطور متوسطة الثبات تدوم لمعظم اليوم"
            },
            { 
                text: "قوي", 
                image: "img/strong.jpg",
                strength: "strong",
                description: "عطور قوية الثبات تدوم طوال اليوم"
            }
        ]
    }
];

// المنتجات المتوفرة
const products = [
    // عطور زهرية
    {
        id: 1,
        displayName: "Chanel No 5",
        name: `<span style="color:var(--accent-color);">Chanel No 5</span>`,
        price: 899,
        image: "img/chanel.jpg",
        page: "chanel-no5.html",
        type: "floral",
        time: "day",
        strength: "medium",
        description: `
        مقدمة العطر: ألدهيدات – زهر البرتقال – الليمون – البرغموت – يلانغ يلانغ  
        قلب العطر: الياسمين – الورد – زنبق الوادي – السوسن  
        القاعدة: خشب الصندل – الفانيليا – العنبر – الباتشولي – المسك
        `,
    },
    {
        id: 2,
        displayName: "Dior J’adore",
        name: `<span style="color:var(--accent-color);">Dior J’adore</span>`,
        price: 950,
        image: "img/dior.jpg",
        page: "dior-jadore.html",
        type: "floral",
        time: "night",
        strength: "strong",
        description: `
        مقدمة العطر: البرغموت – الكمثري – الخوخ – المندرين  
        قلب العطر: الياسمين – الورد – الإيلانج – السوسن  
        القاعدة: المسك – الفانيليا – خشب الأرز
        `,
    },

    // عطور فواكه
    {
        id: 3,
        displayName: "Byredo La Vie En Rose",
        name: `<span style="color:var(--accent-color);">Byredo La Vie En Rose</span>`,
        price: 750,
        image: "img/La-Vie-en-Rose.jfif",
        page: "la-vie-en-rose.html",
        type: "fruity",
        time: "day",
        strength: "light",
        description: `
        مقدمة العطر: الفراولة – الجريب فروت – اليوسفي  
        قلب العطر: الورد – الفاوانيا – التوت الأحمر  
        القاعدة: المسك الأبيض – الأخشاب الخفيفة
        `,
    },
    {
        id: 4,
        displayName: "YSL Black Opium",
        name: `<span style="color:var(--accent-color);">YSL Black Opium</span>`,
        price: 1100,
        image: "img/black-opium.jfif",
        page: "black-opium.html",
        type: "fruity",
        time: "night",
        strength: "strong",
        description: `
        مقدمة العطر: الكمثرى – الفلفل الوردي – زهر البرتقال  
        قلب العطر: القهوة – الياسمين – اللوز المر  
        القاعدة: الفانيليا – الباتشولي – خشب الأرز
        `,
    },

    // عطور خشبية
    {
        id: 5,
        displayName: "Le Labo Santal 33",
        name: `<span style="color:var(--accent-color);">Le Labo Santal 33</span>`,
        price: 1200,
        image: "img/santal 33.jfif",
        page: "santal-33.html",
        type: "woody",
        time: "night",
        strength: "strong",
        description: `
        مقدمة العطر: الهيل – البنفسج  
        قلب العطر: خشب الصندل – السوسن  
        القاعدة: خشب الأرز – الجلد – العنبر – المسك
        `,
    },
    {
        id: 6,
        displayName: "Tom Ford Black Orchid",
        name: `<span style="color:var(--accent-color);">Tom Ford Black Orchid</span>`,
        price: 1500,
        image: "img/tomford.jfif",
        page: "tomford-black-orchid.html",
        type: "woody",
        time: "all",
        strength: "medium",
        description: `
        مقدمة العطر: الهيل – الفلفل الصيني  
        قلب العطر: خشب الصندل – الباتشولي – الفيتيفر  
        القاعدة: العنبر – الفانيليا – التونكا
        `,
    },

    // عطور توابل
    {
        id: 7,
        displayName: "YSL Opium",
        name: "<span style='color:var(--accent-color);'>YSL Opium</span>",
        price: 850,
        image: "img/saint-opium.jfif",
        page: "saint-opium.html",
        type: "spicy",
        time: "night",
        strength: "strong",
        description: `
        مقدمة العطر: البرغموت – الفلفل – القرنفل  
        قلب العطر: الياسمين – الورد – القرفة  
        القاعدة: الفانيليا – الباتشولي – خشب الصندل – العنبر
        `,
    },
    {
        id: 8,
        displayName: "Viktor & Rolf Spicebomb Extreme",
        name: `<span style="color:var(--accent-color);">Viktor & Rolf Spicebomb Extreme</span>`,
        price: 980,
        image: "img/spicebomb.jfif",
        page: "spicebomb-extreme.html",
        type: "spicy",
        time: "all",
        strength: "medium",
        description: `
        مقدمة العطر: الفلفل الوردي – الجريب فروت – البرغموت  
        قلب العطر: القرفة – الزعفران – الفلفل الحار  
        القاعدة: التبغ – الجلد – نجيل الهند
        `,
    }
];


// تهيئة التطبيق عند تحميل الصفحة
// Smooth scroll to section with enhanced animation
function scrollToSection(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    const targetSection = document.querySelector(targetId);
    
    if (targetSection) {
        const headerOffset = 100; // Adjust based on your header height
        const elementPosition = targetSection.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        
        // Use requestAnimationFrame for smoother animation
        const start = window.pageYOffset;
        const distance = offsetPosition - start;
        const duration = 800; // milliseconds
        let startTime = null;

        // Easing function for smooth deceleration
        function easeInOutCubic(t) {
            return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
        }

        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const run = easeInOutCubic(Math.min(timeElapsed / duration, 1));
            window.scrollTo(0, start + distance * run);
            
            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
        }

        requestAnimationFrame(animation);
    }
}

// Update active nav link based on scroll position
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 150;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-links a[href="#${sectionId}"]`);

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            document.querySelector('.nav-links a.active')?.classList.remove('active');
            navLink?.classList.add('active');
        }
    });
}

// Smooth scroll to top function
function smoothScrollToTop() {
    const start = window.pageYOffset;
    const duration = 1000; // Increased from 800ms to 1000ms for smoother animation
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = timeElapsed / duration;
        
        window.scrollTo(0, start * (1 - easeInOutCubic(run)));
        
        if (timeElapsed < duration) {
            requestAnimationFrame(animation);
        }
    }

    requestAnimationFrame(animation);
}

// Easing function for smooth deceleration
function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
}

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
    
    // Initialize the perfume advisor
    initPerfumeAdvisor();

    // Rest of your existing code
    // Add smooth scrolling to all navigation links and buttons with data-scroll attribute
    document.querySelectorAll('.nav-links a, [data-scroll]').forEach(link => {
        link.addEventListener('click', scrollToSection);
    });

    // Cart functionality
    const cartIcon = document.querySelector('.cart-icon');
    const cartSidebar = document.querySelector('.cart-sidebar');

    if (cartIcon && cartSidebar) {
        cartIcon.addEventListener('click', function(e) {
            e.stopPropagation();
            cartSidebar.classList.toggle('active');
            
            // Clear stack items animation
            const stackItems = this.querySelectorAll('.cart-stack-item');
            stackItems.forEach(item => item.remove());
            
            // Reset cart count position
            const cartCount = document.querySelector('.cart-count');
            if (cartCount) {
                cartCount.style.right = '-5px';
                cartCount.style.left = 'auto';
                cartCount.style.top = '-5px';
            }
        });

        // Close cart when clicking outside
        document.addEventListener('click', function(e) {
            if (!cartSidebar.contains(e.target) && !cartIcon.contains(e.target)) {
                closeCart();
            }
        });

        // Close cart when clicking close button
        const closeCartBtn = cartSidebar.querySelector('.close-cart');
        if (closeCartBtn) {
            closeCartBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                closeCart();
            });
        }
    }

    // Update active link on scroll
    window.addEventListener('scroll', updateActiveNavLink);
    
    // Set initial active link
    updateActiveNavLink();
    
    // زر العودة للأعلى
    const backToTopButton = document.querySelector('.back-to-top');
    
    // إظهار/إخفاء الزر عند التمرير
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopButton.classList.add('show');
        } else {
            backToTopButton.classList.remove('show');
        }
    });
    
    // النقر للعودة للأعلى
    backToTopButton.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    initPerfumeAdvisor();
    loadFeaturedProducts();
    setupEventListeners();
});

// تهيئة المستشار الذكي
function initPerfumeAdvisor() {
    showStep(0);
}

function showStep(stepIndex) {
const step = advisorSteps[stepIndex];
if (!step) return;

const progress = ((stepIndex + 1) / advisorSteps.length) * 100;
const progressText = `الخطوة ${stepIndex + 1} من ${advisorSteps.length}`;
    
// Create options HTML with animation delay index
let optionsHTML = '';
step.options.forEach((option, index) => {
    const delay = index * 0.1;
    optionsHTML += `
        <div class="option-card" 
             style="--i: ${index}" 
             onclick="handleOptionClick(${stepIndex}, '${option.value}')"
             data-value="${option.value}">
            <div class="option-bg" style="background-image: url('${option.image}');">
                <div class="option-overlay">
                    <div class="option-text">
                        <h4>${option.text}</h4>
                        ${option.description ? `<p>${option.description}</p>` : ''}
                    </div>
                    
                </div>
            </div>
        </div>`;
});

// Create navigation buttons with ripple effect
let navButtons = '';
    
if (stepIndex > 0) {
    navButtons += `
        <button class="nav-btn prev-btn" data-ripple>
            <i class="fas fa-arrow-right"></i> السابق
        </button>`;
}
    
if (stepIndex < advisorSteps.length - 1) {
    navButtons += `
        <button class="nav-btn next-btn" data-ripple>
            التالي <i class="fas fa-arrow-left"></i>
        </button>`;
} else {
    navButtons += `
        <button class="nav-btn finish-btn" data-ripple>
            عرض النتائج <i class="fas fa-check"></i>
        </button>`;
}

// Create step HTML with fade-in animation
const advisorHTML = `
    <div class="advisor-step fade-in">
        <div class="progress-container">
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
            <div class="progress-text">${progressText}</div>
        </div>
        <h3 class="question">${step.question}</h3>
        <div class="options-grid">
            ${optionsHTML}
        </div>
        <div class="nav-buttons">
            ${navButtons}
        </div>
    </div>`;

// Update the DOM with animation
const advisorContainer = document.querySelector('.advisor-steps');
advisorContainer.style.opacity = '0';
advisorContainer.style.transform = 'translateY(20px)';
    
// Add exit animation
const currentStep = advisorContainer.querySelector('.advisor-step');
if (currentStep) {
    currentStep.style.animation = 'fadeOut 0.3s ease-out forwards';
}
    
setTimeout(() => {
    advisorContainer.innerHTML = advisorHTML;
    advisorContainer.style.opacity = '1';
    advisorContainer.style.transform = 'translateY(0)';
        
    // Initialize ripple effects
    initRippleEffects();
        
    // Add click handlers for navigation
    setupNavigationHandlers(stepIndex);
        
    // Add hover effect to option cards
    initOptionCardHover();
        
    // Update selected options if any
    updateSelectedOptions(stepIndex);
        
}, 300);
}

// Handle option selection in the perfume advisor
function handleOptionClick(stepIndex, value) {
    const step = advisorSteps[stepIndex];
    if (!step) return;
    
    // Update user preferences
    userPreferences[step.key] = value;
    
    // Update UI to show selected option
    const optionCards = document.querySelectorAll('.option-card');
    optionCards.forEach(card => {
        card.classList.remove('selected');
        if (card.getAttribute('data-value') === value) {
            card.classList.add('selected');
        }
    });
    
    // Auto-advance to next step if not the last step
    if (stepIndex < advisorSteps.length - 1) {
        setTimeout(() => {
            showStep(stepIndex + 1);
        }, 300);
    } else {
        // If it's the last step, show recommendations
        showRecommendedProducts();
    }
}

// Initialize ripple effects on buttons
function initRippleEffects() {
document.querySelectorAll('[data-ripple]').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
            
        const ripple = document.createElement('span');
        ripple.classList.add('ripple-effect');
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
            
        this.appendChild(ripple);
            
        // Remove ripple after animation
        setTimeout(() => {
            ripple.remove();
        }, 1000);
    });
});
}

// Setup navigation button handlers
function setupNavigationHandlers(stepIndex) {
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
const finishBtn = document.querySelector('.finish-btn');
    
if (prevBtn) {
    prevBtn.addEventListener('click', () => handleOptionClick(stepIndex - 1, ''));
}
    
if (nextBtn) {
    nextBtn.addEventListener('click', () => handleOptionClick(stepIndex, ''));
}
    
if (finishBtn) {
    finishBtn.addEventListener('click', showRecommendedProducts);
}
}

// Initialize hover effects on option cards
function initOptionCardHover() {
const optionCards = document.querySelectorAll('.option-card');
    
optionCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
            
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
        
    // Add click effect
    card.addEventListener('click', function() {
        this.classList.add('selected');
            
        // Update other cards in the same step
        const parent = this.closest('.options-grid');
        if (parent) {
            parent.querySelectorAll('.option-card').forEach(c => {
                if (c !== this) {
                    c.classList.remove('selected');
                }
            });
        }
    });
});
}

// Update selected options based on user preferences
function updateSelectedOptions(stepIndex) {
const step = advisorSteps[stepIndex];
if (!step) return;
    
const selectedValue = userPreferences[step.key];
if (!selectedValue) return;
    
const selectedCard = document.querySelector(`.option-card[data-value="${selectedValue}"]`);
if (selectedCard) {
    selectedCard.classList.add('selected');
}
}

// Display recommended products
function showRecommendedProducts() {
    // Show loading state
    const advisorContainer = document.querySelector('.advisor-steps');
    advisorContainer.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <p>جاري تحليل تفضيلاتك...</p>
        </div>`;
    
    // Simulate loading delay for better UX
    setTimeout(() => {
        try {
            // Create a scoring system for products based on user preferences
            const scoredProducts = products.map(product => {
                let score = 0;
                
                // Add points for matching preferences
                if (userPreferences.type && product.type === userPreferences.type) score += 3;
                if (userPreferences.time && product.time === userPreferences.time) score += 2;
                if (userPreferences.strength && product.strength === userPreferences.strength) score += 1;
                
                // Add some randomness to the score to vary recommendations
                score += Math.random();
                
                return { ...product, score };
            });
            
            // Sort by score (highest first) and take top 3
            const recommendedProducts = scoredProducts
                .sort((a, b) => b.score - a.score)
                .slice(0, 3);
            
            // If no products match, show some popular products
            if (recommendedProducts.length === 0) {
                // Fallback to random popular products
                const popularProducts = [...products]
                    .sort(() => 0.5 - Math.random())
                    .slice(0, 3);
                
                recommendedProducts.push(...popularProducts);
            }
            
            // Generate product cards HTML
            let productsHTML = '';
            recommendedProducts.forEach((product, index) => {
                productsHTML += `
                    <div class="product-card" style="animation-delay: ${index * 0.1}s; position: relative; cursor: pointer;" onclick="window.location.href='${product.page || '#'}'">
                        <div class="product-image">
                            <img src="${product.image}" alt="${product.displayName}">
                            <div class="product-overlay">
                                <button class="add-to-cart-btn" data-id="${product.id}" type="button" onclick="event.stopPropagation();">
                                    <i class="fas fa-shopping-cart"></i>
                                    أضف إلى السلة
                                </button>
                            </div>
                        </div>
                        <div class="product-info">
                            <h3>${product.name}</h3>
                            <p class="product-description">
                                ${product.description.split('\n').map(line => line.trim()).filter(Boolean).join(' • ')}
                            </p>
                            <p class="product-price">${product.price} ج.م</p>
                        </div>
                    </div>`;
            });
            
            // Get preference text in Arabic
            const preferenceText = getPreferenceText();
            
            // Create the results HTML
            const resultsHTML = `
                <div class="recommended-products fade-in">
                    <div class="section-header">
                        <h2 class="section-title">عطور موصى بها لك</h2>
                        <p class="section-subtitle">${preferenceText}</p>
                    </div>
                    <div class="products-grid">
                        ${productsHTML}
                    </div>
                    <div class="text-center" style="margin-top: 2rem;">
                        <button class="nav-btn restart-btn" onclick="initPerfumeAdvisor()">
                            <i class="fas fa-redo"></i> إعادة الاختبار
                        </button>
                        
                    </div>
                </div>`;
            
            // Update the DOM with fade-in animation
            advisorContainer.style.opacity = '0';
            advisorContainer.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                advisorContainer.innerHTML = resultsHTML;
                advisorContainer.style.opacity = '1';
                advisorContainer.style.transform = 'translateY(0)';
                
                // Add event listeners to the add to cart buttons in recommended products
                document.querySelectorAll('.recommended-products .add-to-cart-btn').forEach(button => {
                    button.addEventListener('click', function(e) {
                        e.preventDefault();
                        e.stopPropagation();
                        const button = e.target.classList.contains('add-to-cart-btn') ? 
                            e.target : e.target.closest('.add-to-cart-btn');
                        const productId = parseInt(button.dataset.id);
                        
                        // Save original button state
                        const originalHtml = button.innerHTML;
                        
                        // Show loading state
                        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
                        button.disabled = true;
                        
                        // Add to cart
                        addToCart(productId, button);
                        
                        // Show success state
                        button.innerHTML = '<i class="fas fa-check"></i> تمت الإضافة';
                        button.style.backgroundColor = '#4CAF50';
                        button.style.borderColor = '#45a049';
                        
                        // Reset button after 2 seconds
                        setTimeout(() => {
                            button.innerHTML = originalHtml;
                            button.style.backgroundColor = '';
                            button.style.borderColor = '';
                            button.disabled = false;
                        }, 2000);
                    });
                });
                
                // Add event listeners to the new elements
                if (typeof setupProductCardInteractions === 'function') {
                    setupProductCardInteractions();
                }
            }, 300);
        } catch (error) {
            console.error('Error in showRecommendedProducts:', error);
            advisorContainer.innerHTML = `
                <div class="no-results">
                    <div class="icon-wrapper">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <h3>حدث خطأ أثناء تحميل المنتجات</h3>
                    <p>الرجاء المحاولة مرة أخرى لاحقاً</p>
                    <button class="nav-btn" onclick="showRecommendedProducts()">
                        <i class="fas fa-sync-alt"></i> إعادة المحاولة
                    </button>
                </div>`;
        }
    }, 1000);
}

// Get formatted text for user preferences
function getPreferenceText() {
    const typeText = {
        'floral': 'عطور الزهور',
        'fruity': 'عطور الفواكه',
        'woody': 'عطور الأخشاب',
        'spicy': 'عطور التوابل',
        'all': 'جميع أنواع العطور'
    }[userPreferences.type] || 'جميع أنواع العطور';
    
    const timeText = {
        'day': 'النهار',
        'night': 'الليل',
        'all': 'جميع الأوقات'
    }[userPreferences.time] || 'جميع الأوقات';
    
    const strengthText = {
        'light': 'خفيفة',
        'medium': 'متوسطة',
        'strong': 'قوية',
        'all': 'جميع درجات التركيز'
    }[userPreferences.strength] || 'جميع درجات التركيز';
    
    return `بناءً على تفضيلاتك: ${typeText} - ${timeText} - ${strengthText}`;
}

// Helper functions to get property names
function getTypeName(type) {
    const types = {
        'floral': 'زهور',
        'fruity': 'فواكه',
        'woody': 'أخشاب',
        'spicy': 'توابل'
    };
    return types[type] || type;
}

function getTimeName(time) {
    const times = {
        'day': 'نهاري',
        'night': 'ليلي',
        'all': 'لجميع الأوقات'
    };
    return times[time] || time;
}

function getStrengthName(strength) {
    const strengths = {
        'light': 'خفيف',
        'medium': 'متوسط',
        'strong': 'قوي'
    };
    return strengths[strength] || strength;
}

// إعادة تشغيل المستشار
function restartAdvisor() {
    userPreferences = { type: 'all', time: 'all', strength: 'all' };
    showStep(0);
}

// إعادة تعيين المستشار إلى الحالة الافتراضية
function resetAdvisor() {
    currentStep = 0;
    userPreferences = { type: 'all', time: 'all', strength: 'all' };
    showStep(0);
}

// تحميل المنتجات المميزة
function loadFeaturedProducts() {
    console.log('loadFeaturedProducts called');
    const featuredProductsContainer = document.getElementById('featured-products');
    console.log('Featured products container:', featuredProductsContainer);
    if (!featuredProductsContainer) {
        console.error('Featured products container not found');
        return;
    }

    // Clear existing content
    featuredProductsContainer.innerHTML = '';

    // Display all 8 products in the order they appear in the array
    products.forEach(product => {
        const productElement = document.createElement('div');
        productElement.className = 'product-card';
        
        // Create a link that wraps the entire product card
        const productLink = document.createElement('a');
        productLink.href = product.page || '#';
        productLink.className = 'product-link';
        productLink.style.textDecoration = 'none';
        productLink.style.color = 'inherit';
        productLink.style.display = 'block';
        productLink.style.height = '100%';
        
        productLink.innerHTML = `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.displayName}">
                <div class="product-overlay">
                    <button class="add-to-cart-btn" data-id="${product.id}" type="button">
                        <i class="fas fa-shopping-cart"></i>
                        أضف إلى السلة
                    </button>
                </div>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-description">
                    ${product.description.split('\n').map(line => line.trim()).filter(Boolean).join(' • ')}
                </p>
                <p class="product-price">${product.price} ج.م</p>
            </div>
        </div>`;
        
                // Add click handler to the add to cart button
        const addToCartBtn = productLink.querySelector('.add-to-cart-btn');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const button = e.target.classList.contains('add-to-cart-btn') ? 
                    e.target : e.target.closest('.add-to-cart-btn');
                const productId = parseInt(button.dataset.id);
                
                // Save original button state
                const originalHtml = button.innerHTML;
                const originalClass = button.className;
                
                // Show loading state
                button.classList.add('loading');
                button.disabled = true;
                
                // Add to cart with the button element
                addToCart(productId, button);
                
                // Show success state
                button.classList.remove('loading');
                button.classList.add('success');
                button.innerHTML = `
                    <i class="fas fa-check check-icon"></i>
                    <span>تمت الإضافة</span>
                `;
                
                // Reset button after 2 seconds
                setTimeout(() => {
                    button.innerHTML = originalHtml;
                    button.className = originalClass; // Restore original classes
                    button.disabled = false;
                }, 2000);
            });
        }
        
        productElement.appendChild(productLink);
        featuredProductsContainer.appendChild(productElement);
    });
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
    // زر القائمة المنسدلة للهواتف
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }
    
    // إغلاق القائمة عند النقر على رابط
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            }
        });
    });
    
    // إغلاق القائمة عند النقر خارجها
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-links') && !e.target.closest('.hamburger')) {
            if (window.innerWidth <= 768) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            }
        }
    });
    
    // منع إغلاق القائمة عند النقر عليها
    if (navLinks) {
        navLinks.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
    
    // إغلاق القائمة عند تغيير حجم النافذة
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            if (hamburger) hamburger.classList.remove('active');
            if (navLinks) navLinks.classList.remove('active');
        }
    });
    
    // Cart toggle
    const cartIcon = document.querySelector('.cart-icon');
    const cartSidebar = document.querySelector('.cart-sidebar');
    const closeCart = document.querySelector('.close-cart');
    
    if (cartIcon && cartSidebar) {
        cartIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            document.body.classList.toggle('cart-open');
            cartSidebar.classList.toggle('open');
        });
        
        closeCart.addEventListener('click', () => {
            cartSidebar.classList.remove('open');
            document.body.classList.remove('cart-open');
        });
    }
    
    // Close cart when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.cart-sidebar') && !e.target.closest('.cart-icon')) {
            if (cartSidebar) {
                cartSidebar.classList.remove('open');
                document.body.classList.remove('cart-open');
            }
        }
    });
    
    // Add to cart buttons
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart-btn') || e.target.closest('.add-to-cart-btn')) {
            e.preventDefault();
            e.stopPropagation();
            const button = e.target.classList.contains('add-to-cart-btn') ? 
                e.target : e.target.closest('.add-to-cart-btn');
            const productId = parseInt(button.dataset.id);
            addToCart(productId, button);
            return false;
        }
        
        // Quantity controls
        if (e.target.closest('.quantity-btn')) {
            const btn = e.target.closest('.quantity-btn');
            const productId = parseInt(btn.dataset.id);
            const action = btn.classList.contains('plus') ? 'increase' : 'decrease';
            updateCartItemQuantity(productId, action);
        }
        
        // Remove item
        if (e.target.closest('.remove-item')) {
            const productId = parseInt(e.target.closest('.remove-item').dataset.id);
            removeFromCart(productId);
        }
    });
}

// Add to cart with enhanced fly animation
function addToCart(productId, buttonElement = null, skipAnimation = false) {
    // Find the product
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    // Save original button state if button is provided
    let originalButtonHtml = '';
    if (buttonElement && !skipAnimation) {
        originalButtonHtml = buttonElement.innerHTML;
        // Update button to show success state
        buttonElement.innerHTML = `
            <i class="fas fa-check check-icon"></i>
            <span>تمت الإضافة</span>
        `;
        buttonElement.classList.add('success');
        
        // Reset button after 2 seconds
        setTimeout(() => {
            buttonElement.innerHTML = originalButtonHtml;
            buttonElement.classList.remove('success');
        }, 2000);
    }
    
    // Check if product is already in cart
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({...product, quantity: 1});
    }
    
    // Save cart to localStorage
    saveCart();

    // Create flying element with random stacking
    function createFlyingElement() {
        // Create the flying element
        const flyElement = document.createElement('div');
        flyElement.className = 'flying-item';
        
        // Update cart count after animation starts
        setTimeout(() => {
            updateCartCount();
        }, 200);
        
        // Set product image
        flyElement.innerHTML = `<img src="${product.image}" alt="${product.name}">`;
        
        // Position at the clicked button
        const buttonElement = document.querySelector(`.add-to-cart-btn[data-id="${productId}"]`);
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
        
        // Get cart position - target the exact center of the cart icon
        const cartIcon = document.querySelector('.cart-icon');
        const cartRect = cartIcon.getBoundingClientRect();
        // Calculate center of the cart icon
        const cartX = cartRect.left + (cartRect.width / 2);
        const cartY = cartRect.top + (cartRect.height / 2) + window.scrollY;
        
        // Use smaller random offsets for more direct path
        const offsetX = (Math.random() * 10) - 5; // -5 to 5px
        const offsetY = (Math.random() * 8) - 4;  // -4 to 4px
        
        // Create a stack item that will stay on the cart
        const stackItem = document.createElement('div');
        stackItem.className = 'cart-stack-item';
        stackItem.innerHTML = `<img src="${product.image}" alt="${product.name}">`;
        
        // Generate random positions within the cart icon
        const cartSize = 50; // Approximate size of cart icon
        const itemSize = 30; // Size of the product image
        const maxX = (cartSize - itemSize) / 2;
        const maxY = (cartSize - itemSize) / 2;
        
        // Random position within the cart icon
        const posX = (Math.random() * maxX * 2) - maxX;
        const posY = (Math.random() * maxY * 2) - maxY;
        const rotation = (Math.random() * 60) - 30; // -30 to 30 degrees
        const scale = 0.5 + (Math.random() * 0.5); // 0.5 to 1.0 scale
        
        // Apply random transform
        stackItem.style.setProperty('--tx', `${posX}px`);
        stackItem.style.setProperty('--ty', `${posY}px`);
        stackItem.style.setProperty('--r', `${rotation}deg`);
        stackItem.style.setProperty('--scale', scale);
        
        // Add stack item to cart icon
        cartIcon.appendChild(stackItem);
        
        // Add bounce animation to the stack item
        stackItem.animate([
            { transform: 'translate(0, 0) scale(0.5)', opacity: 0 },
            { transform: `translate(${posX}px, ${posY}px) scale(1.2) rotate(${rotation}deg)`, opacity: 1 },
            { transform: `translate(${posX}px, ${posY - 5}px) scale(1) rotate(${rotation}deg)`, offset: 0.8 },
            { transform: `translate(${posX}px, ${posY}px) scale(1) rotate(${rotation}deg)` }
        ], {
            duration: 800,
            easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
        });
        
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
                const duration = 500; // Slightly faster animation
                const startTime = performance.now();
                
                function animate(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    
                    // Curved path to cart icon
                    const t = progress;
                    const p0 = { x: startX, y: startY };
                    const p1 = { x: startX - (startX - cartX) * 0.3, y: startY - 30 }; // Gentle curve
                    const p2 = { x: cartX + (startX - cartX) * 0.2, y: cartY - 10 };   // Smooth approach
                    const p3 = { x: cartX, y: cartY };                                 // End at cart center
                    
                    // Cubic bezier formula for smoother curve
                    const x = Math.pow(1-t,3)*p0.x + 3*Math.pow(1-t,2)*t*p1.x + 3*(1-t)*t*t*p2.x + t*t*t*p3.x;
                    const y = Math.pow(1-t,3)*p0.y + 3*Math.pow(1-t,2)*t*p1.y + 3*(1-t)*t*t*p2.y + t*t*t*p3.y;
                    
                    // Update position with smaller offset for more direct path
                    flyElement.style.left = `${x + offsetX}px`;
                    flyElement.style.top = `${y + offsetY}px`;
                    
                    if (progress < 1) {
                        requestAnimationFrame(animate);
                    } else {
                        // Show notification
                        showNotification(`تمت إضافة ${product.displayName} إلى السلة`);
                        
                        // Remove flying element
                        flyElement.remove();
                        
                        // Add a faster bounce effect to the cart icon
                        cartIcon.animate([
                            { transform: 'scale(1)' },
                            { transform: 'scale(1.1)' },
                            { transform: 'scale(1)' }
                        ], {
                            duration: 200,
                            easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
                        });
                        
                        // Update cart UI
                        updateCartUI();
                    }
                }
                
                requestAnimationFrame(animate);
                
                // After animation completes
                flyAnimation.onfinish = () => {
                    // Show notification
                    showNotification(`تمت إضافة ${product.displayName} إلى السلة`);
                    
                    // Remove flying element
                    flyElement.remove();
                    
                    // Add a faster bounce effect to the cart icon
                    cartIcon.animate([
                        { transform: 'scale(1)' },
                        { transform: 'scale(1.1)' },
                        { transform: 'scale(1)' }
                    ], {
                        duration: 200,
                        easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
                    });
                    
                    
                    // Update cart UI
                    updateCartUI();
                };
            };
        });
        
        return flyElement;
    }
    
    createFlyingElement();
}

// Keep cart count fixed in position
function updateCartCountPosition() {
    // Disable any position updates to keep counter fixed
    return;
    
    const cartCount = document.querySelector('.cart-count');
    if (!cartCount) return;
    
    // Keep original position
    cartCount.style.transform = 'none';
    cartCount.style.transition = 'none';
    
    const cartItems = document.querySelectorAll('.cart-stack-item');
    const lastItem = cartItems[cartItems.length - 1];
    
    if (lastItem && cartCount) {
        const rect = lastItem.getBoundingClientRect();
        cartCount.style.right = 'auto';
        cartCount.style.left = `${rect.right - 10}px`;
        cartCount.style.top = `${rect.top - 10}px`;
    }
}

// Function to close cart
function closeCart() {
    const cartSidebar = document.querySelector('.cart-sidebar');
    if (cartSidebar) {
        cartSidebar.classList.remove('active');
    }
}

// Handle checkout
function handleCheckout() {
    if (cart.length === 0) {
        showNotification('سلة التسوق فارغة');
        return;
    }
    
    // Save cart to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Redirect to checkout page
    window.location.href = 'checkout.html';
}

// Handle cart icon click (only show/hide cart)
const cartIcon = document.querySelector('.cart-icon');
const cartSidebar = document.querySelector('.cart-sidebar');
const checkoutBtn = document.querySelector('.checkout-btn');

// Add event listener to checkout button
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', handleCheckout);
}

if (cartIcon && cartSidebar) {
    cartIcon.addEventListener('click', function(e) {
        e.stopPropagation();
        cartSidebar.classList.toggle('active');
        
        // Clear stack items animation
        const stackItems = this.querySelectorAll('.cart-stack-item');
        stackItems.forEach(item => item.remove());
        
        // Reset cart count position
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            cartCount.style.right = '-5px';
            cartCount.style.left = 'auto';
            cartCount.style.top = '-5px';
        }
    });

    // Close cart when clicking outside
    document.addEventListener('click', function(e) {
        if (!cartSidebar.contains(e.target) && !cartIcon.contains(e.target)) {
            closeCart();
        }
    });

    // Close cart when clicking close button
    const closeCartBtn = document.querySelector('.close-cart');
    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            closeCart();
        });
    }

function updateCartUI() {
    // Update cart count in header
    const cartCount = document.querySelector('.cart-count');
    const emptyCartMessage = cartSidebar?.querySelector('.empty-cart-message');
    const cartContent = cartSidebar?.querySelector('.cart-content');
    const cartItemsContainer = cartSidebar?.querySelector('.cart-items');
    
    // Update cart count
    updateCartCount();
    
    // Handle empty cart state
    if (cart.length === 0) {
        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">سلة التسوق فارغة</p>';
        }
        if (cartContent) cartContent.style.display = 'none';
        
        // Reset total to zero
        const cartTotalElement = cartSidebar?.querySelector('.cart-total');
        if (cartTotalElement) {
            cartTotalElement.innerHTML = `
                <span>المجموع:</span>
                <span>0.00 ج.م</span>
            `;
        }
        
        // Hide checkout button when cart is empty
        const checkoutBtn = document.querySelector('.checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.style.display = 'none';
        }
        return;
    }

    // Update cart sidebar
    if (!cartSidebar) return;
    
    const cartTotalElement = cartSidebar.querySelector('.cart-total');
    
    // Show cart content if items exist
    if (emptyCartMessage) emptyCartMessage.style.display = 'none';
    if (cartContent) cartContent.style.display = 'block';
    
    // Make sure checkout button is visible when there are items
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.style.display = 'block';
    }
    
    cartItemsContainer.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        
        // Product Image
        const imageLink = document.createElement('a');
        imageLink.href = item.page || '#';
        imageLink.className = 'cart-item-image';
        imageLink.innerHTML = `<img src="${item.image}" alt="${item.name}">`;
        
        // Product Details
        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'cart-item-details';
        detailsDiv.innerHTML = `
            <h4>${item.displayName || item.name}</h4>
            <p class="price">${item.price} ج.م</p>
        `;
        
        // Quantity Controls
        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'cart-item-controls';
        
        const quantityControls = document.createElement('div');
        quantityControls.className = 'quantity-controls';
        quantityControls.innerHTML = `
            <button class="quantity-btn minus" data-id="${item.id}" type="button">-</button>
            <span>${item.quantity}</span>
            <button class="quantity-btn plus" data-id="${item.id}" type="button">+</button>
        `;
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-item';
        removeBtn.dataset.id = item.id;
        removeBtn.innerHTML = '<i class="fas fa-trash"></i> إزالة';
        
        // Assemble the item
        itemElement.appendChild(imageLink);
        itemElement.appendChild(detailsDiv);
        controlsDiv.appendChild(quantityControls);
        controlsDiv.appendChild(removeBtn);
        itemElement.appendChild(controlsDiv);
        
        cartItemsContainer.appendChild(itemElement);
    });
    
    // Update total
    if (cartTotalElement) {
        cartTotalElement.innerHTML = `
            <span>المجموع:</span>
            <span>${total.toFixed(2)} ج.م</span>
        `;
    }
    
    // Add event listeners to the new elements
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const productId = parseInt(btn.dataset.id);
            const action = btn.classList.contains('plus') ? 'increase' : 'decrease';
            updateCartItemQuantity(productId, action);
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const productId = parseInt(btn.dataset.id);
            removeFromCart(productId);
        });
    });
}

// تحديث عدد المنتجات في السلة مع حركة نط للآيكون والعداد
function updateCartCount() {
    const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = currentCart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    
    // Update all cart counters
    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = count;
        el.style.display = count > 0 ? 'flex' : 'none';
    });
    
    // Get cart icon
    const cartIcon = document.querySelector('.cart-icon');
    const cartIconInner = cartIcon?.querySelector('i');
    
    if (cartIcon && cartIconInner) {
        // Remove any existing animation classes
        cartIconInner.classList.remove('cart-bounce');
        
        // Trigger reflow to restart animation
        void cartIconInner.offsetWidth;
        
        // Add bounce animation to both counter and icon
        cartIconInner.classList.add('cart-bounce');
        
        // Remove animation class after it completes
        setTimeout(() => {
            cartIconInner.classList.remove('cart-bounce');
        }, 500);
    }
}

// تحديث كمية المنتج في السلة
function updateCartItemQuantity(productId, action) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    if (action === 'increase') {
        item.quantity += 1;
    } else if (action === 'decrease') {
        if (item.quantity > 1) {
            item.quantity -= 1;
        } else {
            // If it's the last item, remove it completely
            removeFromCart(productId);
            return;
        }
    }
    
    updateCartUI();
    updateCartCount();
}

// تحديث عدد المنتجات في السلة
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (!cartCount) return;
    
    const totalQuantity = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCount.textContent = totalQuantity;
}

// إظهار رسالة إشعار
function showNotification(message) {
    const notification = document.querySelector('.notification');
    if (!notification) return;
    
    notification.textContent = message;
    notification.classList.add('active');
    
    setTimeout(() => {
        notification.classList.remove('active');
    }, 3000);
}

// إزالة منتج من السلة
function removeFromCart(productId) {
    const itemIndex = cart.findIndex(item => item.id === productId);
    if (itemIndex === -1) return;
    
    cart.splice(itemIndex, 1);
    
    updateCartUI();
    updateCartCount();
}

}

  function equalizeHeights() {
    const cards = document.querySelectorAll('.perfume-card');
    let maxHeight = 0;

    // reset heights
    cards.forEach(card => card.style.height = "auto");

    // get max height
    cards.forEach(card => {
      if (card.offsetHeight > maxHeight) {
        maxHeight = card.offsetHeight;
      }
    });

    // set all to max
    cards.forEach(card => card.style.height = maxHeight + "px");
  }

  // شغلها بعد تحميل الصفحة
  window.addEventListener("load", equalizeHeights);
  // ولو في ريسايز للشاشة
  window.addEventListener("resize", equalizeHeights);


