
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
  const onscroll = (listener) => {
    scrollListeners.add(listener)
    if (scrollListenerAttached) return

    scrollListenerAttached = true
    window.addEventListener('scroll', () => {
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
  onscroll(navbarlinksActive)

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
    onscroll(headerScrolled)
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
    onscroll(toggleBacktotop)
  }

  /**
   * Update the reading progress and experience timeline in the shared scroll frame.
   */
  const updateScrollProgress = () => {
    const progress = select('.scroll-progress')
    const timeline = select('.timeline')
    const viewportHeight = window.innerHeight
    const scrollY = window.scrollY
    const scrollableHeight = progress ? document.documentElement.scrollHeight - viewportHeight : 0
    const timelineRect = timeline ? timeline.getBoundingClientRect() : null
    const pageProgress = scrollableHeight > 0 ? scrollY / scrollableHeight : 0
    const timelineProgress = timelineRect && timelineRect.height > 0
      ? (viewportHeight * 0.72 - timelineRect.top) / timelineRect.height
      : 0

    if (progress) {
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, pageProgress))})`
    }

    if (timeline) {
      timeline.style.setProperty('--timeline-progress', String(Math.min(1, Math.max(0, timelineProgress))))
    }
  }
  onscroll(updateScrollProgress)
  window.addEventListener('resize', updateScrollProgress, { passive: true })
  updateScrollProgress()

  /**
   * Accessible dark/light theme toggle.
   */
  const themeToggle = select('.theme-toggle')
  if (themeToggle) {
    const themeIcon = themeToggle.querySelector('i')
    const themeLabel = themeToggle.querySelector('span')
    const setTheme = (theme) => {
      const isLight = theme === 'light'
      document.body.dataset.theme = isLight ? 'light' : 'dark'
      themeToggle.setAttribute('aria-pressed', String(isLight))
      themeToggle.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} theme`)
      themeToggle.title = `Switch to ${isLight ? 'dark' : 'light'} theme`
      themeIcon.className = `bi ${isLight ? 'bi-moon-stars' : 'bi-sun'}`
      themeLabel.textContent = isLight ? 'Dark' : 'Light'
    }

    setTheme('dark')

    themeToggle.addEventListener('click', () => {
      const nextTheme = document.body.dataset.theme === 'light' ? 'dark' : 'light'
      setTheme(nextTheme)
    })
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
   * Reveal content and animate metrics only when they enter the viewport.
   */
  const revealElements = select(
    '.title-box, .about-img, .info-card, .about-me > .title-box-2, .about-me > .lead, ' +
    '.about-highlights, .skill-list, .frontend-expertise, .education-box, .timeline-item, ' +
    '.project-card, .certificate-card, .travel-card, .social-card, .contact-card',
    true
  )
  const counters = select('.counter[data-target]', true)
  const canAnimate = !prefersReducedMotion && 'IntersectionObserver' in window

  if (canAnimate) {
    document.body.classList.add('reveal-enabled')

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })

    revealElements.forEach(element => {
      element.classList.add('reveal')
      revealObserver.observe(element)
    })

    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        observer.unobserve(entry.target)

        const element = entry.target
        const target = Number(element.dataset.target)
        const decimals = Number(element.dataset.decimals || 0)
        const suffix = element.dataset.suffix || ''
        if (!Number.isFinite(target)) {
          console.error('Counter target must be a valid number.', element)
          return
        }

        const start = performance.now()
        const duration = 1100
        const updateCounter = (now) => {
          const progress = Math.min(1, (now - start) / duration)
          const easedProgress = 1 - Math.pow(1 - progress, 3)
          const value = (target * easedProgress).toFixed(decimals)
          element.textContent = `${value}${suffix}`
          if (progress < 1) window.requestAnimationFrame(updateCounter)
        }
        window.requestAnimationFrame(updateCounter)
      })
    }, { threshold: 0.65 })

    counters.forEach(counter => countObserver.observe(counter))
  }

  if (!canAnimate) {
    revealElements.forEach(element => element.classList.add('is-visible'))
  }

  /**
   * Cursor-following project tilt and glow for fine pointers.
   */
  const projectCards = select('.project-card', true)
  if (projectCards.length && canTiltCards) {
    projectCards.forEach(card => {
      let pointerFrame = 0
      let latestPointerEvent

      card.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return
        latestPointerEvent = event
        if (pointerFrame) return

        pointerFrame = window.requestAnimationFrame(() => {
          pointerFrame = 0
          const rect = card.getBoundingClientRect()
          const x = latestPointerEvent.clientX - rect.left
          const y = latestPointerEvent.clientY - rect.top
          const rotateY = ((x / rect.width) - 0.5) * 5
          const rotateX = (0.5 - (y / rect.height)) * 5

          card.style.setProperty('--pointer-x', `${(x / rect.width) * 100}%`)
          card.style.setProperty('--pointer-y', `${(y / rect.height) * 100}%`)
          card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`
        })
      })

      card.addEventListener('pointerleave', () => {
        if (pointerFrame) window.cancelAnimationFrame(pointerFrame)
        pointerFrame = 0
        card.style.transform = ''
      })
    })
  }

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