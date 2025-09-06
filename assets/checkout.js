document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const form = document.getElementById('payment-form');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const cardNumberInput = document.getElementById('card-number');
    const expiryInput = document.getElementById('expiry');
    const cvvInput = document.getElementById('cvv');
    const cardTypeIcon = document.getElementById('card-type');
    const successMessage = document.querySelector('.success-message');
    const orderItemsContainer = document.querySelector('.order-items');
    const subtotalElement = document.querySelector('.subtotal span:last-child');
    const totalElement = document.querySelector('.total span:last-child');
    const cardDetails = document.querySelector('.card-details');
    const ewalletOptions = document.getElementById('ewallet-options');
    const ewalletType = document.getElementById('ewallet-type');
    const ewalletNumber = document.getElementById('ewallet-number');
    const mobileNumberInput = document.getElementById('mobile-number');
    const paymentOptions = document.querySelectorAll('input[name="payment"]');
    const walletPinSection = document.getElementById('wallet-pin');
    const otpInput = document.getElementById('otp');
    const otpNote = document.querySelector('.otp-note');

    // Card scanning elements
    const scanCardBtn = document.getElementById('scan-card-btn');
    const cameraModal = document.getElementById('camera-modal');
    const closeCameraBtn = document.getElementById('close-camera');
    const cameraFeed = document.getElementById('camera-feed');

    // Card scanning variables
    let stream = null;
    let cardDetector = null;
    
    // Initialize card scanning
    if (scanCardBtn && cameraModal && closeCameraBtn) {
        // Open camera for card scanning
        scanCardBtn.addEventListener('click', async () => {
            try {
                cameraModal.classList.add('active');
                await startCamera();
            } catch (error) {
                console.error('Error accessing camera:', error);
                showNotification('حدث خطأ في تشغيل الكاميرا. يرجى المحاولة مرة أخرى', 'error');
                cameraModal.classList.remove('active');
            }
        });

        // Close camera
        closeCameraBtn.addEventListener('click', () => {
            stopCamera();
            cameraModal.classList.remove('active');
        });
    }
    
    // Start camera function
    async function startCamera() {
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment', // Use back camera
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            });
            
            cameraFeed.srcObject = stream;
            
            // Initialize card detector
            initializeCardDetector();
            
            // Start scanning
            startScanning();
            
        } catch (err) {
            console.error('Camera access error:', err);
            showCameraError();
        }
    }
    
    function stopCamera() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        if (cardDetector) {
            cardDetector.stop();
            cardDetector = null;
        }
    }
    
    function initializeCardDetector() {
        // In a real app, you would use a proper card scanning library
        // This is a simplified implementation for demonstration
        cardDetector = {
            isScanning: false,
            start: function() {
                this.isScanning = true;
                this.scanFrame();
            },
            stop: function() {
                this.isScanning = false;
            },
            scanFrame: function() {
                if (!this.isScanning) return;
                
                // Simulate card detection after 2 seconds
                if (Math.random() > 0.9) { // 10% chance to detect a card
                    this.onCardDetected({
                        number: '4'.padEnd(16, Math.floor(Math.random() * 10)), // Random Visa card
                        expiry: {
                            month: String(Math.floor(Math.random() * 12) + 1).padStart(2, '0'),
                            year: String(new Date().getFullYear() - 2000 + Math.floor(Math.random() * 5) + 1)
                        },
                        type: 'visa' // or 'mastercard', 'amex', etc.
                    });
                    return;
                }
                
                requestAnimationFrame(() => this.scanFrame());
            },
            onCardDetected: function(cardData) {
                // This will be overridden
            }
        };
    }
    
    function startScanning() {
        if (cardDetector) {
            cardDetector.onCardDetected = handleCardDetected;
            cardDetector.start();
        }
    }
    
    function handleCardDetected(cardData) {
        // Stop scanning
        if (cardDetector) {
            cardDetector.stop();
        }
        
        // Fill in the form
        if (cardData.number) {
            // Format card number with spaces (e.g., 4242 4242 4242 4242)
            const formattedNumber = cardData.number.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
            cardNumberInput.value = formattedNumber;
            updateCardType(cardData.type);
        }
        
        if (cardData.expiry) {
            expiryInput.value = `${cardData.expiry.month}/${cardData.expiry.year}`;
        }
        
        // Show success message
        showNotification('تم مسح البطاقة بنجاح!', 'success');
        
        // Close camera after a short delay
        setTimeout(() => {
            stopCamera();
            cameraModal.classList.remove('active');
            cvvInput.focus();
        }, 1000);
    }
    
    function updateCardType(type) {
        // Clear all classes
        cardTypeIcon.className = 'fab';
        
        // Set the appropriate icon and color based on card type
        switch(type.toLowerCase()) {
            case 'visa':
                cardTypeIcon.classList.add('fa-cc-visa', 'visa');
                break;
            case 'mastercard':
                cardTypeIcon.classList.add('fa-cc-mastercard', 'mastercard');
                break;
            case 'amex':
                cardTypeIcon.classList.add('fa-cc-amex', 'amex');
                break;
            case 'discover':
                cardTypeIcon.classList.add('fa-cc-discover', 'discover');
                break;
            default:
                cardTypeIcon.classList.add('fa-credit-card');
        }
    }
    
    function showCameraError() {
        showNotification('تعذر الوصول إلى الكاميرا. يرجى التأكد من منح الإذن', 'error');
        cameraModal.classList.remove('active');
    }
    
    // Handle card number input with international standard formatting (4 groups of 4 digits)
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function(e) {
            // Get cursor position before any changes
            const cursorPosition = this.selectionStart;
            
            // Remove all non-digits and limit to 16 characters
            let value = this.value.replace(/\D/g, '').slice(0, 16);
            
            // Format as 4 groups of 4 digits with spaces
            let formatted = '';
            for (let i = 0; i < value.length; i++) {
                if (i > 0 && i % 4 === 0) {
                    formatted += ' ';
                }
                formatted += value[i];
            }
            
            // Update the input value
            this.value = formatted;
            
            // Restore cursor position, adjusting for added spaces
            let newCursorPosition = cursorPosition;
            if (value.length > 4 && cursorPosition > 0) {
                const spacesBeforeCursor = formatted.substring(0, cursorPosition).split(' ').length - 1;
                newCursorPosition = cursorPosition + spacesBeforeCursor;
            }
            this.setSelectionRange(newCursorPosition, newCursorPosition);
            
            // Update card type detection
            detectCardType(value);
        });
    }
    
    function detectCardType(number) {
        // Very basic card type detection
        const card = cardValidator.number(number);
        if (card.card) {
            updateCardType(card.card.type);
        } else {
            cardTypeIcon.className = 'fa fa-credit-card';
        }
    }
    
    // Handle expiry date formatting
    if (expiryInput) {
        expiryInput.addEventListener('input', function(e) {
            // Remove non-numeric characters
            let value = this.value.replace(/\D/g, '');
            
            // Add slash after 2 digits (MM/)
            if (value.length > 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            
            // Update the input value
            this.value = value;
        });
    }

    const shippingCost = 50; // تكلفة الشحن
    
    // Load cart items
    function loadCartItems() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        let subtotal = 0;
        
        // Clear existing items
        orderItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            orderItemsContainer.innerHTML = '<div class="empty-cart" style="text-align: center; padding: 20px; color: #999;">سلة التسوق فارغة</div>';
            return;
        }
        
        // Add each item to the order summary
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            const itemElement = document.createElement('div');
            itemElement.className = 'order-item';
            itemElement.innerHTML = `
                <div class="product-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="product-details">
                    <h3>${item.name}</h3>
                    <div class="product-price">${item.price} ج.م</div>
                    <div class="quantity">الكمية: ${item.quantity}</div>
                    <div class="item-total">المجموع: ${itemTotal.toFixed(2)} ج.م</div>
                </div>
            `;
            orderItemsContainer.appendChild(itemElement);
        });
        
        // Update totals
        subtotalElement.textContent = `${subtotal.toFixed(2)} ج.م`;
        const total = subtotal + shippingCost;
        totalElement.textContent = `${total.toFixed(2)} ج.م`;
    }
    
    // Load cart items when page loads
    loadCartItems();
    
    // Card type patterns with their respective types and CVV lengths
    const cardPatterns = [
        { type: 'visa', pattern: /^4/, cvvLength: 3 },
        { type: 'mastercard', pattern: /^5[1-5]|^2[2-7]/, cvvLength: 3 },
        { type: 'amex', pattern: /^3[47]/, cvvLength: 4 },
        { type: 'discover', pattern: /^6(?:011|5)/, cvvLength: 3 }
    ];

    // Detect card type based on number
    function detectCardType(cardNumber) {
        // Remove all non-digits
        const cleanNumber = cardNumber.replace(/\D/g, '');
        
        // Find matching card type
        const matchedCard = cardPatterns.find(card => 
            card.pattern.test(cleanNumber)
        );
        
        // Update CVV field based on card type
        const cvvInput = document.getElementById('cvv');
        if (cvvInput) {
            cvvInput.maxLength = matchedCard ? matchedCard.cvvLength : 4;
            cvvInput.placeholder = '0'.repeat(matchedCard ? matchedCard.cvvLength : 3);
        }
        
        // Return card type or default
        return matchedCard ? matchedCard.type : 'credit-card';
    }
    
    // Update card type icon
    function updateCardType(cardType) {
        cardTypeIcon.className = 'fab ' + 
            (cardType === 'visa' ? 'fa-cc-visa' : 
             cardType === 'mastercard' ? 'fa-cc-mastercard' :
             cardType === 'amex' ? 'fa-cc-amex' :
             cardType === 'discover' ? 'fa-cc-discover' : 'fa-credit-card');
    }
    
    // Format expiry date
    expiryInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    });
    
    // Format CVV (only numbers)
    cvvInput.addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
    
    // Email validation
    emailInput.addEventListener('input', validateEmail);
    
    function validateEmail() {
        const email = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isValid = emailRegex.test(email);
        
        updateValidation(emailInput, isValid);
        return isValid;
    }
    
    // Phone input - only allow numbers and plus sign
    phoneInput.addEventListener('input', function(e) {
        // Only allow numbers and plus sign at the start
        this.value = this.value.replace(/[^0-9+]/g, '');
        
        // Ensure plus sign is only at the start if present
        if (this.value.indexOf('+') > 0) {
            this.value = this.value.replace(/\+/g, '');
            this.value = '+' + this.value;
        }
        
        // Validate the phone number
        validatePhone();
    });
    
    function validatePhone() {
        const phone = phoneInput.value.trim();
        const phoneRegex = /^[0-9]{11,15}$/; // Basic phone number validation (11-15 digits)
        const isValid = phoneRegex.test(phone);
        
        updateValidation(phoneInput, isValid);
        return isValid;
    }
    
    // Update validation UI
    function updateValidation(input, isValid) {
        const validationIcon = input.nextElementSibling;
        
        if (input.value === '') {
            input.classList.remove('valid', 'invalid');
            validationIcon.style.display = 'none';
            return;
        }
        
        if (isValid) {
            input.classList.remove('invalid');
            input.classList.add('valid');
        } else {
            input.classList.remove('valid');
            input.classList.add('invalid');
        }
        
        validationIcon.style.display = 'flex';
    }
    
    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate all fields
        const isEmailValid = validateEmail();
        const isPhoneValid = validatePhone();
        const isCardValid = validateCard();
        const isExpiryValid = validateExpiry();
        const isCvvValid = validateCvv();
        
        // Check if all fields are valid
        if (isEmailValid && isPhoneValid && isCardValid && isExpiryValid && isCvvValid) {
            // Simulate payment processing
            processPayment();
        } else {
            // Show error message for invalid fields
            showError('الرجاء التأكد من صحة جميع البيانات المدخلة');
        }
    });
    
    // Validate card number
    function validateCard() {
        const cardNumber = cardNumberInput.value.replace(/\s+/g, '');
        const isValid = /^\d{13,16}$/.test(cardNumber);
        
        if (isValid) {
            cardNumberInput.classList.remove('invalid');
            cardNumberInput.classList.add('valid');
        } else {
            cardNumberInput.classList.remove('valid');
            cardNumberInput.classList.add('invalid');
        }
        
        return isValid;
    }
    
    // Validate expiry date
    function validateExpiry() {
        const expiry = expiryInput.value;
        const [month, year] = expiry.split('/');
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100; // Last two digits of the year
        const currentMonth = currentDate.getMonth() + 1; // Months are 0-indexed
        
        let isValid = false;
        
        if (month && year && month.length === 2 && year.length === 2) {
            const expMonth = parseInt(month, 10);
            const expYear = parseInt(year, 10);
            
            if (expMonth >= 1 && expMonth <= 12) {
                if (expYear > currentYear || (expYear === currentYear && expMonth >= currentMonth)) {
                    isValid = true;
                }
            }
        }
        
        if (isValid) {
            expiryInput.classList.remove('invalid');
            expiryInput.classList.add('valid');
        } else {
            expiryInput.classList.remove('valid');
            expiryInput.classList.add('invalid');
        }
        
        return isValid;
    }
    
    // Validate CVV
    function validateCvv() {
        const cvv = cvvInput.value;
        const isValid = /^\d{3,4}$/.test(cvv);
        
        if (isValid) {
            cvvInput.classList.remove('invalid');
            cvvInput.classList.add('valid');
        } else {
            cvvInput.classList.remove('valid');
            cvvInput.classList.add('invalid');
        }
        
        return isValid;
    }
    
    // Show error message
    function showError(message) {
        // Remove any existing error messages
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Create and show new error message
        const errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.style.color = 'var(--error-color)';
        errorElement.style.marginBottom = '1rem';
        errorElement.style.padding = '0.8rem';
        errorElement.style.backgroundColor = 'rgba(244, 67, 54, 0.1)';
        errorElement.style.borderRadius = '6px';
        errorElement.style.textAlign = 'center';
        errorElement.textContent = message;
        
        form.insertBefore(errorElement, form.firstChild);
        
        // Scroll to error
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    
    // Process payment (simulated)
    function processPayment() {
        // Show loading state
        const submitButton = form.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.innerHTML;
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري المعالجة...';
        
        // Simulate API call
        setTimeout(() => {
            // Show success message
            successMessage.classList.add('active');
            
            // Reset form
            form.reset();
            
            // Reset button state
            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonText;
            
            // Hide form and show order summary after success
            form.style.display = 'none';
            document.querySelector('.checkout-form h2').textContent = 'شكراً لشرائك من عبير الخلود';
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
        }, 2000);
    }
    
    // Initialize validation icons
    function initValidationIcons() {
        const inputs = document.querySelectorAll('.input-with-validation input');
        inputs.forEach(input => {
            const icon = document.createElement('span');
            icon.className = 'validation-icon';
            input.parentNode.insertBefore(icon, input.nextSibling);
        });
    }
    
    // Payment method toggle
    function togglePaymentMethod() {
        const selectedMethod = document.querySelector('input[name="payment"]:checked').value;
        
        if (selectedMethod === 'card') {
            cardDetails.style.display = 'block';
            ewalletOptions.style.display = 'none';
        } else if (selectedMethod === 'ewallet') {
            cardDetails.style.display = 'none';
            ewalletOptions.style.display = 'block';
        }
    }

    // Mobile number input - only allow numbers
    mobileNumberInput.addEventListener('input', function() {
        // Only allow numbers
        this.value = this.value.replace(/[^0-9]/g, '');
    });

    // Toggle mobile number and PIN fields based on e-wallet selection
    ewalletType.addEventListener('change', function() {
        if (this.value) {
            ewalletNumber.style.display = 'block';
            walletPinSection.style.display = 'none';
            
            if (this.value === 'cib') {
                mobileNumberInput.placeholder = 'أدخل رقم المحفظة';
                otpNote.textContent = 'سيتم إرسال رمز التحقق إلى تطبيق CIB';
            } else {
                mobileNumberInput.placeholder = 'أدخل رقم المحفظة';
                otpNote.textContent = 'سيتم إرسال رمز التحقق إلى هاتفك';
            }
        } else {
            ewalletNumber.style.display = 'none';
            walletPinSection.style.display = 'none';
        }
    });

    // Handle mobile number input to show PIN field
    mobileNumberInput.addEventListener('input', function() {
        const phoneNumber = this.value.trim();
        
        // Always hide PIN field if number is empty or not complete
        if (!phoneNumber || phoneNumber.length < 11) {
            walletPinSection.style.display = 'none';
            return;
        }
        
        // For mobile wallets, show PIN field only after 11 digits
        const phoneRegex = /^01[0-2,5]\d{8}$/;
        if (phoneRegex.test(phoneNumber)) {
            // Only show PIN field after complete 11 digits
            if (phoneNumber.length === 11) {
                walletPinSection.style.display = 'block';
                otpInput.focus();
                
                // Show loading state
                otpNote.textContent = 'جاري إرسال رمز التحقق...';
                otpNote.className = 'otp-note otp-loading';
                
                // Simulate sending OTP
                setTimeout(() => {
                    otpNote.textContent = 'أدخل الرقم السري للمحفظة';
                    otpNote.className = 'otp-note';
                }, 1000);
            }
        } else {
            // Show error for invalid number format
            if (phoneNumber.length === 11) {
                otpNote.textContent = 'رقم الهاتف غير صحيح';
                otpNote.className = 'otp-note otp-error';
            }
            walletPinSection.style.display = 'none';
        }
    });
    
    // Handle CIB Wallet selection
    ewalletType.addEventListener('change', function() {
        if (this.value === 'cib') {
            // For CIB Wallet, show PIN field after any input
            mobileNumberInput.placeholder = 'أدخل رقم المحفظة';
            mobileNumberInput.addEventListener('input', function() {
                walletPinSection.style.display = this.value.trim() ? 'block' : 'none';
                if (this.value.trim()) {
                    otpNote.textContent = 'أدخل الرقم السري للمحفظة';
                }
            });
        } else {
            // For mobile wallets, reset to default behavior
            mobileNumberInput.placeholder = 'أدخل رقم المحفظة';
            mobileNumberInput.removeEventListener('input', mobileNumberInput.inputHandler);
        }
    });

    // Handle OTP input
    otpInput.addEventListener('input', function(e) {
        // Only allow numbers and limit to 6 digits
        this.value = this.value.replace(/[^0-9]/g, '').slice(0, 6);
        
        // Auto-verify when 6 digits are entered
        if (this.value.length === 6) {
            verifyOTP(this.value);
        }
    });

    // Simulate OTP verification
    function verifyOTP(otp) {
        const originalNote = otpNote.textContent;
        otpInput.readOnly = true;
        otpNote.textContent = 'جاري التحقق...';
        otpNote.className = 'otp-note otp-loading';
        
        // Simulate API call
        setTimeout(() => {
            // In a real app, you would verify the OTP with your backend
            const isValid = otp === '123456'; // For demo purposes, '123456' is the valid OTP
            
            if (isValid) {
                otpNote.textContent = 'تم التحقق بنجاح';
                otpNote.className = 'otp-note otp-success';
                otpInput.classList.add('valid');
            } else {
                otpNote.textContent = 'رمز التحقق غير صحيح، يرجى المحاولة مرة أخرى';
                otpNote.className = 'otp-note otp-error';
                otpInput.value = '';
                otpInput.readOnly = false;
                otpInput.focus();
            }
        }, 1500);
    }

    // Handle payment method selection
    function handlePaymentSelection(selectedOption) {
        // Remove active class from all options
        document.querySelectorAll('.payment-option').forEach(option => {
            option.classList.remove('active');
        });
        
        // Add active class to selected option
        const selectedLabel = selectedOption.closest('.payment-option');
        if (selectedLabel) {
            selectedLabel.classList.add('active');
        }
        
        togglePaymentMethod();
    }
    
    // Set up event listeners for payment options
    paymentOptions.forEach(option => {
        option.addEventListener('change', function() {
            handlePaymentSelection(this);
        });
        
        // Set initial active state
        if (option.checked) {
            option.closest('.payment-option')?.classList.add('active');
        }
    });
    
    // Also handle click on the entire payment option
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', function(e) {
            const radio = this.querySelector('input[type="radio"]');
            if (radio && !radio.checked) {
                radio.checked = true;
                handlePaymentSelection(radio);
            }
        });
    });

    // Form validation for e-wallet
    form.addEventListener('submit', function(e) {
        const selectedMethod = document.querySelector('input[name="payment"]:checked').value;
        
        if (selectedMethod === 'ewallet') {
            if (!ewalletType.value) {
                e.preventDefault();
                showNotification('الرجاء اختيار نوع المحفظة الإلكترونية', 'error');
                return false;
            }
            
            if (!mobileNumberInput.value.trim()) {
                e.preventDefault();
                showNotification('برجاء إدخال رقم المحفظة', 'error');
                mobileNumberInput.focus();
                return false;
            }
            
            // Additional validation for mobile number format if needed
            const phoneRegex = /^01[0-2,5]{1}[0-9]{8}$/;
            if (ewalletType.value !== 'cib' && !phoneRegex.test(mobileNumberInput.value.trim())) {
                e.preventDefault();
                showNotification('برجاء إدخال رقم هاتف صحيح', 'error');
                mobileNumberInput.focus();
                return false;
            }
            
            // Check if OTP is verified
            if (walletPinSection.style.display !== 'none') {
                if (!otpInput.value || otpInput.value.length !== 6) {
                    e.preventDefault();
                    showNotification('برجاء إدخال رمز التحقق المكون من 6 أرقام', 'error');
                    otpInput.focus();
                    return false;
                }
                
                if (!otpInput.classList.contains('valid')) {
                    e.preventDefault();
                    showNotification('الرجاء التحقق من رمز OTP أولاً', 'error');
                    return false;
                }
            }
        }
    });
    
    // Show notification function
    function showNotification(message, type = 'info') {
        // In a real app, you might want to use a more sophisticated notification system
        alert(message);
    }

        // Add clear buttons to input fields
    function addClearButtons() {
        // Select all inputs except card-number
        const inputs = document.querySelectorAll('.form-group input[type="text"]:not(#card-number), ' +
                                             '.form-group input[type="email"], ' +
                                             '.form-group input[type="tel"], ' +
                                             '.form-group input[type="number"]');
        
        inputs.forEach(input => {
            // Skip if already has clear button or is card number input
            if (input.parentElement.querySelector('.clear-input') || input.id === 'card-number') return;
            
            // Create clear button
            const clearBtn = document.createElement('span');
            clearBtn.className = 'clear-input';
            clearBtn.innerHTML = '&times;';
            clearBtn.style.display = 'none';
            
            // Position the button
            const wrapper = document.createElement('div');
            wrapper.className = 'input-wrapper';
            wrapper.style.position = 'relative';
            
            // Wrap input and add clear button
            input.parentNode.insertBefore(wrapper, input);
            wrapper.appendChild(input);
            wrapper.appendChild(clearBtn);
            
            // Show/hide clear button based on input value
            input.addEventListener('input', function() {
                clearBtn.style.display = this.value ? 'flex' : 'none';
            });
            
            // Clear input on button click
            clearBtn.addEventListener('click', function() {
                input.value = '';
                clearBtn.style.display = 'none';
                input.focus();
                
                // Trigger validation update if needed
                if (input.dispatchEvent) {
                    const event = new Event('input', { bubbles: true });
                    input.dispatchEvent(event);
                }
            });
        });
    }

    // Initialize the page
    initValidationIcons();
    togglePaymentMethod(); // Set initial state
    addClearButtons();
});
