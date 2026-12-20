/* ============================================================
   MOHAMED ALAA PORTFOLIO — INTERACTIVE 3D ENGINE & UI LOGIC
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initRoleRotator();
    initScrollReveal();
    initTilt3D();
    initProjectFilters();
    initProjectModal();
    initContactForm();
    initHero3DEngine();
});

/* ------------------------------------------------------------
   1. NAVIGATION, SCROLL PROGRESS & BACK-TO-TOP
   ------------------------------------------------------------ */
function initNavigation() {
    const navWrapper = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const progressBar = document.getElementById('scrollProgress');
    const scrollTopBtn = document.getElementById('scrollTopBtn');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            hamburger.classList.toggle('active', isOpen);
            hamburger.setAttribute('aria-expanded', String(isOpen));
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                hamburger.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });

        document.addEventListener('click', (e) => {
            if (!navMenu.classList.contains('open')) return;
            if (!e.target.closest('.navbar')) {
                navMenu.classList.remove('open');
                hamburger.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    const sections = Array.from(document.querySelectorAll('section[id]'));

    function onScroll() {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

        if (progressBar) progressBar.style.width = `${progress}%`;
        if (navWrapper) navWrapper.classList.toggle('scrolled', scrollY > 40);
        if (scrollTopBtn) scrollTopBtn.classList.toggle('visible', scrollY > 500);

        let currentId = '';
        for (const sec of sections) {
            const top = sec.offsetTop - 180;
            if (scrollY >= top) currentId = sec.id;
        }
        navLinks.forEach(link => {
            const href = link.getAttribute('href') || '';
            link.classList.toggle('active', href === `#${currentId}`);
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

/* ------------------------------------------------------------
   2. HERO ROLE ROTATOR (TYPING EFFECT)
   ------------------------------------------------------------ */
function initRoleRotator() {
    const el = document.getElementById('roleRotator');
    if (!el) return;

    const roles = [
        'Production LLM Orchestration',
        'Adversarial AI Safety & Red-Teaming',
        'Security-Hardened Cloud Backends',
        'Applied Machine Learning & Vision',
        'Multi-Tenant PostgreSQL & Flutter'
    ];

    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = false;

    function tick() {
        const phrase = roles[roleIdx];
        if (deleting) {
            charIdx--;
            el.textContent = phrase.slice(0, charIdx);
        } else {
            charIdx++;
            el.textContent = phrase.slice(0, charIdx);
        }

        let delay = deleting ? 34 : 62;

        if (!deleting && charIdx === phrase.length) {
            delay = 2300;
            deleting = true;
        } else if (deleting && charIdx === 0) {
            deleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            delay = 90;
        }

        setTimeout(tick, delay);
    }

    setTimeout(() => {
        deleting = true;
        tick();
    }, 2200);
}

/* ------------------------------------------------------------
   3. SCROLL REVEAL & ANIMATED COUNTERS
   ------------------------------------------------------------ */
function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                const counter = entry.target.querySelector('[data-count]');
                if (counter && !counter.dataset.animated) {
                    animateCounter(counter);
                }
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.04, rootMargin: '0px 0px -10px 0px' });

    items.forEach((el, i) => {
        el.style.transitionDelay = `${Math.min((i % 4) * 65, 195)}ms`;
        observer.observe(el);
    });
}

function animateCounter(el) {
    el.dataset.animated = '1';
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    if (Number.isNaN(target)) return;

    const duration = 1100;
    const start = performance.now();

    function frame(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = `${val.toLocaleString()}${suffix}`;
        if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

/* ------------------------------------------------------------
   4. 3D PERSPECTIVE TILT & WARM SPECULAR SHEEN ON CARDS
   ------------------------------------------------------------ */
function initTilt3D() {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const cards = document.querySelectorAll('.tilt-3d');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const px = (x / rect.width) - 0.5;
            const py = (y / rect.height) - 0.5;

            const rotY = px * 8.5;
            const rotX = -py * 8.5;

            card.style.setProperty('--mx', `${x}px`);
            card.style.setProperty('--my', `${y}px`);
            card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });
}

/* ------------------------------------------------------------
   5. PROJECT FILTER TABS
   ------------------------------------------------------------ */
function initProjectFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card');
    if (!buttons.length) return;

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            cards.forEach(card => {
                const cat = card.dataset.category;
                const match = filter === 'all' || cat === filter;
                card.classList.toggle('hidden-card', !match);
                if (match) {
                    card.classList.add('is-visible');
                }
            });
        });
    });
}

/* ------------------------------------------------------------
   6. PROJECT CASE STUDY MODAL (UPDATED FROM DEC 2026 CV)
   ------------------------------------------------------------ */
const PROJECT_DATA = {
    'forekeel': {
        period: 'Sep 2026 – Present · Flagship Production Platform',
        title: 'Forekeel AI',
        subtitle: 'Lead AI & Software Systems Engineer · Android & Web',
        desc: 'AI inventory-planning workspace for product SMEs converting CSV/Excel stock, sales, and supplier sheets into 30-day demand forecasts, stock-out alerts, supplier rankings, exact budget purchase plans, What-if scenarios, and grounded AI Q&A.',
        highlights: [
            'Approved on Huawei AppGallery (v1.1.4) with zero store rejections, exact budget optimization, and batch CSV/XLSX import.',
            'Read-only, tool-calling Anthropic Claude assistant over owner-scoped snapshots, backed by a deterministic verifier checking every figure, date, and ID against computed outputs.',
            'Automated 30+ case AI red-teaming & safety evaluation harness enforcing prompt-injection canaries, cross-tenant isolation, system-prompt leak detection, AI consent, and cost caps.',
            'Hardened with OTP lockouts, non-enumerating email pools, circuit breakers, TLS verify-full, Keystore sessions, formula-injection sanitization, 1,348+ tests (87% coverage), 45 beta runs, and 100% UAT.'
        ],
        tags: ['Python', 'FastAPI', 'Anthropic Claude', 'Supabase PostgreSQL', 'Flutter', 'Vercel', 'Render'],
        images: [
            'projects screenshots/Forekeel/dashboard.png',
            'projects screenshots/Forekeel/mobile-login.png'
        ],
        links: [
            { label: 'Live Web App', url: 'https://forekeel.moshebl.site', icon: 'fas fa-globe', primary: true },
            { label: 'Huawei AppGallery v1.1.4', url: 'https://appgallery.huawei.com/app/C119561951', icon: 'fas fa-mobile-screen-button', primary: false }
        ]
    },
    'mogo': {
        period: 'Jun 2026 – Present · Client Production Platform',
        title: 'MoGo — Multi-Tenant Food Delivery',
        subtitle: 'Lead Engineer · Arabic-First (RTL) Platform for Egypt',
        desc: 'Full multi-tenant food delivery ecosystem connecting Android customers, restaurant merchants, and platform administrators with strict database-level isolation and real-time order dispatch.',
        highlights: [
            'Enforced multi-tenant PostgreSQL Row-Level Security (RLS), security_invoker views, and revoked direct client writes on transactional tables.',
            'Routed all state mutations through search-path-restricted atomic PL/pgSQL RPCs to eliminate race conditions and privilege escalation.',
            'Built Flutter Android customer app (geolocated maps, GoRouter), Next.js Admin and Merchant portals, and Edge Function + FCM HTTP v1 (SKIP LOCKED) push dispatch.',
            'Validated end-to-end with 145+ automated Flutter and SQL security/regression tests.'
        ],
        tags: ['Flutter', 'Dart', 'Riverpod', 'Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'PL/pgSQL', 'FCM'],
        images: [],
        links: [
            { label: 'Live Web', url: 'https://mogo.moshebl.site', icon: 'fas fa-globe', primary: true },
            { label: 'Admin Portal', url: 'https://admin.moshebl.site', icon: 'fas fa-user-shield', primary: false },
            { label: 'Merchant Portal', url: 'https://restaurant.moshebl.site', icon: 'fas fa-store', primary: false }
        ]
    },
    'parallel-vision': {
        period: 'Dec 2026 · Systems & High-Performance Computing',
        title: 'Parallel Medical Image Processing & Scaling',
        subtitle: 'Multiprocessing OpenCV Pipeline & Benchmark Suite',
        desc: 'High-performance multiprocessing medical computer-vision pipeline and interactive Streamlit benchmark suite evaluating parallel scaling efficiency across 2,500 chest X-ray images.',
        highlights: [
            'Parallelized 5×5 Gaussian blur, CLAHE contrast enhancement, and Canny edge detection across 1, 2, 4, and 8 CPU worker processes.',
            'Applied Amdahl’s Law and Karp–Flatt serial-fraction modeling to quantify synchronization and I/O bottlenecks.',
            'Achieved 4.31× speedup (+331.4% throughput), cutting processing runtime from 26.10s down to 6.05s, with 92.7% parallel efficiency at 2 workers.'
        ],
        tags: ['Python', 'Multiprocessing', 'OpenCV', 'Streamlit', 'pytest', 'Amdahl’s Law'],
        images: [],
        links: [
            { label: 'GitHub Profile', url: 'https://github.com/moashebl', icon: 'fab fa-github', primary: true }
        ]
    },
    'idp': {
        period: 'Dec 2026 · Interdisciplinary Engineering Project',
        title: 'Hardware-Integrated Manufacturing API & Simulator',
        subtitle: 'Stateful FastAPI Backend & Physical Device Polling Engine',
        desc: 'Personalized manufacturing web platform, stateful REST API, and hardware polling simulator built to coordinate physical shaping devices with strict concurrency safety.',
        highlights: [
            'Engineered a JWT-authenticated bilingual (English / Turkish) web interface and live operator production queue.',
            'Built an X-API-Key authenticated hardware polling simulator mirroring physical shaping device heartbeats and job claims.',
            'Enforced strict order and device state-machine transitions with 409 Conflict guards, verified via comprehensive pytest suites.'
        ],
        tags: ['Python', 'FastAPI', 'SQLAlchemy', 'JWT', 'REST', 'pytest'],
        images: [],
        links: [
            { label: 'GitHub Profile', url: 'https://github.com/moashebl', icon: 'fab fa-github', primary: true }
        ]
    },
    'ann': {
        period: 'Apr 2026 · Deep Learning from Scratch',
        title: 'Neural Network Character Recognition',
        subtitle: 'From-Scratch NumPy MLP & Interactive Training Studio',
        desc: 'Handwritten character recognition engine implemented purely in NumPy without external deep-learning frameworks, paired with a multithreaded Tkinter desktop training and inference studio.',
        highlights: [
            'Implemented forward propagation, backpropagation, ReLU/Sigmoid activations, dynamic class detection, and early stopping on 120k+ samples.',
            'Built a multithreaded desktop GUI displaying live loss/accuracy curves, confusion matrices, probability distributions, and an interactive drawing canvas.'
        ],
        tags: ['Python', 'NumPy', 'Multi-Layer Perceptron', 'Tkinter', 'Deep Learning'],
        images: [
            'projects screenshots/Character recognation/main gui.jpeg',
            'projects screenshots/Character recognation/drawing canvas.jpeg',
            'projects screenshots/Character recognation/training curves.jpeg',
            'projects screenshots/Character recognation/training metrcies.jpeg',
            'projects screenshots/Character recognation/probview.jpeg',
            'projects screenshots/Character recognation/archte.jpeg',
            'projects screenshots/Character recognation/loopiter.jpeg'
        ],
        links: [
            { label: 'View on GitHub', url: 'https://github.com/moashebl/Character-Recognition', icon: 'fab fa-github', primary: true }
        ]
    },
    'telebot': {
        period: 'Jun 2026 · Backend Systems Project',
        title: 'TeleBot — Async Rate-Limited Media Pipeline',
        subtitle: 'High-Throughput Telegram Ingestion & Caching Engine',
        desc: 'Asynchronous multi-platform Telegram media ingestion and delivery pipeline designed for resilience, abuse protection, and sub-second repeat delivery.',
        highlights: [
            'Implemented Redis token-bucket rate limiting and global asyncio concurrency semaphores to keep worker pools stable under load.',
            'Added URL-hash media caching delivering repeat hits in ~0.1s alongside 50MB payload rejection guards.',
            'Packaged with PostgreSQL/SQLAlchemy telemetry, admin observability, and multi-container Docker Compose deployment.'
        ],
        tags: ['Python asyncio', 'Redis', 'PostgreSQL', 'SQLAlchemy', 'Docker', 'yt-dlp'],
        images: [],
        links: [
            { label: 'GitHub Profile', url: 'https://github.com/moashebl', icon: 'fab fa-github', primary: true }
        ]
    },
    'freshchain': {
        period: 'Dec 2025 – Jan 2026 · Blockchain & Web3',
        title: 'FreshChain — Blockchain Supply Chain',
        subtitle: 'Ethereum Sepolia Provenance DApp with QR Verification',
        desc: 'Decentralized, tamper-proof food supply chain provenance platform deployed on Ethereum Sepolia enabling transparent batch verification across producers, distributors, and consumers.',
        highlights: [
            'Built role-permissioned Solidity smart contracts with granular RBAC for stakeholder custody transfers.',
            'Integrated Hardhat, Ethers.js, and consumer QR-code verification for immutable farm-to-table audit trails.'
        ],
        tags: ['Solidity', 'Ethereum Sepolia', 'Hardhat', 'Ethers.js', 'RBAC'],
        images: [
            'projects screenshots/FreshChain/Screenshot 2025-12-11 010123.png',
            'projects screenshots/FreshChain/Screenshot 2025-12-11 193525.png',
            'projects screenshots/FreshChain/Screenshot 2025-12-12 034140.png',
            'projects screenshots/FreshChain/Screenshot 2025-12-12 034754.png',
            'projects screenshots/FreshChain/Screenshot 2025-12-12 192338.png'
        ],
        links: [
            { label: 'View on GitHub', url: 'https://github.com/moashebl/FreshChain', icon: 'fab fa-github', primary: true }
        ]
    },
    'student-performance': {
        period: 'Dec 2025 – Jan 2026 · Applied Machine Learning',
        title: 'Student Performance Prediction',
        subtitle: 'Supervised ML Benchmark (6,608 Records · 19 Features)',
        desc: 'End-to-end supervised machine learning pipeline benchmarking linear and deep neural models to forecast student academic performance and highlight key risk factors.',
        highlights: [
            'Benchmarked Linear Regression against a dropout-regularized neural network across 6,608 records and 19 engineered features.',
            'Built evaluation dashboards and feature-importance visualizations using TensorFlow, scikit-learn, and pandas.'
        ],
        tags: ['TensorFlow', 'scikit-learn', 'pandas', 'Python', 'Analytics'],
        images: [
            'projects screenshots/Student Performance Prediction/ml_dashboard.png'
        ],
        links: [
            { label: 'View on GitHub', url: 'https://github.com/moashebl/Student_Performance_Prediction', icon: 'fab fa-github', primary: true }
        ]
    }
};

function initProjectModal() {
    const modal = document.getElementById('project-modal');
    if (!modal) return;

    const closeBtn = document.getElementById('closeModalBtn');
    const backdrop = modal.querySelector('.modal-backdrop');
    const modalGrid = modal.querySelector('.modal-grid');
    const mediaCol = document.getElementById('modalMediaCol');
    const imgMain = document.getElementById('modal-img-main');
    const thumbsWrap = document.getElementById('modal-thumbnails');
    const periodEl = document.getElementById('modal-period');
    const titleEl = document.getElementById('modal-title');
    const subtitleEl = document.getElementById('modal-subtitle');
    const descEl = document.getElementById('modal-description');
    const highlightsEl = document.getElementById('modal-highlights');
    const tagsEl = document.getElementById('modal-tags');
    const actionsEl = document.getElementById('modal-actions');

    function openModal(projectId) {
        const data = PROJECT_DATA[projectId];
        if (!data) return;

        periodEl.textContent = data.period;
        titleEl.textContent = data.title;
        subtitleEl.textContent = data.subtitle;
        descEl.textContent = data.desc;

        highlightsEl.innerHTML = '';
        data.highlights.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            highlightsEl.appendChild(li);
        });

        tagsEl.innerHTML = '';
        data.tags.forEach(tag => {
            const span = document.createElement('span');
            span.textContent = tag;
            tagsEl.appendChild(span);
        });

        actionsEl.innerHTML = '';
        (data.links || []).forEach(link => {
            const a = document.createElement('a');
            a.href = link.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = link.primary ? 'btn btn-primary' : 'btn btn-secondary';
            a.innerHTML = `<i class="${link.icon}"></i><span>${link.label}</span>`;
            actionsEl.appendChild(a);
        });

        thumbsWrap.innerHTML = '';
        if (data.images && data.images.length > 0) {
            mediaCol.style.display = 'block';
            modalGrid.classList.remove('single-col');
            imgMain.src = data.images[0];
            imgMain.alt = `${data.title} screenshot`;

            if (data.images.length > 1) {
                data.images.forEach((src, idx) => {
                    const img = document.createElement('img');
                    img.src = src;
                    img.alt = `${data.title} thumbnail ${idx + 1}`;
                    if (idx === 0) img.classList.add('active');
                    img.addEventListener('click', () => {
                        imgMain.src = src;
                        thumbsWrap.querySelectorAll('img').forEach(t => t.classList.remove('active'));
                        img.classList.add('active');
                    });
                    thumbsWrap.appendChild(img);
                });
            }
        } else {
            mediaCol.style.display = 'none';
            modalGrid.classList.add('single-col');
        }

        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-project]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            if (e.target.closest('a')) return;
            openModal(trigger.dataset.project);
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
}

