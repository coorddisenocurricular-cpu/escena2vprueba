/**
 * main.js — UVP Propuesta de Actualización Curricular · Lic. en Pedagogía 2026
 * Vanilla JS, ES6+, sin dependencias.
 * Selectores sincronizados con index.html.
 */

/* ─────────────────────────────────────────────
   1. NAVBAR — scroll + nav-scrolled class
───────────────────────────────────────────── */
function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('nav-scrolled', window.scrollY > 50);
  }, { passive: true });
}

/* ─────────────────────────────────────────────
   2. HAMBURGER MENU MÓVIL
───────────────────────────────────────────── */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('nav-mobile');
  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Cerrar al hacer clic en cualquier enlace del menú móvil
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ─────────────────────────────────────────────
   3. ANIMATE ON SCROLL — IntersectionObserver
───────────────────────────────────────────── */
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
}

/* ─────────────────────────────────────────────
   4. TABS — MAPA CURRICULAR (#plan)
   Estructura HTML: .tab-btn[data-tab="N"] / .tab-panel#tab-sem-N
───────────────────────────────────────────── */
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn[data-tab]');
  const tabPanels = document.querySelectorAll('.tab-panel');
  if (!tabBtns.length) return;

  const activateTab = (targetNum) => {
    tabBtns.forEach(btn => {
      const isActive = btn.dataset.tab === targetNum;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    tabPanels.forEach(panel => {
      const panelNum = panel.id.replace('tab-sem-', '');
      panel.classList.toggle('active', panelNum === targetNum);
    });
  };

  // Primer tab activo por defecto (ya marcado en HTML, pero re-activamos por JS)
  activateTab('1');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));

    // Accesibilidad: navegación con teclado
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const allBtns = [...tabBtns];
        const idx = allBtns.indexOf(btn);
        const next = e.key === 'ArrowRight'
          ? allBtns[(idx + 1) % allBtns.length]
          : allBtns[(idx - 1 + allBtns.length) % allBtns.length];
        next.focus();
        activateTab(next.dataset.tab);
      }
    });
  });
}

/* ─────────────────────────────────────────────
   5. ACCORDION — PROBLEMAS (#propuesta)
   Clase .open en .problem-card, max-height animado
───────────────────────────────────────────── */
function initAccordion() {
  const cards = document.querySelectorAll('.problem-card');
  if (!cards.length) return;

  cards.forEach(card => {
    const header = card.querySelector('.problem-header');
    const body   = card.querySelector('.problem-body');
    if (!header || !body) return;

    header.addEventListener('click', () => {
      const isOpen = card.classList.contains('open');

      // Cerrar todos
      cards.forEach(c => {
        c.classList.remove('open');
        const b = c.querySelector('.problem-body');
        if (b) b.style.maxHeight = '0';
        const h = c.querySelector('.problem-header');
        if (h) h.setAttribute('aria-expanded', 'false');
      });

      // Abrir el clickeado si estaba cerrado
      if (!isOpen) {
        card.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
        header.setAttribute('aria-expanded', 'true');
      }
    });

    // Teclado
    header.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        header.click();
      }
    });
  });
}

/* ─────────────────────────────────────────────
   6. ACTIVE NAV LINK — sección visible
───────────────────────────────────────────── */
function initActiveNav() {
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a[href^="#"], .nav-mobile a[href^="#"]');
  if (!navLinks.length) return;

  const activate = id => {
    navLinks.forEach(link => {
      link.classList.toggle('nav-active', link.getAttribute('href') === `#${id}`);
    });
  };

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) activate(entry.target.id);
      });
    },
    { rootMargin: '-30% 0px -60% 0px' }
  );

  sections.forEach(s => observer.observe(s));
}

/* ─────────────────────────────────────────────
   7. SMOOTH SCROLL — todos los enlaces #anchor
───────────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 60;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ─────────────────────────────────────────────
   INIT
───────────────────────────────────────────── */
/* ─────────────────────────────────────────────
   MODAL DE PROGRAMA ACADÉMICO
───────────────────────────────────────────── */
let programsData = {};

function openModal(key, accentColor) {
  const program = programsData[key];
  if (!program) return;

  const overlay   = document.getElementById('programModal');
  const badge     = document.getElementById('modalKeyBadge');
  const title     = document.getElementById('modal-title');
  const descText  = document.getElementById('modalDescText');
  const unitsList = document.getElementById('modalUnitsList');
  const compsList = document.getElementById('modalCompsList');
  const unitsSection = document.getElementById('modalUnits');
  const compsSection = document.getElementById('modalComps');

  // Badge with accent color
  badge.textContent = key.startsWith('OPT-') ? 'Optativa' : key;
  badge.style.background = accentColor || 'var(--brand-gradient)';

  title.textContent = program.name || '';
  descText.textContent = program.description || 'Descripción en elaboración.';

  // Units
  unitsList.innerHTML = '';
  const units = program.units || [];
  if (units.length > 0) {
    units.forEach(u => {
      const li = document.createElement('li');
      li.textContent = u;
      unitsList.appendChild(li);
    });
    unitsSection.hidden = false;
  } else {
    unitsSection.hidden = true;
  }

  // Competencies (filter out duplicates of description)
  compsList.innerHTML = '';
  const comps = (program.competencies || []).filter(c =>
    c && c.trim() && c.trim() !== (program.description || '').trim()
  );
  if (comps.length > 0) {
    comps.forEach(c => {
      const li = document.createElement('li');
      li.textContent = c;
      compsList.appendChild(li);
    });
    compsSection.hidden = false;
  } else {
    compsSection.hidden = true;
  }

  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('modalClose').focus();
}

