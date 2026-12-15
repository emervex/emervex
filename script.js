"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const loader = document.getElementById("pageLoader");
  const progress = document.getElementById("scrollProgress");
  const canvas = document.getElementById("universe");
  const cursorAura = document.getElementById("cursorAura");
  const energyDevice = document.getElementById("energyOrb");
  const clock = document.getElementById("hudClock");

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // PAGE LOADER
  function hideLoader() {
    loader?.classList.add("loaded");
  }

  window.addEventListener("load", () => setTimeout(hideLoader, 450));
  setTimeout(hideLoader, 3000);

  // CLOCK
  function updateClock() {
    if (!clock) return;

    clock.textContent = new Intl.DateTimeFormat("ru-RU", {
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date());
  }

  updateClock();
  setInterval(updateClock, 1000);

  // SCROLL PROGRESS
  let scrollY = window.scrollY;
  let ticking = false;

  function updateScrollEffects() {
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;

    const amount = maxScroll > 0
      ? Math.min(100, Math.max(0, scrollY / maxScroll * 100))
      : 0;

    if (progress) progress.style.width = `${amount}%`;

    // The EV hologram follows the page without spinning.
    if (energyDevice) {
      const travel = maxScroll > 0 ? scrollY / maxScroll : 0;
      const verticalPosition = 15 + travel * 70;

      energyDevice.style.top = `${verticalPosition}%`;
    }

    ticking = false;
  }

  window.addEventListener("scroll", () => {
    scrollY = window.scrollY;

    if (!ticking) {
      requestAnimationFrame(updateScrollEffects);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener("resize", updateScrollEffects);
  updateScrollEffects();

  // REVEAL — EACH ELEMENT ANIMATES ONLY ONCE
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -45px 0px"
    });

    revealItems.forEach((element, index) => {
      element.style.transitionDelay = `${(index % 4) * 70}ms`;
      revealObserver.observe(element);
    });
  } else {
    revealItems.forEach(element => element.classList.add("animate-in"));
  }

  // PARTICLE UNIVERSE
  if (canvas) {
    const ctx = canvas.getContext("2d");

    if (ctx) {
      let width = 0;
      let height = 0;
      let stars = [];
      let comets = [];
      let frame = 0;

      const colors = [
        "167,107,255",
        "232,121,215",
        "85,230,154"
      ];

      function makeStar() {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.4 + .25,
          speed: Math.random() * .28 + .05,
          alpha: Math.random() * .6 + .15,
          phase: Math.random() * Math.PI * 2,
          drift: (Math.random() - .5) * .15,
          color: Math.floor(Math.random() * colors.length)
        };
      }

      function makeComet() {
        return {
          x: Math.random() * width * .8,
          y: Math.random() * height * .6,
          length: Math.random() * 100 + 45,
          speed: Math.random() * 7 + 4,
          opacity: .8,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      }

      function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = width * ratio;
        canvas.height = height * ratio;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        stars = Array.from({
          length: Math.min(140, Math.floor(width / 8))
        }, makeStar);
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);

        stars.forEach(star => {
          star.y -= star.speed;
          star.x += star.drift;
          star.phase += .018;

          if (star.y < -5) {
            star.y = height + 5;
            star.x = Math.random() * width;
          }

          if (star.x < -5) star.x = width + 5;
          if (star.x > width + 5) star.x = -5;

          const alpha = star.alpha *
            (.65 + .35 * Math.sin(star.phase));

          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${colors[star.color]},${alpha})`;
          ctx.fill();
        });

        frame++;

        if (frame % 210 === 0 && comets.length < 2) {
          comets.push(makeComet());
        }

        comets.forEach((comet, index) => {
          const gradient = ctx.createLinearGradient(
            comet.x, comet.y,
            comet.x - comet.length, comet.y - comet.length * .65
          );

          gradient.addColorStop(0, `rgba(${comet.color},0)`);
          gradient.addColorStop(1, `rgba(${comet.color},${comet.opacity})`);

          ctx.beginPath();
          ctx.moveTo(comet.x, comet.y);
          ctx.lineTo(comet.x - comet.length, comet.y - comet.length * .65);
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          comet.x += comet.speed;
          comet.y += comet.speed * .65;
          comet.opacity -= .006;

          if (comet.opacity <= 0 || comet.x > width + 100) {
            comets.splice(index, 1);
          }
        });

        requestAnimationFrame(draw);
      }

      resize();
      window.addEventListener("resize", resize);

      if (!reduceMotion) draw();
    }
  }

  // FLOATING PARTICLES
  if (!reduceMotion) {
    const particleColors = ["purple", "pink", "green"];

    for (let i = 0; i < 15; i++) {
      const particle = document.createElement("span");

      particle.className =
        `floating-particle ${particleColors[i % particleColors.length]}`;

      particle.style.left = `${Math.random() * 100}%`;
      particle.style.setProperty(
        "--duration",
        `${14 + Math.random() * 20}s`
      );
      particle.style.animationDelay = `${Math.random() * -25}s`;
      particle.style.opacity = `${.2 + Math.random() * .5}`;
      particle.style.width = `${3 + Math.random() * 4}px`;
      particle.style.height = particle.style.width;

      document.body.appendChild(particle);
    }
  }

  // CURSOR AURA
  if (
    cursorAura &&
    matchMedia("(pointer:fine)").matches &&
    !reduceMotion
  ) {
    let targetX = innerWidth / 2;
    let targetY = innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    window.addEventListener("pointermove", event => {
      targetX = event.clientX;
      targetY = event.clientY;
    }, { passive: true });

    function moveAura() {
      currentX += (targetX - currentX) * .09;
      currentY += (targetY - currentY) * .09;

      cursorAura.style.left = `${currentX}px`;
      cursorAura.style.top = `${currentY}px`;

      requestAnimationFrame(moveAura);
    }

    moveAura();
  }

  // HERO PARALLAX
  const heroArt = document.querySelector(".hero-art");

  if (
    heroArt &&
    matchMedia("(pointer:fine)").matches &&
    !reduceMotion
  ) {
    window.addEventListener("pointermove", event => {
      const x = (event.clientX / innerWidth - .5) * 12;
      const y = (event.clientY / innerHeight - .5) * 12;

      heroArt.style.transform = `translate3d(${x}px,${y}px,0)`;
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      heroArt.style.transform = "";
    });
  }

  // VIDEOS: MUTED AUTOPLAY + LOOP
  const videos = document.querySelectorAll("video");

  function playVideo(video) {
    video.controls = false;
    video.removeAttribute("controls");
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;

    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("loop", "");
    video.setAttribute("autoplay", "");

    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;

    const attempt = () => {
      if (document.hidden) return;
      video.play().catch(() => {});
    };

    video.addEventListener("canplay", attempt);
    video.addEventListener("loadeddata", attempt);

    video.addEventListener("ended", () => {
      video.currentTime = 0;
      attempt();
    });

    attempt();
  }

  videos.forEach(playVideo);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      videos.forEach(video => {
        if (video.paused) video.play().catch(() => {});
      });
    }
  });

  // SMOOTH ANCHORS
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const selector = link.getAttribute("href");
      if (!selector || selector === "#") return;

      const target = document.querySelector(selector);
      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });
    });
  });

  // BUTTON RIPPLE
  document.querySelectorAll(".button").forEach(button => {
    button.addEventListener("pointerdown", event => {
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement("span");

      ripple.className = "ripple";
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;

      button.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });

  // CARD TILT
  if (matchMedia("(pointer:fine)").matches && !reduceMotion) {
    document.querySelectorAll(".value-card, .person-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;

        card.style.transform =
          `perspective(900px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg) translateY(-5px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // ACTIVE SECTION
  const sections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.body.dataset.activeSection = entry.target.id;
        }
      });
    }, { threshold: .2 });

    sections.forEach(section => sectionObserver.observe(section));
  }

  console.log(
    "%c EMERVEX ",
    "background:#a76bff;color:#fff;padding:12px;font-size:20px;font-weight:900;"
  );

  console.log(
    "%c ONE COMMUNITY. ONE TEAM. ",
    "color:#e879d7;font-size:12px;font-weight:bold;"
  );
});