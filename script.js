// ====================================================================================
// ============================= GLOBAL SCENE VARIABLES ===============================
// ====================================================================================
let scene, camera, renderer, clock;
let particleGeometry, particleMaterial, particleSystem;
let heroSceneObjects = [];
let mouse = { x: 0, y: 0 };
let targetMouse = { x: 0, y: 0 };
let windowHalfX = window.innerWidth / 2;
let windowHalfY = window.innerHeight / 2;

// ====================================================================================
// ============================= THREE.JS SCENE SETUP =================================
// ====================================================================================

function initThreeJS() {
    const heroCanvas = document.getElementById('hero-webgl-canvas');
    const heroSection = document.getElementById('hero');
    const width = window.innerWidth;
    const height = heroSection.offsetHeight;

    // SCENE
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0a0c, 1, 1000);

    // CAMERA
    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 50;

    // RENDERER
    renderer = new THREE.WebGLRenderer({
        canvas: heroCanvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // CLOCK
    clock = new THREE.Clock();

    // AMBIENT LIGHT
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    // DIRECTIONAL LIGHT
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7.5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    scene.add(directionalLight);

    // HERO SCENE OBJECTS
    createHeroObjects();

    // PARTICLES
    createParticles();

    // EVENT LISTENERS
    window.addEventListener('resize', onWindowResize, false);
    document.addEventListener('mousemove', onDocumentMouseMove, false);

    // START ANIMATION LOOP
    animateThreeJS();
}

function createHeroObjects() {
    // GEOMETRIES
    const geometry1 = new THREE.IcosahedronGeometry(15, 1);
    const geometry2 = new THREE.TorusKnotGeometry(12, 3, 100, 16);
    const geometry3 = new THREE.BoxGeometry(20, 20, 20);

    // MATERIALS
    const material1 = new THREE.MeshPhongMaterial({
        color: 0x00e5ff,
        shininess: 100,
        flatShading: true
    });
    const material2 = new THREE.MeshPhongMaterial({
        color: 0xff3c8a,
        shininess: 100,
        flatShading: true
    });
    const material3 = new THREE.MeshPhongMaterial({
        color: 0xff8c00,
        shininess: 100,
        flatShading: true
    });

    // MESHES
    const mesh1 = new THREE.Mesh(geometry1, material1);
    mesh1.position.set(-20, 10, 0);
    mesh1.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    mesh1.castShadow = true;
    mesh1.receiveShadow = false;
    scene.add(mesh1);
    heroSceneObjects.push(mesh1);

    const mesh2 = new THREE.Mesh(geometry2, material2);
    mesh2.position.set(20, -10, 0);
    mesh2.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    mesh2.castShadow = true;
    mesh2.receiveShadow = false;
    scene.add(mesh2);
    heroSceneObjects.push(mesh2);

    const mesh3 = new THREE.Mesh(geometry3, material3);
    mesh3.position.set(0, 0, -10);
    mesh3.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    mesh3.castShadow = true;
    mesh3.receiveShadow = false;
    scene.add(mesh3);
    heroSceneObjects.push(mesh3);
}

function createParticles() {
    particleGeometry = new THREE.BufferGeometry();
    const vertices = [];
    for (let i = 0; i < 2000; i++) {
        const x = (Math.random() - 0.5) * 1000;
        const y = (Math.random() - 0.5) * 1000;
        const z = (Math.random() - 0.5) * 1000;
        vertices.push(x, y, z);
    }
    particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));

    particleMaterial = new THREE.PointsMaterial({
        color: 0x00e5ff,
        size: 0.5,
        transparent: true,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
    });

    particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleSystem);
}

function animateThreeJS() {
    requestAnimationFrame(animateThreeJS);

    const delta = clock.getDelta();
    const time = clock.getElapsedTime();

    // MOUSE MOVEMENT
    camera.position.x += (targetMouse.x - camera.position.x) * 0.05;
    camera.position.y += (-targetMouse.y - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    // OBJECT ROTATION
    heroSceneObjects.forEach((mesh, index) => {
        mesh.rotation.x += delta * (0.2 + index * 0.1);
        mesh.rotation.y += delta * (0.2 + index * 0.1);
    });

    // PARTICLES MOVEMENT
    if (particleSystem) {
        particleSystem.rotation.y += 0.0005;
    }

    renderer.render(scene, camera);
}

function onWindowResize() {
    const heroSection = document.getElementById('hero');
    const newWidth = window.innerWidth;
    const newHeight = heroSection.offsetHeight;

    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(newWidth, newHeight);

    windowHalfX = newWidth / 2;
    windowHalfY = newHeight / 2;
}

function onDocumentMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    targetMouse.x = (event.clientX - windowHalfX) * 0.05;
    targetMouse.y = (event.clientY - windowHalfY) * 0.05;
}

// ====================================================================================
// ============================= GSAP & SCROLLTRIGGGER ANIMATIONS =====================
// ====================================================================================
gsap.registerPlugin(ScrollTrigger);

