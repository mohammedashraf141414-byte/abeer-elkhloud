// Initialize cart from localStorage
document.addEventListener('DOMContentLoaded', function() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const orderItemsContainer = document.querySelector('.order-items');
    const subtotalElement = document.querySelector('.subtotal span:last-child');
    const totalElement = document.querySelector('.total span:last-child');
    const shippingCost = 50; // Shipping cost in EGP
    
    // Update order items
    function updateOrderItems() {
        if (cart.length === 0) {
            orderItemsContainer.innerHTML = '<p class="empty-cart">سلة التسوق فارغة</p>';
            return;
        }
        
        let subtotal = 0;
        let itemsHTML = '';
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            itemsHTML += `
                <div class="cart-item">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <h4>${item.displayName || item.name}</h4>
                        <span class="cart-item-price">${item.price.toLocaleString()} ج.م</span>
                        <div class="quantity-controls">
                            <span class="quantity">${item.quantity}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        orderItemsContainer.innerHTML = itemsHTML;
        
        // Update totals
        const total = subtotal + shippingCost;
        subtotalElement.textContent = `${subtotal.toLocaleString()} ج.م`;
        totalElement.textContent = `${total.toLocaleString()} ج.م`;
    }
    
    // Initialize the page
    updateOrderItems();
    
        // Handle clear input buttons
    function setupClearButtons() {
        const clearButtons = document.querySelectorAll('.clear-input');
        
        clearButtons.forEach(button => {
            const input = button.parentElement.querySelector('input');
            
            // Toggle clear button visibility based on input value
            function toggleClearButton() {
                if (input.value.trim() !== '') {
                    button.style.opacity = '1';
                    button.style.visibility = 'visible';
                } else {
                    button.style.opacity = '0';
                    button.style.visibility = 'hidden';
                }
            }
            
            // Clear input and hide button
            button.addEventListener('click', () => {
                input.value = '';
                input.focus();
                toggleClearButton();
            });
            
            // Toggle button on input
            input.addEventListener('input', toggleClearButton);
            
            // Initial check
            toggleClearButton();
        });
    }
    
    // Initialize clear buttons
    setupClearButtons();
    
    // Card type patterns with their respective icons and validation rules
    const cardPatterns = [
        {
            type: 'visa',
            pattern: /^4/,
            icon: 'fa-cc-visa',
            cvvLength: 3
        },
        {
            type: 'mastercard',
            pattern: /^5[1-5]|^2[2-7]/,
            icon: 'fa-cc-mastercard',
            cvvLength: 3
        },
        {
            type: 'amex',
            pattern: /^3[47]/,
            icon: 'fa-cc-amex',
            cvvLength: 4
        },
        {
            type: 'discover',
            pattern: /^6(?:011|5)/,
            icon: 'fa-cc-discover',
            cvvLength: 3
        }
    ];

    // Function to detect card type and update UI
    function detectCardType(cardNumber) {
        const cardTypeIcon = document.getElementById('card-type');
        const cvvInput = document.getElementById('cvv');
        
        // Default to generic credit card
        let cardInfo = {
            type: 'credit-card',
            icon: 'fa-credit-card',
            cvvLength: 3
        };
        
        // Find matching card type
        if (cardNumber) {
            const matchedCard = cardPatterns.find(card => 
                card.pattern.test(cardNumber)
            );
            
            if (matchedCard) {
                cardInfo = matchedCard;
            }
        }
        
        // Update card type icon
        cardTypeIcon.className = 'fab ' + cardInfo.icon;
        
        // Update CVV field max length
        if (cvvInput) {
            cvvInput.maxLength = cardInfo.cvvLength;
            cvvInput.placeholder = '0'.repeat(cardInfo.cvvLength);
            
            // Truncate CVV if it's longer than the new max length
            if (cvvInput.value.length > cardInfo.cvvLength) {
                cvvInput.value = cvvInput.value.slice(0, cardInfo.cvvLength);
            }
        }
        
        return cardInfo;
    }

    // Format credit card number input (4 groups of 4 digits)
    const cardNumberInput = document.getElementById('card-number');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function(e) {
            // Get cursor position before any changes
            const cursorPosition = this.selectionStart;
            
            // Remove all non-digits and limit to 16 characters (19 for Amex)
            let value = this.value.replace(/\D/g, '');
            const isAmex = /^3[47]/.test(value);
            const maxLength = isAmex ? 15 : 16;
            value = value.slice(0, maxLength);
            
            // Format based on card type
            let formatted = '';
            for (let i = 0; i < value.length; i++) {
                if (isAmex) {
                    // Amex format: 4-6-5 (XXXX XXXXXX XXXXX)
                    if (i === 4 || i === 10) {
                        formatted += ' ';
                    }
                } else {
                    // Standard format: 4-4-4-4 (XXXX XXXX XXXX XXXX)
                    if (i > 0 && i % 4 === 0) {
                        formatted += ' ';
                    }
                }
                formatted += value[i];
            }
            
            // Update the input value
            this.value = formatted;
            
            // Restore cursor position, adjusting for added spaces
            let newCursorPosition = cursorPosition;
            const spacesAdded = formatted.length - value.length;
            if (cursorPosition > 0 && cursorPosition <= formatted.length) {
                const valueBeforeCursor = formatted.substring(0, cursorPosition);
                const spacesBeforeCursor = (valueBeforeCursor.match(/ /g) || []).length;
                newCursorPosition = cursorPosition + spacesBeforeCursor - 
                                 (valueBeforeCursor.match(/\d/g) || []).length;
            }
            
            this.setSelectionRange(newCursorPosition, newCursorPosition);
            
            // Update card type detection
            detectCardType(value);
        });
    }

    // Format expiry date input (MM/YY)
    const expiryInput = document.getElementById('expiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', function(e) {
            // Get cursor position before any changes
            const cursorPosition = this.selectionStart;
            
            // Remove non-numeric characters and limit to 4 digits
            let value = this.value.replace(/\D/g, '').slice(0, 4);
            
            // Format as MM/YY
            if (value.length > 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            
            // Update the input value
            this.value = value;
            
            // Auto-add slash after MM if typing naturally
            if (value.length === 2 && cursorPosition === 2) {
                this.value = value + '/';
                this.setSelectionRange(3, 3);
            }
        });
    }
    
    // Format CVV input (only numbers) with dynamic max length
    const cvvInput = document.getElementById('cvv');
    if (cvvInput) {
        cvvInput.addEventListener('input', function() {
            // Only allow digits and limit to current max length
            this.value = this.value.replace(/\D/g, '').slice(0, this.maxLength);
            
            // Add a subtle animation when the CVV field updates
            this.style.borderColor = '#4CAF50';
            setTimeout(() => {
                this.style.borderColor = '#ddd';
            }, 300);
        });
        
        // Initial setup for CVV field
        cvvInput.maxLength = 3; // Default to 3 digits
        cvvInput.placeholder = '000';
    }
    
    // Add visual feedback when card type is detected
    const cardTypeIcon = document.getElementById('card-type');
    if (cardTypeIcon) {
        cardTypeIcon.style.transition = 'all 0.3s ease';
    }
    
    // Handle form submission
    const paymentForm = document.getElementById('payment-form');
    if (paymentForm) {
        paymentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Here you would typically process the payment
            // Show the success message by removing 'hidden' and adding 'active' class
            document.querySelector('.checkout-container').style.display = 'none';
            const successMessage = document.querySelector('.success-message');
            successMessage.removeAttribute('hidden');
            setTimeout(() => successMessage.classList.add('active'), 10);
            
            // Clear the cart after successful checkout
            localStorage.removeItem('cart');
        });
    }
    
    // E-wallet functionality
    const paymentOptions = document.querySelectorAll('input[name="payment"]');
    const ewalletOptions = document.getElementById('ewallet-options');
    const ewalletDetails = document.getElementById('ewallet-details');
    const walletType = document.getElementById('ewallet-type');
    const walletNumber = document.getElementById('wallet-number');
    const walletPin = document.getElementById('wallet-pin');

    // Show/hide e-wallet options when e-wallet is selected
    paymentOptions.forEach(option => {
        option.addEventListener('change', function() {
            if (this.value === 'ewallet') {
                ewalletOptions.style.display = 'block';
                // Hide card details if they were shown
                document.querySelector('.card-details').style.display = 'none';
            } else {
                ewalletOptions.style.display = 'none';
                ewalletDetails.style.display = 'none';
                // Show card details for credit card option
                document.querySelector('.card-details').style.display = 'block';
            }
        });
    });

    // Show/hide e-wallet details when a wallet type is selected
    if (walletType) {
        walletType.addEventListener('change', function() {
            if (this.value) {
                ewalletDetails.style.display = 'block';
            } else {
                ewalletDetails.style.display = 'none';
            }
        });
    }

    // Format wallet number input (numbers only)
    if (walletNumber) {
        walletNumber.addEventListener('input', function(e) {
            this.value = this.value.replace(/\D/g, '');
        });
    }

    // Format PIN input (exactly 6 digits)
    if (walletPin) {
        walletPin.addEventListener('input', function(e) {
            this.value = this.value.replace(/\D/g, '').slice(0, 6);
        });
    }

    // Back to shop button
    const backToShopBtn = document.querySelector('.back-to-shop');
    if (backToShopBtn) {
        backToShopBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'index.html';
        });
    }

    // Card scanning functionality
    const scanCardBtn = document.getElementById('scan-card-btn');
    const cameraModal = document.getElementById('camera-modal');
    const cameraFeed = document.getElementById('camera-feed');
    const closeCamera = document.getElementById('close-camera');
    let stream = null;

    if (scanCardBtn && cameraModal) {
        // Open camera modal
        scanCardBtn.addEventListener('click', async () => {
            try {
                cameraModal.classList.add('active');
                document.body.style.overflow = 'hidden';
                
                // Access device camera
                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: 'environment', // Use back camera
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    },
                    audio: false
                });
                
                cameraFeed.srcObject = stream;
                startCardDetection();
                
            } catch (err) {
                console.error('Error accessing camera:', err);
                alert('تعذر الوصول إلى الكاميرا. يرجى التأكد من منح الإذن');
                closeCameraModal();
            }
        });

        // Close camera modal
        closeCamera.addEventListener('click', closeCameraModal);
        
        // Close modal when clicking outside
        cameraModal.addEventListener('click', (e) => {
            if (e.target === cameraModal) {
                closeCameraModal();
            }
        });
    }

    function closeCameraModal() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        if (cameraFeed.srcObject) {
            cameraFeed.srcObject = null;
        }
        cameraModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Simple card detection (simulated for demo)
    function startCardDetection() {
        // In a real app, you would use a card scanning library like Card.IO or Tesseract.js
        // This is a simplified simulation
        
        // Simulate card detection after 2 seconds
        setTimeout(() => {
            // These would come from actual card scanning in a real implementation
            const mockCardData = {
                number: '4111111111111111',
                expiry: '12/25',
                cvv: '123'
            };
            
            // Fill in the form fields
            document.getElementById('card-number').value = mockCardData.number.replace(/(\d{4})(?=\d)/g, '$1 ');
            document.getElementById('expiry').value = mockCardData.expiry;
            document.getElementById('cvv').value = mockCardData.cvv;
            
            // Trigger input events to update any formatting
            document.getElementById('card-number').dispatchEvent(new Event('input'));
            document.getElementById('expiry').dispatchEvent(new Event('input'));
            
            // Close the camera
            closeCameraModal();
            
            // Show success message
            alert('تم قراءة البطاقة بنجاح!');
            
        }, 2000);
    }
});