/* ------------------------------------------------------------
   7. CONTACT FORM (FORMSPREE AJAX — PRESERVED ENDPOINT)
   ------------------------------------------------------------ */
function initContactForm() {
    const form = document.getElementById('contactForm');
    const statusEl = document.getElementById('form-status');
    if (!form || !statusEl) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Sending...</span>';
        btn.disabled = true;

        try {
            const response = await fetch(form.action, {
                method: form.method,
                body: new FormData(form),
                headers: { Accept: 'application/json' }
            });

            if (response.ok) {
                statusEl.textContent = "Thanks for reaching out! I'll get back to you shortly.";
                statusEl.className = 'form-status success';
                form.reset();
            } else {
                const data = await response.json().catch(() => ({}));
                statusEl.textContent = data.errors
                    ? data.errors.map(err => err.message).join(', ')
                    : 'Oops! There was a problem submitting your message.';
                statusEl.className = 'form-status error';
            }
        } catch {
            statusEl.textContent = 'Network error. Please email mo.alaashebl@gmail.com directly.';
            statusEl.className = 'form-status error';
        }

        btn.innerHTML = originalHTML;
        btn.disabled = false;
    });
}

/* ------------------------------------------------------------
   8. HERO INTERACTIVE 3D STUDIO WORKSPACE & REALISTIC AVATAR
      PBR Studio Reflections · Soft Shadows · Sculpted Mohamed
      Modes: Greeting (Wave) | Coding (Live IDE) | AI Work
   ------------------------------------------------------------ */
function initHero3DEngine() {
    const canvas = document.getElementById('hero3dCanvas');
    const shell = document.getElementById('stage3dShell');
    if (!canvas || !shell) return;

    const modeButtons = shell.querySelectorAll('.mode-btn');
    const pulseBtn = document.getElementById('triggerPulseBtn');
    const speechText = document.getElementById('avatarSpeechText');
    const speechWave = shell.querySelector('.speech-wave');

    const SPEECH_COPY = {
        greeting: { icon: '👋', text: "Hey there! Welcome to my workspace!" },
        coding:   { icon: '💻', text: 'Writing Python, FastAPI & Claude AI code...' },
        working:  { icon: '🚀', text: 'Shipping Forekeel AI, MoGo & 1,348+ tests!' }
    };

    function updateSpeech(mode) {
        const entry = SPEECH_COPY[mode] || SPEECH_COPY.greeting;
        if (speechWave) speechWave.textContent = entry.icon;
        if (speechText) speechText.textContent = entry.text;
    }

    let controller = null;

    if (typeof window.THREE !== 'undefined') {
        try {
            controller = bootWorkspaceMohamed3D(canvas, shell);
        } catch (err) {
            console.warn('WebGL unavailable, switching to cartoon canvas fallback:', err);
            controller = bootCartoonFallback(canvas, shell);
        }
    } else {
        controller = bootCartoonFallback(canvas, shell);
    }

    if (!controller) return;

    let userInteracted = false;

    function setActiveMode(mode) {
        modeButtons.forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
        updateSpeech(mode);
        controller.setMode(mode);
    }

    modeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            userInteracted = true;
            setActiveMode(btn.dataset.mode);
        });
    });

    if (pulseBtn) {
        pulseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userInteracted = true;
            controller.triggerCelebrate();
            if (speechWave) speechWave.textContent = '✨';
            if (speechText) speechText.textContent = "Let's build something awesome together!";
        });
    }

    // Start with warm wave greeting, then naturally settle into focused coding
    setTimeout(() => {
        if (!userInteracted) {
            setActiveMode('coding');
        }
    }, 5200);
}

/* --- Procedural Warm Studio Environment Map (PBR Reflections!) --- */
function createStudioEnvMap(THREE, renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x1e130d);

    // Overhead warm ivory softbox
    const topBox = new THREE.Mesh(
        new THREE.PlaneGeometry(10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfff3e2, side: THREE.DoubleSide })
    );
    topBox.position.set(0, 6, 1);
    topBox.rotation.x = Math.PI / 2;
    envScene.add(topBox);

    // Golden sunset left softbox
    const leftBox = new THREE.Mesh(
        new THREE.PlaneGeometry(8, 6),
        new THREE.MeshBasicMaterial({ color: 0xff9244, side: THREE.DoubleSide })
    );
    leftBox.position.set(-6, 2, 0);
    leftBox.rotation.y = Math.PI / 2;
    envScene.add(leftBox);

    // Warm cream right fill card
    const rightBox = new THREE.Mesh(
        new THREE.PlaneGeometry(7, 6),
        new THREE.MeshBasicMaterial({ color: 0xffe0c4, side: THREE.DoubleSide })
    );
    rightBox.position.set(6, 2.5, 2);
    rightBox.rotation.y = -Math.PI / 2;
    envScene.add(rightBox);

    // Warm ember rim bar
    const backBar = new THREE.Mesh(
        new THREE.PlaneGeometry(9, 2),
        new THREE.MeshBasicMaterial({ color: 0xe85d04, side: THREE.DoubleSide })
    );
    backBar.position.set(0, 3.5, -6);
    envScene.add(backBar);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT.texture;
}

