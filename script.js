/* ==========================================================================
   The Philips Ayeni — Executive Portfolio Interactivity & Motion
   ========================================================================== */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Cinematic Pre-loader ("The Philips Ayeni")
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  const preloaderText = document.getElementById('preloader-text');
  const preloaderBar = document.querySelector('.preloader-bar-fill');

  const animateCounters = () => {
    const counters = document.querySelectorAll('.counter');
    if (reduceMotion) return;

    counters.forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const suffix = el.dataset.suffix || '';
      const duration = 1100;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(eased * target);
        el.textContent = `${value}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    });
  };

  const finishPreloader = () => {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    if (preloader) {
      preloader.classList.add('is-done');
      window.setTimeout(() => preloader.remove(), 850);
    }
    window.setTimeout(animateCounters, 220);
  };

  if (!preloader || !preloaderText || reduceMotion) {
    finishPreloader();
  } else {
    const fullName = 'The Philips Ayeni';
    let index = 0;

    const typeNext = () => {
      index += 1;
      preloaderText.textContent = fullName.slice(0, index);
      if (preloaderBar) {
        preloaderBar.style.width = `${Math.round((index / fullName.length) * 100)}%`;
      }

      if (index < fullName.length) {
        const delay = fullName[index - 1] === ' ' ? 115 : 72;
        window.setTimeout(typeNext, delay);
      } else {
        window.setTimeout(finishPreloader, 520);
      }
    };

    window.setTimeout(typeNext, 200);
  }

  /* ------------------------------------------------------------------------
     2. Portrait Photo Placeholder Auto-Swap
     ------------------------------------------------------------------------ */
  const portraitSlot = document.getElementById('portrait-slot');
  const portraitImg = document.getElementById('portrait-img');

  if (portraitSlot && portraitImg) {
    const showPhoto = () => {
      if (portraitImg.naturalWidth > 0) {
        portraitSlot.classList.add('has-photo');
      }
    };

    if (portraitImg.complete) {
      showPhoto();
    } else {
      portraitImg.addEventListener('load', showPhoto, { once: true });
      portraitImg.addEventListener(
        'error',
        () => portraitSlot.classList.remove('has-photo'),
        { once: true }
      );
    }
  }

  /* ------------------------------------------------------------------------
     3. Scroll Progress Bar
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateProgress);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     4. Spotlight Cursor Hover Glow
     ------------------------------------------------------------------------ */
  if (!reduceMotion) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Theme Toggle
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('pa-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  };

  applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('pa-theme', next);
  });

  /* ------------------------------------------------------------------------
     6. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const setDrawerOpen = (open) => {
    if (!mobileDrawer || !mobileBtn) return;
    mobileDrawer.hidden = !open;
    mobileBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  mobileBtn?.addEventListener('click', () => setDrawerOpen(true));
  mobileDrawer?.querySelectorAll('[data-close-drawer], .mobile-nav-link').forEach((el) => {
    el.addEventListener('click', () => setDrawerOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileDrawer && !mobileDrawer.hidden) {
      setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     7. Scroll-Spy & Reveal Animations
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((section) => spyObserver.observe(section));
  }

  const revealElements = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -36px 0px', threshold: 0.08 }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     8. Verified CFI Credentials Vault (47 Certifications)
     ------------------------------------------------------------------------ */
  const CREDENTIALS = [
    {
      title: 'Financial Modeling & Valuation Analyst (FMVA)®',
      issued: 'Sep 2022',
      id: '57836700',
      category: 'flagship',
      categoryLabel: 'Flagship',
      url: 'https://credentials.corporatefinanceinstitute.com/0e2ac0c0-1a6b-4236-82ed-17508b439776',
      flagship: true,
    },
    {
      title: 'Business Intelligence & Data Analyst (BIDA)™',
      issued: 'Oct 2022',
      id: '59769460',
      category: 'flagship',
      categoryLabel: 'Flagship',
      url: 'https://credentials.corporatefinanceinstitute.com/365df843-30fa-45be-83c1-f8179256fc04',
      flagship: true,
    },
    {
      title: 'Economic Analysis for FP&A',
      issued: 'May 2025',
      id: '145419766',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/8f55b874-ab40-433f-84aa-4d5616ecb317',
    },
    {
      title: 'Fundamentals of Credit',
      issued: 'Oct 2023',
      id: '84717453',
      category: 'credit',
      categoryLabel: 'Credit & Risk',
      url: 'https://credentials.corporatefinanceinstitute.com/c25a27d1-8699-409e-97f2-50c90d35b7b2',
    },
    {
      title: 'Loan Default Prediction with Machine Learning',
      issued: 'Sep 2022',
      id: '59071246',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/773a8812-dd7a-41ad-87ea-dbd96555eed3',
    },
    {
      title: 'Careers in Finance',
      issued: 'Jun 2025',
      id: '151362092',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/86e8fa97-a9bf-4203-a862-c8ef025825c2',
    },
    {
      title: 'Account Monitoring and Warning Signs',
      issued: 'Mar 2023',
      id: '69783180',
      category: 'credit',
      categoryLabel: 'Credit & Risk',
      url: 'https://credentials.corporatefinanceinstitute.com/2c2a8796-27cc-47ba-b287-a94c7f77eb0e',
    },
    {
      title: 'Effective Business Writing',
      issued: 'Mar 2023',
      id: '69772461',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/5b396de3-2f1f-41b1-afca-563faf82e588',
    },
    {
      title: 'Credit Administration and Documentation',
      issued: 'Jan 2023',
      id: '66386454',
      category: 'credit',
      categoryLabel: 'Credit & Risk',
      url: 'https://credentials.corporatefinanceinstitute.com/58b0d1f3-415b-4bd8-a57b-a2815ce82b54',
    },
    {
      title: 'Reading Business Financial Information',
      issued: 'Jan 2023',
      id: '66831005',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/3939a3f9-29fa-489a-b52a-3ec7a913c5f4',
    },
    {
      title: '5 Cs of Credit',
      issued: 'Jan 2023',
      id: '66274861',
      category: 'credit',
      categoryLabel: 'Credit & Risk',
      url: null,
    },
    {
      title: 'Modelling Risk with Monte Carlo Simulation',
      issued: 'Sep 2022',
      id: '59070586',
      category: 'credit',
      categoryLabel: 'Credit & Risk',
      url: 'https://credentials.corporatefinanceinstitute.com/d981d28e-0052-4447-86b5-662c34a28932',
    },
    {
      title: 'Power BI Financial Statements',
      issued: 'Oct 2022',
      id: '59600069',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/c891df83-da67-440f-9978-313ec921a7e5',
    },
    {
      title: 'Tableau Trading Dashboard',
      issued: 'Oct 2022',
      id: '59604052',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/617b845e-3c9b-47af-891d-c6e397a82c2c',
    },
    {
      title: 'Regression Analysis – Fundamentals & Practical Applications',
      issued: 'Oct 2022',
      id: '59663475',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/ccb7128b-2423-4fb1-b2c2-2c2b25353387',
    },
    {
      title: 'Tableau Fundamentals',
      issued: 'Oct 2022',
      id: '59591095',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/ae0ad7d0-9929-4f72-830c-a73915a50952',
    },
    {
      title: 'SQL Fundamentals',
      issued: 'Sep 2022',
      id: '59299275',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/df8e30d5-a8b7-4c3f-b7ea-5a7ad34d2f11',
    },
    {
      title: 'Power Pivot Fundamentals',
      issued: 'Sep 2022',
      id: '59295691',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/51512466-2935-477e-a423-bdb8fd475676',
    },
    {
      title: 'Classification – Fundamentals & Practical Applications',
      issued: 'Sep 2022',
      id: '59073789',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/602b7fe0-c254-46f9-9560-795501eb61ec',
    },
    {
      title: 'Python Fundamentals',
      issued: 'Sep 2022',
      id: '59072889',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/d85e2be9-a267-4ce4-a82b-a06e8eb7ee76',
    },
    {
      title: 'Power BI Fundamentals',
      issued: 'Sep 2022',
      id: '59069926',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/aebccab3-9ca6-41ae-89e4-0add4f266910',
    },
    {
      title: 'Power Query Fundamentals',
      issued: 'Sep 2022',
      id: '58883575',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/0edac542-21e6-4d83-913a-dccbc802a6d1',
    },
    {
      title: 'Data Science and Machine Learning Fundamentals',
      issued: 'Sep 2022',
      id: '58510730',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/61d090bb-3148-41b0-98a3-cd9c4da12971',
    },
    {
      title: 'Statistics Fundamentals',
      issued: 'Sep 2022',
      id: '58253532',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/11a8ec19-a9a2-47d2-8e2e-cce0267af47f',
    },
    {
      title: 'Introduction to Business Intelligence',
      issued: 'Sep 2022',
      id: '58058037',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/5a283f19-8bed-46c9-802e-d95e7674e42f',
    },
    {
      title: 'Financial Planning & Analysis (FP&A)',
      issued: 'Aug 2022',
      id: '56898911',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/4baac82b-fca6-4fd3-a137-b6a8b0cf46cc',
    },
    {
      title: 'Budgeting and Forecasting',
      issued: 'Aug 2022',
      id: '56897642',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/d29ef985-750b-417c-a594-9e5686ca6f34',
    },
    {
      title: 'FP&A Monthly Cash Flow Forecasting',
      issued: 'Aug 2022',
      id: '56485106',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/e8fbff5d-92b4-407d-bfff-09a9d6b6cc18',
    },
    {
      title: '3-Statement Modeling',
      issued: 'Aug 2022',
      id: '56177611',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/0bc888ad-46e8-46fa-a484-eba288775b1c',
    },
    {
      title: 'Business Valuation Modeling Part I',
      issued: 'Aug 2022',
      id: '56045864',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/775ef0ee-baf1-4346-924d-3122863a354d',
    },
    {
      title: 'Business Valuation Modeling Part II',
      issued: 'Aug 2022',
      id: '56216250',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/2c58d7ac-43dd-4e14-aace-1c6019e81f08',
    },
    {
      title: 'Scenario & Sensitivity Analysis',
      issued: 'Aug 2022',
      id: '56221390',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/91da31ac-6cfd-4321-a92e-a609f65f4a6f',
    },
    {
      title: 'Dashboards & Data Visualization',
      issued: 'Aug 2022',
      id: '56252739',
      category: 'bi',
      categoryLabel: 'BI & ML',
      url: 'https://credentials.corporatefinanceinstitute.com/d2947519-f36f-46e5-96da-dfc9a01373a4',
    },
    {
      title: 'Corporate & Business Strategy',
      issued: 'Aug 2022',
      id: '56179056',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/354370c4-b7d0-4bc5-9c12-39a2993421e4',
    },
    {
      title: 'PowerPoint & Pitchbooks',
      issued: 'Aug 2022',
      id: '56636878',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/fee6809a-572a-45c6-8a75-7bab12585190',
    },
    {
      title: 'Financial Analysis Fundamentals',
      issued: 'Aug 2022',
      id: '56599913',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/a9070359-1178-444c-9599-ff45a2d0f43c',
    },
    {
      title: 'Presentation of Financial Information',
      issued: 'Aug 2022',
      id: '56257960',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/36a37678-e1b6-429f-b194-0ada16ca6301',
    },
    {
      title: 'Macabacus Fundamentals',
      issued: 'Aug 2022',
      id: '56222334',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/98c4fc09-8ff2-424e-bc10-45f4405ad979',
    },
    {
      title: 'Advanced Excel Formulas & Functions',
      issued: 'Aug 2022',
      id: '56211813',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/72d0ce40-0378-4c9b-ae64-6fea4eb0fa6a',
    },
    {
      title: 'Accounting Principles and Standards',
      issued: 'Aug 2022',
      id: '56207927',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/cecf5462-de55-4575-b26e-2dd8bfb68547',
    },
    {
      title: 'Math for Finance Professionals',
      issued: 'Aug 2022',
      id: '56047208',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/6395fb75-2798-422b-97d7-9efc6aa34336',
    },
    {
      title: 'Capital IQ Fundamentals',
      issued: 'Aug 2022',
      id: '56042490',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/df653cf8-23b4-4eb6-afb6-58fe813869f9',
    },
    {
      title: 'Corporate Finance Fundamentals',
      issued: 'Jul 2022',
      id: '55740002',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/b7b39b37-e983-492d-8b1b-ef9ccfd22304',
    },
    {
      title: 'Excel Fundamentals – Formulas for Finance',
      issued: 'Jul 2022',
      id: '55498500',
      category: 'modeling',
      categoryLabel: 'Modeling & FP&A',
      url: 'https://credentials.corporatefinanceinstitute.com/466573ef-e5a0-4252-9259-0f05ea022584',
    },
    {
      title: 'Reading Financial Statements',
      issued: 'Jul 2022',
      id: '54740996',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/81552c77-fc8c-4773-b626-b4d85dc141ad',
    },
    {
      title: 'Accounting Fundamentals',
      issued: 'Jul 2022',
      id: '54736337',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/df38f217-0f10-4159-ad4e-a076d7f82c7d',
    },
    {
      title: 'Professional Ethics',
      issued: 'Jul 2022',
      id: '54573389',
      category: 'strategy',
      categoryLabel: 'Strategy',
      url: 'https://credentials.corporatefinanceinstitute.com/21ea6d05-053b-49de-9833-f46476ea53fe',
    },
  ];

  const grid = document.getElementById('credentials-grid');
  const statusEl = document.getElementById('vault-status');
  const toggleBtn = document.getElementById('toggle-all-creds');
  const searchInput = document.getElementById('credential-search');
  const countAllEl = document.getElementById('count-all');
  const filterChips = Array.from(document.querySelectorAll('.filter-chip'));

  const INITIAL_VISIBLE = 6;
  let activeFilter = 'all';
  let searchQuery = '';
  let showAll = false;

  if (countAllEl) {
    countAllEl.textContent = `(${CREDENTIALS.length})`;
  }

  const createCredentialCard = (item) => {
    const article = document.createElement('article');
    article.className = `cred-card${item.flagship ? ' is-flagship' : ''}`;

    const top = document.createElement('div');
    top.className = 'cred-top';

    const cat = document.createElement('span');
    cat.className = 'cred-cat';
    cat.textContent = item.categoryLabel;

    const date = document.createElement('span');
    date.className = 'cred-date';
    date.textContent = item.issued;

    top.append(cat, date);

    const title = document.createElement('h4');
    title.className = 'cred-title';
    title.textContent = item.title;

    article.append(top, title);

    if (item.url) {
      const link = document.createElement('a');
      link.className = 'cred-link';
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = `Verify · #${item.id} →`;
      article.appendChild(link);
    }

    return article;
  };

  const renderCredentials = () => {
    if (!grid) return;
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = CREDENTIALS.filter((item) => {
      const matchesCategory = activeFilter === 'all' || item.category === activeFilter;
      const matchesSearch =
        !normalizedQuery ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.categoryLabel.toLowerCase().includes(normalizedQuery) ||
        item.id.includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });

    grid.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No certifications match that search.';
      grid.appendChild(empty);
      if (statusEl) statusEl.textContent = '0 results';
      if (toggleBtn) toggleBtn.hidden = true;
      return;
    }

    const shouldTruncate = activeFilter === 'all' && !normalizedQuery && !showAll;
    const visibleItems = shouldTruncate ? filtered.slice(0, INITIAL_VISIBLE) : filtered;

    const fragment = document.createDocumentFragment();
    visibleItems.forEach((item) => fragment.appendChild(createCredentialCard(item)));
    grid.appendChild(fragment);

    if (statusEl) {
      statusEl.textContent = `Showing ${visibleItems.length} of ${filtered.length} verified certifications`;
    }

    if (toggleBtn) {
      const canExpand = activeFilter === 'all' && !normalizedQuery && filtered.length > INITIAL_VISIBLE;
      toggleBtn.hidden = !canExpand;
      toggleBtn.textContent = showAll
        ? 'Show Top 6'
        : `View All ${filtered.length} Credentials`;
    }
  };

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeFilter = chip.dataset.filter || 'all';
      showAll = false;
      filterChips.forEach((c) => {
        const selected = c === chip;
        c.classList.toggle('is-active', selected);
        c.setAttribute('aria-selected', String(selected));
      });
      renderCredentials();
    });
  });

  searchInput?.addEventListener('input', (event) => {
    searchQuery = event.target.value;
    renderCredentials();
  });

  toggleBtn?.addEventListener('click', () => {
    showAll = !showAll;
    renderCredentials();
  });

  renderCredentials();

  /* ------------------------------------------------------------------------
     9. Interactive 3D Book Flip
     ------------------------------------------------------------------------ */
  const book3d = document.getElementById('book-3d');
  const flipBookBtn = document.getElementById('flip-book-btn');

  const toggleBookFlip = () => {
    if (!book3d) return;
    const isFlipped = book3d.classList.toggle('is-flipped');
    book3d.setAttribute('aria-pressed', String(isFlipped));
    if (flipBookBtn) {
      flipBookBtn.textContent = isFlipped ? 'View Front Cover' : 'Preview Back Cover';
    }
  };

  book3d?.addEventListener('click', toggleBookFlip);
  book3d?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleBookFlip();
    }
  });
  flipBookBtn?.addEventListener('click', toggleBookFlip);

  /* ------------------------------------------------------------------------
     10. Contact Form (Netlify Forms, with email fallback) & Dialog
     ------------------------------------------------------------------------ */
  const CONTACT_EMAIL = 'thephilipsayeni@gmail.com';
  const contactForm = document.getElementById('contact-form');
  const formError = document.getElementById('form-error');
  const inquiryDialog = document.getElementById('inquiry-dialog');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogSummary = document.getElementById('dialog-summary');
  const dialogMailtoLink = document.getElementById('dialog-mailto-link');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const closeDialogBtn = document.getElementById('close-dialog-btn');

  contactForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const topic = String(formData.get('topic') || '').trim();
    const message = String(formData.get('message') || '').trim();

    if (!name || !email || !topic || !message) {
      if (formError) {
        formError.textContent = 'Please complete all fields.';
        formError.hidden = false;
      }
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (formError) {
        formError.textContent = 'Please enter a valid email address.';
        formError.hidden = false;
      }
      return;
    }

    if (formError) formError.hidden = true;

    const subject = encodeURIComponent(`[Website Inquiry] ${topic} — ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`
    );
    const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    if (dialogMailtoLink) {
      dialogMailtoLink.href = mailtoUrl;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const submitLabel = submitBtn?.textContent;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
    }

    let sent = false;
    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString()
      });
      sent = response.ok;
    } catch {
      sent = false;
    }

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = submitLabel;
    }

    // If the form could not be delivered, offer email instead so no inquiry is lost
    if (dialogTitle) {
      dialogTitle.textContent = sent ? 'Inquiry Sent' : 'Please Send by Email';
    }
    if (dialogSummary) {
      dialogSummary.textContent = sent
        ? `Thank you, ${name}. Your message has been received and you will get a reply at ${email}.`
        : `Your message could not be sent from this page. Open your email app to send it to ${CONTACT_EMAIL}, or copy the address.`;
    }
    if (dialogMailtoLink) dialogMailtoLink.hidden = sent;
    if (copyEmailBtn) copyEmailBtn.hidden = sent;

    if (copyEmailBtn) {
      copyEmailBtn.textContent = 'Copy Email';
    }

    if (inquiryDialog && typeof inquiryDialog.showModal === 'function') {
      inquiryDialog.showModal();
    }

    if (sent) contactForm.reset();
  });

  copyEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      copyEmailBtn.textContent = 'Copied!';
    } catch {
      copyEmailBtn.textContent = CONTACT_EMAIL;
    }
  });

  closeDialogBtn?.addEventListener('click', () => inquiryDialog?.close());
  inquiryDialog?.addEventListener('click', (event) => {
    if (event.target === inquiryDialog) inquiryDialog.close();
  });

  /* ------------------------------------------------------------------------
     11. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
