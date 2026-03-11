// Enhanced Trading Platform JavaScript

// Utility Functions
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

const throttle = (func, limit) => {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// Enhanced Navbar Class
class Navbar {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.init();
    }
    
    init() {
        // Scroll effect
        window.addEventListener('scroll', throttle(() => {
            if (window.scrollY > 100) {
                this.navbar.classList.add('scrolled');
            } else {
                this.navbar.classList.remove('scrolled');
            }
        }, 10));
        
        // Smooth scrolling
        this.initSmoothScrolling();
        
        // Mobile menu
        this.initMobileMenu();
    }
    
    initSmoothScrolling() {
        const links = document.querySelectorAll('a[href^="#"]');
        
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href === '#' || href === '#brochure-download') {
                    // Handle special links
                    if (href === '#brochure-download') {
                        e.preventDefault();
                        downloadBrochure();
                    }
                    return;
                }
                
                e.preventDefault();
                
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const navHeight = this.navbar.offsetHeight;
                    const offsetTop = targetElement.offsetTop - navHeight - 20;
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                    
                    // Close mobile menu if open
                    const navbarCollapse = document.querySelector('.navbar-collapse');
                    if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                        const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                        if (bsCollapse) {
                            bsCollapse.hide();
                        }
                    }
                    
                    // Track navigation
                    trackEvent('navigation_click', { section: targetId });
                }
            });
        });
    }
    
    initMobileMenu() {
        const navbarCollapse = document.querySelector('.navbar-collapse');
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth < 992) {
                    const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                    if (bsCollapse) {
                        bsCollapse.hide();
                    }
                }
            });
        });
    }
}

// Enhanced Table Scroll Controller
class TableScrollController {
    constructor() {
        this.tableContainer = document.querySelector('.table-responsive-enhanced');
        this.scrollLeftBtn = document.getElementById('scrollLeft');
        this.scrollRightBtn = document.getElementById('scrollRight');
        
        if (this.tableContainer && this.scrollLeftBtn && this.scrollRightBtn) {
            this.init();
        }
    }
    
    init() {
        // Setup scroll event listeners
        this.tableContainer.addEventListener('scroll', throttle(() => {
            this.updateScrollIndicators();
        }, 50));
        
        // Setup button click handlers
        this.scrollLeftBtn.addEventListener('click', () => {
            this.scrollTable('left');
        });
        
        this.scrollRightBtn.addEventListener('click', () => {
            this.scrollTable('right');
        });
        
        // Touch/swipe support
        this.initTouchSupport();
        
        // Initial setup
        setTimeout(() => {
            this.updateScrollIndicators();
        }, 100);
        
        // Window resize handler
        window.addEventListener('resize', debounce(() => {
            this.updateScrollIndicators();
        }, 250));
    }
    
    updateScrollIndicators() {
        const scrollLeft = this.tableContainer.scrollLeft;
        const scrollWidth = this.tableContainer.scrollWidth;
        const clientWidth = this.tableContainer.clientWidth;
        const maxScroll = scrollWidth - clientWidth;
        
        // Show/hide left indicator
        if (scrollLeft > 20) {
            this.scrollLeftBtn.classList.add('show');
        } else {
            this.scrollLeftBtn.classList.remove('show');
        }
        
        // Show/hide right indicator
        if (scrollLeft < maxScroll - 20) {
            this.scrollRightBtn.classList.add('show');
        } else {
            this.scrollRightBtn.classList.remove('show');
        }
    }
    
    scrollTable(direction) {
        const scrollAmount = 250;
        const currentScroll = this.tableContainer.scrollLeft;
        
        if (direction === 'left') {
            this.tableContainer.scrollTo({
                left: currentScroll - scrollAmount,
                behavior: 'smooth'
            });
        } else {
            this.tableContainer.scrollTo({
                left: currentScroll + scrollAmount,
                behavior: 'smooth'
            });
        }
        
        trackEvent('table_scroll', { direction });
    }
    
