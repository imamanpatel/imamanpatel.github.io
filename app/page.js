"use client";

import { useEffect, useRef } from "react";
import Hero3D from "./components/Hero3D";

export default function Home() {
  const typedRef = useRef(null);

  useEffect(() => {
    const words = ["React.js", "Next.js", "Astro.js", "Vue.js", "Node.js", "NestJS", "TypeScript"];
    const el = typedRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let wi = 0, ci = 0, deleting = false, timeoutId;

    function tick() {
      const word = words[wi];
      if (!deleting) {
        ci++;
        el.textContent = word.slice(0, ci);
        if (ci === word.length) {
          deleting = true;
          timeoutId = setTimeout(tick, 1100);
          return;
        }
      } else {
        ci--;
        el.textContent = word.slice(0, ci);
        if (ci === 0) {
          deleting = false;
          wi = (wi + 1) % words.length;
        }
      }
      timeoutId = setTimeout(tick, deleting ? 45 : 75);
    }

    if (reduceMotion) {
      el.textContent = words.join(" · ");
    } else {
      tick();
    }

    let io;
    const targets = document.querySelectorAll(".reveal");
    if (!reduceMotion && "IntersectionObserver" in window) {
      targets.forEach((t, i) => {
        t.style.transitionDelay = (i % 6) * 60 + "ms";
      });
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
      );
      targets.forEach((t) => io.observe(t));
    } else {
      targets.forEach((t) => t.classList.add("in-view"));
    }

    // ---- 3D tilt on cards (pointer-driven rotateX / rotateY) ----
    const tiltEls = reduceMotion
      ? []
      : Array.from(document.querySelectorAll("[data-tilt]"));
    const tiltCleanups = [];
    const MAX = 9; // max tilt in degrees

    tiltEls.forEach((elm) => {
      function onEnter() {
        elm.style.transition = "transform 0.12s ease-out";
      }
      function onLeave() {
        elm.style.transition = "transform 0.5s cubic-bezier(.2,.7,.2,1)";
        elm.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0)";
        elm.style.removeProperty("--mx");
        elm.style.removeProperty("--my");
      }
      function onMove(e) {
        const r = elm.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const ry = (px - 0.5) * (MAX * 2);
        const rx = -(py - 0.5) * (MAX * 2);
        elm.style.transform =
          `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`;
        elm.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        elm.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      }
      elm.addEventListener("pointerenter", onEnter);
      elm.addEventListener("pointerleave", onLeave);
      elm.addEventListener("pointermove", onMove);
      tiltCleanups.push(() => {
        elm.removeEventListener("pointerenter", onEnter);
        elm.removeEventListener("pointerleave", onLeave);
        elm.removeEventListener("pointermove", onMove);
      });
    });

    // ---- Cursor spotlight glow that trails the pointer ----
    let glow = null;
    let glowRaf = 0;
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
    let tx = gx, ty = gy;
    function onGlowMove(e) {
      tx = e.clientX;
      ty = e.clientY;
      if (glow) glow.style.opacity = "1";
    }
    function glowTick() {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      if (glow) glow.style.transform = `translate(${gx}px, ${gy}px)`;
      glowRaf = requestAnimationFrame(glowTick);
    }
    const fine = window.matchMedia("(pointer:fine)").matches;
    if (!reduceMotion && fine) {
      glow = document.createElement("div");
      glow.className = "cursor-glow";
      glow.style.opacity = "0";
      document.body.appendChild(glow);
      window.addEventListener("pointermove", onGlowMove);
      glowTick();
    }

    // ---- Chip click ripple ----
    function onChipClick(e) {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      chip.classList.remove("pulse");
      // force reflow to restart animation
      void chip.offsetWidth;
      chip.classList.add("pulse");
    }
    document.addEventListener("click", onChipClick);

    return () => {
      clearTimeout(timeoutId);
      if (io) io.disconnect();
      tiltCleanups.forEach((fn) => fn());
      cancelAnimationFrame(glowRaf);
      window.removeEventListener("pointermove", onGlowMove);
      document.removeEventListener("click", onChipClick);
      if (glow && glow.parentNode) glow.parentNode.removeChild(glow);
    };
  }, []);

  return (
    <>
<nav>
  <div className="wrap">
    <div className="logo">Aman Patel</div>
    <div className="navlinks">
      <a href="#stack">Stack</a>
      <a href="#log">Log</a>
      <a href="#education">Education</a>
      <a href="#contact">Contact</a>
    </div>
  </div>
</nav>

<div className="wrap">

  <header className="hero">
    <Hero3D />
    <div className="status-line"><span className="dot"></span> currently building at Opalina Technologies</div>
    <h1>Aman Patel</h1>
    <div className="role">Software Engineer — Full-Stack</div>
    <div className="terminal">
      <span className="prompt">&gt;</span> <span ref={typedRef}></span><span className="cursor"></span>
    </div>
    <p className="lede">
      3+ years designing and shipping full-stack systems — from a government platform migration
      serving millions to internal CMS tooling built from zero. Comfortable moving across
      <strong> React, Astro, Vue, and Node</strong>, and equally comfortable owning the gap analysis
      and tooling that gets a migration to go-live safely.
    </p>
    <div className="hero-links">
      <a className="primary" href="mailto:amanpatel0108@gmail.com">Email me</a>
      <a className="resume-btn" href="/Aman_Patel_Resume.pdf" download>
        <span className="dl-icon" aria-hidden="true">↓</span> Résumé
      </a>
      <a href="https://linkedin.com/in/amanpatelap" target="_blank" rel="noopener">LinkedIn</a>
      <a href="tel:+917522801567">+91 75228 01567</a>
    </div>
  </header>

  <section id="stack">
    <div className="sec-head">
      <span className="tag">01</span>
      <h2>Stack</h2>
    </div>
    <div className="modules">
      <div className="module reveal" data-tilt>
        <h3>Frontend</h3>
        <div className="chips">
          <span className="chip">React.js</span><span className="chip">Next.js</span>
          <span className="chip">Astro.js</span><span className="chip">Vue.js</span>
          <span className="chip">Redux</span><span className="chip">TypeScript</span>
          <span className="chip">JavaScript ES6+</span><span className="chip">WordPress</span>
        </div>
      </div>
      <div className="module reveal" data-tilt>
        <h3>Backend &amp; API</h3>
        <div className="chips">
          <span className="chip">Node.js</span><span className="chip">Express.js</span>
          <span className="chip">NestJS</span><span className="chip">REST APIs</span>
          <span className="chip">Python (basics)</span>
        </div>
      </div>
      <div className="module reveal" data-tilt>
        <h3>Architecture &amp; Performance</h3>
        <div className="chips">
          <span className="chip">Scalable UI design</span><span className="chip">Cross-browser</span>
          <span className="chip">Component architecture</span>
        </div>
      </div>
      <div className="module reveal" data-tilt>
        <h3>Tooling &amp; Delivery</h3>
        <div className="chips">
          <span className="chip">Git / GitHub</span><span className="chip">CI/CD</span>
          <span className="chip">React Testing Library</span><span className="chip">AWS / GCP (basics)</span>
        </div>
      </div>
      <div className="module reveal" data-tilt>
        <h3>Design Collaboration</h3>
        <div className="chips">
          <span className="chip">Figma</span><span className="chip">Wireframing</span>
          <span className="chip">Responsive design</span>
        </div>
      </div>
      <div className="module reveal" data-tilt>
        <h3>Languages</h3>
        <div className="chips">
          <span className="chip">English</span><span className="chip">Hindi</span>
        </div>
      </div>
    </div>
  </section>

  <section id="log">
    <div className="sec-head">
      <span className="tag">02</span>
      <h2>Changelog</h2>
    </div>

    <div className="log-entry current reveal">
      <div className="log-meta">
        <span className="ver">v5.0.0</span>
        <span>Jul 2025 → present</span>
        <span className="badge">active</span>
      </div>
      <h3>Software Engineer</h3>
      <div className="co">Opalina Technologies</div>
      <ul>
        <li>Migrating the KVIC (Khadi and Village Industries Commission) website from a legacy portal to a redesigned platform — public site in Astro.js/Node.js, CMS in Vue.js/Python.</li>
        <li>Ran a gap analysis across legacy and new sites to catch missing pages, placeholder content, and localization issues before go-live.</li>
        <li>Automated daily changelog generation across the project's repositories, standardizing change tracking for the team.</li>
        <li>Built Genesis, an internal CMS/API platform, from zero — React frontend, NestJS backend.</li>
        <li>Contributed frontend features in Next.js and REST API integration for the official Narendra Modi website/app (NaMo).</li>
      </ul>
    </div>

    <div className="log-entry reveal">
      <div className="log-meta">
        <span className="ver">v4.0.0</span>
        <span>Mar 2023 → Jun 2023</span>
      </div>
      <h3>UI Developer</h3>
      <div className="co">Zerot Energy / Carbon Compete</div>
      <ul>
        <li>Built a React-based UI for tracking carbon emissions, cutting page load time by 30%.</li>
        <li>Integrated MaterialUI to improve usability and responsiveness.</li>
        <li>Streamlined development workflows, lifting team efficiency by 20%.</li>
        <li>Set up CI/CD pipelines to automate deployment and improve code quality.</li>
      </ul>
    </div>

    <div className="log-entry reveal">
      <div className="log-meta">
        <span className="ver">v3.0.0</span>
        <span>Feb 2022 → Mar 2023</span>
      </div>
      <h3>Project Engineer</h3>
      <div className="co">Wipro Technologies</div>
      <ul>
        <li>Optimized UI/UX across interfaces, improving responsiveness and modernizing design patterns.</li>
        <li>Migrated class-based components to functional components using React Hooks.</li>
        <li>Built responsive UI components with HTML5, CSS3, JavaScript, and React.js.</li>
      </ul>
    </div>

    <div className="log-entry reveal">
      <div className="log-meta">
        <span className="ver">v2.0.0</span>
        <span>Feb 2020 → Dec 2020</span>
      </div>
      <h3>Frontend Developer</h3>
      <div className="co">To The New Pvt Ltd.</div>
      <ul>
        <li>Designed and built new applications with React, JavaScript, Bootstrap, and WordPress.</li>
        <li>Built a responsive order checkout page for an eCommerce site.</li>
        <li>Worked alongside senior developers to extend existing applications.</li>
      </ul>
    </div>
  </section>

  <section id="education">
    <div className="sec-head">
      <span className="tag">03</span>
      <h2>Education &amp; Certifications</h2>
    </div>
    <div className="flat-grid">
      <div className="flat-item reveal" data-tilt>
        <div className="k">degree</div>
        <div className="v">B.Tech, Computer Science</div>
        <div className="sub">IMS Engineering College · Aug 2016 – Jul 2020 · 79.6%</div>
      </div>
      <div className="flat-item reveal" data-tilt>
        <div className="k">certification</div>
        <div className="v">Design and Analysis of Algorithms</div>
        <div className="sub">NPTEL, IIT Madras</div>
      </div>
      <div className="flat-item reveal" data-tilt>
        <div className="k">internship</div>
        <div className="v">Deep Learning using TensorFlow</div>
        <div className="sub">Technex, IIT BHU</div>
      </div>
      <div className="flat-item reveal" data-tilt>
        <div className="k">languages</div>
        <div className="v">English, Hindi</div>
      </div>
    </div>
  </section>

  <footer id="contact">
    <div className="contact-panel reveal" data-tilt>
      <h2>Let's build something.</h2>
      <p>Open to full-stack roles where I can own a feature end to end — frontend through API through deployment.</p>
      <div className="contact-rows">
        <div><span className="k">email</span> <a href="mailto:amanpatel0108@gmail.com">amanpatel0108@gmail.com</a></div>
        <div><span className="k">phone</span> <a href="tel:+917522801567">+91 75228 01567</a></div>
        <div><span className="k">linkedin</span> <a href="https://linkedin.com/in/amanpatelap" target="_blank" rel="noopener">linkedin.com/in/amanpatelap</a></div>
        <div><span className="k">résumé</span> <a href="/Aman_Patel_Resume.pdf" download>Aman_Patel_Resume.pdf ↓</a></div>
      </div>
    </div>
    <div className="foot-note">Aman Patel — built and deployed 2026</div>
  </footer>

</div>

    </>
  );
}