/* --- Procedural Wood Grain Texture (Walnut Floor & Desk) --- */
function createWoodTexture(THREE, baseHex, grainHex, plankLines) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // Multi-frequency organic walnut grain waves
    for (let i = 0; i < 220; i++) {
        ctx.strokeStyle = grainHex;
        ctx.globalAlpha = 0.06 + (i % 5) * 0.024;
        ctx.lineWidth = 1 + (i % 3);
        const y0 = (i * 2.4) % 512;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.bezierCurveTo(170, y0 + Math.sin(i) * 6, 340, y0 - Math.cos(i) * 6, 512, y0);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (plankLines) {
        // Subtle tone variation per plank
        for (let p = 0; p < 8; p++) {
            ctx.fillStyle = p % 2 === 0 ? 'rgba(255,220,185,0.035)' : 'rgba(15,8,4,0.05)';
            ctx.fillRect(0, p * 64, 512, 64);
        }
        ctx.strokeStyle = 'rgba(18, 10, 5, 0.45)';
        ctx.lineWidth = 2;
        for (let p = 0; p < 8; p++) {
            const py = p * 64;
            ctx.beginPath();
            ctx.moveTo(0, py);
            ctx.lineTo(512, py);
            ctx.stroke();

            const jx = ((p * 173 + 95) % 360) + 60;
            ctx.beginPath();
            ctx.moveTo(jx, py);
            ctx.lineTo(jx, py + 64);
            ctx.stroke();
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

/* --- Clean Stylized Swept 3D Cartoon Hair (Pixar/Spline Developer Style) --- */
function buildCartoonHairGroup(THREE, matHair) {
    const hair = new THREE.Group();

    // Smooth matte rounded base hair cap covering crown & back cleanly above forehead
    const baseCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.326, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.56),
        matHair
    );
    baseCap.scale.set(0.97, 1.02, 0.99);
    baseCap.rotation.x = -0.22;
    baseCap.position.set(0, 0.045, -0.02);
    baseCap.castShadow = true;
    hair.add(baseCap);

    // Stylish swept-up cartoon front quiff & layered locks (iconic friendly 3D coder silhouette!)
    const locks = [
        // Main swept front quiff wave
        { pos: [-0.04, 0.31, 0.16], scale: [1.35, 0.72, 0.95], rot: [-0.25, 0.15, 0.22], r: 0.135 },
        { pos: [0.10, 0.30, 0.14], scale: [1.2, 0.75, 0.92], rot: [-0.18, -0.1, -0.25], r: 0.12 },
        { pos: [-0.17, 0.27, 0.12], scale: [1.0, 0.72, 0.88], rot: [-0.1, 0.25, 0.42], r: 0.105 },
        // Top crown volume
        { pos: [0.0, 0.35, 0.0], scale: [1.45, 0.68, 1.25], rot: [0, 0, 0.08], r: 0.145 },
        { pos: [0.16, 0.29, -0.02], scale: [1.0, 0.75, 1.15], rot: [0, 0, -0.35], r: 0.115 },
        { pos: [-0.18, 0.28, -0.02], scale: [1.0, 0.75, 1.15], rot: [0, 0, 0.35], r: 0.115 },
        // Side locks framing temples cleanly
        { pos: [-0.28, 0.14, 0.05], scale: [0.55, 1.1, 0.85], rot: [0.15, 0, 0.2], r: 0.095 },
        { pos: [0.28, 0.14, 0.05], scale: [0.55, 1.1, 0.85], rot: [0.15, 0, -0.2], r: 0.095 },
        // Back fullness
        { pos: [0.0, 0.18, -0.25], scale: [1.35, 1.05, 0.78], rot: [0.2, 0, 0], r: 0.15 }
    ];

    locks.forEach((l) => {
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(l.r, 18, 16), matHair);
        mesh.position.set(...l.pos);
        mesh.scale.set(...l.scale);
        mesh.rotation.set(...l.rot);
        mesh.castShadow = true;
        hair.add(mesh);
    });

    return hair;
}

/* --- Curved Botanical Monstera Leaf Geometry (Real Organic Silhouette) --- */
function buildLeafGeometry(THREE) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.11, 0.04, 0.15, 0.17, 0.09, 0.27);
    shape.bezierCurveTo(0.05, 0.34, 0.015, 0.38, 0, 0.40);
    shape.bezierCurveTo(-0.015, 0.38, -0.05, 0.34, -0.09, 0.27);
    shape.bezierCurveTo(-0.15, 0.17, -0.11, 0.04, 0, 0);

    const geo = new THREE.ShapeGeometry(shape, 12);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        // Natural gentle leaf droop & subtle center vein crease
        const droop = -y * y * 0.42;
        const cup = Math.abs(x) * 0.18;
        pos.setZ(i, droop + cup);
    }
    geo.computeVertexNormals();
    return geo;
}

/* --- Golden-Hour Sunset Istanbul Window Texture --- */
function createWindowSkyTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 360;
    c.height = 280;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 280);
    grad.addColorStop(0, '#1B1320');
    grad.addColorStop(0.38, '#5C271B');
    grad.addColorStop(0.74, '#E8681E');
    grad.addColorStop(1, '#FFD18C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 360, 280);

    // Glowing setting sun
    const sun = ctx.createRadialGradient(230, 188, 8, 230, 188, 86);
    sun.addColorStop(0, 'rgba(255, 250, 232, 0.96)');
    sun.addColorStop(0.35, 'rgba(255, 178, 88, 0.56)');
    sun.addColorStop(1, 'rgba(255, 130, 50, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 360, 280);

    // Subtle twilight stars
    ctx.fillStyle = 'rgba(255, 248, 235, 0.78)';
    [[48, 36, 1.5], [112, 26, 1.8], [174, 52, 1.2], [295, 42, 1.6], [85, 76, 1.1], [250, 68, 1.4]].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    });

    // Distant Istanbul silhouette
    ctx.fillStyle = '#22130D';
    [[0, 224, 48, 56], [44, 210, 38, 70], [80, 228, 54, 52], [130, 202, 40, 78], [168, 218, 48, 62], [214, 230, 56, 50], [268, 206, 44, 74], [310, 220, 50, 60]].forEach(([x, y, w, h]) => ctx.fillRect(x, y, w, h));

    ctx.fillStyle = '#FFD99E';
    [[52, 222], [64, 238], [140, 214], [150, 228], [278, 220], [290, 234], [182, 232]].forEach(([x, y]) => ctx.fillRect(x, y, 4, 5));

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/* --- Minimalist Wall Poster Texture (Brown · Cream · Orange) --- */
function createPosterTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#FAF5EE';
    ctx.fillRect(0, 0, 256, 320);

    ctx.fillStyle = '#E85D04';
    ctx.beginPath();
    ctx.arc(128, 130, 66, Math.PI, 0);
    ctx.lineTo(194, 210);
    ctx.lineTo(62, 210);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#23140D';
    ctx.beginPath();
    ctx.arc(128, 144, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FAF5EE';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(128, 144, 17, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#23140D';
    ctx.font = '700 21px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREKEEL AI', 128, 256);

    ctx.fillStyle = '#7B5C47';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('BUILD · VERIFY · SHIP', 128, 282);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/* --- Live Animated VS Code IDE Texture (Curved Ultrawide Monitor) --- */
function createLiveCodeTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 360;
    const ctx = c.getContext('2d');
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;

    const lines = [
        { text: '# Forekeel AI · Grounded Claude Agent & Safety Eval', color: '#9E826E' },
        { text: 'from fastapi import FastAPI, Depends', color: '#FF9E57' },
        { text: 'from safety import GroundedVerifier, CanaryGuard', color: '#FF9E57' },
        { text: '', color: '#FAF5EE' },
        { text: 'async def forecast_workspace(owner_id: str):', color: '#FFFDF9' },
        { text: '    snap = await pg_rls.fetch_scoped(owner_id)', color: '#F3EAE0' },
        { text: '    resp = await claude.tool_call(snap, readonly=True)', color: '#FFD2A6' },
        { text: '    assert GroundedVerifier.verify_all(resp, snap)', color: '#F47621' },
        { text: '    return {"verified": True, "rls": "strict"}', color: '#7CE8A5' },
        { text: '', color: '#FAF5EE' },
        { text: '$ pytest --cov=app --redteam-evals', color: '#FF9E57' },
        { text: '✓ 1,348 passed · 87% coverage · 0 prompt leaks', color: '#7CE8A5' }
    ];

    const totalChars = lines.reduce((acc, l) => acc + l.text.length + 1, 0);

    function draw(timeSec, mode, isTypingBurst) {
        ctx.fillStyle = '#130B07';
        ctx.fillRect(0, 0, c.width, c.height);

        // Explorer sidebar
        ctx.fillStyle = '#1D120C';
        ctx.fillRect(0, 32, 126, c.height - 56);
        ctx.fillStyle = 'rgba(255, 200, 155, 0.38)';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText('FOREKEEL-AI', 14, 54);
        ['agent.py', 'verifier.py', 'rls_guard.sql', 'redteam_30.py', 'Dockerfile'].forEach((f, i) => {
            ctx.fillStyle = i === 0 ? '#FF9E57' : '#A58974';
            ctx.fillText(i === 0 ? `▸ ${f}` : `  ${f}`, 12, 80 + i * 24);
        });

        // Right code minimap strip (gives authentic IDE realism!)
        ctx.fillStyle = '#180E09';
        ctx.fillRect(c.width - 56, 32, 56, c.height - 56);
        for (let m = 0; m < 22; m++) {
            ctx.fillStyle = m % 4 === 0 ? 'rgba(244,118,33,0.45)' : 'rgba(250,245,238,0.18)';
            ctx.fillRect(c.width - 48, 44 + m * 11, 18 + ((m * 17) % 24), 4);
        }

        // Window bar
        ctx.fillStyle = '#25160F';
        ctx.fillRect(0, 0, c.width, 32);
        ['#E85D04', '#FF9E57', '#E6D8C8'].forEach((col, i) => {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(18 + i * 16, 16, 5, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.fillStyle = '#FAF5EE';
        ctx.fillText('agent.py — Mohamed Alaa · Studio IDE', 78, 20);

        const speed = mode === 'coding' ? (isTypingBurst ? 34 : 18) : 14;
        let remaining = Math.floor(timeSec * speed) % (totalChars + 48);

        ctx.font = '500 15px "JetBrains Mono", monospace';
        let lastX = 160;
        let lastY = 62;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const y = 62 + i * 22;
            ctx.fillStyle = 'rgba(255, 196, 150, 0.25)';
            ctx.fillText(String(i + 1).padStart(2, ' '), 134, y);

            if (remaining <= 0) break;
            const visible = line.text.slice(0, remaining);
            ctx.fillStyle = line.color;
            ctx.fillText(visible, 162, y);

            lastX = 162 + ctx.measureText(visible).width + 3;
            lastY = y;
            remaining -= (line.text.length + 1);
        }

        if (Math.floor(timeSec * 3) % 2 === 0) {
            ctx.fillStyle = '#F47621';
            ctx.fillRect(lastX, lastY - 13, 8, 16);
        }

        // Status bar
        ctx.fillStyle = '#E85D04';
        ctx.fillRect(0, c.height - 24, c.width, 24);
        ctx.fillStyle = '#FFFDF9';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillText('MAIN  ·  CLAUDE GROUNDED  ·  1,348 TESTS PASSING  ·  HUAWEI v1.1.4', 16, c.height - 8);

        texture.needsUpdate = true;
    }

    return { texture, draw };
}

/* --- Live Forekeel AI Telemetry Dashboard Texture (Aluminum Laptop) --- */
function createDashboardTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 300;
    const ctx = c.getContext('2d');
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;

    function draw(t) {
        ctx.fillStyle = '#FAF5EE';
        ctx.fillRect(0, 0, 480, 300);

        ctx.fillStyle = '#1E120C';
        ctx.fillRect(0, 0, 480, 40);
        ctx.fillStyle = '#F47621';
        ctx.beginPath();
        ctx.arc(24, 20, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFDF9';
        ctx.font = '700 15px "Space Grotesk", sans-serif';
        ctx.fillText('Forekeel AI · Live Telemetry', 42, 25);

        [
            { label: 'TESTS', val: '1,348+', col: '#E85D04' },
            { label: 'SPEEDUP', val: '4.31x', col: '#2B1A11' },
            { label: 'UAT PASS', val: '100%', col: '#1B7A43' }
        ].forEach((k, i) => {
            const x = 18 + i * 152;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(x, 54, 140, 64);
            ctx.strokeStyle = 'rgba(56,36,24,0.14)';
            ctx.strokeRect(x, 54, 140, 64);
            ctx.fillStyle = '#7B5C47';
            ctx.font = '600 11px "JetBrains Mono", monospace';
            ctx.fillText(k.label, x + 12, 74);
            ctx.fillStyle = k.col;
            ctx.font = '700 23px "Space Grotesk", sans-serif';
            ctx.fillText(k.val, x + 12, 104);
        });

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(18, 132, 444, 150);
        ctx.strokeStyle = 'rgba(56,36,24,0.14)';
        ctx.strokeRect(18, 132, 444, 150);

        ctx.fillStyle = '#2B1A11';
        ctx.font = '700 13px "Space Grotesk", sans-serif';
        ctx.fillText('30-Day AI Demand Forecast', 32, 156);

        for (let b = 0; b < 11; b++) {
            const bx = 34 + b * 37;
            const h = 34 + Math.sin(t * 1.6 + b * 0.6) * 16 + b * 4.6;
            ctx.fillStyle = b > 7 ? '#E85D04' : '#E6D8C8';
            ctx.fillRect(bx, 266 - h, 22, h);
        }

        ctx.strokeStyle = '#C84705';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let b = 0; b < 11; b++) {
            const bx = 45 + b * 37;
            const by = 252 - (38 + Math.sin(t * 1.6 + b * 0.6) * 16 + b * 4.6);
            if (b === 0) ctx.moveTo(bx, by);
            else ctx.lineTo(bx, by);
        }
        ctx.stroke();

        texture.needsUpdate = true;
    }

    return { texture, draw };
}