    initTouchSupport() {
        let isScrolling = false;
        let startX;
        let scrollStart;
        
        this.tableContainer.addEventListener('touchstart', (e) => {
            isScrolling = true;
            startX = e.touches[0].pageX;
            scrollStart = this.tableContainer.scrollLeft;
        }, { passive: true });
        
        this.tableContainer.addEventListener('touchmove', (e) => {
            if (!isScrolling) return;
            
            const currentX = e.touches[0].pageX;
            const diffX = startX - currentX;
            
            this.tableContainer.scrollLeft = scrollStart + diffX;
        }, { passive: true });
        
        this.tableContainer.addEventListener('touchend', () => {
            isScrolling = false;
            setTimeout(() => {
                this.updateScrollIndicators();
            }, 100);
        });
    }
}

// Enhanced Trading Chart Class
class TradingChart {
    constructor(canvas) {
        this.canvas = canvas;
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.data = [];
        this.isAnimating = true;
        
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.generateData();
        this.draw();
        this.startAnimation();
        
        // Handle window resize
        window.addEventListener('resize', debounce(() => {
            this.setupCanvas();
            this.draw();
        }, 250));
        
        // Pause animation when not visible
        this.setupIntersectionObserver();
    }
    
    setupCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.width = rect.width;
        this.height = rect.height;
    }
    
    generateData() {
        const points = 60;
        let price = 1.0847;
        
        for (let i = 0; i < points; i++) {
            const change = (Math.random() - 0.5) * 0.003;
            price = Math.max(1.08, Math.min(1.09, price + change));
            
            this.data.push({
                x: (i / (points - 1)) * this.width,
                y: this.height - ((price - 1.08) / 0.01) * this.height,
                price: price,
                timestamp: Date.now() - (points - i) * 1000
            });
        }
    }
    
    draw() {
        if (!this.ctx || this.width === 0 || this.height === 0) return;
        
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        if (this.data.length < 2) return;
        
        // Draw grid
        this.drawGrid();
        
        // Draw area
        this.drawArea();
        
        // Draw line
        this.drawLine();
        
        // Draw current price indicator
        this.drawPriceIndicator();
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(30, 58, 138, 0.08)';
        this.ctx.lineWidth = 0.5;
        
        // Horizontal lines
        for (let i = 0; i <= 6; i++) {
            const y = (this.height / 6) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
        
        // Vertical lines
        for (let i = 0; i <= 12; i++) {
            const x = (this.width / 12) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
    }
    
    drawArea() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, 'rgba(30, 58, 138, 0.3)');
        gradient.addColorStop(0.5, 'rgba(30, 58, 138, 0.1)');
        gradient.addColorStop(1, 'rgba(30, 58, 138, 0.02)');
        
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.height);
        
        this.data.forEach((point) => {
            this.ctx.lineTo(point.x, point.y);
        });
        
        this.ctx.lineTo(this.width, this.height);
        this.ctx.closePath();
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
    }
    
    drawLine() {
        this.ctx.beginPath();
        this.ctx.strokeStyle = '#1e3a8a';
        this.ctx.lineWidth = 2.5;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        // Add glow effect
        this.ctx.shadowColor = '#1e3a8a';
        this.ctx.shadowBlur = 3;
        
        this.data.forEach((point, index) => {
            if (index === 0) {
                this.ctx.moveTo(point.x, point.y);
            } else {
                this.ctx.lineTo(point.x, point.y);
            }
        });
        
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
    }
    
    drawPriceIndicator() {
        if (this.data.length === 0) return;
        
        const lastPoint = this.data[this.data.length - 1];
        const radius = 4;
        
        // Draw price line
        this.ctx.strokeStyle = '#1e3a8a';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(0, lastPoint.y);
        this.ctx.lineTo(this.width, lastPoint.y);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        // Draw price dot
        this.ctx.beginPath();
        this.ctx.arc(lastPoint.x, lastPoint.y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#1e3a8a';
        this.ctx.fill();
        
        // Add glow
        this.ctx.beginPath();
        this.ctx.arc(lastPoint.x, lastPoint.y, radius + 2, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(30, 58, 138, 0.3)';
        this.ctx.fill();
    }
    
    startAnimation() {
        if (!this.isAnimating) return;
        
        const animate = () => {
            if (!this.isAnimating) return;
            
            // Add new point
            const lastPoint = this.data[this.data.length - 1];
            const trend = Math.random() - 0.5;
            const volatility = 0.002 + Math.random() * 0.001;
            const change = trend * volatility;
            const newPrice = Math.max(1.08, Math.min(1.09, lastPoint.price + change));
            
            // Remove first point and add new one
            this.data.shift();
            this.data.push({
                x: this.width,
                y: this.height - ((newPrice - 1.08) / 0.01) * this.height,
                price: newPrice,
                timestamp: Date.now()
            });
            
            // Recalculate x positions
            this.data.forEach((point, index) => {
                point.x = (index / (this.data.length - 1)) * this.width;
            });
            
            this.draw();
            this.updatePriceDisplay(newPrice, change);
            
            setTimeout(animate, 2000 + Math.random() * 1000);
        };
        
        animate();
    }
    
    updatePriceDisplay(price, change) {
        const priceElement = document.querySelector('.current-price');
        const changeElement = document.querySelector('.price-change');
        
        if (priceElement) {
            priceElement.textContent = price.toFixed(4);
            priceElement.style.animation = 'pulse 0.5s ease';
            setTimeout(() => {
                priceElement.style.animation = '';
            }, 500);
        }
        
        if (changeElement) {
            const changePercent = (change / price) * 100;
            const sign = changePercent >= 0 ? '+' : '';
            
            changeElement.textContent = `${sign}${changePercent.toFixed(2)}%`;
            changeElement.className = `price-change ${changePercent >= 0 ? 'positive' : 'negative'}`;
        }
    }
    
    setupIntersectionObserver() {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    this.isAnimating = entry.isIntersecting;
                    if (entry.isIntersecting) {
                        this.startAnimation();
                    }
                });
            },
            { threshold: 0.1 }
        );
        
        observer.observe(this.canvas);
    }
}