function initGSAPAnimations() {
    // INITIAL HERO ANIMATION
    const heroContent = document.querySelector('.hero-content');
    gsap.to(heroContent, {
        opacity: 1,
        y: 0,
        duration: 1.5,
        ease: "power3.out",
        onComplete: () => {
            heroContent.classList.add('active');
        }
    });

    // PARALLAX EFFECT FOR SECTIONS
    document.querySelectorAll('.page-section').forEach(section => {
        const speed = section.dataset.scrollSpeed || 1;
        gsap.to(section, {
            y: () => -section.offsetHeight * (1 - speed),
            ease: "none",
            scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
            }
        });
    });

    // FADE-IN AND SLIDE-IN ANIMATIONS FOR CONTENT
    const animateElements = document.querySelectorAll('[data-animate]');
    animateElements.forEach(el => {
        gsap.from(el, {
            opacity: 0,
            y: 50,
            scale: 0.9,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: el,
                start: "top 80%",
                toggleActions: "play none none none"
            }
        });
    });

    // STAGGERED ANIMATIONS FOR GRID ITEMS
    const aboutCards = document.querySelectorAll('.about-card');
    gsap.from(aboutCards, {
        opacity: 0,
        y: 50,
        stagger: 0.2,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.about-grid',
            start: "top 80%",
            toggleActions: "play none none none"
        }
    });

    const serviceCards = document.querySelectorAll('.service-card');
    gsap.from(serviceCards, {
        opacity: 0,
        y: 50,
        stagger: 0.15,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.services-grid',
            start: "top 80%",
            toggleActions: "play none none none"
        }
    });

    const portfolioItems = document.querySelectorAll('.portfolio-item');
    gsap.from(portfolioItems, {
        opacity: 0,
        y: 50,
        stagger: 0.1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.portfolio-grid',
            start: "top 80%",
            toggleActions: "play none none none"
        }
    });

    const achievementCards = document.querySelectorAll('.achievement-card');
    gsap.from(achievementCards, {
        opacity: 0,
        y: 50,
        stagger: 0.2,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.achievements-grid',
            start: "top 80%",
            toggleActions: "play none none none"
        },
        onComplete: () => {
            achievementCards.forEach(card => {
                const numberElement = card.querySelector('.achievement-number');
                const targetNumber = parseInt(numberElement.dataset.count, 10);
                gsap.to(numberElement, {
                    innerText: targetNumber,
                    duration: 2,
                    snap: { innerText: 1 },
                    ease: "power3.out",
                    onUpdate: () => {
                        numberElement.innerText = Math.floor(numberElement.innerText);
                    }
                });
            });
        }
    });

    // OVERLAY LINE ANIMATION
    gsap.to('.overlay-line', {
        opacity: 1,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.page-container',
            start: "top top",
            end: "bottom top",
            scrub: true,
        }
    });

    // HEADER HIDE/SHOW ON SCROLL
    let lastScrollY = window.scrollY;
    window.addEventListener('scroll', () => {
        if (window.scrollY > lastScrollY && window.scrollY > 80) {
            gsap.to('.main-header', { y: -80, duration: 0.3, ease: "power2.in" });
        } else {
            gsap.to('.main-header', { y: 0, duration: 0.3, ease: "power2.out" });
        }
        lastScrollY = window.scrollY;
    });
}

// ====================================================================================
// ============================= GENERAL INTERACTIVITY & UTILITIES ====================
// ====================================================================================

function initEventListeners() {
    const navToggle = document.querySelector('.nav-toggle');
    const mainNav = document.querySelector('.main-nav');
    const navLinks = document.querySelectorAll('.nav-link');

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        mainNav.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                navToggle.classList.remove('active');
                mainNav.classList.remove('active');
            }
        });
    });

    // CONTACT FORM SUBMISSION
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData.entries());
            console.log('Form submitted:', data);

            // SIMULATE API RESPONSE
            setTimeout(() => {
                alert('Thank you for your message! We will get back to you shortly.');
                contactForm.reset();
            }, 1000);
        });
    }

    // FORM INPUT FOCUS ANIMATION
    const formInputs = document.querySelectorAll('.form-input, .form-textarea');
    formInputs.forEach(input => {
        input.addEventListener('focus', () => {
            const label = input.nextElementSibling;
            if (label && label.classList.contains('form-label')) {
                label.style.transform = 'translateY(-25px) scale(0.8)';
            }
        });

        input.addEventListener('blur', () => {
            if (input.value === '') {
                const label = input.nextElementSibling;
                if (label && label.classList.contains('form-label')) {
                    label.style.transform = 'translateY(0) scale(1)';
                }
            }
        });
    });
}

// ====================================================================================
// ============================= MAIN INITIALIZATION ==================================
// ====================================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Ensure all necessary components are available before initializing.
    const heroCanvas = document.getElementById('hero-webgl-canvas');
    if (heroCanvas && typeof THREE !== 'undefined' && typeof gsap !== 'undefined') {
        initThreeJS();
        initGSAPAnimations();
        initEventListeners();
    } else {
        console.error('Required libraries or canvas element not found.');
    }
});
