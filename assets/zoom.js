// Zoom Functionality
document.addEventListener('DOMContentLoaded', function() {
    const zoomButton = document.querySelector('.carousel-zoom');
    const carouselContainer = document.querySelector('.carousel-container');
    const carouselSlides = document.querySelector('.carousel-slides');
    
    if (!zoomButton || !carouselContainer) {
        console.log('Zoom: Required elements not found');
        return;
    }
    
    // Create zoom lens
    const zoomLens = document.createElement('div');
    zoomLens.className = 'zoom-lens';
    
    // Create zoom result container
    const zoomResult = document.createElement('div');
    zoomResult.className = 'zoom-result';
    
    // Add elements to the carousel container
    carouselContainer.appendChild(zoomLens);
    document.body.appendChild(zoomResult);
    
    let isZoomActive = false;
    let currentImage = null;
    const zoomLevel = 2;
    
    // Toggle zoom mode
    function toggleZoom() {
        isZoomActive = !isZoomActive;
        
        if (isZoomActive) {
            // Activate zoom mode
            currentImage = document.querySelector('.carousel-slide.active img');
            if (!currentImage) return;
            
            // Set up the zoom result with the image
            zoomResult.innerHTML = `<img src="${currentImage.src}" alt="Zoomed view">`;
            
            // Update button state
            zoomButton.innerHTML = '<i class="fas fa-search-minus"></i>';
            zoomButton.setAttribute('aria-label', 'إغلاق التكبير');
            
            // Change cursor to indicate click-to-zoom
            carouselContainer.style.cursor = 'zoom-in';
            
            // Reset zoom state
            zoomImg = null;
            imgRect = null;
            currentX = 0;
            currentY = 0;
            
        } else {
            // Deactivate zoom mode
            zoomLens.style.display = 'none';
            zoomResult.style.display = 'none';
            zoomButton.innerHTML = '<i class="fas fa-search-plus"></i>';
            zoomButton.setAttribute('aria-label', 'تكبير الصورة');
            carouselContainer.style.cursor = 'default';
            
            // Remove event listeners
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        }
    }
    
    // Handle click and drag to pan the zoomed image
    let isDragging = false;
    let startX, startY;
    let currentX = 0, currentY = 0;
    let zoomImg = null;
    let imgRect = null;
    
    function handleImageClick(e) {
        if (!isZoomActive || !currentImage) return;
        
        // Initialize zoom if not already done
        if (!zoomImg) {
            zoomImg = zoomResult.querySelector('img');
            imgRect = currentImage.getBoundingClientRect();
            
            // Set initial zoom
            zoomImg.style.transform = `scale(${zoomLevel})`;
            zoomImg.style.transformOrigin = 'center';
            
            // Center the zoom initially
            currentX = 0;
            currentY = 0;
            updateZoomPosition();
            
            // Show the zoom result
            zoomResult.style.display = 'block';
            
            // Add mouse move and up listeners for dragging
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }
        
        isDragging = true;
        startX = e.clientX - currentX;
        startY = e.clientY - currentY;
        
        // Change cursor to indicate dragging
        carouselContainer.style.cursor = 'grabbing';
        
        e.preventDefault();
        e.stopPropagation();
    }
    
    function handleMouseMove(e) {
        if (!isDragging || !zoomImg) return;
        
        // Calculate new position
        currentX = e.clientX - startX;
        currentY = e.clientY - startY;
        
        // Apply constraints to keep the image within bounds
        const maxX = (zoomLevel - 1) * imgRect.width / 2;
        const maxY = (zoomLevel - 1) * imgRect.height / 2;
        
        currentX = Math.min(maxX, Math.max(-maxX, currentX));
        currentY = Math.min(maxY, Math.max(-maxY, currentY));
        
        updateZoomPosition();
    }
    
    function handleMouseUp() {
        isDragging = false;
        carouselContainer.style.cursor = 'grab';
    }
    
    function updateZoomPosition() {
        if (!zoomImg) return;
        zoomImg.style.transform = `translate(${currentX}px, ${currentY}px) scale(${zoomLevel})`;
    }
    
    // Initialize zoom button
    zoomButton.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        toggleZoom();
    });
    
    // Handle mouse down on image for dragging
    carouselContainer.addEventListener('mousedown', function(e) {
        if (isZoomActive && e.target.closest('.carousel-slide img')) {
            handleImageClick(e);
        }
    });
    
    // Change cursor when hovering over zoomable image
    carouselContainer.addEventListener('mousemove', function(e) {
        if (isZoomActive && e.target.closest('.carousel-slide img')) {
            carouselContainer.style.cursor = zoomImg ? 'grab' : 'zoom-in';
        }
    });
    
    // Close zoom when clicking outside
    document.addEventListener('click', function(e) {
        if (isZoomActive && !e.target.closest('.carousel-container') && e.target !== zoomButton) {
            toggleZoom();
        }
    });
    
    // Update current image when changing slides
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.attributeName === 'class') {
                const activeSlide = document.querySelector('.carousel-slide.active img');
                if (activeSlide && isZoomActive) {
                    currentImage = activeSlide;
                    zoomResult.innerHTML = `<img src="${currentImage.src}" alt="Zoomed view">`;
                }
            }
        });
    });
    
    // Observe changes to the carousel slides
    if (carouselSlides) {
        observer.observe(carouselSlides, {
            attributes: true,
            childList: true,
            subtree: true
        });
    }
});