// Back to Top Button
function setupBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (backToTopBtn) {
        window.addEventListener('scroll', throttle(() => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        }, 100));
    }
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
    trackEvent('scroll_to_top');
}

// Interactive Functions
function openAccount(type = '') {
    trackEvent('cta_click', { action: 'open_account', account_type: type });
    
    showNotification({
        title: type ? `${type.charAt(0).toUpperCase() + type.slice(1)} Account` : 'Open Trading Account',
        message: 'Ready to start your trading journey? Contact us to get started with your new account.',
        type: 'success',
        actionLabel: 'Contact Us',
        action: () => {
            // Scroll to contact section if on home page, otherwise redirect
            if (window.location.pathname === '/' || window.location.pathname.includes('index.html')) {
                const contactSection = document.getElementById('contact');
                if (contactSection) {
                    contactSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            } else {
                window.location.href = 'index.html#contact';
            }
        }
    });
}

function openDemo() {
    trackEvent('cta_click', { action: 'open_demo' });
    
    showNotification({
        title: 'Demo Account',
        message: 'Practice with virtual funds in a risk-free environment. Perfect for learning and testing strategies.',
        type: 'info',
        actionLabel: 'Start Demo',
        action: () => {
            console.log('Redirecting to demo account creation...');
        }
    });
}

function claimBonus() {
    trackEvent('cta_click', { action: 'claim_bonus' });
    
    showNotification({
        title: 'Free Bonus Offer',
        message: 'Get started with our no-deposit bonus. Terms and conditions apply.',
        type: 'success',
        actionLabel: 'Claim Now',
        action: () => {
            console.log('Processing bonus claim...');
        }
    });
}

function learnInsurance() {
    trackEvent('info_click', { action: 'learn_insurance' });
    
    showNotification({
        title: 'Deposit Protection',
        message: 'Learn how our insurance program protects your initial deposit for added peace of mind.',
        type: 'info',
        actionLabel: 'Learn More',
        action: () => {
            console.log('Showing insurance details...');
        }
    });
}

function joinRewards() {
    trackEvent('cta_click', { action: 'join_rewards' });
    
    showNotification({
        title: 'Rewards Program',
        message: 'Join our exclusive rewards program and earn benefits on every trade.',
        type: 'success',
        actionLabel: 'Join Now',
        action: () => {
            console.log('Enrolling in rewards program...');
        }
    });
}

function learnMore() {
    trackEvent('info_click', { action: 'learn_more_funding' });
    
    showNotification({
        title: 'Funding Options',
        message: 'Discover all available funding methods including bank transfers, cards, and e-wallets.',
        type: 'info',
        actionLabel: 'View Options',
        action: () => {
            console.log('Showing funding options...');
        }
    });
}

function downloadPlatforms() {
    trackEvent('download_click', { action: 'platforms' });
    
    showNotification({
        title: 'Platform Downloads',
        message: 'Access our trading platforms for desktop and mobile devices.',
        type: 'info',
        actionLabel: 'View Options',
        action: () => {
            console.log('Showing platform download options...');
        }
    });
}

function showTerms() {
    trackEvent('legal_click', { action: 'terms' });
    
    showNotification({
        title: 'Terms & Conditions',
        message: 'View our complete terms and conditions document.',
        type: 'info'
    });
}

function showPrivacy() {
    trackEvent('legal_click', { action: 'privacy' });
    
    showNotification({
        title: 'Privacy Policy',
        message: 'Learn how we protect and handle your personal information.',
        type: 'info'
    });
}

// Notification System
function showNotification(options) {
    const {
        title = '',
        message = '',
        type = 'info',
        actionLabel = '',
        action = null,
        duration = 5000
    } = options;
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const icons = {
        'info': 'fas fa-info-circle',
        'success': 'fas fa-check-circle',
        'warning': 'fas fa-exclamation-triangle',
        'error': 'fas fa-times-circle'
    };
    
    let actionHtml = '';
    if (actionLabel && action) {
        actionHtml = `
            <button class="notification-action btn btn-primary btn-sm" onclick="this.parentElement.action()">
                ${actionLabel}
            </button>
        `;
    }
    
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon">
                <i class="${icons[type]}"></i>
            </div>
            <div class="notification-text">
                ${title ? `<h5>${title}</h5>` : ''}
                <p>${message}</p>
                ${actionHtml}
            </div>
            <button type="button" class="notification-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add action function
    if (action) {
        notification.action = () => {
            action();
            notification.remove();
        };
    }
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 9999;
        min-width: 350px;
        max-width: 450px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        border-left: 4px solid var(--${type === 'error' ? 'error' : type === 'warning' ? 'warning' : type === 'success' ? 'success' : 'primary'});
        transform: translateX(100%);
        transition: all 0.4s ease;
        font-family: var(--font-primary);
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove
    if (duration > 0) {
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.remove();
                    }
                }, 400);
            }
        }, duration);
    }
}

