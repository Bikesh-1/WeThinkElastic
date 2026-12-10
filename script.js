document.addEventListener("DOMContentLoaded", () => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(pointer: coarse)").matches;

  // Never let a failed CDN script leave the full-screen loader covering the page.
  const loader = document.querySelector("#loader");
  const hideLoader = () => {
    if (!loader || loader.dataset.hidden === "true") return;
    loader.dataset.hidden = "true";

    if (gsap) {
      gsap.to(loader, {
        yPercent: -100,
        duration: prefersReducedMotion ? 0 : 0.75,
        ease: "power3.inOut",
        onComplete: () => { loader.style.display = "none"; }
      });
    } else {
      loader.classList.add("loader-hidden");
      window.setTimeout(() => { loader.style.display = "none"; }, 800);
    }
  };

  // CSS/vanilla fallback runs regardless of GSAP availability.
  window.addEventListener("load", () => {
    window.setTimeout(hideLoader, 500);
    if (ScrollTrigger) ScrollTrigger.refresh();
  }, { once: true });
  window.setTimeout(hideLoader, 4500);

  if (!gsap) {
    console.error("GSAP did not load. Loader dismissed; page content remains accessible.");
    return;
  }

  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  if (prefersReducedMotion) {
    gsap.set("#middle p, #page3 #txt-big h1, #page9 #txt9 h1 span", {
      clearProps: "all"
    });
    return;
  }

  // First-screen lettering.
  gsap.from("#middle p", {
    y: 90,
    autoAlpha: 0,
    duration: 0.85,
    stagger: 0.12,
    ease: "power3.out",
    delay: 0.15
  });

  if (ScrollTrigger) {
    // Hero video grows smoothly while its section scrolls into view.
    gsap.fromTo("#page2 video",
      { width: "50%" },
      {
        width: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: "#page2",
          start: "top 75%",
          end: "top 15%",
          scrub: 1,
          invalidateOnRefresh: true
        }
      }
    );

    // Large typography reveal.
    gsap.from("#page3 #txt-big h1", {
      y: 70,
      autoAlpha: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#page3 #txt-big",
        start: "top 78%",
        toggleActions: "play none none reverse"
      }
    });

    // Expertise section: pin only on larger screens and calculate travel from real text width.
    const expertiseTitle = document.querySelector("#page8 #txt1 h1");
    const expertiseSection = document.querySelector("#page8");

    if (expertiseTitle && expertiseSection && !isTouch) {
      const expertiseMotion = gsap.matchMedia();
      expertiseMotion.add("(min-width: 769px)", () => {
        const getTravel = () => Math.max(0, expertiseTitle.scrollWidth - window.innerWidth + 80);

        gsap.to(expertiseTitle, {
          x: () => -getTravel(),
          ease: "none",
          scrollTrigger: {
            trigger: expertiseSection,
            start: "top top",
            end: () => "+=" + Math.max(window.innerHeight, getTravel()),
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true
          }
        });

        gsap.to("#page8 #sticker img", {
          x: (index) => -getTravel() * (0.18 + index * 0.08),
          rotation: (index) => index % 2 ? 12 : -12,
          ease: "none",
          stagger: 0.04,
          scrollTrigger: {
            trigger: expertiseSection,
            start: "top top",
            end: () => "+=" + Math.max(window.innerHeight, getTravel()),
            scrub: 1,
            invalidateOnRefresh: true
          }
        });
      });
    } else if (expertiseTitle) {
      gsap.from(expertiseTitle, {
        x: 80,
        autoAlpha: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: expertiseSection,
          start: "top 80%",
          toggleActions: "play none none reverse"
        }
      });
    }

    // Expertise columns reveal in sequence.
    gsap.from("#page8_1 #txt-all > div", {
      y: 45,
      autoAlpha: 0,
      duration: 0.7,
      stagger: 0.16,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#page8_1",
        start: "top 75%",
        toggleActions: "play none none reverse"
      }
    });

    // Contact headline reveal.
    gsap.from("#page9 #txt9 h1 span", {
      y: 45,
      autoAlpha: 0,
      duration: 0.75,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#page9 #txt9 h1",
        start: "top 78%",
        toggleActions: "play none none reverse"
      }
    });

    // Recalculate positions after images/video dimensions settle.
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
    document.querySelectorAll("img, video").forEach((media) => {
      if (media.tagName === "IMG" && !media.complete) {
        media.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
      }
      if (media.tagName === "VIDEO") {
        media.addEventListener("loadedmetadata", () => ScrollTrigger.refresh(), { once: true });
      }
    });
  }

  // Project-card cursor followers. No cursor follower on touch devices.
  if (!isTouch) {
    const cards = [
      ["#page4 #left-video", "#page4 #left-video > #arrow"],
      ["#page4 #right-video #image", "#page4 #right-video #image > #arrow"],
      ["#page5 #left-image", "#page5 #left-image > #arrow"],
      ["#page5 #right-image", "#page5 #right-image #arrow"],
      ["#page6 #center-img", "#page6 #center-img > #arrow"]
    ];

    cards.forEach(([cardSelector, arrowSelector]) => {
      const card = document.querySelector(cardSelector);
      const arrow = document.querySelector(arrowSelector);
      if (!card || !arrow) return;

      gsap.set(arrow, { autoAlpha: 0, xPercent: -50, yPercent: -50 });

      card.addEventListener("pointerenter", () => {
        card.classList.add("scaled");
        gsap.to(arrow, { autoAlpha: 1, duration: 0.2, overwrite: true });
      });

      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        gsap.to(arrow, {
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top,
          duration: 0.18,
          ease: "power2.out",
          overwrite: "auto"
        });
      });

      card.addEventListener("pointerleave", () => {
        card.classList.remove("scaled");
        gsap.to(arrow, { autoAlpha: 0, duration: 0.2, overwrite: true });
      });
    }
  }
});
