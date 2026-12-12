/* ==========================================================================
   ToyJoy Games - Showcase Website Javascript logic
   Core Features: Screenshot carousels, dynamic scroll header, swipe support
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initCarousels();
    initEasterEgg();
    initDownloadTracking();
    initCopyLinkButtons();
    initStickyBarVisibility();
});

/**
 * Changes header opacity and padding on page scroll
 */
function initHeaderScroll() {
    const header = document.querySelector('.main-header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    // Trigger once on load in case page is refreshed while scrolled
    handleScroll();
}

/**
 * Initializes carousels for app screenshot displays
 */
function initCarousels() {
    const carousels = document.querySelectorAll('.screenshot-carousel');
    
    carousels.forEach(carousel => {
        if (!carousel) return;
        
        const track = carousel.querySelector('.carousel-track');
        const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
        const nextButton = carousel.querySelector('.btn-next');
        const prevButton = carousel.querySelector('.btn-prev');
        const indicators = Array.from(carousel.querySelectorAll('.indicator'));
        
        let currentIndex = 0;
        const totalSlides = slides.length;
        
        const updateCarousel = (index) => {
            // Keep index in range
            if (index < 0) index = totalSlides - 1;
            if (index >= totalSlides) index = 0;
            
            currentIndex = index;
            
            // Move track
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            
            // Update indicators
            indicators.forEach((ind, i) => {
                if (i === currentIndex) {
                    ind.classList.add('active');
                } else {
                    ind.classList.remove('active');
                }
            });
        };
        
        // Button Event Listeners
        nextButton.addEventListener('click', () => {
            updateCarousel(currentIndex + 1);
        });
        
        prevButton.addEventListener('click', () => {
            updateCarousel(currentIndex - 1);
        });
        
        // Indicator Dots Event Listeners
        indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => {
                updateCarousel(index);
            });
        });
        
        // Touch Swipe Support for Mobile Device Screens
        let touchStartX = 0;
        let touchEndX = 0;
        
        carousel.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        
        carousel.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
        
        const handleSwipe = () => {
            const swipeThreshold = 50; // pixels
            if (touchStartX - touchEndX > swipeThreshold) {
                // Swiped Left -> Next
                updateCarousel(currentIndex + 1);
            } else if (touchEndX - touchStartX > swipeThreshold) {
                // Swiped Right -> Prev
                updateCarousel(currentIndex - 1);
            }
        };
    });
}

/**
 * Subtle studio micro-interaction when clicking the brand monogram
 */
function initEasterEgg() {
    const logoIcon = document.querySelector('.logo-mark, .logo-icon');
    if (!logoIcon) return;
    
    logoIcon.addEventListener('click', () => {
        logoIcon.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
        logoIcon.style.transform = 'rotate(360deg) scale(1.08)';
        
        setTimeout(() => {
            logoIcon.style.transition = 'none';
            logoIcon.style.transform = 'none';
            setTimeout(() => {
                logoIcon.style.transition = '';
            }, 50);
        }, 600);
    });
}

/**
 * Tracks clicks on Google Play download links in GA4 for conversion attribution
 */
function initDownloadTracking() {
    const storeLinks = document.querySelectorAll('a[href*="play.google.com/store/apps/details"]');
    storeLinks.forEach((link) => {
        link.addEventListener('click', () => {
            if (typeof window.gtag !== 'function') return;
            try {
                const parsed = new URL(link.href);
                const appId = parsed.searchParams.get('id') || 'unknown';
                const appName = link.dataset.appName || link.getAttribute('title') || appId;
                const ctaLocation = link.dataset.ctaLocation || link.id || 'store_link';
                window.gtag('event', 'select_app_download', {
                    app_id: appId,
                    app_name: appName,
                    cta_location: ctaLocation,
                    page_path: window.location.pathname
                });
            } catch (_) {
                // Ignore malformed URLs
            }
        });
    });
}

/**
 * Copy-to-clipboard buttons for sharing/opening Play links across devices
 */
function initCopyLinkButtons() {
    const buttons = document.querySelectorAll('[data-copy-url]');
    buttons.forEach((btn) => {
        btn.addEventListener('click', async () => {
            const url = btn.getAttribute('data-copy-url');
            if (!url) return;
            const originalHTML = btn.innerHTML;
            try {
                await navigator.clipboard.writeText(url);
                btn.textContent = 'Play Link Copied';
            } catch (_) {
                window.prompt('Copy Google Play link:', url);
                return;
            }
            setTimeout(() => {
                btn.innerHTML = originalHTML;
            }, 2000);
        });
    });
}

/**
 * Reveals mobile sticky download bar after scrolling past the hero
 */
function initStickyBarVisibility() {
    const bar = document.querySelector('.lp-sticky-bar');
    if (!bar) return;
    const toggle = () => {
        bar.classList.toggle('visible', window.scrollY > 340);
    };
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
}