/* --- Primary Three.js PBR 3D Isometric Studio Workspace & Cute Normal Cartoon Coder --- */
function bootWorkspaceMohamed3D(canvas, shell) {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.environment = createStudioEnvMap(THREE, renderer);

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(3.4, 2.5, 3.8);

    // === CINEMATIC STUDIO LIGHTING & CRISP SOFT SHADOWS ===
    const hemi = new THREE.HemisphereLight(0xfff5e6, 0x2d1a10, 0.78);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff2de, 1.8);
    keyLight.position.set(4.4, 6.0, 4.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.6;
    keyLight.shadow.camera.right = 3.6;
    keyLight.shadow.camera.top = 3.6;
    keyLight.shadow.camera.bottom = -3.0;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 2.8;
    scene.add(keyLight);

    // Golden sunset light streaming through back window
    const windowLight = new THREE.PointLight(0xff8c3a, 3.4, 9.5);
    windowLight.position.set(0.35, 1.9, -1.6);
    scene.add(windowLight);

    // Warm desk architect lamp spotlight pool
    const lampLight = new THREE.PointLight(0xffba73, 2.6, 5.2);
    lampLight.position.set(-1.3, 1.55, -0.75);
    scene.add(lampLight);

    // Warm recessed orange LED wall-wash behind left walnut slats
    const ledWash = new THREE.PointLight(0xe85d04, 2.5, 7.2);
    ledWash.position.set(-1.75, 2.05, 0.15);
    scene.add(ledWash);

    // Subtle warm monitor screen bounce lighting onto character
    const monitorBounce = new THREE.PointLight(0xffa45a, 1.35, 3.2);
    monitorBounce.position.set(-1.1, 1.38, 0.05);
    scene.add(monitorBounce);

    const world = new THREE.Group();
    world.position.set(0.28, -1.04, 0.0);
    scene.add(world);

    // === PBR MATERIALS ===
    const floorWoodTex = createWoodTexture(THREE, '#5E3B24', '#261309', true);
    floorWoodTex.repeat.set(1.5, 1.5);
    const deskWoodTex = createWoodTexture(THREE, '#7C4F30', '#3A2010', false);

    const matFloor = new THREE.MeshStandardMaterial({ map: floorWoodTex, roughness: 0.46, metalness: 0.06, envMapIntensity: 0.68 });
    const matFloorEdge = new THREE.MeshStandardMaterial({ color: 0x20130c, roughness: 0.65 });
    const matWallWarm = new THREE.MeshStandardMaterial({ color: 0x352218, roughness: 0.88 });
    const matWallTrim = new THREE.MeshStandardMaterial({ color: 0xf4ebe0, roughness: 0.68 });
    const matSlat = new THREE.MeshStandardMaterial({ color: 0x5c3923, roughness: 0.48, envMapIntensity: 0.6 });
    const matDesk = new THREE.MeshStandardMaterial({ map: deskWoodTex, roughness: 0.34, metalness: 0.08, envMapIntensity: 0.85 });
    const matAnodized = new THREE.MeshStandardMaterial({ color: 0x221610, roughness: 0.28, metalness: 0.76, envMapIntensity: 1.15 });
    const matAluminum = new THREE.MeshStandardMaterial({ color: 0xd8cec4, roughness: 0.24, metalness: 0.82, envMapIntensity: 1.25 });
    const matBrass = new THREE.MeshStandardMaterial({ color: 0xd98a42, roughness: 0.24, metalness: 0.85, envMapIntensity: 1.25 });
    const matLeather = new THREE.MeshStandardMaterial({ color: 0x1d120c, roughness: 0.56, metalness: 0.05 });
    const matOrange = new THREE.MeshStandardMaterial({ color: 0xe85d04, roughness: 0.34, metalness: 0.08, envMapIntensity: 0.85 });
    const matOrangeGlow = new THREE.MeshStandardMaterial({ color: 0xf47621, emissive: 0xe85d04, emissiveIntensity: 0.95, roughness: 0.2 });
    const matCream = new THREE.MeshStandardMaterial({ color: 0xfaf5ee, roughness: 0.65 });
    const matCeramic = new THREE.MeshPhysicalMaterial({ color: 0xe85d04, roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.12 });
    const matGlass = new THREE.MeshPhysicalMaterial({ color: 0x281810, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.42, clearcoat: 1.0 });
    const matTerracotta = new THREE.MeshStandardMaterial({ color: 0xc95a29, roughness: 0.72 });
    const matLeaf = new THREE.MeshStandardMaterial({ color: 0x3b6844, roughness: 0.45, side: THREE.DoubleSide });
    const matLeafLight = new THREE.MeshStandardMaterial({ color: 0x4f8357, roughness: 0.42, side: THREE.DoubleSide });

    // Normal Cute Stylized Cartoon Character Materials (Clean, Friendly & Zero Uncanny)
    const matSkin = new THREE.MeshPhysicalMaterial({ color: 0xf3c6a5, roughness: 0.52, clearcoat: 0.06, clearcoatRoughness: 0.7, envMapIntensity: 0.45 });
    const matBlush = new THREE.MeshStandardMaterial({ color: 0xec8c76, roughness: 0.75, transparent: true, opacity: 0.38 });
    const matHair = new THREE.MeshStandardMaterial({ color: 0x2b1a12, roughness: 0.86, metalness: 0.02, envMapIntensity: 0.22 });
    const matEyeDark = new THREE.MeshPhysicalMaterial({ color: 0x180e09, roughness: 0.08, clearcoat: 1.0 });
    const matWhiteGloss = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const matHoodie = new THREE.MeshStandardMaterial({ color: 0xe85d04, roughness: 0.76 });
    const matHoodieDark = new THREE.MeshStandardMaterial({ color: 0x241711, roughness: 0.8 });
    const matJeans = new THREE.MeshStandardMaterial({ color: 0x282d38, roughness: 0.84 });

    // ========================================================
    // 1. COZY ISOMETRIC STUDIO ROOM (LEFT WALL DESK + BACK WINDOW)
    // ========================================================
    const roomGroup = new THREE.Group();
    world.add(roomGroup);

    // Hardwood floor platform
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 4.1), matFloor);
    floorMesh.position.set(0.0, -0.09, 0.05);
    floorMesh.receiveShadow = true;
    roomGroup.add(floorMesh);

    const floorSub = new THREE.Mesh(new THREE.BoxGeometry(4.46, 0.08, 4.16), matFloorEdge);
    floorSub.position.set(0.0, -0.21, 0.05);
    roomGroup.add(floorSub);

    // Woven Cream & Burnt-Orange Studio Rug under rolling chair
    const rugBorder = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.018, 2.45), matOrange);
    rugBorder.position.set(0.32, 0.01, 0.15);
    rugBorder.receiveShadow = true;
    const rugBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.022, 2.24), matCream);
    rugBody.position.set(0.32, 0.012, 0.15);
    rugBody.receiveShadow = true;
    roomGroup.add(rugBorder, rugBody);

    // Left Wall (x = -2.14) — Desk Backdrop Wall
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.9, 4.1), matWallWarm);
    leftWall.position.set(-2.14, 1.45, 0.05);
    leftWall.receiveShadow = true;
    const leftBase = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 4.0), matWallTrim);
    leftBase.position.set(-2.05, 0.065, 0.05);
    roomGroup.add(leftWall, leftBase);

    // Back Wall (z = -1.94) — Sunset Window Wall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.9, 0.14), matWallWarm);
    backWall.position.set(0.0, 1.45, -1.94);
    backWall.receiveShadow = true;
    const backBase = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.13, 0.04), matWallTrim);
    backBase.position.set(0.0, 0.065, -1.85);
    roomGroup.add(backWall, backBase);

    // Acoustic Walnut Wood Slats along Left Wall (Behind the PC Desk!)
    for (let s = 0; s < 14; s++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.58, 0.082), matSlat);
        slat.position.set(-2.04, 1.42, -0.78 + s * 0.175);
        slat.castShadow = true;
        slat.receiveShadow = true;
        roomGroup.add(slat);
    }
    const leftLed = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, 0.028, 2.38),
        new THREE.MeshBasicMaterial({ color: 0xff9442 })
    );
    leftLed.position.set(-2.01, 2.60, 0.36);
    roomGroup.add(leftLed);

    // Floating Walnut Bookshelf on Left Wall above PC + Books + Glowing Orb Lamp
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.062, 1.68), matDesk);
    shelf.position.set(-1.90, 2.08, 0.35);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    roomGroup.add(shelf);

    [
        { z: -0.22, h: 0.32, w: 0.072, col: 0xe85d04, tilt: 0 },
        { z: -0.13, h: 0.28, w: 0.068, col: 0xfaf5ee, tilt: 0 },
        { z: -0.04, h: 0.35, w: 0.078, col: 0x24150e, tilt: 0 },
        { z: 0.06,  h: 0.30, w: 0.068, col: 0xd98a42, tilt: 0 },
        { z: 0.18,  h: 0.29, w: 0.065, col: 0x5c3923, tilt: 0.22 }
    ].forEach((b) => {
        const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, b.h, b.w),
            new THREE.MeshStandardMaterial({ color: b.col, roughness: 0.58 })
        );
        book.position.set(-1.90, 2.11 + b.h / 2, b.z);
        book.rotation.x = b.tilt;
        book.castShadow = true;
        roomGroup.add(book);
    });

    const orbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.098, 0.06, 20), matBrass);
    orbBase.position.set(-1.88, 2.14, 0.88);
    const orbBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.132, 24, 24),
        new THREE.MeshPhysicalMaterial({ color: 0xfff2e0, emissive: 0xff9a44, emissiveIntensity: 1.0, roughness: 0.16, clearcoat: 0.8 })
    );
    orbBulb.position.set(-1.88, 2.27, 0.88);
    roomGroup.add(orbBase, orbBulb);

    // Framed FOREKEEL AI Poster on Back Wall (Left of Window)
    const posterFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.04, 0.046), matAnodized);
    posterFrame.position.set(-0.98, 1.88, -1.84);
    posterFrame.castShadow = true;
    const posterArt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.74, 0.94),
        new THREE.MeshBasicMaterial({ map: createPosterTexture(THREE) })
    );
    posterArt.position.set(-0.98, 1.88, -1.812);
    roomGroup.add(posterFrame, posterArt);

    // Golden-Hour Sunset Studio Window on Back Wall + Diagonal Sunbeam
    const windowGroup = new THREE.Group();
    windowGroup.position.set(0.68, 1.62, -1.85);

    const winOuter = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.24, 0.09), matCream);
    const winSky = new THREE.Mesh(
        new THREE.PlaneGeometry(1.46, 1.08),
        new THREE.MeshBasicMaterial({ map: createWindowSkyTexture(THREE) })
    );
    winSky.position.z = 0.048;
    const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.044, 1.12, 0.055), matCream);
    mullV.position.z = 0.052;
    const mullH = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.044, 0.055), matCream);
    mullH.position.set(0, 0.08, 0.052);
    const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.06, 0.22), matDesk);
    winSill.position.set(0, -0.64, 0.06);
    windowGroup.add(winOuter, winSky, mullV, mullH, winSill);
    roomGroup.add(windowGroup);

    const sunBeam = new THREE.Mesh(
        new THREE.PlaneGeometry(1.65, 2.2),
        new THREE.MeshBasicMaterial({
            color: 0xffb46b,
            transparent: true,
            opacity: 0.05,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide
        })
    );
    sunBeam.position.set(0.68, 1.02, -1.05);
    sunBeam.rotation.x = -0.52;
    roomGroup.add(sunBeam);

    // Botanical Monstera Plant in Back-Left Corner
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-1.62, 0, -1.46);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.165, 0.44, 24), matTerracotta);
    pot.position.y = 0.22;
    pot.castShadow = true;
    pot.receiveShadow = true;
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 10, 24), matTerracotta);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.43;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18), matFloorEdge);
    soil.position.y = 0.42;
    plantGroup.add(pot, potRim, soil);

    const leafGeo = buildLeafGeometry(THREE);
    const leavesGroup = new THREE.Group();
    leavesGroup.position.y = 0.43;
    [
        [0.0, 0.42, 0.55, 1.05], [0.95, 0.56, 0.62, 1.15], [1.95, 0.46, 0.52, 0.98],
        [2.95, 0.58, 0.58, 1.12], [3.95, 0.44, 0.54, 1.0], [5.05, 0.52, 0.60, 1.08],
        [0.45, 0.70, 0.28, 0.92], [2.45, 0.74, 0.24, 0.95], [4.45, 0.66, 0.30, 0.88]
    ].forEach(([ang, h, tilt, sc], idx) => {
        const stem = new THREE.Group();
        stem.rotation.y = ang;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.015, h, 8), matLeaf);
        stalk.position.set(Math.sin(tilt) * h * 0.42, h * 0.45, 0);
        stalk.rotation.z = -tilt;
        const leaf = new THREE.Mesh(leafGeo, idx % 2 === 0 ? matLeaf : matLeafLight);
        leaf.scale.setScalar(sc);
        leaf.position.set(Math.sin(tilt) * h * 0.85, h * 0.86, 0);
        leaf.rotation.x = 0.42;
        leaf.rotation.z = -tilt * 0.65;
        leaf.castShadow = true;
        stem.add(stalk, leaf);
        leavesGroup.add(stem);
    });
    plantGroup.add(leavesGroup);
    roomGroup.add(plantGroup);

    // ========================================================
    // 2. DEVELOPER WORKSTATION DESK ALONG LEFT WALL (PC FACING CHARACTER!)
    // ========================================================
    const deskGroup = new THREE.Group();
    deskGroup.position.set(-1.30, 0, 0.24);
    world.add(deskGroup);

    // Walnut Tabletop (Depth 1.12 along X, Length 2.86 along Z)
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.082, 2.86), matDesk);
    deskTop.position.set(0, 0.88, 0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    // Steel Desk Legs + Orange Support Rail
    [[-0.46, 0.42, -1.30], [0.46, 0.42, -1.30], [-0.46, 0.42, 1.30], [0.46, 0.42, 1.30]].forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.84, 0.058), matAnodized);
        leg.position.set(x, y, z);
        leg.castShadow = true;
        deskGroup.add(leg);
    });
    const deskRail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 2.56), matOrange);
    deskRail.position.set(-0.46, 0.22, 0);
    deskGroup.add(deskRail);

    // Espresso Leather Desk Mat
    const deskMat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.012, 1.48), matLeather);
    deskMat.position.set(0.14, 0.927, -0.05);
    deskMat.receiveShadow = true;
    deskGroup.add(deskMat);

    // --- MAIN ULTRAWIDE STUDIO MONITOR (Facing +X: Directly at Character & Viewer!) ---
    const codeDisplay = createLiveCodeTexture(THREE);
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-0.32, 0.93, -0.04);
    monitorGroup.rotation.y = Math.PI / 2; // Screen faces +X (directly at character!)
    deskGroup.add(monitorGroup);

    const monClamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.14), matAnodized);
    const monPole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.48, 14), matAluminum);
    monPole.position.set(0, 0.24, -0.08);
    const monBody = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.66, 0.042), matAnodized);
    monBody.position.set(0, 0.50, 0);
    monBody.castShadow = true;
    const monRim = new THREE.Mesh(
        new THREE.BoxGeometry(1.24, 0.68, 0.018),
        new THREE.MeshBasicMaterial({ color: 0xf47621, transparent: true, opacity: 0.35 })
    );
    monRim.position.set(0, 0.50, -0.018);
    const monScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.16, 0.60),
        new THREE.MeshBasicMaterial({ map: codeDisplay.texture })
    );
    monScreen.position.set(0, 0.50, 0.023);
    const monLed = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), matOrangeGlow);
    monLed.position.set(0.50, 0.19, 0.022);
    monitorGroup.add(monClamp, monPole, monBody, monRim, monScreen, monLed);

    // --- ALUMINUM LAPTOP ON STAND (Character's Right, Angled Facing Character & Viewer!) ---
    const dashDisplay = createDashboardTexture(THREE);
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-0.14, 0.93, -0.92);
    laptopGroup.rotation.y = Math.PI / 2 - 0.38;
    deskGroup.add(laptopGroup);

    const lapStand = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.065, 0.30), matAluminum);
    lapStand.position.set(0, 0.032, 0);
    const lapDeck = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.022, 0.42), matAluminum);
    lapDeck.position.set(0, 0.082, 0);
    lapDeck.rotation.x = 0.14;
    lapDeck.castShadow = true;
    const lapKb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.008, 0.22), matAnodized);
    lapKb.position.set(0, 0.095, -0.04);
    lapKb.rotation.x = 0.14;
    const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.41, 0.02), matAluminum);
    lapLid.position.set(0, 0.305, -0.20);
    lapLid.rotation.x = -0.10;
    lapLid.castShadow = true;
    const lapScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.59, 0.36),
        new THREE.MeshBasicMaterial({ map: dashDisplay.texture })
    );
    lapScreen.position.set(0, 0.305, -0.188);
    lapScreen.rotation.x = -0.10;
    laptopGroup.add(lapStand, lapDeck, lapKb, lapLid, lapScreen);

    // --- GLOWING MINI-ITX DESKTOP PC TOWER ON DESK (Left Side of Setup, Glass Panel Facing Room!) ---
    const pcGroup = new THREE.Group();
    pcGroup.position.set(-0.18, 1.19, 1.06);
    const pcShell = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.26), matAnodized);
    pcShell.castShadow = true;
    const pcGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.46), matGlass);
    pcGlass.position.set(0, 0, 0.132);
    const pcInterior = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.02), matFloorEdge);
    pcInterior.position.set(0, 0, 0.11);
    const pcGpuBar = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.024, 0.02), matOrangeGlow);
    pcGpuBar.position.set(0, -0.04, 0.122);
    pcGroup.add(pcShell, pcInterior, pcGlass, pcGpuBar);

    const pcFans = [];
    [-0.10, 0.10].forEach((fx) => {
        const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.009, 8, 20), matOrangeGlow);
        fanRing.position.set(fx, 0.10, 0.124);
        const fanBlades = new THREE.Group();
        fanBlades.position.set(fx, 0.10, 0.123);
        for (let b = 0; b < 4; b++) {
            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.018, 0.008), matAluminum);
            blade.rotation.z = (b / 4) * Math.PI;
            fanBlades.add(blade);
        }
        pcGroup.add(fanRing, fanBlades);
        pcFans.push(fanBlades);
    });
    deskGroup.add(pcGroup);

    // --- STUDIO MONITOR SPEAKERS (Facing +X toward Character!) ---
    function createSpeaker(zPos) {
        const sp = new THREE.Group();
        sp.position.set(-0.28, 1.07, zPos);
        sp.rotation.y = Math.PI / 2;
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.28, 0.20), matAnodized);
        cab.castShadow = true;
        const wooferRing = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.009, 10, 20), matBrass);
        wooferRing.position.set(0, -0.04, 0.102);
        const wooferCone = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.022, 0.02, 16), matOrange);
        wooferCone.rotation.x = Math.PI / 2;
        wooferCone.position.set(0, -0.04, 0.095);
        const tweeter = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), matBrass);
        tweeter.position.set(0, 0.068, 0.095);
        sp.add(cab, wooferRing, wooferCone, tweeter);
        deskGroup.add(sp);
    }
    createSpeaker(-0.56);
    createSpeaker(0.68);

    // --- BACKLIT MECHANICAL KEYBOARD + COILED ORANGE CABLE (Facing Character along +X!) ---
    const kbGroup = new THREE.Group();
    kbGroup.position.set(0.22, 0.942, -0.04);
    kbGroup.rotation.y = Math.PI / 2;
    const kbBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.028, 0.245), matAnodized);
    kbBody.castShadow = true;
    const kbGlowMat = new THREE.MeshBasicMaterial({ color: 0xf47621, transparent: true, opacity: 0.7 });
    const kbUnderglow = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.010, 0.265), kbGlowMat);
    kbUnderglow.position.y = -0.01;
    kbGroup.add(kbBody, kbUnderglow);

    const coilCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.18, 0.0, -0.12),
        new THREE.Vector3(-0.18, 0.0, -0.22),
        new THREE.Vector3(0.02, 0.0, -0.23),
        new THREE.Vector3(0.24, 0.0, -0.26)
    ]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 24, 0.011, 8, false), matOrange);
    kbGroup.add(cable);

    const keyCaps = [];
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 11; col++) {
            const isAccent = (row === 0 && col === 0) || (row === 2 && col === 10);
            const km = new THREE.MeshStandardMaterial({
                color: isAccent ? 0xe85d04 : (row === 3 && col > 2 && col < 8 ? 0x2e1e15 : 0x3b271c),
                emissive: 0xe85d04,
                emissiveIntensity: isAccent ? 0.35 : 0.05,
                roughness: 0.42
            });
            const k = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.017, 0.041), km);
            k.position.set(-0.28 + col * 0.056, 0.021, -0.075 + row * 0.05);
            kbGroup.add(k);
            keyCaps.push(k);
        }
    }
    deskGroup.add(kbGroup);

    // Ergonomic Mouse (Character's Right Hand side -> negative Z!)
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(0.22, 0.946, -0.52);
    mouseGroup.rotation.y = Math.PI / 2;
    const mouseBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.052, 8, 12), matAnodized);
    mouseBody.rotation.x = Math.PI / 2;
    mouseBody.scale.set(1, 1, 0.52);
    const mouseWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 10), matOrangeGlow);
    mouseWheel.rotation.z = Math.PI / 2;
    mouseWheel.position.set(0, 0.018, -0.022);
    mouseGroup.add(mouseBody, mouseWheel);
    deskGroup.add(mouseGroup);

    // Articulated Brass Architect Desk Lamp (Back-left corner of desk)
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-0.34, 0.93, -1.24);
    lampGroup.rotation.y = Math.PI / 2;
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.035, 20), matAnodized);
    const lampRod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.45, 10), matBrass);
    lampRod1.position.set(-0.04, 0.22, 0);
    lampRod1.rotation.z = 0.22;
    const lampRod2 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.36, 10), matBrass);
    lampRod2.position.set(0.06, 0.52, 0.08);
    lampRod2.rotation.z = -0.78;
    lampRod2.rotation.x = 0.35;
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.18, 22, 1, false), matCeramic);
    lampShade.position.set(0.22, 0.57, 0.16);
    lampShade.rotation.z = -0.45;
    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff5dd }));
    lampBulb.position.set(0.25, 0.515, 0.16);
    const lampCone = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.56, 24, 1, true),
        new THREE.MeshBasicMaterial({
            color: 0xffb86c,
            transparent: true,
            opacity: 0.06,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide
        })
    );
    lampCone.position.set(0.32, 0.28, 0.16);
    lampCone.rotation.z = -0.26;
    lampGroup.add(lampBase, lampRod1, lampRod2, lampShade, lampBulb, lampCone);
    deskGroup.add(lampGroup);

    // Glossy Orange Ceramic Coffee Mug + Rising Steam (Character's Left Side)
    const mugGroup = new THREE.Group();
    mugGroup.position.set(0.26, 0.935, 0.58);
    const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.012, 20), matDesk);
    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.066, 0.16, 24), matCeramic);
    mugBody.position.y = 0.088;
    mugBody.castShadow = true;
    const mugCoffee = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.014, 18), matHair);
    mugCoffee.position.y = 0.162;
    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.012, 10, 18, Math.PI), matCeramic);
    mugHandle.rotation.z = -Math.PI / 2;
    mugHandle.position.set(0.070, 0.088, 0);
    mugGroup.add(coaster, mugBody, mugCoffee, mugHandle);

    const steamPuffs = [];
    for (let i = 0; i < 5; i++) {
        const puff = new THREE.Mesh(
            new THREE.SphereGeometry(0.022 + i * 0.005, 10, 10),
            new THREE.MeshBasicMaterial({ color: 0xfff8f0, transparent: true, opacity: 0.26, depthWrite: false })
        );
        puff.userData = { offset: i * 0.2 };
        mugGroup.add(puff);
        steamPuffs.push(puff);
    }
    deskGroup.add(mugGroup);

    // ========================================================
    // 3. ERGONOMIC ROLLING CHAIR + CUTE NORMAL 3D CARTOON CODER
    //    Positioned cleanly at x = -0.22, z = 0.20 (facing -X into his PC!)
    // ========================================================
    const chairAvatarPivot = new THREE.Group();
    chairAvatarPivot.position.set(-0.22, 0, 0.20);
    world.add(chairAvatarPivot);

    // 5-Spoke Rolling Aluminum Base
    const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.42, 16), matAluminum);
    chairStem.position.y = 0.24;
    chairAvatarPivot.add(chairStem);
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.04), matAnodized);
        spoke.position.set(Math.cos(a) * 0.18, 0.06, Math.sin(a) * 0.18);
        spoke.rotation.y = -a;
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 12), matFloorEdge);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(Math.cos(a) * 0.34, 0.032, Math.sin(a) * 0.34);
        chairAvatarPivot.add(spoke, wheel);
    }

    // Swivel Group (Local +Z = direction character faces!)
    // -Math.PI/2 faces -X (directly at the PC & keyboard!); +0.55 faces front-right (directly at the viewer!)
    const swivelGroup = new THREE.Group();
    swivelGroup.position.y = 0.46;
    swivelGroup.rotation.y = 0.55;
    chairAvatarPivot.add(swivelGroup);

    // Cushioned Ergonomic Chair
    const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 0.62), matLeather);
    seatCushion.position.set(0, 0.05, 0.02);
    seatCushion.castShadow = true;
    const backCushion = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 0.10), matLeather);
    backCushion.position.set(0, 0.52, -0.28);
    backCushion.rotation.x = -0.08;
    backCushion.castShadow = true;
    const lumbar = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 8, 12), matOrange);
    lumbar.rotation.z = Math.PI / 2;
    lumbar.position.set(0, 0.30, -0.21);
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.17, 0.085), matOrange);
    headrest.position.set(0, 0.99, -0.32);
    swivelGroup.add(seatCushion, backCushion, lumbar, headrest);

    [-0.36, 0.36].forEach((ax) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.26, 0.048), matAnodized);
        post.position.set(ax, 0.18, 0.02);
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.036, 0.36), matLeather);
        pad.position.set(ax, 0.32, 0.06);
        swivelGroup.add(post, pad);
    });

    // Seated Lower Body (Dark Jeans & Warm White/Orange Sneakers)
    [-0.14, 0.14].forEach((lx) => {
        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.102, 0.33, 10, 14), matJeans);
        thigh.rotation.x = Math.PI / 2;
        thigh.position.set(lx, 0.16, 0.22);
        const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.32, 10, 14), matJeans);
        shin.position.set(lx, -0.08, 0.39);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), matCream);
        shoe.position.set(lx, -0.32, 0.44);
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.025, 0.245), matOrange);
        sole.position.set(lx, -0.34, 0.44);
        swivelGroup.add(thigh, shin, shoe, sole);
    });

    // --- UPPER BODY PIVOT ---
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.20, -0.02);
    swivelGroup.add(torsoPivot);

    // Cozy Burnt-Orange & Espresso Developer Hoodie
    const torsoProfile = [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.26, 0.02),
        new THREE.Vector2(0.28, 0.20),
        new THREE.Vector2(0.32, 0.48),
        new THREE.Vector2(0.28, 0.64),
        new THREE.Vector2(0.15, 0.68),
        new THREE.Vector2(0.01, 0.68)
    ];
    const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 28), matHoodie);
    torsoMesh.scale.set(1.06, 1.0, 0.78);
    torsoMesh.castShadow = true;
    torsoPivot.add(torsoMesh);

    const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.46, 12, 18), matHoodie);
    shoulders.rotation.z = Math.PI / 2;
    shoulders.position.set(0, 0.59, 0);
    shoulders.castShadow = true;
    torsoPivot.add(shoulders);

    // White Hoodie Collar & Drawstrings
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 10, 24), matCream);
    collar.rotation.x = Math.PI / 2 + 0.16;
    collar.position.set(0, 0.68, 0.02);
    torsoPivot.add(collar);

    [-0.075, 0.075].forEach((dx) => {
        const string = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.20, 8), matCream);
        string.position.set(dx, 0.54, 0.245);
        string.rotation.x = -0.08;
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.024, 8), matAnodized);
        tip.position.set(dx, 0.435, 0.255);
        torsoPivot.add(string, tip);
    });

    // Matte Espresso Studio Headphones Around Neck
    const hpGroup = new THREE.Group();
    hpGroup.position.set(0, 0.72, 0.02);
    const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 10, 26, Math.PI * 1.42), matAnodized);
    hpBand.rotation.x = Math.PI / 2 + 0.26;
    hpBand.rotation.z = -Math.PI * 0.21;
    const cupGeo = new THREE.CylinderGeometry(0.064, 0.064, 0.044, 20);
    const cupL = new THREE.Mesh(cupGeo, matAnodized);
    cupL.rotation.z = Math.PI / 2;
    cupL.position.set(-0.168, -0.02, 0.12);
    const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.010, 8, 20), matCream);
    ringL.rotation.y = Math.PI / 2;
    ringL.position.set(-0.192, -0.02, 0.12);
    const cupR = cupL.clone();
    cupR.position.x = 0.168;
    const ringR = ringL.clone();
    ringR.position.x = 0.192;
    hpGroup.add(hpBand, cupL, ringL, cupR, ringR);
    torsoPivot.add(hpGroup);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.11, 0.18, 18), matSkin);
    neck.position.set(0, 0.76, 0.01);
    torsoPivot.add(neck);

    // --- CUTE NORMAL 3D CARTOON CODER HEAD (Clean, Friendly, Glasses + Swept Hair!) ---
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.07, 0.02);
    torsoPivot.add(headPivot);

    // Smooth rounded cartoon head
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 36, 36), matSkin);
    headMesh.scale.set(0.95, 1.02, 0.96);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    headPivot.add(headMesh);

    // Cute rounded cartoon ears
    const earGeo = new THREE.SphereGeometry(0.068, 14, 14);
    const earL = new THREE.Mesh(earGeo, matSkin);
    earL.position.set(-0.295, -0.01, -0.01);
    earL.scale.set(0.52, 1.05, 0.72);
    const earR = earL.clone();
    earR.position.x = 0.295;
    headPivot.add(earL, earR);

    // Stylish Swept 3D Cartoon Hair
    headPivot.add(buildCartoonHairGroup(THREE, matHair));

    // Cute Expressive Glossy Cartoon Eyes + Blinking Eyelids
    function createCartoonEye(xPos) {
        const g = new THREE.Group();
        g.position.set(xPos, 0.022, 0.285);

        const pupilGroup = new THREE.Group();
        const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 18), matEyeDark);
        eyeBall.scale.set(0.95, 1.08, 0.65);
        const catch1 = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), matWhiteGloss);
        catch1.position.set(0.015, 0.017, 0.026);
        const catch2 = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), matWhiteGloss);
        catch2.position.set(-0.012, -0.014, 0.027);
        pupilGroup.add(eyeBall, catch1, catch2);
        g.add(pupilGroup);

        const lid = new THREE.Mesh(
            new THREE.SphereGeometry(0.050, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
            matSkin
        );
        lid.scale.set(1.02, 1.12, 0.72);
        lid.rotation.x = -Math.PI * 0.62;
        g.add(lid);

        headPivot.add(g);
        return { g, pupilGroup, lid };
    }

    const eyeL = createCartoonEye(-0.105);
    const eyeR = createCartoonEye(0.105);

    // Stylish Minimalist Round Developer Glasses (Dark Bronze Rim + Subtle Lens Glint)
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.022, 0.312);
    const rimGeo = new THREE.TorusGeometry(0.076, 0.009, 10, 28);
    const rimL = new THREE.Mesh(rimGeo, matAnodized);
    rimL.position.x = -0.105;
    const rimR = new THREE.Mesh(rimGeo, matAnodized);
    rimR.position.x = 0.105;
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.062, 8), matAnodized);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.y = 0.01;
    // Subtle translucent lens glass
    const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xfff8ee, roughness: 0.05, transparent: true, opacity: 0.16, clearcoat: 1.0 });
    const lensL = new THREE.Mesh(new THREE.CircleGeometry(0.072, 24), lensMat);
    lensL.position.set(-0.105, 0, 0.002);
    const lensR = lensL.clone();
    lensR.position.x = 0.105;
    // Temple arms going cleanly back to ears
    [-0.18, 0.18].forEach((tx) => {
        const temple = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.28), matAnodized);
        temple.position.set(tx, 0.01, -0.14);
        glassesGroup.add(temple);
    });
    glassesGroup.add(rimL, rimR, bridge, lensL, lensR);
    headPivot.add(glassesGroup);

    // Friendly Curved Cartoon Eyebrows
    const browGeo = new THREE.CapsuleGeometry(0.013, 0.068, 6, 10);
    const browL = new THREE.Mesh(browGeo, matHair);
    browL.position.set(-0.105, 0.118, 0.295);
    browL.rotation.z = Math.PI / 2 - 0.08;
    const browR = new THREE.Mesh(browGeo, matHair);
    browR.position.set(0.105, 0.118, 0.295);
    browR.rotation.z = Math.PI / 2 + 0.08;
    headPivot.add(browL, browR);

    // Cute Small Rounded Cartoon Nose & Warm Cheek Blush
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 14), matSkin);
    nose.position.set(0, -0.042, 0.312);
    nose.scale.set(0.92, 0.82, 0.95);
    headPivot.add(nose);

    const blushL = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), matBlush);
    blushL.position.set(-0.185, -0.05, 0.26);
    blushL.scale.set(1.25, 0.65, 0.3);
    const blushR = blushL.clone();
    blushR.position.x = 0.185;
    headPivot.add(blushL, blushR);

    // Clean Cheerful Cartoon Smile (Zero Mustache / Zero Stubble!)
    const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.064, 0.011, 10, 24, Math.PI * 0.68),
        new THREE.MeshStandardMaterial({ color: 0x7b3322, roughness: 0.42 })
    );
    smile.position.set(0, -0.106, 0.288);
    smile.scale.set(1.08, 0.82, 1.0);
    smile.rotation.z = Math.PI + Math.PI * 0.16;
    headPivot.add(smile);

    // --- ARTICULATED ARMS, WRISTS & DYNAMIC 5-FINGER HANDS ---
    function createCartoonArm(side) {
        const shoulder = new THREE.Group();
        shoulder.position.set(side * 0.33, 0.56, 0.02);

        const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.086, 0.25, 10, 14), matHoodie);
        upper.position.set(0, -0.145, 0);
        upper.castShadow = true;
        shoulder.add(upper);

        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.015, 8, 18), matHoodieDark);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.set(0, -0.275, 0);
        shoulder.add(cuff);

        const elbow = new THREE.Group();
        elbow.position.set(0, -0.305, 0);
        shoulder.add(elbow);

        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.26, 14), matSkin);
        forearm.position.set(0, -0.13, 0);
        forearm.castShadow = true;
        elbow.add(forearm);

        const wrist = new THREE.Group();
        wrist.position.set(0, -0.275, 0);
        elbow.add(wrist);

        const palm = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 14), matSkin);
        palm.scale.set(1.05, 0.92, 0.62);
        palm.position.set(0, -0.036, 0);
        wrist.add(palm);

        const fingersPivot = new THREE.Group();
        fingersPivot.position.set(0, -0.068, 0);
        for (let f = -1.5; f <= 1.5; f++) {
            const len = f === -0.5 || f === 0.5 ? 0.052 : 0.042;
            const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, len, 6, 8), matSkin);
            finger.position.set(f * 0.025, -len * 0.55, 0);
            finger.rotation.z = f * 0.06;
            fingersPivot.add(finger);
        }
        wrist.add(fingersPivot);

        const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.040, 6, 8), matSkin);
        thumb.position.set(-side * 0.062, -0.028, 0.016);
        thumb.rotation.z = side * 0.78;
        wrist.add(thumb);

        torsoPivot.add(shoulder);
        return { shoulder, elbow, wrist, fingersPivot };
    }

    const rightArm = createCartoonArm(-1); // Character's RIGHT arm
    const leftArm = createCartoonArm(1);   // Character's LEFT arm

    // ========================================================
    // 4. VOLUMETRIC 3D AI HOLOGRAM (Rises Above Desk in AI Work Mode!)
    // ========================================================
    const holoGroup = new THREE.Group();
    holoGroup.position.set(-0.92, 1.62, 0.22);
    const holoBeam = new THREE.Mesh(
        new THREE.ConeGeometry(0.30, 0.56, 24, 1, true),
        new THREE.MeshBasicMaterial({
            color: 0xf47621,
            transparent: true,
            opacity: 0.14,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide
        })
    );
    holoBeam.position.y = -0.32;
    holoBeam.rotation.x = Math.PI;
    const holoCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.20, 1),
        new THREE.MeshBasicMaterial({ color: 0xff9442, wireframe: true, transparent: true, opacity: 0.82 })
    );
    const holoInner = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), matOrangeGlow);
    const holoRing1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.30, 0.010, 10, 48),
        new THREE.MeshBasicMaterial({ color: 0xfff0dc, transparent: true, opacity: 0.74 })
    );
    holoRing1.rotation.x = Math.PI * 0.36;
    const holoRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.008, 10, 48),
        new THREE.MeshBasicMaterial({ color: 0xf47621, transparent: true, opacity: 0.52 })
    );
    holoRing2.rotation.x = -Math.PI * 0.32;
    holoGroup.add(holoBeam, holoCore, holoInner, holoRing1, holoRing2);
    holoGroup.scale.setScalar(0.001);
    world.add(holoGroup);

    // Subtle Warm Sunlight Dust Motes
    const moteCount = 46;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
        motePos[i * 3] = -1.7 + Math.random() * 3.4;
        motePos[i * 3 + 1] = 0.25 + Math.random() * 2.2;
        motePos[i * 3 + 2] = -1.5 + Math.random() * 3.0;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const dustMotes = new THREE.Points(
        moteGeo,
        new THREE.PointsMaterial({ color: 0xffcf94, size: 0.028, transparent: true, opacity: 0.45 })
    );
    world.add(dustMotes);

    // ========================================================
    // 5. ISOMETRIC CAMERA PRESETS & FLUID ANIMATION LOOP
    // ========================================================
    let aspectRatio = 1;
    function resize() {
        const w = shell.clientWidth || 520;
        const h = shell.clientHeight || 520;
        aspectRatio = w / h;
        renderer.setSize(w, h, false);
        camera.aspect = aspectRatio;
        camera.fov = aspectRatio < 0.95 ? 39 : 31;
        camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    let mode = 'greeting';
    let celebrate = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let userOrbitY = 0;
    let userOrbitX = 0;
    let curOrbitY = 0;
    let curOrbitX = 0;
    let curCamX = 3.55;
    let curCamY = 2.25;
    let curCamZ = 3.85;
    let lookX = 0;
    let lookY = 0;

    // Front-Right Isometric Studio Views (Left Wall Desk + Back Sunset Window BOTH visible, PC facing character!)
    const CAMERA_PRESETS = {
        greeting: { camX: 3.35, camY: 2.18, camZ: 3.75 },
        coding:   { camX: 3.65, camY: 2.38, camZ: 3.55 },
        working:  { camX: 3.95, camY: 2.55, camZ: 4.15 }
    };

    shell.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
        const rect = shell.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
            lookX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45;
            lookY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.22;
        }
        if (!isDragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        userOrbitY = Math.max(-0.9, Math.min(0.9, userOrbitY + dx * 0.008));
        userOrbitX = Math.max(-0.2, Math.min(0.28, userOrbitX + dy * 0.005));
        lastX = e.clientX;
        lastY = e.clientY;
    });

    window.addEventListener('pointerup', () => { isDragging = false; });

    function lerp(a, b, f) { return a + (b - a) * f; }

    let nextBlink = 2.0;
    let lastScreenDraw = 0;
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        const codingCycle = t % 4.6;
        const isTypingBurst = codingCycle < 3.4;

        if (t - lastScreenDraw > 0.085) {
            codeDisplay.draw(t, mode, isTypingBurst);
            dashDisplay.draw(t);
            lastScreenDraw = t;
        }

        // Spin PC tower cooling fans continuously!
        pcFans.forEach((fan, idx) => {
            fan.rotation.z = t * (idx === 0 ? 7.5 : -7.5);
        });

        // Smooth Isometric Camera Glide
        const preset = CAMERA_PRESETS[mode] || CAMERA_PRESETS.greeting;
        const mobileScale = aspectRatio < 0.95 ? 1.12 : 1.0;
        const idleSway = isDragging ? 0 : Math.sin(t * 0.35) * 0.04;

        curOrbitY = lerp(curOrbitY, userOrbitY + idleSway, 0.06);
        curOrbitX = lerp(curOrbitX, userOrbitX, 0.06);
        curCamX = lerp(curCamX, preset.camX * mobileScale, 0.055);
        curCamY = lerp(curCamY, preset.camY * mobileScale, 0.055);
        curCamZ = lerp(curCamZ, preset.camZ * mobileScale, 0.055);

        world.rotation.y = curOrbitY;
        world.rotation.x = curOrbitX;
        camera.position.set(curCamX, curCamY, curCamZ);
        camera.lookAt(-0.45, 0.14, 0.05);

        if (celebrate > 0.005) celebrate *= 0.94;
        else celebrate = 0;

        // Natural cartoon blink
        let blink = 0;
        if (t > nextBlink) {
            const bt = t - nextBlink;
            if (bt < 0.14) blink = Math.sin((bt / 0.14) * Math.PI);
            else nextBlink = t + 2.4 + Math.random() * 2.8;
        }
        const lidAngle = -Math.PI * 0.62 + blink * 1.08;
        eyeL.lid.rotation.x = lidAngle;
        eyeR.lid.rotation.x = lidAngle;

        // === ANIMATION STATE MACHINE ===
        // swivelGroup.rotation.y = -Math.PI/2 (-1.57) -> Facing -X directly into his PC desk & monitors!
        // swivelGroup.rotation.y = +0.72 -> Swiveled toward the front-right camera greeting YOU!
        let tSwivelY = -Math.PI / 2;
        let tTorsoX = 0;
        let tTorsoZ = 0;
        let tHeadX = 0;
        let tHeadY = 0;
        let tHeadZ = 0;
        let tPupilX = 0;
        let tPupilY = 0;
        let tBrowY = 0.118;
        let tSmileScale = 1.0;

        let rShX = -0.82, rShZ = -0.10, rElX = -0.92, rElZ = 0.14, rWrZ = 0, rFingX = 0.35;
        let lShX = -0.82, lShZ = 0.10, lElX = -0.92, lElZ = -0.14, lWrZ = 0, lFingX = 0.35;

        if (celebrate > 0.15) {
            // Swivel toward viewer and celebrate with both hands up!
            tSwivelY = 0.68;
            tTorsoX = -0.06;
            tHeadX = -0.10;
            tHeadZ = Math.sin(t * 11) * 0.09;
            tBrowY = 0.132;
            tSmileScale = 1.32;
            rShX = -0.32; rShZ = -2.28 - Math.sin(t * 11) * 0.12; rElX = -0.25; rElZ = -0.32; rFingX = 0.04;
            lShX = -0.32; lShZ = 2.28 + Math.sin(t * 11) * 0.12; lElX = -0.25; lElZ = 0.32; lFingX = 0.04;
        } else if (mode === 'greeting') {
            // Swivel chair smoothly toward YOU (+0.68 rad), smile, and wave hello while PC glows right beside him!
            tSwivelY = 0.68;
            tTorsoX = -0.02 + Math.sin(t * 2.2) * 0.018;
            tTorsoZ = 0.03;
            tHeadX = -0.04 + lookY * 0.32;
            tHeadY = 0.04 + lookX * 0.45;
            tHeadZ = Math.sin(t * 2.4) * 0.055;
            tPupilX = lookX * 0.014;
            tPupilY = -lookY * 0.012;
            tBrowY = 0.128;
            tSmileScale = 1.22;

            // Right hand rests casually on chair/lap, Left arm (on the open room side!) waves enthusiastically!
            rShX = -0.52; rShZ = -0.16; rElX = -0.78; rElZ = 0.14; rFingX = 0.25;

            const w1 = Math.sin(t * 5.8);
            const w2 = Math.sin(t * 5.8 - 0.55);
            const w3 = Math.sin(t * 5.8 - 0.95);
            lShX = -0.30;
            lShZ = 2.12 + w1 * 0.09;
            lElX = -0.24;
            lElZ = 0.42 + w2 * 0.34;
            lWrZ = w3 * 0.28;
            lFingX = 0.04;
        } else if (mode === 'coding') {
            // Swivel directly into the PC workstation (-Math.PI / 2 -> facing -X into his monitors & keyboard!)
            tSwivelY = -Math.PI / 2;
            tTorsoX = 0.18 + Math.sin(t * 2.5) * 0.010;

            if (isTypingBurst) {
                const driftR = Math.sin(t * 2.1) * 0.07;
                const driftL = Math.cos(t * 1.9) * 0.07;
                const tapR = Math.sin(t * 17.5) * 0.095;
                const tapL = Math.cos(t * 19.2) * 0.095;

                tHeadX = 0.12 + Math.sin(t * 2.8) * 0.025;
                tHeadY = Math.sin(t * 1.2) * 0.08; // Scanning main ultrawide monitor straight ahead!
                tPupilX = Math.sin(t * 1.2) * 0.01;
                tBrowY = 0.112;
                tSmileScale = 0.94;

                rShX = -0.88 + tapR * 0.2; rShZ = -0.06 + driftR; rElX = -0.96 + tapR; rElZ = 0.16; rFingX = 0.55 + tapR * 0.5;
                lShX = -0.88 + tapL * 0.2; lShZ = 0.06 + driftL; lElX = -0.96 + tapL; lElZ = -0.16; lFingX = 0.55 + tapL * 0.5;
            } else {
                // Glance right (-Y) at the Forekeel telemetry laptop & nudge wireless mouse with right hand!
                tHeadX = 0.08;
                tHeadY = -0.38;
                tHeadZ = 0.04;
                tPupilX = -0.012;
                tBrowY = 0.122;
                tSmileScale = 1.05;

                // Right hand moves to the wireless mouse (character's right = -X in local = -Z in world!)
                rShX = -0.86; rShZ = -0.26 + Math.sin(t * 4) * 0.04; rElX = -0.90; rElZ = 0.05; rFingX = 0.48;
                lShX = -0.82; lShZ = 0.12; lElX = -0.92; lElZ = -0.16; lFingX = 0.42;
            }
        } else if (mode === 'working') {
            // Relaxed 3/4 swivel between PC and viewer while orchestrating the 3D AI Hologram!
            tSwivelY = -0.78;
            tTorsoX = -0.05 + Math.sin(t * 1.8) * 0.016;
            tHeadX = -0.04 + Math.sin(t * 1.4) * 0.035;
            tHeadY = -0.25 + Math.sin(t * 0.9) * 0.16;
            tHeadZ = 0.03;
            tBrowY = 0.124;
            tSmileScale = 1.14;

            rShX = -0.82; rShZ = -0.42; rElX = -0.68 + Math.sin(t * 2.8) * 0.10; rElZ = -0.14; rWrZ = Math.sin(t * 2.8) * 0.12; rFingX = 0.14;
            lShX = -0.62; lShZ = 0.18; lElX = -0.82; lElZ = -0.16; lFingX = 0.28;
        }

        // Smooth interpolation of every joint
        swivelGroup.rotation.y = lerp(swivelGroup.rotation.y, tSwivelY, 0.08);
        torsoPivot.rotation.x = lerp(torsoPivot.rotation.x, tTorsoX, 0.09);
        torsoPivot.rotation.z = lerp(torsoPivot.rotation.z, tTorsoZ, 0.09);
        torsoPivot.position.y = 0.20 + Math.sin(t * 2.3) * 0.010 + celebrate * 0.10;

        headPivot.rotation.x = lerp(headPivot.rotation.x, tHeadX, 0.11);
        headPivot.rotation.y = lerp(headPivot.rotation.y, tHeadY, 0.11);
        headPivot.rotation.z = lerp(headPivot.rotation.z, tHeadZ, 0.11);

        eyeL.pupilGroup.position.x = lerp(eyeL.pupilGroup.position.x, tPupilX, 0.14);
        eyeL.pupilGroup.position.y = lerp(eyeL.pupilGroup.position.y, tPupilY, 0.14);
        eyeR.pupilGroup.position.x = lerp(eyeR.pupilGroup.position.x, tPupilX, 0.14);
        eyeR.pupilGroup.position.y = lerp(eyeR.pupilGroup.position.y, tPupilY, 0.14);

        browL.position.y = lerp(browL.position.y, tBrowY, 0.12);
        browR.position.y = lerp(browR.position.y, tBrowY, 0.12);
        const sCur = lerp(smile.scale.z, tSmileScale, 0.12);
        smile.scale.set(sCur * 1.08, sCur * 0.82, sCur);

        rightArm.shoulder.rotation.x = lerp(rightArm.shoulder.rotation.x, rShX, 0.16);
        rightArm.shoulder.rotation.z = lerp(rightArm.shoulder.rotation.z, rShZ, 0.16);
        rightArm.elbow.rotation.x = lerp(rightArm.elbow.rotation.x, rElX, 0.18);
        rightArm.elbow.rotation.z = lerp(rightArm.elbow.rotation.z, rElZ, 0.18);
        rightArm.wrist.rotation.z = lerp(rightArm.wrist.rotation.z, rWrZ, 0.2);
        rightArm.fingersPivot.rotation.x = lerp(rightArm.fingersPivot.rotation.x, rFingX, 0.18);

        leftArm.shoulder.rotation.x = lerp(leftArm.shoulder.rotation.x, lShX, 0.16);
        leftArm.shoulder.rotation.z = lerp(leftArm.shoulder.rotation.z, lShZ, 0.16);
        leftArm.elbow.rotation.x = lerp(leftArm.elbow.rotation.x, lElX, 0.18);
        leftArm.elbow.rotation.z = lerp(leftArm.elbow.rotation.z, lElZ, 0.18);
        leftArm.wrist.rotation.z = lerp(leftArm.wrist.rotation.z, lWrZ, 0.2);
        leftArm.fingersPivot.rotation.x = lerp(leftArm.fingersPivot.rotation.x, lFingX, 0.18);

        // Live backlit keyboard keycap presses synced to typing bursts
        if (mode === 'coding' && isTypingBurst) {
            const activeKey = Math.floor(t * 16) % keyCaps.length;
            keyCaps.forEach((k, idx) => {
                const hit = idx === activeKey || idx === (activeKey + 19) % keyCaps.length;
                k.position.y = hit ? 0.015 : 0.021;
                k.material.emissiveIntensity = hit ? 1.05 : 0.06;
            });
            kbGlowMat.opacity = 0.72 + Math.sin(t * 14) * 0.16;
        } else {
            keyCaps.forEach((k) => { k.position.y = 0.021; });
            kbGlowMat.opacity = 0.42 + Math.sin(t * 2.2) * 0.08;
        }

        // Volumetric Hologram animation
        const targetHolo = (mode === 'working' || celebrate > 0.15) ? 1.0 : 0.001;
        holoGroup.scale.setScalar(lerp(holoGroup.scale.x, targetHolo, 0.08));
        holoGroup.position.y = 1.62 + Math.sin(t * 2.1) * 0.05;
        holoCore.rotation.y = t * 0.85;
        holoCore.rotation.x = t * 0.42;
        holoRing1.rotation.z = -t * 1.05;
        holoRing2.rotation.z = t * 0.78;

        // Secondary motion: leaves sway & coffee mug steam curls upward
        leavesGroup.rotation.z = Math.sin(t * 0.95) * 0.022;
        steamPuffs.forEach((puff) => {
            const p = (t * 0.34 + puff.userData.offset) % 1;
            puff.position.set(Math.sin(p * Math.PI * 2) * 0.026, 0.19 + p * 0.26, Math.cos(p * Math.PI * 2) * 0.02);
            puff.scale.setScalar(0.5 + p * 0.9);
            puff.material.opacity = Math.sin(p * Math.PI) * 0.24;
        });

        lampLight.intensity = 2.6 + Math.sin(t * 2.8) * 0.10;
        dustMotes.position.y = Math.sin(t * 0.48) * 0.05;

        renderer.render(scene, camera);
    }

    animate();

    return {
        setMode(newMode) {
            mode = newMode;
            userOrbitY *= 0.25;
            userOrbitX *= 0.25;
        },
        triggerCelebrate() {
            celebrate = 1.0;
        }
    };
}

