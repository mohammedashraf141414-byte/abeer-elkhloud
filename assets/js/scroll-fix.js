// Function to handle smooth scrolling to a section
function scrollToSection(targetId) {
    if (!targetId || targetId === '#') return;
    
    // If the target is just a hash (e.g., #section), we're on the same page
    if (targetId.startsWith('#')) {
        const targetElement = document.querySelector(targetId);
        if (!targetElement) return;
        
        const header = document.querySelector('header');
        const headerHeight = header ? header.offsetHeight : 0;
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20; // 20px extra spacing
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
    return false;
}

// Handle navigation between pages with section anchors
function handleNavigation(e) {
    const href = this.getAttribute('href');
    const dataScroll = this.getAttribute('data-scroll');
    
    // If it's a link to the same page with a hash
    if (href && href.includes('index.html#')) {
        e.preventDefault();
        const targetId = '#' + href.split('#')[1];
        
        // If we're already on index.html, just scroll
        if (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || window.location.pathname === '') {
            scrollToSection(targetId);
        } else {
            // Otherwise, navigate to index.html with the hash
            window.location.href = 'index.html' + targetId;
        }
    }
    // If it's just a hash link on the same page
    else if (href && href.startsWith('#')) {
        e.preventDefault();
        scrollToSection(href);
    }
    // If it has data-scroll attribute
    else if (dataScroll) {
        e.preventDefault();
        if (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || window.location.pathname === '') {
            scrollToSection(dataScroll);
        } else {
            window.location.href = 'index.html' + dataScroll;
        }
    }
}

// Initialize scroll functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add click event to all navigation links
    document.querySelectorAll('.nav-links a, [data-scroll]').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    // Check for hash in URL on page load
    if (window.location.hash) {
        // Small timeout to ensure the page is fully loaded
        setTimeout(() => {
            scrollToSection(window.location.hash);
        }, 100);
    }
});
