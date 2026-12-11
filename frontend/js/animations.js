document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !window.gsap) {
    document.querySelectorAll(".reveal").forEach(el => { el.style.opacity = 1; el.style.transform = "none"; });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".hero-reveal", {
    y: 28, opacity: 0, duration: 0.85, stagger: 0.13,
    ease: "power3.out", delay: 0.12
  });

  gsap.from(".hero-image-main", {
    scale: 0.94, opacity: 0, rotate: 0, duration: 1.1,
    ease: "power3.out", delay: 0.25
  });

  gsap.utils.toArray(".reveal").forEach((element) => {
    gsap.to(element, {
      y: 0, opacity: 1, duration: 0.75, ease: "power2.out",
      scrollTrigger: { trigger: element, start: "top 88%", once: true }
    });
  });

  // Counters intentionally remain at zero until real database-backed analytics are added.
  gsap.utils.toArray(".counter").forEach(counter => {
    ScrollTrigger.create({
      trigger: counter,
      start: "top 90%",
      once: true,
      onEnter: () => gsap.fromTo(counter, { scale: 0.85 }, { scale: 1, duration: 0.5, ease: "back.out(2)" })
    });
  });
});
