document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       Header Navigation scroll state & Mobile Menu
       ========================================================================== */
    const header = document.querySelector('.header');
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active link on scroll spy
        let currentSection = '';
        const sections = document.querySelectorAll('section');
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            if (window.scrollY >= sectionTop) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    });

    // Mobile Menu Toggle
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuToggle.classList.toggle('active');
        
        // Animated bars
        const bars = menuToggle.querySelectorAll('.bar');
        if (navMenu.classList.contains('active')) {
            bars[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
            bars[1].style.opacity = '0';
            bars[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
        } else {
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        }
    });

    // Close menu when link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            const bars = menuToggle.querySelectorAll('.bar');
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        });
    });


    /* ==========================================================================
       Featured Stories Carousel (Swipe, Touch & Drag)
       ========================================================================== */
    const carousel = document.getElementById('storiesCarousel');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsContainer = document.getElementById('carouselDots');
    const cards = carousel.querySelectorAll('.story-card');

    let isDown = false;
    let startX;
    let scrollLeft;
    let currentSlide = 0;

    // Create Carousel Dots
    cards.forEach((_, idx) => {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (idx === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
            scrollToSlide(idx);
        });
        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.dot');

    function updateDots(index) {
        dots.forEach((dot, idx) => {
            if (idx === index) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function getSlideIndex() {
        const cardWidth = cards[0].offsetWidth + 30; // card + gap
        return Math.round(carousel.scrollLeft / cardWidth);
    }

    function scrollToSlide(index) {
        const cardWidth = cards[0].offsetWidth + 30;
        carousel.scrollTo({
            left: index * cardWidth,
            behavior: 'smooth'
        });
        currentSlide = index;
        updateDots(index);
    }

    // Prev/Next Nav buttons click
    prevBtn.addEventListener('click', () => {
        const index = getSlideIndex();
        if (index > 0) {
            scrollToSlide(index - 1);
        } else {
            scrollToSlide(cards.length - 1); // Wrap around to end
        }
    });

    nextBtn.addEventListener('click', () => {
        const index = getSlideIndex();
        if (index < cards.length - 1) {
            scrollToSlide(index + 1);
        } else {
            scrollToSlide(0); // Wrap around to start
        }
    });

    // Scroll Listener to update dots dynamically when user scrolls/swipes manually
    let scrollTimeout;
    carousel.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            currentSlide = getSlideIndex();
            updateDots(currentSlide);
        }, 100);
    });

    // Mouse Drag events
    carousel.addEventListener('mousedown', (e) => {
        isDown = true;
        carousel.classList.add('active');
        startX = e.pageX - carousel.offsetLeft;
        scrollLeft = carousel.scrollLeft;
    });

    carousel.addEventListener('mouseleave', () => {
        isDown = false;
        carousel.classList.remove('active');
    });

    carousel.addEventListener('mouseup', () => {
        isDown = false;
        carousel.classList.remove('active');
    });

    carousel.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - carousel.offsetLeft;
        const walk = (x - startX) * 1.5; // scroll speed modifier
        carousel.scrollLeft = scrollLeft - walk;
    });


    /* ==========================================================================
       Portfolio Categorized Grid & Lightbox
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const gridItems = document.querySelectorAll('.grid-item');
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCategory = document.getElementById('lightboxCategory');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxDesc = document.getElementById('lightboxDesc');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    let activeFilteredItems = [...gridItems]; // Store items matching the current filter
    let lightboxActiveIndex = 0;

    // Portfolio Filtering
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const category = button.getAttribute('data-category');
            activeFilteredItems = [];

            gridItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                
                if (category === 'all' || itemCategory === category) {
                    item.style.display = 'block';
                    // Trigger reflow for animation
                    void item.offsetWidth;
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                    activeFilteredItems.push(item);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.85)';
                    // Delay display none until animation finishes
                    setTimeout(() => {
                        if (item.style.opacity === '0') {
                            item.style.display = 'none';
                        }
                    }, 400);
                }
            });
        });
    });

    // Lightbox Functionality
    function openLightbox(itemIndex) {
        lightboxActiveIndex = itemIndex;
        const item = activeFilteredItems[itemIndex];
        
        const imgSrc = item.getAttribute('data-src');
        const titleText = item.getAttribute('data-title');
        const descText = item.getAttribute('data-desc');
        const categoryText = item.querySelector('.item-category').innerText;

        lightboxImg.src = imgSrc;
        lightboxTitle.innerText = titleText;
        lightboxDesc.innerText = descText;
        lightboxCategory.innerText = categoryText;

        lightboxModal.style.display = 'flex';
        // Force layout repaint
        void lightboxModal.offsetWidth;
        lightboxModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock background scroll
    }

    function closeLightbox() {
        lightboxModal.classList.remove('active');
        setTimeout(() => {
            lightboxModal.style.display = 'none';
        }, 400);
        document.body.style.overflow = ''; // Release background scroll
    }

    function navigateLightbox(direction) {
        if (activeFilteredItems.length <= 1) return;
        
        let newIndex = lightboxActiveIndex + direction;
        
        if (newIndex < 0) {
            newIndex = activeFilteredItems.length - 1;
        } else if (newIndex >= activeFilteredItems.length) {
            newIndex = 0;
        }
        
        // Smoothly crossfade image
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            openLightbox(newIndex);
            lightboxImg.style.opacity = '1';
        }, 150);
    }

    // Attach click events to portfolio grid items
    gridItems.forEach(item => {
        item.addEventListener('click', () => {
            const index = activeFilteredItems.indexOf(item);
            if (index !== -1) {
                openLightbox(index);
            }
        });
    });

    // Close on click close button or overlay
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) {
            closeLightbox();
        }
    });

    // Arrows
    lightboxPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox(-1);
    });
    lightboxNext.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox(1);
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        if (!lightboxModal.classList.contains('active')) return;
        
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft') {
            navigateLightbox(-1);
        } else if (e.key === 'ArrowRight') {
            navigateLightbox(1);
        }
    });


    /* ==========================================================================
       Pricing Select Package to Form Binding
       ========================================================================== */
    const pricingCards = document.querySelectorAll('.pricing-card');
    const packageSelect = document.getElementById('selectedPackage');

    pricingCards.forEach(card => {
        const selectBtn = card.querySelector('.select-package-btn');
        const packageName = card.getAttribute('data-package');

        selectBtn.addEventListener('click', () => {
            // Find and set selection option
            for (let i = 0; i < packageSelect.options.length; i++) {
                if (packageSelect.options[i].value === packageName) {
                    packageSelect.selectedIndex = i;
                    break;
                }
            }

            // Scroll to Reservation section
            const reserveSection = document.getElementById('reserve');
            reserveSection.scrollIntoView({ behavior: 'smooth' });

            // Trigger a quick pulse focus effect on the select element
            setTimeout(() => {
                packageSelect.focus();
                packageSelect.style.borderColor = 'var(--gold-accent)';
                packageSelect.style.boxShadow = '0 0 20px rgba(223, 176, 151, 0.4)';
                
                setTimeout(() => {
                    packageSelect.style.borderColor = '';
                    packageSelect.style.boxShadow = '';
                }, 1000);
            }, 800);
        });
    });


    /* ==========================================================================
       Booking Form Submission with Custom WhatsApp API Redirect
       ========================================================================== */
    const bookingForm = document.getElementById('bookingForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');

    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Show loading state
        btnText.style.opacity = '0.5';
        btnLoader.classList.remove('hidden');
        submitBtn.disabled = true;

        // Retrieve inputs
        const nameVal = document.getElementById('userName').value.trim();
        const phoneVal = document.getElementById('userPhone').value.trim();
        const packageVal = packageSelect.value;
        const dateVal = document.getElementById('preferredDate').value;

        // Clean & Format Date
        const dateObj = new Date(dateVal);
        const formattedDate = dateObj.toLocaleDateString('en-US', {
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric'
        });

        // WhatsApp Direct API Configuration
        const studioPhoneNumber = '919876543210'; // ASvybe Studio Booking Manager
        const whatsappMessage = `Hey ASvybe Studios! 🎥📸

I would like to check availability and book a session. Here are my reservation details:

✨ Name: ${nameVal}
📞 Contact: ${phoneVal}
💼 Chosen Package: ${packageVal}
📅 Preferred Date: ${formattedDate}

Please let me know if this slot is open, and we can discuss the custom visual storyboard!`;

        // URL encode the message
        const encodedText = encodeURIComponent(whatsappMessage);
        const whatsappUrl = `https://api.whatsapp.com/send?phone=${studioPhoneNumber}&text=${encodedText}`;

        // Delay redirect briefly to make loader feel intentional and high-end
        setTimeout(() => {
            // Open WhatsApp redirect in new window/tab
            window.open(whatsappUrl, '_blank');

            // Reset UI states
            btnText.style.opacity = '1';
            btnLoader.classList.add('hidden');
            submitBtn.disabled = false;
            
            // Trigger thank you/success confirmation or reset form
            bookingForm.reset();
            alert('Opening WhatsApp to verify your booking with ASvybe Studios!');
        }, 1200);
    });

});
