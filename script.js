document.addEventListener("DOMContentLoaded", () => {
  if (!window.gsap) {
    console.error("GSAP failed to load. Check the GSAP CDN scripts.");
    return;
  }

  const gsap = window.gsap;
  const hasScrollTrigger = Boolean(window.ScrollTrigger);

  if (hasScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  } else {
    console.warn("ScrollTrigger failed to load. Scroll-based animations are disabled.");
  }

  // Intro animation starts immediately; the loader is handled separately below.
  const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
  intro.from("#middle p", {
    y: 100,
    autoAlpha: 0,
    duration: 0.7,
    stagger: 0.12,
    clearProps: "transform"
  });

  if (hasScrollTrigger) {
    // Horizontal expertise marquee.
    gsap.to("#txt1 h1", {
      xPercent: -100,
      ease: "none",
      scrollTrigger: {
        trigger: "#page8",
        start: "top top",
        end: "bottom top",
        scrub: 1,
        invalidateOnRefresh: true
      }
    });

    gsap.to("#sticker img", {
      xPercent: -100,
      ease: "none",
      stagger: 0.08,
      scrollTrigger: {
        trigger: "#page8",
        start: "top top",
        end: "bottom top",
        scrub: 1,
        invalidateOnRefresh: true
      }
    });

    // Expand the hero video as its section enters the viewport.
    gsap.to("#page2 video", {
      width: "100%",
      ease: "none",
      scrollTrigger: {
        trigger: "#page2",
        start: "top 60%",
        end: "top -40%",
        scrub: 2,
        invalidateOnRefresh: true
      }
    });

    gsap.from("#page3 #txt-big h1", {
      y: -50,
      autoAlpha: 0,
      duration: 1,
      stagger: 0.2,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#page3 #txt-big",
        start: "top 80%",
        toggleActions: "play none none reverse"
      }
    });

    gsap.from("#page9 #txt9 h1 span", {
      y: -50,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#page9 #txt9 h1",
        start: "top 75%",
        toggleActions: "play none none reverse"
      }
    });

    // Recalculate trigger positions after media dimensions are known.
    window.addEventListener("load", () => window.ScrollTrigger.refresh(), { once: true });
  }

  // Mouse-follow project arrows. Each pair is scoped to its own project card.
  const hoverCards = [
    ["#page4 #left-video", "#page4 #left-video > #arrow"],
    ["#page4 #right-video #image", "#page4 #right-video #image > #arrow"],
    ["#page5 #left-image", "#page5 #left-image > #arrow"],
    ["#page5 #right-image", "#page5 #right-image #arrow"],
    ["#page6 #center-img", "#page6 #center-img > #arrow"]
  ];

  hoverCards.forEach(([cardSelector, arrowSelector]) => {
    const card = document.querySelector(cardSelector);
    const arrow = document.querySelector(arrowSelector);

    // A missing card should not prevent the rest of the page scripts from running.
    if (!card || !arrow) return;

    const moveArrow = (event) => {
      const bounds = card.getBoundingClientRect();
      gsap.set(arrow, {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top
      });
    };

    card.addEventListener("pointerenter", (event) => {
      arrow.style.display = "flex";
      card.classList.add("scaled");
      moveArrow(event);
    });

    card.addEventListener("pointermove", moveArrow);

    card.addEventListener("pointerleave", () => {
      arrow.style.display = "none";
      card.classList.remove("scaled");
    });
  });

  // Keep the loader visible for its three one-second logo frames, then hide it.
  const loader = document.querySelector("#loader");
  if (loader) {
    const hideLoader = () => {
      gsap.to(loader, {
        yPercent: -100,
        duration: 0.65,
        ease: "power2.inOut",
        onComplete: () => {
          loader.style.display = "none";
        }
      });
    };

    window.setTimeout(hideLoader, 4000);
  }
});
