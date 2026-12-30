document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Slow Smooth Scroll (Lenis) + GSAP ScrollTrigger
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
      lerp: 0.055,
      smoothWheel: true,
      wheelMultiplier: 0.75,
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId && targetId.length > 1) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          if (lenis) {
            lenis.scrollTo(targetEl, { duration: 1.6 });
          } else {
            targetEl.scrollIntoView({ behavior: 'smooth' });
          }
          document.getElementById('mobile-drawer')?.classList.remove('open');
        }
      }
    });
  });

  // 2. Sticky Header
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) header?.classList.add('scrolled');
    else header?.classList.remove('scrolled');
  }, { passive: true });

  // 3. Mobile Menu
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    });
  }

  // 4. GSAP Animations
  if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
    gsap.from('[data-enter]', {
      opacity: 0,
      y: 22,
      duration: 0.9,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform',
    });

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.utils.toArray('.reveal-up').forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 24,
          duration: 0.75,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: el, start: 'top 96%', once: true },
        });
      });
    }
  }

  // 5. Three.js 3D Architectural Torus Knot
  const canvas = document.getElementById('hero-3d-canvas');
  if (canvas && typeof THREE !== 'undefined' && !prefersReducedMotion) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 6.5;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const geometry = new THREE.TorusKnotGeometry(1.25, 0.36, 120, 18);
    const material = new THREE.MeshStandardMaterial({
      color: 0x1c1c22,
      roughness: 0.3,
      metalness: 0.85,
    });
    const knot = new THREE.Mesh(geometry, material);
    knot.position.set(2.2, 0.1, 0);
    scene.add(knot);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const wireKnot = new THREE.Mesh(geometry, wireMat);
    wireKnot.position.copy(knot.position);
    wireKnot.scale.setScalar(1.02);
    scene.add(wireKnot);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const goldLight = new THREE.DirectionalLight(0xd4af37, 2.0);
    goldLight.position.set(4, 5, 4);
    scene.add(goldLight);

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.6;
    }, { passive: true });

    const animate3D = () => {
      requestAnimationFrame(animate3D);
      knot.rotation.y += 0.0025;
      knot.rotation.x += 0.0012;
      wireKnot.rotation.copy(knot.rotation);

      knot.position.x += (2.2 + mouseX - knot.position.x) * 0.04;
      knot.position.y += (0.1 - mouseY - knot.position.y) * 0.04;
      wireKnot.position.copy(knot.position);

      renderer.render(scene, camera);
    };
    animate3D();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // 6. 3D Tilt Cards
  if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  // 7. Service Filter Pills
  const filterPills = document.querySelectorAll('.filter-pill');
  const serviceCards = document.querySelectorAll('.service-card');
  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      filterPills.forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-selected', 'true');

      const filter = pill.dataset.filter;
      serviceCards.forEach((card) => {
        card.style.display = (filter === 'all' || card.dataset.category === filter) ? 'flex' : 'none';
      });
    });
  });

  // 8. Interactive Style Configurator
  const styles = {
    fade: { title: 'Скин-фейд', desc: 'Чистый переход от нуля с акцентом на чёткую геометрию и быструю укладку.', basePrice: 3500, baseTime: 60 },
    classic: { title: 'Классика', desc: 'Стрижка ножницами с плавным силуэтом и естественным объёмом.', basePrice: 3800, baseTime: 60 },
    crop: { title: 'Кроп / Текстура', desc: 'Акцентная текстура на макушке и чёткая линия висков.', basePrice: 3600, baseTime: 60 },
  };
  let selectedStyle = 'fade';

  const updateConfigurator = () => {
    const base = styles[selectedStyle];
    let total = base.basePrice;
    let time = base.baseTime;
    const addons = [];

    const beard = document.getElementById('addon-beard');
    const camo = document.getElementById('addon-camo');
    if (beard?.checked) { total += Number(beard.value); time += Number(beard.dataset.time); addons.push('Борода'); }
    if (camo?.checked) { total += Number(camo.value); time += Number(camo.dataset.time); addons.push('Тонирование'); }

    const label = addons.length ? `${base.title} + ${addons.join(' + ')}` : base.title;
    document.getElementById('rec-title').textContent = label;
    document.getElementById('rec-desc').textContent = base.desc;
    document.getElementById('rec-duration').textContent = `${time} мин`;
    document.getElementById('rec-price').textContent = `${total.toLocaleString('ru-RU')} ₽`;
    document.getElementById('rec-book-btn').dataset.service = label;
  };

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedStyle = btn.dataset.style;
      updateConfigurator();
    });
  });
  document.getElementById('addon-beard')?.addEventListener('change', updateConfigurator);
  document.getElementById('addon-camo')?.addEventListener('change', updateConfigurator);

  // 9. Booking Modal
  const modal = document.getElementById('booking-modal');
  const modalClose = document.getElementById('modal-close');
  const bookingForm = document.getElementById('booking-form');
  const bookingSuccess = document.getElementById('booking-success');
  const serviceInput = document.getElementById('booking-service');

  document.querySelectorAll('.open-booking-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (serviceInput) serviceInput.value = btn.dataset.service || 'Стрижка';
      if (bookingForm) bookingForm.hidden = false;
      if (bookingSuccess) bookingSuccess.hidden = true;
      modal?.classList.add('open');
      modal?.setAttribute('aria-hidden', 'false');
    });
  });

  const closeModal = () => {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
  };
  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    bookingForm.hidden = true;
    if (bookingSuccess) bookingSuccess.hidden = false;
  });
});
