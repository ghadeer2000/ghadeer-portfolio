/**
 * GHADEER NEDAL â€” GRAPHIC DESIGNER PORTFOLIO
 * Interactive scripts: Theme toggle, Nav interactions, Filterable projects,
 * Project lightbox modal, Scroll reveal, Contact form feedback, Back to top.
 */

document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // 1. THEME TOGGLE (Dark Mode Default + Light Mode + LocalStorage)
  // =========================================================================
  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  function getStoredTheme() {
    const stored = localStorage.getItem('gn-portfolio-theme-v2');
    if (stored) return stored;
    return 'light'; // Light (day) mode is default
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    if (persist) localStorage.setItem('gn-portfolio-theme-v2', theme);
    const isDark = theme === 'dark';
    themeToggleBtns.forEach(btn => {
      btn.setAttribute('aria-label', isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme');
      btn.setAttribute('title', isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme');
    });
  }

  // Initialize theme
  applyTheme(getStoredTheme(), false);

  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  });

  // =========================================================================
  // 2. HEADER SCROLL & FLOATING BACK TO TOP
  // =========================================================================
  const header = document.querySelector('.site-header');
  const floatingBackTop = document.querySelector('.floating-back-top');

  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      if (scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    if (floatingBackTop) {
      if (scrollY > 450) {
        floatingBackTop.classList.add('visible');
      } else {
        floatingBackTop.classList.remove('visible');
      }
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Check on init

  // =========================================================================
  // 3. BACK TO TOP BUTTONS
  // =========================================================================
  const backToTopBtns = document.querySelectorAll('.back-to-top-btn, .floating-back-top');
  backToTopBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  });

  // =========================================================================
  // 4. MOBILE NAVIGATION DRAWER
  // =========================================================================
  const mobileToggle = document.querySelector('.mobile-nav-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  const drawerBackdrop = document.querySelector('.mobile-drawer-backdrop');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  function toggleMobileMenu(open) {
    const shouldOpen = open !== undefined ? open : !mobileDrawer.classList.contains('open');
    if (shouldOpen) {
      mobileDrawer.classList.add('open');
      drawerBackdrop.classList.add('open');
      mobileToggle.classList.add('open');
      mobileToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    } else {
      mobileDrawer.classList.remove('open');
      drawerBackdrop.classList.remove('open');
      mobileToggle.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  }

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => toggleMobileMenu());
  }

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', () => toggleMobileMenu(false));
  }

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleMobileMenu(false);
      closeModal();
    }
  });

  // =========================================================================
  // 5. ACTIVE NAV LINKS ON SCROLL (IntersectionObserver)
  // =========================================================================
  const sections = document.querySelectorAll('section[id]');
  const desktopLinks = document.querySelectorAll('.nav-links .nav-link');

  const navObserverOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        desktopLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });

        mobileLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, navObserverOptions);

  sections.forEach(section => navObserver.observe(section));

  // =========================================================================
  // 6. SCROLL REVEAL ANIMATIONS
  // =========================================================================
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // =========================================================================
  // 7. PROJECT FILTERING
  // =========================================================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      projectCards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        const categoryList = categories.split(' ');

        if (filter === 'all' || categoryList.includes(filter)) {
          card.style.display = '';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(16px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 250);
        }
      });
    });
  });

  // =========================================================================
  // 8. PROJECT MODAL (QUICK VIEW / LIGHTBOX)
  // =========================================================================
  const modalOverlay = document.getElementById('projectModal');
  const modalCloseBtn = modalOverlay?.querySelector('.modal-close-btn');
  const modalTitle = document.getElementById('modalTitle');
  const modalCategory = document.getElementById('modalCategory');
  const modalDesc = document.getElementById('modalDesc');
  const modalClient = document.getElementById('modalClient');
  const modalYear = document.getElementById('modalYear');
  const modalDeliverables = document.getElementById('modalDeliverables');
  const modalMedia = document.getElementById('modalMedia');
  const modalWaLink = document.getElementById('modalWaLink');

  // Rich project detail database
  const projectDatabase = {
    'cityscape-global': {
      title: 'Cityscape Global â€“ Riyadh',
      category: 'Print Design â€¢ Event Design â€¢ Presentation Design',
      client: 'Cityscape Global / The London Gate Real Estate',
      year: '2024 & 2025',
      description: 'Comprehensive visual and physical collateral designed for Cityscape Global in Riyadh â€” the premier world-class real estate and investment forum. Designed multi-page luxury brochures, architectural flyers, business cards, large-format roll-up banners, complete exhibition stand materials, high-stakes investor presentation decks, and event promotional assets. This prestigious engagement stands as an essential milestone in Ghadeer\'s career.',
      deliverables: 'Exhibition Stand, Roll-Up Banners, Luxury Brochures, Acrylic QR Stands, Business Cards, Signage',
      tools: 'Adobe Photoshop, Adobe Illustrator, InDesign, Presentation Design',
      images: [
        {
          src: 'images/cityscape/cityscape-booth-wide.jpg',
          caption: 'The London Gate Real Estate Exhibition Stand & Team at Cityscape Global â€“ Riyadh',
          tag: 'Exhibition Stand'
        },
        {
          src: 'images/cityscape/cityscape-rollup-visitors.jpg',
          caption: 'Exhibition Roll-Up Banner ("One Step Closer to Owning The Land") with Summit Visitors',
          tag: 'Roll-Up Banner'
        },
        {
          src: 'images/cityscape/cityscape-brochure-spread.jpg',
          caption: 'Official Multipage Real Estate Brochure Layout Spread Design (Vision, Goal & Timeline)',
          tag: 'Brochure Spread'
        },
        {
          src: 'images/cityscape/cityscape-counter-qr.jpg',
          caption: 'Custom Acrylic QR Code Stand, Business Cards & Print Literature Reception Desk',
          tag: 'QR Stand & Literature'
        },
        {
          src: 'images/cityscape/cityscape-counter-podium.jpg',
          caption: 'Branded Reception Counter with Gold Foil Logo & Backdrop Property Video Showcase',
          tag: 'Podium & Awards'
        }
      ]
    },
    'london-gate': {
      title: 'The London Gate',
      category: 'Branding â€¢ Social Media â€¢ Advertising â€¢ Print â€¢ Reels â€¢ Website',
      client: 'The London Gate Group',
      year: 'Multi-Phase Retainer',
      description: 'End-to-end visual identity and multi-channel creative direction for The London Gate. Conceptualized and executed corporate logo refinements, premium business card systems, social media content strategy, viral Reels production, paid ad campaign graphics, exhibition stand designs, print collateral (brochures, flyers, roll-ups), and launched the official website using GoDaddy. Managed social publishing and audience engagement growth.',
      deliverables: 'Brand Identity, Social Feeds & Reels, Paid Ads, Exhibition Booths, GoDaddy Website, Print Suites',
      tools: 'Adobe Photoshop, Illustrator, Premiere Pro, GoDaddy, Meta Ads Manager',
      images: [
        {
          src: 'images/londongate/lg-ad-invest-now.jpg',
          caption: 'Social Media Ad – "مش لازم تسافر لبريطانيا" (You don\'t need to travel to Britain)',
          tag: 'Social Media Ad'
        },
        {
          src: 'images/londongate/lg-infographic-markets.png',
          caption: 'Investment Infographic – "استثمر في واحدة من أقوى أسواق العقارية في العالم" (Invest in one of the strongest real estate markets)',
          tag: 'Infographic'
        },
        {
          src: 'images/londongate/lg-ad-conditions.jpg',
          caption: 'Social Media Ad – "هل يشترط أي شرط للاستثمار في بريطانيا؟" (Are there conditions to invest in Britain?)',
          tag: 'Social Media Ad'
        },
        {
          src: 'images/londongate/lg-ad-property-price.jpg',
          caption: 'Property Ad – "استثمارك العقاري معنا" – Starting from 249,000 AED',
          tag: 'Property Ad'
        },
        {
          src: 'images/londongate/lg-campaign-qatar.jpg',
          caption: 'Qatar Market Campaign – UK Real Estate Investment Campaign targeting Qatar audience',
          tag: 'Campaign Ad'
        }
      ]
    },
    'saudi-ecommerce': {
      title: 'Saudi E-Commerce Project',
      category: 'Website Design • E-Commerce • Visual Design',
      client: 'Saudi Retail Client (Mesotherapy Skin / Beauty Store)',
      year: 'Featured Work',
      description: 'Bespoke digital store design and visual identity tailored for a Saudi client operating on the Salla and Zid platforms. Formulated modern, high-converting banner designs, product collection hero layouts, mobile-first navigational visual cues, and bilingual typography aesthetics that elevate the shopping experience and boost customer trust.',
      deliverables: 'Storefront UI Layout, Campaign Banners, Product Cards, Salla & Zid Setup, Checkout Visuals',
      tools: 'Adobe Photoshop, Adobe Illustrator, Salla / Zid Store Builder, UI Architecture',
      images: [
        {
          src: 'images/ecommerce/ec-homepage.jpg',
          caption: 'Storefront Homepage – Luxury Beauty & Skin Care Storefront UI Design for Saudi Market',
          tag: 'Storefront UI'
        },
        {
          src: 'images/ecommerce/ec-haircare.png',
          caption: 'Haircare Section & Product Categories – High-converting Cards and Promotional Visuals',
          tag: 'Category Design'
        },
        {
          src: 'images/ecommerce/ec-products-page.png',
          caption: 'Product Catalog & Modern Banner Layouts – Clean Bilingual Typography and Visual Hierarchy',
          tag: 'Catalog UI'
        },
        {
          src: 'images/ecommerce/ec-banners.png',
          caption: 'Promotional Banners – Split Payment (Tamara) & GCC Cold Shipping Marketing Assets',
          tag: 'Campaign Banners'
        }
      ]
    },
    'freelance-creative': {
      title: 'Freelance Creative Projects',
      category: 'Graphic Design â€¢ Social Media â€¢ Reels â€¢ Advertising',
      client: 'Diverse Regional & International Clients',
      year: 'Continuous',
      description: 'A curated portfolio of freelance commissions spanning commercial graphic design, bold social media visual systems, high-converting advertising creatives, dynamic video Reels, and post-production editing. Built tailored creative concepts that speak directly to targeted audiences while maintaining distinct brand tones.',
      deliverables: 'Brand Collateral, Social Media Graphics, Video Reels, Marketing Ads, Creative Direction',
      tools: 'Adobe Creative Cloud (Photoshop, Illustrator, Premiere Pro), AI Creative Tools',
      svgId: 'svg-freelance'
    },
    'social-campaigns': {
      title: 'Social Media & Advertising Campaigns',
      category: 'Social Media â€¢ Paid Advertising â€¢ Content Creation',
      client: 'Commercial & Digital Brands',
      year: 'Featured Campaigns',
      description: 'Strategic, visually arresting social media and advertising campaigns engineered for measurable engagement and lead conversion. Responsibilities included developing compelling hook concepts, designing single and carousel feed posts, vertical format story ads, Reels pacing, and conversion-optimized ad creatives.',
      deliverables: 'Paid Ad Creatives, Carousel Posts, Vertical Story Ads, Reel Hooks, Campaign Strategy',
      tools: 'Adobe Photoshop, Premiere Pro, After Effects, ChatGPT (Prompting & Ideation)',
      svgId: 'svg-campaigns'
    }
  };

  function openModal(projectId) {
    const data = projectDatabase[projectId];
    if (!data || !modalOverlay) return;

    modalTitle.textContent = data.title;
    modalCategory.textContent = data.category;
    modalDesc.textContent = data.description;
    modalClient.textContent = data.client;
    modalYear.textContent = data.year;
    modalDeliverables.textContent = data.deliverables;

    // Render interactive multi-image gallery or SVG graphic
    if (data.images && data.images.length > 0) {
      let activeIndex = 0;

      function renderModalGallery() {
        const cur = data.images[activeIndex];
        modalMedia.innerHTML = `
          <div class="modal-gallery-container">
            <div class="modal-gallery-stage">
              <button type="button" class="modal-gallery-nav prev" aria-label="Previous photo">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
                </svg>
              </button>
              <img src="${cur.src}" alt="${cur.caption}" id="modalActiveImg">
              <button type="button" class="modal-gallery-nav next" aria-label="Next photo">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
                </svg>
              </button>
            </div>
            <div class="modal-gallery-caption">
              <span class="modal-caption-text">${cur.caption}</span>
              <span class="modal-caption-tag">${cur.tag} (${activeIndex + 1}/${data.images.length})</span>
            </div>
            <div class="modal-gallery-thumbs">
              ${data.images.map((img, i) => `
                <button type="button" class="modal-thumb-btn ${i === activeIndex ? 'active' : ''}" data-index="${i}" title="${img.tag}">
                  <img src="${img.src}" alt="${img.tag}">
                </button>
              `).join('')}
            </div>
          </div>
        `;

        // Attach gallery events
        modalMedia.querySelector('.modal-gallery-nav.prev')?.addEventListener('click', (e) => {
          e.stopPropagation();
          activeIndex = (activeIndex - 1 + data.images.length) % data.images.length;
          renderModalGallery();
        });

        modalMedia.querySelector('.modal-gallery-nav.next')?.addEventListener('click', (e) => {
          e.stopPropagation();
          activeIndex = (activeIndex + 1) % data.images.length;
          renderModalGallery();
        });

        modalMedia.querySelectorAll('.modal-thumb-btn').forEach(tb => {
          tb.addEventListener('click', (e) => {
            e.stopPropagation();
            activeIndex = parseInt(tb.getAttribute('data-index'), 10);
            renderModalGallery();
          });
        });
      }

      renderModalGallery();
    } else {
      // Clone source SVG graphic into modal
      const sourceCard = document.querySelector(`[data-project-id="${projectId}"] .project-media svg`);
      if (sourceCard && modalMedia) {
        modalMedia.innerHTML = '';
        const clone = sourceCard.cloneNode(true);
        modalMedia.appendChild(clone);
      }
    }

    if (modalWaLink) {
      const msg = encodeURIComponent(`Hello Ghadeer! I saw your project "${data.title}" on your portfolio and I would love to discuss a similar project.`);
      modalWaLink.href = `https://wa.me/972598559892?text=${msg}`;
    }

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (modalOverlay) {
      modalOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  // Card Gallery Switcher – handles all project cards with real images
  document.querySelectorAll('.project-card').forEach(card => {
    const thumbs = card.querySelectorAll('.card-thumb-btn');
    const mainImg = card.querySelector('.project-real-img');
    if (!thumbs.length || !mainImg) return;

    thumbs.forEach(btn => {
      const setImg = () => {
        const targetSrc = btn.getAttribute('data-img');
        if (targetSrc && mainImg.getAttribute('src') !== targetSrc) {
          mainImg.style.opacity = '0.4';
          thumbs.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          setTimeout(() => {
            mainImg.src = targetSrc;
            mainImg.style.opacity = '1';
          }, 120);
        }
      };
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setImg();
      });
      btn.addEventListener('mouseenter', setImg);
    });
  });

  // Attach modal openers
  document.querySelectorAll('.open-project-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.project-card');
      const id = card ? card.getAttribute('data-project-id') : null;
      if (id) openModal(id);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  // =========================================================================
  // 9. CONTACT FORM SUBMISSION & TOAST NOTIFICATION
  // =========================================================================
  const contactForm = document.getElementById('portfolioContactForm');
  const toastNotification = document.getElementById('contactToast');

  function showToast(message) {
    if (!toastNotification) return;
    toastNotification.querySelector('.toast-text').textContent = message;
    toastNotification.classList.add('active');
    setTimeout(() => {
      toastNotification.classList.remove('active');
    }, 4500);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = contactForm.querySelector('#contactName')?.value.trim();
      const email = contactForm.querySelector('#contactEmail')?.value.trim();
      const message = contactForm.querySelector('#contactMessage')?.value.trim();
      const projectType = contactForm.querySelector('#contactService')?.value || 'Design Project';

      if (!name || !email || !message) {
        showToast('Please fill out all required fields.');
        return;
      }

      // Submit feedback simulation
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Sending...</span>`;

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        contactForm.reset();

        showToast(`Thank you, ${name}! Your message was received. Ghadeer will respond shortly.`);

        // Also offer to forward to WhatsApp seamlessly
        const waChoice = confirm(`Thank you ${name}! Would you also like to open WhatsApp to send your inquiry directly to Ghadeer right now?`);
        if (waChoice) {
          const directText = encodeURIComponent(`Hi Ghadeer, I'm ${name} (${email}). I would like to inquire about: ${projectType}. Message: ${message}`);
          window.open(`https://wa.me/972598559892?text=${directText}`, '_blank');
        }
      }, 700);
    });
  }

  // =========================================================================
  // 10. SMOOTH SCROLL FOR IN-PAGE ANCHOR LINKS
  // =========================================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = targetEl.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // =========================================================================
  // 11. STATS NUMBER COUNTER ON SCROLL ANIMATION
  // =========================================================================
  const statCounters = document.querySelectorAll('.stat-counter-val');

  if (statCounters.length > 0) {
    function animateSingleCounter(counterEl) {
      const target = parseInt(counterEl.getAttribute('data-target'), 10) || 0;
      const duration = 1800; // ms
      const startTime = performance.now();

      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Smooth ease-out cubic
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.floor(easeProgress * target);

        counterEl.textContent = currentVal;

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          counterEl.textContent = target;
        }
      }

      requestAnimationFrame(update);
    }

    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const counter = entry.target;
          animateSingleCounter(counter);
          observer.unobserve(counter);
        }
      });
    }, {
      threshold: 0.3
    });

    statCounters.forEach(counter => {
      counterObserver.observe(counter);
    });
  }
  // =========================================================================
  // 12. CLEAN DESIGN & STORY LIGHTBOX MODAL
  // =========================================================================
  const designLightbox = document.getElementById('designLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');

  function openDesignLightbox(src, caption) {
    if (!designLightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Design Preview';
    if (lightboxCaption) {
      lightboxCaption.innerHTML = caption || '';
    }
    designLightbox.classList.add('active');
    designLightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDesignLightbox() {
    if (!designLightbox) return;
    designLightbox.classList.remove('active');
    designLightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', closeDesignLightbox);
  }

  if (designLightbox) {
    designLightbox.addEventListener('click', (e) => {
      if (e.target === designLightbox) {
        closeDesignLightbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDesignLightbox();
    }
  });

  // =========================================================================
  // 13. TRACK CAROUSELS CONTROLS (Social Media, Prints, Drag-to-Scroll & Clicks)
  // =========================================================================
  function setupTrackCarousel(wrapperId, prevBtnId, nextBtnId, step) {
    const wrapper = document.getElementById(wrapperId);
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);

    if (!wrapper) return;
    const scrollStep = step || 350;

    // Arrow navigation
    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        wrapper.scrollBy({ left: -scrollStep, behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        wrapper.scrollBy({ left: scrollStep, behavior: 'smooth' });
      });
    }

    // Drag-to-scroll support with drag threshold to avoid triggering clicks
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasDragged = false;

    wrapper.addEventListener('mousedown', (e) => {
      isDown = true;
      hasDragged = false;
      wrapper.classList.add('is-dragging');
      startX = e.pageX - wrapper.offsetLeft;
      scrollLeft = wrapper.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
      if (isDown) {
        isDown = false;
        wrapper.classList.remove('is-dragging');
      }
    });

    wrapper.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - wrapper.offsetLeft;
      const walk = (x - startX) * 1.4;
      if (Math.abs(walk) > 6) {
        hasDragged = true;
      }
      wrapper.scrollLeft = scrollLeft - walk;
    });

    // Lightbox triggers on cards (delegated so dynamically added cards also work)
    wrapper.addEventListener('click', (e) => {
      if (hasDragged) return; // Prevent lightbox if user was dragging
      const card = e.target.closest('[data-full-img]');
      if (!card) return;
      const fullImg = card.getAttribute('data-full-img');
      const caption = card.getAttribute('data-caption');
      if (fullImg) {
        openDesignLightbox(fullImg, caption);
      }
    });
  }

  // Initialize Social Media carousel
  setupTrackCarousel('socialCardsTrackWrapper', 'socialPrevBtn', 'socialNextBtn', 350);

  // Initialize Print Designs carousel
  setupTrackCarousel('printCardsTrackWrapper', 'printPrevBtn', 'printNextBtn', 460);

  // Initialize Video Reels carousel (YouTube Shorts & Videos)
  setupTrackCarousel('videoReelsTrackWrapper', 'videoReelsPrevBtn', 'videoReelsNextBtn', 300);

  // =========================================================================
  // 13B. VIDEO REEL PLAYER LIGHTBOX (YOUTUBE SHORTS & LOCAL VIDEO)
  // =========================================================================
  const videoReelLightbox = document.getElementById('videoReelLightbox');
  const videoPlayerFrame = document.getElementById('videoPlayerFrame');
  const videoLightboxCaption = document.getElementById('videoLightboxCaption');
  const videoLightboxCloseBtn = document.getElementById('videoLightboxCloseBtn');

  function openVideoReelLightbox(ytId, videoSrc, caption) {
    if (!videoReelLightbox || !videoPlayerFrame) return;
    if (ytId) {
      const originParam = window.location.protocol.startsWith('http')
        ? `&origin=${encodeURIComponent(window.location.origin)}`
        : '';
      videoPlayerFrame.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&playsinline=1&modestbranding=1${originParam}" title="Reel Video Player" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
    } else if (videoSrc) {
      videoPlayerFrame.innerHTML = `<video src="${videoSrc}" controls autoplay playsinline style="width:100%;height:100%;object-fit:contain;border-radius:18px;background:#000;"></video>`;
    }
    if (videoLightboxCaption) {
      if (ytId && window.location.protocol === 'file:') {
        videoLightboxCaption.innerHTML = `${caption || ''} <br><small style="color:#e5a962;font-size:0.78rem;">ملاحظة: يوتيوب يمنع التشغيل عند فتح الملف مباشرة (file://) — سيعمل الفيديو داخل الموقع تلقائياً عند رفعه على الاستضافة أو فتحه عبر localhost.</small>`;
      } else {
        videoLightboxCaption.innerHTML = caption || '';
      }
    }
    videoReelLightbox.classList.add('active');
    videoReelLightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeVideoReelLightbox() {
    if (!videoReelLightbox || !videoPlayerFrame) return;
    videoReelLightbox.classList.remove('active');
    videoReelLightbox.setAttribute('aria-hidden', 'true');
    videoPlayerFrame.innerHTML = '';
    document.body.style.overflow = '';
  }

  if (videoLightboxCloseBtn) {
    videoLightboxCloseBtn.addEventListener('click', closeVideoReelLightbox);
  }
  if (videoReelLightbox) {
    videoReelLightbox.addEventListener('click', (e) => {
      if (e.target === videoReelLightbox) closeVideoReelLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && videoReelLightbox && videoReelLightbox.classList.contains('active')) {
      closeVideoReelLightbox();
    }
  });

  // Delegated click for video reel cards (works for static + Studio-added reels)
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('studio-edit-mode')) return;
    const videoCard = e.target.closest('.video-reel-card');
    if (!videoCard) return;
    const wrapper = videoCard.closest('.video-reels-track-wrapper');
    if (wrapper && wrapper.classList.contains('is-dragging')) return;
    const ytId = videoCard.getAttribute('data-yt-id');
    const videoSrc = videoCard.getAttribute('data-video-src');
    const caption = videoCard.getAttribute('data-caption');
    if (ytId || videoSrc) {
      openVideoReelLightbox(ytId, videoSrc, caption);
    }
  });

  // Delegated click for social-board-card (works for static + Studio-added boards)
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('studio-edit-mode')) return;
    const boardCard = e.target.closest('.social-board-card[data-full-img]');
    if (!boardCard) return;
    const fullImg = boardCard.getAttribute('data-full-img');
    const caption = boardCard.getAttribute('data-caption');
    if (fullImg) openDesignLightbox(fullImg, caption);
  });

  // =========================================================================
  // 14. REELS TRACK INTERACTION & LIGHTBOX
  // =========================================================================
  const reelsTrack = document.getElementById('reelsTrack');
  const reelsPrevBtn = document.getElementById('reelsPrevBtn');
  const reelsNextBtn = document.getElementById('reelsNextBtn');
  const reelCards = document.querySelectorAll('.reel-card');
  const reelDots = document.querySelectorAll('.reel-dot');

  if (reelsTrack && reelCards.length > 0) {
    let currentReelIndex = 2; // middle spotlight

    function updateReelFocus(newIdx) {
      currentReelIndex = Math.max(0, Math.min(newIdx, reelCards.length - 1));
      
      reelCards.forEach((card, idx) => {
        card.classList.remove('reel-active-center', 'reel-spotlight', 'reel-blurred-side');
        if (idx === currentReelIndex) {
          card.classList.add('reel-active-center', 'reel-spotlight');
        } else if (Math.abs(idx - currentReelIndex) === 1) {
          card.classList.add('reel-active-center');
        } else {
          card.classList.add('reel-blurred-side');
        }
      });

      reelDots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentReelIndex);
      });

      // Smoothly scroll target reel into view
      const targetCard = reelCards[currentReelIndex];
      if (targetCard) {
        const offsetLeft = targetCard.offsetLeft - (reelsTrack.clientWidth / 2) + (targetCard.clientWidth / 2);
        reelsTrack.scrollTo({ left: offsetLeft, behavior: 'smooth' });
      }
    }

    if (reelsPrevBtn) {
      reelsPrevBtn.addEventListener('click', () => {
        updateReelFocus(currentReelIndex - 1);
      });
    }

    if (reelsNextBtn) {
      reelsNextBtn.addEventListener('click', () => {
        updateReelFocus(currentReelIndex + 1);
      });
    }

    reelDots.forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        if (!isNaN(idx)) updateReelFocus(idx);
      });
    });

    // Clicking reel cards opens lightbox
    reelCards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        if (idx !== currentReelIndex) {
          updateReelFocus(idx);
        } else {
          const fullImg = card.getAttribute('data-full-img');
          const caption = card.getAttribute('data-caption');
          if (fullImg) openDesignLightbox(fullImg, caption);
        }
      });
    });
  }
});