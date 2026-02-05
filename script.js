/**
 * 个人作品集网站 - 交互脚本
 * 实现功能：平滑滚动、导航吸顶、悬停反馈、视差滚动、页面过渡
 */

(function() {
    'use strict';

    // ========================================
    // DOM Elements
    // ========================================
    const pageLoader = document.querySelector('.page-loader');
    const header = document.querySelector('.header');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    const heroShapes = document.querySelectorAll('.hero-shape');
    const photoItems = document.querySelectorAll('.photo-item');

    // ========================================
    // Configuration
    // ========================================
    const config = {
        scrollOffset: 80,
        parallaxIntensity: 0.15,
        observerThreshold: 0.1,
        debounceDelay: 10
    };

    // ========================================
    // Utility Functions
    // ========================================
    
    /**
     * 节流函数 - 限制函数执行频率
     */
    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * 防抖函数 - 延迟执行直到停止触发
     */
    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }

    /**
     * 检查是否为移动设备
     */
    function isMobile() {
        return window.innerWidth < 768;
    }

    /**
     * 检查是否偏好减少动画
     */
    function prefersReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    // ========================================
    // Page Loader
    // ========================================
    function initPageLoader() {
        window.addEventListener('load', () => {
            // 延迟隐藏加载动画，确保页面完全渲染
            setTimeout(() => {
                pageLoader.classList.add('loaded');
                // 触发首屏section的可见动画
                triggerSectionVisibility();
            }, 300);
        });

        // 如果页面加载时间过长，3秒后强制隐藏
        setTimeout(() => {
            if (!pageLoader.classList.contains('loaded')) {
                pageLoader.classList.add('loaded');
                triggerSectionVisibility();
            }
        }, 3000);
    }

    // ========================================
    // Scroll Header Effect
    // ========================================
    function initScrollHeader() {
        const scrollThreshold = 50;

        function updateHeader() {
            const scrollY = window.scrollY || window.pageYOffset;
            
            if (scrollY > scrollThreshold) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        window.addEventListener('scroll', throttle(updateHeader, 16), { passive: true });
        updateHeader(); // 初始检查
    }

    // ========================================
    // Mobile Navigation
    // ========================================
    function initMobileNav() {
        if (!navToggle || !navMenu) return;

        function toggleMenu() {
            const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
            navToggle.setAttribute('aria-expanded', !isExpanded);
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('open');
            
            // 防止背景滚动
            document.body.style.overflow = isExpanded ? '' : 'hidden';
        }

        function closeMenu() {
            navToggle.setAttribute('aria-expanded', 'false');
            navToggle.classList.remove('active');
            navMenu.classList.remove('open');
            document.body.style.overflow = '';
        }

        navToggle.addEventListener('click', toggleMenu);

        // 点击导航链接后关闭菜单
        navLinks.forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        // 点击菜单外部关闭
        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('open') && 
                !navMenu.contains(e.target) && 
                !navToggle.contains(e.target)) {
                closeMenu();
            }
        });

        // ESC键关闭菜单
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('open')) {
                closeMenu();
                navToggle.focus();
            }
        });

        // 窗口调整大小时关闭移动菜单
        window.addEventListener('resize', debounce(() => {
            if (!isMobile() && navMenu.classList.contains('open')) {
                closeMenu();
            }
        }, 150));
    }

    // ========================================
    // Smooth Scroll Navigation
    // ========================================
    function initSmoothScroll() {
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const targetId = link.getAttribute('href');
                
                if (targetId.startsWith('#')) {
                    e.preventDefault();
                    const targetElement = document.querySelector(targetId);
                    
                    if (targetElement) {
                        const targetPosition = targetElement.offsetTop - config.scrollOffset;
                        
                        if (prefersReducedMotion()) {
                            window.scrollTo(0, targetPosition);
                        } else {
                            window.scrollTo({
                                top: targetPosition,
                                behavior: 'smooth'
                            });
                        }
                        
                        // 更新活动状态
                        updateActiveNavLink(targetId);
                        
                        // 设置焦点以提高可访问性
                        targetElement.setAttribute('tabindex', '-1');
                        targetElement.focus({ preventScroll: true });
                    }
                }
            });
        });

        // 页面内其他锚点链接的平滑滚动
        document.querySelectorAll('a[href^="#"]:not(.nav-link)').forEach(link => {
            link.addEventListener('click', (e) => {
                const targetId = link.getAttribute('href');
                if (targetId !== '#') {
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        e.preventDefault();
                        const targetPosition = targetElement.offsetTop - config.scrollOffset;
                        window.scrollTo({
                            top: targetPosition,
                            behavior: prefersReducedMotion() ? 'auto' : 'smooth'
                        });
                    }
                }
            });
        });
    }

    // ========================================
    // Active Navigation State
    // ========================================
    function initActiveNavState() {
        function updateActiveOnScroll() {
            const scrollPosition = window.scrollY + config.scrollOffset + 100;

            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = section.getAttribute('id');

                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    updateActiveNavLink('#' + sectionId);
                }
            });
        }

        window.addEventListener('scroll', throttle(updateActiveOnScroll, 100), { passive: true });
        updateActiveOnScroll(); // 初始检查
    }

    function updateActiveNavLink(targetId) {
        navLinks.forEach(link => {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
            
            if (link.getAttribute('href') === targetId) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            }
        });
    }

    // ========================================
    // Section Visibility Animation
    // ========================================
    function triggerSectionVisibility() {
        if (prefersReducedMotion()) {
            sections.forEach(section => section.classList.add('visible'));
            return;
        }

        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -10% 0px',
            threshold: config.observerThreshold
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        sections.forEach(section => {
            observer.observe(section);
        });
    }

    // ========================================
    // Parallax Effect for Hero Shapes
    // ========================================
    function initParallax() {
        if (prefersReducedMotion() || isMobile()) return;

        let ticking = false;

        function updateParallax() {
            const scrollY = window.scrollY || window.pageYOffset;
            const heroSection = document.querySelector('.hero-section');
            
            if (!heroSection) return;
            
            const heroHeight = heroSection.offsetHeight;
            
            // 仅在hero section范围内应用视差
            if (scrollY < heroHeight) {
                heroShapes.forEach((shape, index) => {
                    const speed = config.parallaxIntensity * (index + 1) * 0.5;
                    const yPos = scrollY * speed;
                    shape.style.transform = `translateY(${yPos}px)`;
                });
            }
            
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }, { passive: true });
    }

    // ========================================
    // Photo Gallery Hover Effects
    // ========================================
    function initPhotoHoverEffects() {
        if (isMobile()) return;

        photoItems.forEach(item => {
            const img = item.querySelector('.photo-img');
            const overlay = item.querySelector('.photo-overlay');
            const info = item.querySelector('.photo-info');

            // 鼠标移动视差效果
            item.addEventListener('mousemove', (e) => {
                if (prefersReducedMotion()) return;

                const rect = item.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                
                const moveX = (x - 0.5) * 10;
                const moveY = (y - 0.5) * 10;
                
                img.style.transform = `scale(1.08) translate(${moveX}px, ${moveY}px)`;
            });

            item.addEventListener('mouseleave', () => {
                img.style.transform = '';
            });

            // 键盘可访问性
            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'button');
            
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    // 可以在这里添加查看大图的功能
                    console.log('Photo selected:', item.querySelector('.photo-title')?.textContent);
                }
            });
        });
    }

    // ========================================
    // Article Cards Animation
    // ========================================
    function initArticleAnimations() {
        const articleCards = document.querySelectorAll('.article-card');

        articleCards.forEach((card, index) => {
            // 设置交错动画延迟
            card.style.transitionDelay = `${index * 0.1}s`;
        });
    }

    // ========================================
    // Scroll Progress Indicator (Optional Enhancement)
    // ========================================
    function initScrollProgress() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.setAttribute('role', 'progressbar');
        progressBar.setAttribute('aria-label', '页面滚动进度');
        progressBar.setAttribute('aria-valuemin', '0');
        progressBar.setAttribute('aria-valuemax', '100');
        
        // 添加样式
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0;
            height: 2px;
            background: linear-gradient(90deg, #3D3D3D 0%, #5A5A5A 100%);
            z-index: 1001;
            transition: width 0.1s linear;
        `;
        
        document.body.appendChild(progressBar);

        function updateProgress() {
            const scrollTop = window.scrollY || window.pageYOffset;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (scrollTop / docHeight) * 100;
            
            progressBar.style.width = `${progress}%`;
            progressBar.setAttribute('aria-valuenow', Math.round(progress));
        }

        window.addEventListener('scroll', throttle(updateProgress, 16), { passive: true });
    }

    // ========================================
    // Lazy Loading Images Enhancement
    // ========================================
    function initLazyLoading() {
        // 使用 Intersection Observer 实现更优的懒加载
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        
                        // 添加加载完成的动画效果
                        img.addEventListener('load', () => {
                            img.classList.add('loaded');
                        });

                        // 如果图片已经加载完成
                        if (img.complete) {
                            img.classList.add('loaded');
                        }

                        imageObserver.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.01
            });

            document.querySelectorAll('img[loading="lazy"]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }

    // ========================================
    // Focus Visible Enhancement
    // ========================================
    function initFocusVisible() {
        // 仅在键盘导航时显示焦点轮廓
        let hadKeyboardEvent = false;

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                hadKeyboardEvent = true;
            }
        });

        document.addEventListener('mousedown', () => {
            hadKeyboardEvent = false;
        });

        document.addEventListener('focusin', (e) => {
            if (hadKeyboardEvent) {
                e.target.classList.add('focus-visible');
            }
        });

        document.addEventListener('focusout', (e) => {
            e.target.classList.remove('focus-visible');
        });
    }

    // ========================================
    // Performance Monitoring (Development)
    // ========================================
    function initPerformanceMonitoring() {
        if (process?.env?.NODE_ENV === 'development') {
            // 监控长任务
            if ('PerformanceObserver' in window) {
                try {
                    const observer = new PerformanceObserver((list) => {
                        for (const entry of list.getEntries()) {
                            console.warn('Long Task detected:', entry.duration, 'ms');
                        }
                    });
                    observer.observe({ entryTypes: ['longtask'] });
                } catch (e) {
                    // PerformanceObserver 可能不支持 longtask
                }
            }
        }
    }

    // ========================================
    // Initialize All Modules
    // ========================================
    function init() {
        initPageLoader();
        initScrollHeader();
        initMobileNav();
        initSmoothScroll();
        initActiveNavState();
        initParallax();
        initPhotoHoverEffects();
        initArticleAnimations();
        initScrollProgress();
        initLazyLoading();
        initFocusVisible();
        
        // 开发环境性能监控
        // initPerformanceMonitoring();
    }

    // 等待 DOM 加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
