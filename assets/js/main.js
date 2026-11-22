
(function () {
  "use strict";
  /**
   * Easy selector helper function
   */
  const select = (el, all = false) => {
    el = el.trim()
    if (all) {
      return [...document.querySelectorAll(el)]
    } else {
      return document.querySelector(el)
    }
  }

  /**
   * Easy event listener function
   */
  const on = (type, el, listener, all = false) => {
    let selectEl = select(el, all)
    if (selectEl) {
      if (all) {
        selectEl.forEach(e => e.addEventListener(type, listener))
      } else {
        selectEl.addEventListener(type, listener)
      }
    }
  }

  /**
   * Easy on scroll event listener 
   */
  const scrollListeners = new Set()
  let scrollFrameRequested = false
  let scrollListenerAttached = false
  const onscroll = (el, listener) => {
    scrollListeners.add(listener)
    if (scrollListenerAttached) return

    scrollListenerAttached = true
    el.addEventListener('scroll', () => {
      if (scrollFrameRequested) return
      scrollFrameRequested = true
      window.requestAnimationFrame(() => {
        scrollFrameRequested = false
        scrollListeners.forEach(handler => handler())
      })
    }, { passive: true })
  }

  /**
   * Navbar links active state on scroll
   */
  let navbarlinks = select('#navbar .scrollto', true)
  const navbarlinksActive = () => {
    let position = window.scrollY + 200
    navbarlinks.forEach(navbarlink => {
      if (!navbarlink.hash) return
      let section = select(navbarlink.hash)
      if (!section) return
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        navbarlink.classList.add('active')
      } else {
        navbarlink.classList.remove('active')
      }
    })
  }
  window.addEventListener('load', navbarlinksActive)
  onscroll(document, navbarlinksActive)

  /**
   * Scrolls to an element with header offset
   */
  const scrollto = (el) => {
    let header = select('#header')
    let offset = header.offsetHeight

    if (!header.classList.contains('header-scrolled')) {
      offset -= 16
    }

    let elementPos = select(el).offsetTop
    window.scrollTo({
      top: elementPos - offset,
      behavior: 'smooth'
    })
  }

  /**
   * Toggle .header-scrolled class to #header when page is scrolled
   */
  let selectHeader = select('#header')
  if (selectHeader) {
    const headerScrolled = () => {
      if (window.scrollY > 100) {
        selectHeader.classList.add('header-scrolled')
      } else {
        selectHeader.classList.remove('header-scrolled')
      }
    }
    window.addEventListener('load', headerScrolled)
    onscroll(document, headerScrolled)
  }

  /**
   * Back to top button
   */
  let backtotop = select('.back-to-top')
  if (backtotop) {
    const toggleBacktotop = () => {
      if (window.scrollY > 100) {
        backtotop.classList.add('active')
      } else {
        backtotop.classList.remove('active')
      }
    }
    window.addEventListener('load', toggleBacktotop)
    onscroll(document, toggleBacktotop)
  }

  /**
   * Mobile nav toggle
   */
  on('click', '.mobile-nav-toggle', function (e) {
    const navbar = select('#navbar')
    const isOpen = navbar.classList.toggle('navbar-mobile')
    this.classList.toggle('bi-list')
    this.classList.toggle('bi-x')
    this.setAttribute('aria-expanded', String(isOpen))
    this.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation')
  })

  /**
   * Mobile nav dropdowns activate
   */
  on('click', '.navbar .dropdown > a', function (e) {
    if (select('#navbar').classList.contains('navbar-mobile')) {
      e.preventDefault()
      this.nextElementSibling.classList.toggle('dropdown-active')
    }
  }, true)

  /**
   * Scrool with ofset on links with a class name .scrollto
   */
  on('click', '.scrollto', function (e) {
    if (select(this.hash)) {
      e.preventDefault()

      let navbar = select('#navbar')
      if (navbar.classList.contains('navbar-mobile')) {
        navbar.classList.remove('navbar-mobile')
        let navbarToggle = select('.mobile-nav-toggle')
        navbarToggle.classList.toggle('bi-list')
        navbarToggle.classList.toggle('bi-x')
        navbarToggle.setAttribute('aria-expanded', 'false')
        navbarToggle.setAttribute('aria-label', 'Open navigation')
      }
      scrollto(this.hash)
    }
  }, true)

  /**
   * Scroll with ofset on page load with hash links in the url
   */
  window.addEventListener('load', () => {
    if (window.location.hash) {
      if (select(window.location.hash)) {
        scrollto(window.location.hash)
      }
    }
  });

  /**
   * Load the optional type effect after the initial page work has settled.
   */
  const typed = select('.typed')
  const typedStrings = typed?.getAttribute('data-typed-items')
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (typed && typedStrings && !prefersReducedMotion) {
    const loadTypedEffect = () => {
      const script = document.createElement('script')
      script.src = 'assets/vendor/typed.js/typed.min.js'
      script.async = true
      script.onload = () => {
        if (typeof window.Typed !== 'function') {
          console.error('Typed.js loaded without exposing its constructor.')
          return
        }

        new window.Typed(typed, {
          strings: typedStrings.split(',').map(value => value.trim()),
          loop: true,
          typeSpeed: 50,
          backSpeed: 30,
          backDelay: 1000
        })
      }
      script.onerror = () => {
        console.error('Unable to load Typed.js; keeping the static hero subtitle.')
      }
      document.head.appendChild(script)
    }

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(loadTypedEffect, { timeout: 1500 })
    } else {
      window.setTimeout(loadTypedEffect, 0)
    }
  }
  /**
   * 3D tilt effect on cards and info blocks
   */
  const tiltCards = [...document.querySelectorAll('.tilt-card')];
  const canTiltCards = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tiltCards.length && canTiltCards) {
    tiltCards.forEach(card => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const rotateY = ((x / rect.width) - 0.5) * 6;
        const rotateX = (0.5 - (y / rect.height)) * 6;

        card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /**
   * Scroll Animation Trigger
   * Adds animation classes when elements enter viewport
   */
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };

  const animationObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Trigger animations for different element types
        if (entry.target.classList.contains('timeline-item')) {
          entry.target.style.animation = 'fadeInLeft 0.6s ease-out forwards';
        }
        if (entry.target.classList.contains('project-card')) {
          entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
        }
        if (entry.target.classList.contains('highlight-item')) {
          entry.target.style.animation = 'fadeInLeft 0.5s ease-out forwards';
        }
        if (entry.target.classList.contains('social-card')) {
          entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
        }
        // Don't reobserve this element
        animationObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all animated elements
  const animatedElements = [
    ...select('.timeline-item', true),
    ...select('.project-card', true),
    ...select('.highlight-item', true),
    ...select('.social-card', true)
  ];

  animatedElements.forEach(el => {
    animationObserver.observe(el);
  });

  /**
   * Enhanced button hover ripple effect
   */
  const buttons = select('.button', true);
  if (buttons) {
    buttons.forEach(button => {
      button.addEventListener('click', function (e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');

        // Remove existing ripples
        const ripples = this.querySelectorAll('.ripple');
        ripples.forEach(r => r.remove());

        this.appendChild(ripple);
      });
    });
  }
})()