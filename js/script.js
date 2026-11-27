// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // ========== 滚动进度条 ==========
    const scrollProgress = document.createElement('div');
    scrollProgress.className = 'scroll-progress';
    document.body.appendChild(scrollProgress);
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        scrollProgress.style.width = progress + '%';
    }, { passive: true });
    
    // ========== 粒子背景效果 ==========
    const particleCanvas = document.createElement('canvas');
    particleCanvas.id = 'particle-canvas';
    document.body.insertBefore(particleCanvas, document.body.firstChild);
    
    const ctx = particleCanvas.getContext('2d');
    let particles = [];
    const particleCount = 25;
    
    function resizeCanvas() {
        particleCanvas.width = window.innerWidth;
        particleCanvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    class Particle {
        constructor() {
            this.x = Math.random() * particleCanvas.width;
            this.y = Math.random() * particleCanvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x > particleCanvas.width) this.x = 0;
            if (this.x < 0) this.x = particleCanvas.width;
            if (this.y > particleCanvas.height) this.y = 0;
            if (this.y < 0) this.y = particleCanvas.height;
        }
        
        draw() {
            ctx.fillStyle = `rgba(225, 104, 119, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();
    
    let frameCount = 0;
    function animateParticles() {
        frameCount++;
        // 每2帧渲染一次，减少CPU占用
        if (frameCount % 2 === 0) {
            ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
            
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });
            
            // 绘制连线
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < 100) {
                        ctx.strokeStyle = `rgba(225, 104, 119, ${0.1 * (1 - distance / 100)})`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ========== Theme Toggle ==========
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const body = document.body;

    // Check for saved theme preference or prefer-color-scheme
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        enableDarkMode();
    }

    themeToggleBtn.addEventListener('click', () => {
        if (body.classList.contains('dark')) {
            disableDarkMode();
        } else {
            enableDarkMode();
        }
    });

    function enableDarkMode() {
        body.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }

    function disableDarkMode() {
        body.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }

    // ========== Mobile Menu Toggle ==========
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Change icon
            const icon = menuToggle.querySelector('i');
            if (icon.classList.contains('fa-bars')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const icon = menuToggle.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        });
    });

    // ========== Smooth Scroll & Active Nav Link ==========
    const sections = document.querySelectorAll('.section');
    const navItems = document.querySelectorAll('.nav-link');
    const navbar = document.querySelector('.navbar');
    let isScrolling = false;
    
    // 导航栏滚动效果
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // 向下滚动隐藏导航，向上滚动显示
        if (currentScroll > lastScroll && currentScroll > 100) {
            navbar.style.transform = 'translateY(-100%)';
        } else {
            navbar.style.transform = 'translateY(0)';
        }
        lastScroll = currentScroll;
    }, { passive: true });

    // Function to update active nav link
    function updateActiveNav() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${current}`) {
                item.classList.add('active');
            }
        });
    }

    // Initial call
    updateActiveNav();

    // Update on scroll
    window.addEventListener('scroll', updateActiveNav);

    // ========== Nav Link Click - Smooth Scroll to Section ==========
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = item.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    
    // ========== 按钮波纹效果 ==========
    function createRipple(e, btn) {
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        
        btn.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
    
    document.querySelectorAll('.btn, .see-more-btn').forEach(btn => {
        btn.addEventListener('click', (e) => createRipple(e, btn));
    });
    
    // ========== 卡片3D倾斜效果 ==========
    const tiltCards = document.querySelectorAll('.profile-card, .accordion-item');
    
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });
    
    // ========== 文字逐字符动画 ==========
    function animateText(element, delay = 0) {
        const text = element.textContent;
        element.innerHTML = '';
        
        text.split('').forEach((char, index) => {
            const span = document.createElement('span');
            span.className = 'char';
            span.textContent = char === ' ' ? '\u00A0' : char;
            span.style.animationDelay = (delay + index * 0.03) + 's';
            element.appendChild(span);
        });
    }
    
    // 为标题添加逐字符动画
    const welcomeTitle = document.querySelector('.welcome-title');
    if (welcomeTitle) {
        // 保存原始内容
        const highlight = welcomeTitle.querySelector('.highlight');
        if (highlight) {
            const prefix = welcomeTitle.childNodes[0].textContent;
            animateText(welcomeTitle, 0.5);
        }
    }
    
    // ========== 社交链接悬停音效模拟（视觉反馈） ==========
    const socialLinks = document.querySelectorAll('.social-links a');
    socialLinks.forEach(link => {
        link.addEventListener('mouseenter', () => {
            link.style.animation = 'wobble 0.5s ease';
        });
        link.addEventListener('animationend', () => {
            link.style.animation = '';
        });
    });
    
    // ========== Section 标题逐字母动画 ==========
    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach(title => {
        const text = title.textContent;
        title.innerHTML = '';
        
        text.split('').forEach((char, index) => {
            const span = document.createElement('span');
            span.className = 'letter';
            span.textContent = char === ' ' ? '\u00A0' : char;
            span.style.animationDelay = (index * 0.05) + 's';
            title.appendChild(span);
        });
    });
    
    // 监听 section 进入视口时触发动画
    const titleObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const letters = entry.target.querySelectorAll('.letter');
                letters.forEach((letter, index) => {
                    letter.style.animationDelay = (index * 0.05) + 's';
                    letter.style.animationPlayState = 'running';
                });
            }
        });
    }, { threshold: 0.5 });
    
    sectionTitles.forEach(title => titleObserver.observe(title));
    
    // ========== 技能/兴趣标签磁吸效果 ==========
    const aboutText = document.querySelector('.about-text');
    if (aboutText) {
        aboutText.addEventListener('mousemove', (e) => {
            const decorations = aboutText.querySelectorAll('.corner-decoration');
            decorations.forEach(deco => {
                const rect = deco.getBoundingClientRect();
                const decoX = rect.left + rect.width / 2;
                const decoY = rect.top + rect.height / 2;
                
                const distX = e.clientX - decoX;
                const distY = e.clientY - decoY;
                const distance = Math.sqrt(distX * distX + distY * distY);
                
                if (distance < 150) {
                    const force = (150 - distance) / 150;
                    const moveX = -distX * force * 0.2;
                    const moveY = -distY * force * 0.2;
                    deco.style.transform = `translate(${moveX}px, ${moveY}px) scale(${1 + force * 0.2})`;
                }
            });
        });
        
        aboutText.addEventListener('mouseleave', () => {
            const decorations = aboutText.querySelectorAll('.corner-decoration');
            decorations.forEach(deco => {
                deco.style.transform = '';
            });
        });
    }
    

    
    // ========== 视差滚动效果 ==========
    const parallaxElements = document.querySelectorAll('.corner-decoration');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        
        parallaxElements.forEach((el, index) => {
            const speed = 0.1 + (index * 0.05);
            el.style.transform = `translateY(${scrolled * speed}px) rotate(${scrolled * 0.02}deg)`;
        });
    }, { passive: true });

    // ========== Keyboard Navigation ==========
    document.addEventListener('keydown', (e) => {
        if (isScrolling) return;
        
        const currentSection = Array.from(sections).find(section => {
            const rect = section.getBoundingClientRect();
            return rect.top >= -50 && rect.top <= 50;
        });

        const currentIndex = Array.from(sections).indexOf(currentSection);

        if (e.key === 'ArrowDown' || e.key === 'PageDown') {
            e.preventDefault();
            if (currentIndex < sections.length - 1) {
                isScrolling = true;
                sections[currentIndex + 1].scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => isScrolling = false, 800);
            }
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            if (currentIndex > 0) {
                isScrolling = true;
                sections[currentIndex - 1].scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => isScrolling = false, 800);
            }
        }
    });

    // ========== Intersection Observer for Fade-in/out Animation ==========
    const observerOptions = {
        root: null,
        rootMargin: '-10% 0px -10% 0px', // 更早触发，区域间过渡更自然
        threshold: [0, 0.25, 0.5, 0.75, 1] // 多阈值实现渐进式动画
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const ratio = entry.intersectionRatio;
            if (entry.isIntersecting && ratio >= 0.25) {
                entry.target.classList.add('visible');
            } else if (!entry.isIntersecting || ratio < 0.1) {
                // 只有当元素几乎完全离开视口时才移除 visible 类
                entry.target.classList.remove('visible');
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        observer.observe(section);
    });

    // ========== Form Submission ==========
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // Simple feedback
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            // Simulate network delay
            setTimeout(() => {
                alert('Thank you! Your message has been sent. (This is a demo)');
                contactForm.reset();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 1000);
        });
    }

    // ========== Portfolio Item Click Effect ==========
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    portfolioItems.forEach(item => {
        item.addEventListener('click', () => {
            // You could open a modal or navigate to project page
            alert('Project details would open here.');
        });
    });

    // ========== Initialize first section with fade-in ==========
    // Make sure the home section fades in on load
    const homeSection = document.getElementById('home');
    if (homeSection) {
        // Small delay to allow CSS to apply initial state
        setTimeout(() => {
            homeSection.classList.add('visible');
        }, 100);
    }
    
    // ========== 滚动指示器 ==========
    const scrollIndicator = document.createElement('div');
    scrollIndicator.className = 'scroll-indicator';
    scrollIndicator.innerHTML = `
        <span>Scroll</span>
        <div class="mouse"></div>
    `;
    document.body.appendChild(scrollIndicator);
    
    // 滚动后隐藏指示器
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            scrollIndicator.classList.add('hidden');
        } else {
            scrollIndicator.classList.remove('hidden');
        }
    }, { passive: true });
    
    // 点击指示器滚动到下一section
    scrollIndicator.addEventListener('click', () => {
        const nextSection = sections[1];
        if (nextSection) {
            nextSection.scrollIntoView({ behavior: 'smooth' });
        }
    });

    // ========== Portfolio Cards Stacking Animation ==========
    const portfolioCards = document.querySelectorAll('.portfolio-card');
    const portfolioSection = document.getElementById('portfolio');
    const portfolioStack = document.querySelector('.portfolio-stack');
    
    let cardStates = [false, false, false];
    let sectionInView = false;
    let hasEnteredPortfolio = false;
    let firstCardFullyVisible = false;
    
    // 初始化所有卡片为隐藏状态（放在视口下方）
    portfolioCards.forEach((card, index) => {
        card.classList.remove('visible');
        card.style.opacity = '0';
        // 所有卡片初始都在屏幕下方，准备滑入
        card.style.transform = `translateY(${100 + index * 30}vh) scale(${0.95 - index * 0.02})`;
    });
    
    // 监听Portfolio区域进入视口 - 需要更多内容进入才触发
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
                sectionInView = true;
                // 第一次进入Portfolio区域时，只显示第一个卡片
                if (!hasEnteredPortfolio) {
                    hasEnteredPortfolio = true;
                    // 延迟一点显示第一个卡片，让用户先看到区域标题
                    setTimeout(() => {
                        cardStates[0] = true;
                        portfolioCards[0].classList.add('visible');