// Analytics tracking
function trackEvent(eventName, eventData = {}) {
    console.log('📈 Event tracked:', eventName, eventData);
    
    // Google Analytics 4
    if (typeof gtag !== 'undefined') {
        gtag('event', eventName, eventData);
    }
}

// Enhanced Application Class
class TradingPlatformApp {
    constructor() {
        this.components = {};
        this.isInitialized = false;
        this.init();
    }
    
    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeComponents());
        } else {
            this.initializeComponents();
        }
    }
    
    initializeComponents() {
        try {
            console.log('🚀 Initializing Winstone Prime Trading Platform...');
            
            // Initialize core components
            this.components.navbar = new Navbar();
            
            // Initialize table scroll controller
            this.components.tableScroll = new TableScrollController();
            
            // Initialize chart after a short delay (only if chart exists)
            setTimeout(() => {
                const chartCanvas = document.getElementById('tradingChart');
                if (chartCanvas) {
                    this.components.tradingChart = new TradingChart(chartCanvas);
                }
            }, 1000);
            
            // Initialize AOS animations
            if (typeof AOS !== 'undefined') {
                AOS.init({
                    duration: 800,
                    easing: 'ease-out-cubic',
                    once: true,
                    offset: 50,
                    delay: 100
                });
            }
            
            // Setup additional features
            this.setupEventListeners();
            setupBackToTop();
            
            // Handle resize events
            this.handleResize();
            
            // Initialize theme
            this.initializeTheme();
            
            // Setup keyboard navigation
            this.setupKeyboardNavigation();
            
            // Initialize mobile-specific features
            this.initMobileFeatures();
            
            this.isInitialized = true;
            console.log('✅ Trading Platform initialized successfully!');
            
            // Track page load
            trackEvent('page_load', { 
                url: window.location.href,
                user_agent: navigator.userAgent,
                timestamp: new Date().toISOString(),
                viewport_width: window.innerWidth,
                viewport_height: window.innerHeight
            });
            
        } catch (error) {
            console.error('❌ Error initializing trading platform:', error);
            this.handleInitializationError(error);
        }
    }
    
    setupEventListeners() {
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            const navbar = document.querySelector('.navbar-collapse');
            if (navbar && navbar.classList.contains('show') && !navbar.contains(e.target)) {
                const bsCollapse = bootstrap.Collapse.getInstance(navbar);
                if (bsCollapse) {
                    bsCollapse.hide();
                }
            }
        });
        
        // Handle escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                // Close mobile menu
                const navbar = document.querySelector('.navbar-collapse');
                if (navbar && navbar.classList.contains('show')) {
                    const bsCollapse = bootstrap.Collapse.getInstance(navbar);
                    if (bsCollapse) {
                        bsCollapse.hide();
                    }
                }
            }
        });
        
        // Handle visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                this.resumeAnimations();
            } else {
                this.pauseAnimations();
            }
        });
        
        // Track button clicks
        document.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            const link = e.target.closest('a');
            
            if (button) {
                const action = button.textContent.trim();
                trackEvent('button_click', { action });
            }
            
            if (link && link.href.startsWith('#')) {
                const section = link.href.split('#')[1];
                if (section) {
                    trackEvent('navigation_click', { section });
                }
            }
        });

        // Track table interactions
        const tableContainer = document.querySelector('.table-responsive-enhanced');
        if (tableContainer) {
            let scrollTimeout;
            tableContainer.addEventListener('scroll', () => {
                clearTimeout(scrollTimeout);
                scrollTimeout = setTimeout(() => {
                    trackEvent('table_interaction', { 
                        action: 'scroll',
                        scroll_position: tableContainer.scrollLeft
                    });
                }, 1000);
            });
        }
    }
    
    handleResize() {
        const resizeHandler = debounce(() => {
            // Redraw chart on resize
            if (this.components.tradingChart) {
                this.components.tradingChart.setupCanvas();
                this.components.tradingChart.draw();
            }
            
            // Update table scroll indicators
            if (this.components.tableScroll) {
                this.components.tableScroll.updateScrollIndicators();
            }
            
            // Refresh AOS on resize
            if (typeof AOS !== 'undefined') {
                AOS.refresh();
            }
            
            // Track viewport changes
            trackEvent('viewport_change', {
                width: window.innerWidth,
                height: window.innerHeight
            });
        }, 250);
        
        window.addEventListener('resize', resizeHandler);
    }
    
    initializeTheme() {
        // Check for saved theme preference
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }
    
    setupKeyboardNavigation() {
        // Add keyboard navigation for accessibility
        document.addEventListener('keydown', (e) => {
            // Skip to main content
            if (e.key === 'Tab' && e.target.tagName === 'BODY') {
                const mainContent = document.querySelector('main') || document.querySelector('.page-header');
                if (mainContent) {
                    mainContent.focus();
                }
            }

            // Arrow key navigation for table
            const tableContainer = document.querySelector('.table-responsive-enhanced');
            if (tableContainer && document.activeElement === tableContainer) {
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    this.components.tableScroll?.scrollTable('left');
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    this.components.tableScroll?.scrollTable('right');
                }
            }
        });
    }

    initMobileFeatures() {
        // Auto-hide mobile scroll hint after interaction
        const scrollHint = document.querySelector('.mobile-scroll-hint');
        const tableContainer = document.querySelector('.table-responsive-enhanced');
        
        if (scrollHint && tableContainer) {
            const hideHint = () => {
                scrollHint.style.opacity = '0';
                setTimeout(() => {
                    if (scrollHint.parentNode) {
                        scrollHint.remove();
                    }
                }, 300);
                
                // Remove event listeners
                tableContainer.removeEventListener('scroll', hideHint);
                tableContainer.removeEventListener('touchstart', hideHint);
            };

            // Hide hint after user starts scrolling
            tableContainer.addEventListener('scroll', hideHint, { once: true });
            tableContainer.addEventListener('touchstart', hideHint, { once: true });
            
            // Auto hide after 10 seconds
            setTimeout(hideHint, 10000);
        }

        // Enhanced mobile table experience
        if (window.innerWidth <= 768) {
            // Add momentum scrolling for iOS
            if (tableContainer) {
                tableContainer.style.webkitOverflowScrolling = 'touch';
            }

            // Show scroll position indicator
            this.showScrollProgress();
        }
    }

    showScrollProgress() {
        const tableContainer = document.querySelector('.table-responsive-enhanced');
        if (!tableContainer) return;

        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: absolute;
            bottom: 0;
            left: 0;
            height: 3px;
            background: var(--primary);
            transition: width 0.1s ease;
            border-radius: 0 2px 0 0;
            z-index: 100;
        `;

        const tableScrollContainer = document.querySelector('.table-scroll-container');
        if (tableScrollContainer) {
            tableScrollContainer.appendChild(progressBar);

            tableContainer.addEventListener('scroll', () => {
                const scrollLeft = tableContainer.scrollLeft;
                const scrollWidth = tableContainer.scrollWidth;
                const clientWidth = tableContainer.clientWidth;
                const progress = (scrollLeft / (scrollWidth - clientWidth)) * 100;
                
                progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
            });
        }
    }
    
    pauseAnimations() {
        if (this.components.tradingChart) {
            this.components.tradingChart.isAnimating = false;
        }
    }
    
    resumeAnimations() {
        if (this.components.tradingChart) {
            this.components.tradingChart.isAnimating = true;
            this.components.tradingChart.startAnimation();
        }
    }
    
    handleInitializationError(error) {
        showNotification({
            title: 'Initialization Warning',
            message: 'Some features may not be available. Please refresh the page if issues persist.',
            type: 'warning',
            duration: 10000
        });
        
        // Track error
        trackEvent('error', {
            type: 'initialization_error',
            message: error.message,
            stack: error.stack
        });
    }
}

// CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
.notification {
    font-family: var(--font-primary);
    animation: slideInRight 0.4s ease;
}

.notification-content {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.5rem;
}

.notification-icon {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    flex-shrink: 0;
}

.notification-info .notification-icon {
    background: rgba(30, 58, 138, 0.1);
    color: #1e3a8a;
}

.notification-success .notification-icon {
    background: rgba(16, 185, 129, 0.1);
    color: #10b981;
}

.notification-warning .notification-icon {
    background: rgba(245, 158, 11, 0.1);
    color: #f59e0b;
}

.notification-error .notification-icon {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
}

.notification-text {
    flex: 1;
}

.notification-text h5 {
    margin: 0 0 0.5rem 0;
    font-size: 1rem;
    font-weight: 600;
    color: #0f172a;
    font-family: var(--font-secondary);
}

.notification-text p {
    margin: 0 0 1rem 0;
    font-size: 0.875rem;
    color: #475569;
    line-height: 1.5;
}

.notification-close {
    background: none;
    border: none;
    color: #94a3b8;
    font-size: 1rem;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: 0.25rem;
    transition: all 0.2s ease;
}

.notification-close:hover {
    background: rgba(148, 163, 184, 0.1);
    color: #475569;
}

.notification-action {
    font-size: 0.875rem;
    padding: 0.5rem 1rem;
    font-family: var(--font-secondary);
}

@keyframes slideInRight {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

@media (max-width: 576px) {
    .notification {
        left: 20px;
        right: 20px;
        min-width: auto;
        max-width: none;
    }
}
`;

document.head.appendChild(notificationStyles);

// Initialize the application
const app = new TradingPlatformApp();

// Global error handling
window.addEventListener('error', (event) => {
    console.error('🚨 Global error caught:', event.error);
    
    trackEvent('error', {
        type: 'javascript_error',
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
    });
});

// Unhandled promise rejection handling
window.addEventListener('unhandledrejection', (event) => {
    console.error('🚨 Unhandled promise rejection:', event.reason);
    
    trackEvent('error', {
        type: 'unhandled_promise_rejection',
        reason: event.reason.toString()
    });
    
    event.preventDefault();
});

// Performance monitoring
if ('performance' in window) {
    window.addEventListener('load', () => {
        setTimeout(() => {
            const perfData = performance.timing;
            const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
            
            trackEvent('performance', {
                page_load_time: pageLoadTime,
                dom_ready_time: perfData.domContentLoadedEventEnd - perfData.navigationStart
            });
        }, 0);
    });
}

// Expose app instance for debugging
if (typeof window !== 'undefined') {
    window.tradingApp = app;
}

console.log('🎯 Winstone Prime Trading Platform loaded successfully!');