function closeModal() {
  const overlay = document.getElementById('programModal');
  overlay.hidden = true;
  document.body.style.overflow = '';
}

function initProgramModals() {
  fetch('data/programs.json')
    .then(r => r.json())
    .then(data => {
      programsData = data;

      // Subject cards — key from .subject-key badge text
      document.querySelectorAll('.subject-card').forEach(card => {
        const keyEl = card.querySelector('.subject-key');
        if (!keyEl) return;
        const key = keyEl.textContent.trim();
        const color = card.style.borderLeftColor || '#E02060';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Ver programa de ${programsData[key]?.name || key}`);

        const activate = () => openModal(key, color);
        card.addEventListener('click', activate);
        card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }});
      });

      // Elective cards — key from data-program-key attribute
      document.querySelectorAll('.elective-subject-card[data-program-key]').forEach(card => {
        const key = card.dataset.programKey;
        const borderColor = card.style.borderLeftColor || '#E02060';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Ver programa de ${programsData[key]?.name || key}`);

        const activate = () => openModal(key, borderColor);
        card.addEventListener('click', activate);
        card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }});
      });
    })
    .catch(() => {}); // silent fail if JSON not found

  // Close modal events
  const overlay = document.getElementById('programModal');
  const closeBtn = document.getElementById('modalClose');
  if (!overlay || !closeBtn) return;

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !overlay.hidden) closeModal(); });
}

/* ─────────────────────────────────────────────
   MODAL DE PROYECTOS DE INTERVENCIÓN
───────────────────────────────────────────── */
let projectsData = {};

function openProjectModal(key) {
  const project = projectsData[key];
  if (!project) return;

  const overlay  = document.getElementById('projectModal');
  const badge    = document.getElementById('pmodalEjeBadge');
  const title    = document.getElementById('pmodal-title');
  const subtitle = document.getElementById('pmodalSubtitle');
  const alumnas  = document.getElementById('pmodalAlumnas');
  const problema = document.getElementById('pmodalProblema');
  const objetivo = document.getElementById('pmodalObjetivo');
  const fasesList = document.getElementById('pmodalFases');
  const indicList  = document.getElementById('pmodalIndicadores');
  const recursos  = document.getElementById('pmodalRecursos');
  const header    = document.getElementById('projectModalHeader');

  // Color accent
  const color = project.color || '#E02060';
  badge.textContent = project.eje + ' — ' + project.ejeTitulo;
  badge.style.background = color;

  // Header border
  header.style.borderBottom = '3px solid ' + color;

  title.textContent    = project.title || '';
  subtitle.textContent = project.subtitle || '';

  // Alumnas chips
  alumnas.innerHTML = '';
  (project.alumnas || []).forEach(a => {
    const chip = document.createElement('span');
    chip.className = 'pmodal-alumna-chip';
    chip.textContent = a;
    alumnas.appendChild(chip);
  });

  problema.textContent = project.problema || '';
  objetivo.textContent = project.objetivo || '';

  // Fases
  fasesList.innerHTML = '';
  (project.fases || []).forEach(f => {
    const li = document.createElement('li');
    li.textContent = f;
    fasesList.appendChild(li);
  });

  // Indicadores
  indicList.innerHTML = '';
  (project.indicadores || []).forEach(i => {
    const li = document.createElement('li');
    li.textContent = i;
    indicList.appendChild(li);
  });

  recursos.textContent = project.recursos || '';

  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('projectModalClose').focus();
}

function closeProjectModal() {
  const overlay = document.getElementById('projectModal');
  overlay.hidden = true;
  document.body.style.overflow = '';
}

function initProjectModals() {
  fetch('data/projects.json')
    .then(r => r.json())
    .then(data => {
      projectsData = data;

      document.querySelectorAll('.proyecto-card[data-project-key], .proyecto-btn').forEach(el => {
        const card = el.closest('[data-project-key]') || el;
        const key  = card.dataset.projectKey;
        if (!key) return;

        const activate = (e) => {
          e.stopPropagation();
          openProjectModal(key);
        };

        card.addEventListener('click', activate);
        card.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProjectModal(key); }
        });
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
      });
    })
    .catch(() => {});

  const overlay  = document.getElementById('projectModal');
  const closeBtn = document.getElementById('projectModalClose');
  if (!overlay || !closeBtn) return;

  closeBtn.addEventListener('click', closeProjectModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeProjectModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay && !overlay.hidden) closeProjectModal();
  });
}

/* ─────────────────────────────────────────────
   INIT
───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileNav();
  initScrollAnimations();
  initTabs();
  initAccordion();
  initActiveNav();
  initSmoothScroll();
  initProgramModals();
  initProjectModals();
});
