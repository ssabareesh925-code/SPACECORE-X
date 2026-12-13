
/* =========================================================
   SPACECORE X — MASTER INTERACTION ENGINE
   COSMIC ANIMATION & INTERFACE CONTROLLER
   OCTANE DEMONS | 2026
========================================================= */

"use strict";

/* ---------------------------------------------------------
   1. DOM UTILITIES
--------------------------------------------------------- */

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];


/* ---------------------------------------------------------
   2. MOBILE NAVIGATION
--------------------------------------------------------- */

function initializeNavigation() {
    const menuButton = $("#menuBtn");
    const navigation = $("#navLinks");

    if (!menuButton || !navigation) return;

    function closeMenu() {
        navigation.classList.remove("active", "open");
        menuButton.setAttribute("aria-expanded", "false");
    }

    menuButton.setAttribute("aria-expanded", "false");

    menuButton.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("active");

        // Supports pages using the alternative "open" class.
        navigation.classList.toggle("open", isOpen);

        menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    $$("a", navigation).forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", event => {
        if (
            navigation.classList.contains("active") &&
            !navigation.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {
            closeMenu();
        }
    });
}


/* ---------------------------------------------------------
   3. SCROLL-AWARE HEADER
--------------------------------------------------------- */

function initializeHeader() {
    const header = $("header");

    if (!header) return;

    let ticking = false;

    function updateHeader() {
        header.classList.toggle(
            "scrolled",
            window.scrollY > 35
        );

        ticking = false;
    }

    window.addEventListener("scroll", () => {
        if (!ticking) {
            requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }, { passive: true });

    updateHeader();
}


/* ---------------------------------------------------------
   4. REVEAL ANIMATIONS
--------------------------------------------------------- */

function initializeReveal() {
    const elements = $$(".reveal");

    if (!elements.length) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        reducedMotion ||
        !("IntersectionObserver" in window)
    ) {
        elements.forEach(element => {
            element.classList.add("visible");
        });

        return;
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
    });

    elements.forEach(element => observer.observe(element));
}


/* ---------------------------------------------------------
   5. CINEMATIC STARFIELD ENGINE
--------------------------------------------------------- */

function initializeStarfield() {
    const canvas = $("#stars") || $("#universe");

    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const isSmallDevice = window.matchMedia(
        "(max-width: 600px)"
    ).matches;

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.5
    );

    let width = 0;
    let height = 0;
    let stars = [];
    let animationFrame = null;

    const starCount = Math.min(
        isSmallDevice ? 85 : 190,
        Math.floor(
            window.innerWidth *
            window.innerHeight / 6500
        )
    );

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        stars = Array.from(
            { length: starCount },
            () => ({
                x: Math.random() * width,
                y: Math.random() * height,

                radius: Math.random() * 1.25 + .2,

                opacity: Math.random() * .65 + .2,

                speed: Math.random() * .12 + .025,

                phase: Math.random() * Math.PI * 2,

                twinkle: Math.random() * .018 + .004
            })
        );

        drawStatic();
    }

    function drawStatic() {
        ctx.clearRect(0, 0, width, height);

        stars.forEach(star => {
            ctx.beginPath();

            ctx.arc(
                star.x,
                star.y,
                star.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(180,215,255,${star.opacity})`;

            ctx.fill();
        });
    }

    function animate(time) {
        ctx.clearRect(0, 0, width, height);

        stars.forEach(star => {
            const pulse =
                .65 +
                .35 * Math.sin(
                    time * star.twinkle + star.phase
                );

            star.y += star.speed;

            if (star.y > height + 3) {
                star.y = -3;
                star.x = Math.random() * width;
            }

            ctx.beginPath();

            ctx.arc(
                star.x,
                star.y,
                star.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(180,220,255,${star.opacity * pulse})`;

            ctx.fill();
        });

        animationFrame = requestAnimationFrame(animate);
    }

    resizeCanvas();

    if (!reducedMotion) {
        animationFrame = requestAnimationFrame(animate);
    }

    let resizeTimeout;

    window.addEventListener("resize", () => {
        clearTimeout(resizeTimeout);

        resizeTimeout = setTimeout(() => {
            resizeCanvas();
        }, 120);
    });

    // Pause the animation when the browser tab is hidden.
    document.addEventListener("visibilitychange", () => {
        if (reducedMotion) return;

        if (document.hidden) {
            cancelAnimationFrame(animationFrame);
        } else {
            cancelAnimationFrame(animationFrame);
            animationFrame = requestAnimationFrame(animate);
        }
    });
}


/* ---------------------------------------------------------
   6. ACTIVE SECTION NAVIGATION
--------------------------------------------------------- */

function initializeActiveNavigation() {
    const links = $$(
        '.nav-links a[href^="#"]'
    );

    if (!links.length ||
        !("IntersectionObserver" in window)) return;

    const sections = links
        .map(link => $(link.getAttribute("href")))
        .filter(Boolean);

    if (!sections.length) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            links.forEach(link => {
                const active =
                    link.getAttribute("href") ===
                    "#" + entry.target.id;

                link.classList.toggle("active", active);
            });
        });
    }, {
        rootMargin: "-25% 0px -60% 0px"
    });

    sections.forEach(section => observer.observe(section));
}


/* ---------------------------------------------------------
   7. SMOOTH ANCHOR NAVIGATION
--------------------------------------------------------- */

function initializeSmoothNavigation() {
    $$('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const href = link.getAttribute("href");

            if (!href || href === "#") return;

            const target = $(href);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? "instant" : "smooth",
                block: "start"
            });

            if (history.replaceState) {
                history.replaceState(null, "", href);
            }
        });
    });
}


/* ---------------------------------------------------------
   8. CARD TILT EFFECT
--------------------------------------------------------- */

function initializeCardEffects() {
    const cards = $$(".explore-card, .unit-card");

    const isTouchDevice = window.matchMedia(
        "(hover: none)"
    ).matches;

    if (isTouchDevice) return;

    cards.forEach(card => {
        card.addEventListener("mousemove", event => {
            const rect = card.getBoundingClientRect();

            const x =
                (event.clientX - rect.left) / rect.width;

            const y =
                (event.clientY - rect.top) / rect.height;

            const rotateY = (x - .5) * 3;
            const rotateX = (.5 - y) * 3;

            card.style.transform =
                `translateY(-5px) perspective(900px) ` +
                `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "";
        });
    });
}


/* ---------------------------------------------------------
   9. PAGE INITIALIZATION
--------------------------------------------------------- */

function initializeSpacecore() {
    initializeNavigation();
    initializeHeader();
    initializeReveal();
    initializeStarfield();
    initializeActiveNavigation();
    initializeSmoothNavigation();
    initializeCardEffects();

    console.log(
        "%cSPACECORE X",
        "color:#66e4ff;font-size:22px;font-weight:bold;"
    );

    console.log(
        "%cCOSMIC SYSTEM ONLINE",
        "color:#9874ff;font-size:11px;letter-spacing:3px;"
    );
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeSpacecore,
        { once: true }
    );
} else {
    initializeSpacecore();
}