/* --- Illustrated Cartoon 2D Canvas Fallback (Runs if WebGL Unavailable) --- */
function bootCartoonFallback(canvas, shell) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let W = 480;
    let H = 460;
    let mode = 'greeting';
    let celebrate = 0;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = shell.clientWidth || 480;
        H = shell.clientHeight || 460;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
        const t = performance.now() / 1000;
        ctx.clearRect(0, 0, W, H);
        celebrate *= 0.93;

        const cx = W * 0.5;
        const cy = H * 0.54;
        const bob = Math.sin(t * 3) * 4 - celebrate * 18;

        // Cozy wall backdrop
        ctx.fillStyle = '#3B261B';
        ctx.fillRect(cx - 170, cy - 135, 340, 210);
        // Desk
        ctx.fillStyle = '#7A4C2E';
        ctx.fillRect(cx - 150, cy + 56, 300, 18);
        ctx.fillStyle = '#E85D04';
        ctx.fillRect(cx - 150, cy + 74, 300, 5);

        // Torso
        ctx.fillStyle = '#231711';
        ctx.beginPath();
        ctx.roundRect(cx - 46, cy - 6 + bob, 92, 68, 24);
        ctx.fill();

        // Head
        ctx.fillStyle = '#E4B292';
        ctx.beginPath();
        ctx.arc(cx, cy - 42 + bob, 36, 0, Math.PI * 2);
        ctx.fill();

        // Short neat high hair
        ctx.fillStyle = '#15100D';
        ctx.beginPath();
        ctx.arc(cx, cy - 55 + bob, 34, Math.PI * 1.05, Math.PI * 1.95);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(cx - 12, cy - 42 + bob, 5.5, 0, Math.PI * 2);
        ctx.arc(cx + 12, cy - 42 + bob, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1A0F0A';
        ctx.beginPath();
        ctx.arc(cx - 12, cy - 42 + bob, 3.2, 0, Math.PI * 2);
        ctx.arc(cx + 12, cy - 42 + bob, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Waving arm cleanly out to right
        if (mode === 'greeting') {
            const waveAngle = Math.sin(t * 6.5) * 0.3;
            ctx.save();
            ctx.translate(cx + 44, cy + 6 + bob);
            ctx.rotate(0.65 + waveAngle);
            ctx.strokeStyle = '#E4B292';
            ctx.lineWidth = 13;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -48);
            ctx.stroke();
            ctx.restore();
        }

        requestAnimationFrame(draw);
    }

    draw();

    return {
        setMode(m) { mode = m; },
        triggerCelebrate() { celebrate = 1.0; }
    };
}
