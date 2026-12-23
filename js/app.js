document.documentElement.classList.add('js');

(() => {
  const pad2 = (value) => String(value).padStart(2, '0');
  const el = (tag, className = '', text = null) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== null) node.textContent = text;
    return node;
  };
  const svgFrom = (markup) => {
    const box = document.createElement('div');
    box.innerHTML = markup;
    return box.firstElementChild;
  };

  const ARROW = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8 3.5L12.5 8 8 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const INDUSTRY_ICONS = {
    petrochemical: '<svg class="industry-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><rect x="10" y="5" width="10" height="22" rx="2"/><path d="M10 11h10M10 16h10M10 21h10M20 9h6v6"/></svg>',
    mining: '<svg class="industry-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M3 26h26M5 26l8.5-14 5 8 3-4.5L27 26"/></svg>',
    cement: '<svg class="industry-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="8"/><circle cx="16" cy="16" r="3"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5M6.8 6.8l3.5 3.5M21.7 21.7l3.5 3.5M25.2 6.8l-3.5 3.5M10.3 21.7l-3.5 3.5"/></svg>',
    steel: '<svg class="industry-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h22M5 7v4h9v10H5v4h22v-4h-9V11h9V7"/></svg>'
  };

  const PROJECT_ART = {
    roller: '<svg viewBox="0 0 320 200" fill="none" stroke="#C9D3DD" stroke-width="1.5" aria-hidden="true"><ellipse cx="78" cy="100" rx="16" ry="30"/><path d="M78 70h164a16 30 0 010 60H78"/><ellipse cx="242" cy="100" rx="16" ry="30"/><path d="M30 100h260" stroke="#6E9CC4" stroke-dasharray="5 7" opacity=".8"/><path d="M120 130l-14 28h28zM200 130l-14 28h28z"/></svg>',
    housing: '<svg viewBox="0 0 320 200" fill="none" stroke="#C9D3DD" stroke-width="1.5" aria-hidden="true"><circle cx="160" cy="100" r="54"/><circle cx="160" cy="100" r="34"/><circle cx="160" cy="100" r="10"/><circle cx="204" cy="100" r="3.5"/><circle cx="182" cy="138" r="3.5"/><circle cx="138" cy="138" r="3.5"/><circle cx="116" cy="100" r="3.5"/><circle cx="138" cy="62" r="3.5"/><circle cx="182" cy="62" r="3.5"/><path d="M160 46V16M146 16h28M214 100h44M244 86v28" stroke="#6E9CC4"/></svg>',
    shaft: '<svg viewBox="0 0 320 200" fill="none" stroke="#C9D3DD" stroke-width="1.5" aria-hidden="true"><path d="M40 88h240M40 112h240M40 88v24M280 88v24"/><path d="M80 76l16 48 16-48 16 48 16-48 16 48 16-48 16 48 16-48 16 48"/><path d="M20 100h280" stroke="#6E9CC4" stroke-dasharray="5 7" opacity=".8"/></svg>'
  };

  /* Bundled copy of the studio content, used when the page is opened without the backend */
  const FALLBACK_DATA = {
    site: {
      studio_email: 'info@vertan.com',
      location: 'Tehran, Iran',
      hours: 'Saturday to Thursday, 9:00 to 17:00'
    },
    studio_specs: [
      { label: '2D drafting', value: 'DWG, DXF, PDF' },
      { label: '3D modeling', value: 'STEP, STL, OBJ' },
      { label: 'Reverse engineering', value: 'Measure to model' },
      { label: 'Documentation', value: 'GD&T notes and BOM' },
      { label: 'Typical project', value: '5 to 10 days' }
    ],
    services: [
      {
        title: '2D technical drafting',
        description: 'Plan, elevation and section views with dimensions, tolerances and material notes, laid out to drafting standards and ready to print.',
        tags: ['DWG', 'DXF', 'GD&T'],
        order: 1
      },
      {
        title: '3D modeling',
        description: 'Solid models of tools and machine parts, built for manufacture and clean enough to quote directly from.',
        tags: ['STEP', 'STL', 'Assemblies'],
        order: 2
      },
      {
        title: 'Reverse engineering',
        description: 'Bring a worn part, a failed tool or a photograph. We measure it, rebuild it and return a model that can be made again.',
        tags: ['Measurement', 'Rebuild', 'Fit checks'],
        order: 3
      },
      {
        title: 'Design for manufacturing',
        description: 'We adjust the geometry to the machines that will make it, so the drawing survives contact with the workshop.',
        tags: ['DFM', 'Tolerances', 'Material'],
        order: 4
      }
    ],
    industries: [
      { name: 'Steel', slug: 'steel', description: 'Rolls, guides and wear parts for rolling mills, drawn for repair and replacement.', icon: 'steel', order: 1 },
      { name: 'Petrochemical', slug: 'petrochemical', description: 'Pump bodies, valve parts and exchangers documented for alloy fabrication.', icon: 'petrochemical', order: 2 },
      { name: 'Mining', slug: 'mining', description: 'Crusher liners, teeth and shafts modeled to survive impact and abrasion.', icon: 'mining', order: 3 },
      { name: 'Cement', slug: 'cement', description: 'Kiln rollers, girth gears and trunnions documented for long service.', icon: 'cement', order: 4 }
    ],
    projects: [
      { title: 'Screw press shaft', summary: 'Rebuilt from a worn original and redrawn for machining.', sector: 'Steel', deliverable: '2D and 3D', size_label: '\u00d8215 x 1180 mm', material: '', art: 'shaft', figure: 'Fig. 02', drawing_number: 'VT-1180' },
      { title: 'Kiln support roller', summary: 'Measured on site and modeled with running clearances.', sector: 'Cement', deliverable: '3D model', size_label: '\u00d8900 x 1600 mm', material: '', art: 'roller', figure: 'Fig. 03', drawing_number: 'VT-0900' },
      { title: 'Pump housing', summary: 'Photographed, measured and modeled for a spare casting.', sector: 'Petrochemical', deliverable: 'Reverse engineering', size_label: '', material: 'Alloy steel', art: 'housing', figure: 'Fig. 04', drawing_number: 'VT-0620' }
    ],
    process_steps: [
      { title: 'Brief', description: 'Send sketches, photos or the part itself. We agree on scope, price and a delivery date.', order: 1 },
      { title: 'Draft', description: 'We rebuild the geometry in CAD and prepare the 2D drawing set.', order: 2 },
      { title: 'Review', description: 'You check the model and the drawings. We revise until the part is clear.', order: 3 },
      { title: 'Delivery', description: 'Native files, PDFs and a print ready drawing pack, handed over by email.', order: 4 }
    ]
  };

  /* ---------- Navigation ---------- */
  const header   = document.getElementById('siteHeader');
  const toggle   = document.getElementById('navToggle');
  const menu     = document.getElementById('navMenu');
  const dropItem = document.querySelector('.has-dropdown');
  const dropBtn  = dropItem.querySelector('.dropdown-toggle');
  const links    = document.querySelectorAll('.nav-link[href^="#"]');
  const mobileMQ = window.matchMedia('(max-width: 960px)');

  /* Shrink + shadow when scrolling */
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open && mobileMQ.matches);
    if (!open) setDropdown(false);
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));

  /* Dropdown */
  function setDropdown(open) {
    dropItem.classList.toggle('open', open);
    dropBtn.setAttribute('aria-expanded', open);
  }
  dropBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setDropdown(!dropItem.classList.contains('open'));
  });

  /* Close on outside click, Escape, link click, or resize to desktop */
  document.addEventListener('click', (e) => {
    if (!dropItem.contains(e.target)) setDropdown(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    setDropdown(false);
    if (menu.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  mobileMQ.addEventListener('change', () => setMenu(false));

  /* Highlight the link of the section currently in view */
  const sections = [...links]
    .map(l => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach(s => observer.observe(s));

  /* ---------- Site content from the backend ---------- */
  function hydrate(data) {
    const site = data.site || {};

    const dropdown = document.getElementById('industryDropdown');
    if (dropdown) {
      (data.industries || []).forEach((industry) => {
        const item = document.createElement('li');
        const link = el('a', '', industry.name);
        link.href = `#${industry.slug}`;
        item.appendChild(link);
        dropdown.appendChild(item);
      });
    }

    const specList = document.getElementById('studioSpecs');
    if (specList) {
      (data.studio_specs || []).forEach((spec) => {
        const row = document.createElement('div');
        row.appendChild(el('dt', '', spec.label));
        row.appendChild(el('dd', '', spec.value));
        specList.appendChild(row);
      });
    }

    const serviceList = document.getElementById('serviceList');
    if (serviceList) {
      (data.services || []).forEach((service) => {
        const row = el('article', 'cap-row');
        row.dataset.reveal = '';
        row.appendChild(el('span', 'cap-num', pad2(service.order)));
        const body = el('div', 'cap-body');
        body.appendChild(el('h3', '', service.title));
        body.appendChild(el('p', '', service.description));
        if (service.tags && service.tags.length) {
          const tags = el('div', 'tags');
          service.tags.forEach((tag) => tags.appendChild(el('span', 'tag', tag)));
          body.appendChild(tags);
        }
        row.appendChild(body);
        serviceList.appendChild(row);
      });
    }

    const industryGrid = document.getElementById('industryGrid');
    if (industryGrid) {
      (data.industries || []).forEach((industry) => {
        const card = el('article', 'industry-card');
        card.id = industry.slug;
        card.dataset.reveal = '';
        card.appendChild(el('span', 'industry-index', `S-${pad2(industry.order)}`));
        card.appendChild(svgFrom(INDUSTRY_ICONS[industry.icon] || INDUSTRY_ICONS.steel));
        card.appendChild(el('h3', '', industry.name));
        card.appendChild(el('p', '', industry.description));
        const link = el('a', 'card-link', 'Discuss a part');
        link.href = '#contact';
        link.appendChild(svgFrom(ARROW));
        card.appendChild(link);
        industryGrid.appendChild(card);
      });
    }

    const projectGrid = document.getElementById('projectGrid');
    if (projectGrid) {
      (data.projects || []).forEach((project) => {
        const card = el('article', 'project-card');
        card.dataset.reveal = '';

        const art = el('div', 'project-art');
        art.appendChild(el('span', 'project-anno anno-tl', project.figure));
        art.appendChild(el('span', 'project-anno anno-br', `Drg. ${project.drawing_number}`));
        art.appendChild(svgFrom(PROJECT_ART[project.art] || PROJECT_ART.shaft));
        card.appendChild(art);

        const body = el('div', 'project-body');
        body.appendChild(el('h3', '', project.title));
        body.appendChild(el('p', '', project.summary));

        const meta = el('dl', 'meta-table');
        const metaRow = (label, value) => {
          const row = el('div', 'meta-row');
          row.appendChild(el('dt', '', label));
          row.appendChild(el('dd', '', value));
          meta.appendChild(row);
        };
        metaRow('Sector', project.sector);
        metaRow('Deliverable', project.deliverable);
        if (project.size_label) metaRow('Size', project.size_label);
        if (project.material) metaRow('Material', project.material);
        body.appendChild(meta);

        card.appendChild(body);
        projectGrid.appendChild(card);
      });
    }

    const processGrid = document.getElementById('processGrid');
    if (processGrid) {
      (data.process_steps || []).forEach((step) => {
        const node = el('div', 'step');
        node.dataset.reveal = '';
        node.appendChild(el('span', 'step-num', pad2(step.order)));
        node.appendChild(el('h3', '', step.title));
        node.appendChild(el('p', '', step.description));
        processGrid.appendChild(node);
      });
    }

    const setText = (id, text, isLink = false) => {
      const node = document.getElementById(id);
      if (!node) return;
      node.textContent = text || '';
      if (isLink) node.href = `mailto:${text || ''}`;
    };
    setText('contactEmail', site.studio_email, true);
    setText('contactLocation', site.location);
    setText('contactHours', site.hours);
    setText('footerEmail', site.studio_email, true);
    setText('footerLocation', site.location);

    const form = document.getElementById('rfqForm');
    if (form && site.studio_email) form.dataset.studioEmail = site.studio_email;
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    document.querySelectorAll('[data-reveal-group]').forEach((group) => {
      group.querySelectorAll(':scope > [data-reveal]').forEach((node, i) => {
        node.style.transitionDelay = `${Math.min(i * 80, 320)}ms`;
      });
    });

    if (!('IntersectionObserver' in window)) {
      items.forEach(node => node.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

    items.forEach(node => io.observe(node));
  }

  const yearNode = document.getElementById('footerYear');
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());

  (async () => {
    let data = null;
    if (window.location.protocol !== 'file:') {
      try {
        const response = await fetch('api/site/', {
          headers: { 'Accept': 'application/json' },
          credentials: 'same-origin'
        });
        if (!response.ok) throw new Error(`Site data request failed with ${response.status}`);
        data = await response.json();
      } catch (error) {
        console.warn('Live site content unavailable, showing the bundled copy.', error);
      }
    }
    hydrate(data || FALLBACK_DATA);
    initReveal();
  })();
})();

/* ---------- Drawing request form ---------- */
(() => {
  const form = document.getElementById('rfqForm');
  if (!form) return;

  const status = document.getElementById('formStatus');
  const submit = document.getElementById('formSubmit');
  const success = document.getElementById('formSuccess');
  const successReference = document.getElementById('successReference');
  const MAX_FILES = 5;
  const MAX_FILE_SIZE = 25 * 1024 * 1024;

  const getCookie = (name) => {
    const entry = document.cookie.split('; ').find(row => row.startsWith(`${name}=`));
    return entry ? decodeURIComponent(entry.slice(name.length + 1)) : '';
  };

  const setStatus = (message, isError = false) => {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  };

  const setBusy = (busy) => {
    if (!submit) return;
    submit.disabled = busy;
    submit.classList.toggle('is-loading', busy);
    form.setAttribute('aria-busy', busy ? 'true' : 'false');
  };

  /* Success card and error line arrive as query parameters after a redirect */
  const params = new URLSearchParams(window.location.search);
  const reference = (params.get('inquiry') || '').trim();
  if (/^VT-(\d{4}|RFQ)-(\d{4})$/.test(reference) && success && successReference) {
    successReference.textContent = reference;
    success.hidden = false;
    form.hidden = true;
  }
  const formError = (params.get('formError') || '').trim();
  if (formError) setStatus(formError, true);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const files = form.querySelector('#rfqFiles')?.files || [];
    if (files.length > MAX_FILES) {
      setStatus(`Please attach no more than ${MAX_FILES} files.`, true);
      return;
    }
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        setStatus(`${file.name} is larger than 25 MB.`, true);
        return;
      }
    }

    setBusy(true);
    setStatus('Sending your request...');

    fetch(form.getAttribute('action') || 'inquiries/', {
      method: 'POST',
      body: new FormData(form),
      headers: {
        'X-Requested-With': 'fetch',
        'Accept': 'application/json',
        'X-CSRFToken': getCookie('csrftoken')
      },
      credentials: 'same-origin'
    })
      .then(async (response) => {
        let data = {};
        try { data = await response.json(); } catch (err) { /* non JSON response */ }
        if (!response.ok || !data.ok) {
          throw new Error(data.error || 'The request could not be sent. Please try again.');
        }
        return data;
      })
      .then((data) => {
        form.reset();
        form.hidden = true;
        if (successReference && data.reference) successReference.textContent = data.reference;
        if (success) {
          success.hidden = false;
          success.focus();
        }
        setStatus('');
      })
      .catch((error) => {
        const studioEmail = form.dataset.studioEmail || 'the studio';
        const message = error.name === 'TypeError'
          ? `Could not reach the server. Please try again, or email ${studioEmail}.`
          : error.message;
        setStatus(message, true);
      })
      .finally(() => setBusy(false));
  });
})();
