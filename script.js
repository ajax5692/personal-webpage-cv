document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const printBtn = document.getElementById('print-btn');
  const copyBtn = document.getElementById('copy-email-btn');
  const toastEl = document.getElementById('toast');

  // Toast helper
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2200);
  }

  // 1. Dark Mode Toggle (persisted in localStorage)
  const savedTheme = localStorage.getItem('cv-theme');
  if (savedTheme === 'dark') {
    root.setAttribute('data-theme', 'dark');
    if (themeToggle) {
      themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = root.getAttribute('data-theme') === 'dark';
      if (isDark) {
        root.removeAttribute('data-theme');
        localStorage.setItem('cv-theme', 'light');
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
      } else {
        root.setAttribute('data-theme', 'dark');
        localStorage.setItem('cv-theme', 'dark');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
      }
    });
  }

  // 2. Save / Print PDF
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // 3. Copy Profile URL
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        showToast('Profile URL copied to clipboard!');
      } catch {
        showToast('Unable to copy URL');
      }
    });
  }

  // 4. Interactive Skill Filtering
  const skillPills = document.querySelectorAll('.skill-pill');
  const clearFilterBtn = document.getElementById('clear-skill-filter');
  const filterStatus = document.getElementById('filter-status');
  const timelineEntries = document.querySelectorAll('.timeline-entry');
  const projectBlocks = document.querySelectorAll('.project-block');
  let activeSkill = null;

  function applySkillFilter(skill, label) {
    activeSkill = skill;

    skillPills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.skill === skill);
    });

    if (!skill) {
      timelineEntries.forEach((el) => el.classList.remove('is-dimmed', 'is-highlighted'));
      projectBlocks.forEach((el) => el.classList.remove('is-dimmed', 'is-highlighted'));
      if (clearFilterBtn) clearFilterBtn.hidden = true;
      if (filterStatus) filterStatus.hidden = true;
      return;
    }

    if (clearFilterBtn) clearFilterBtn.hidden = false;
    if (filterStatus) {
      filterStatus.textContent = `Filtered by: ${label}`;
      filterStatus.hidden = false;
    }

    timelineEntries.forEach((entry) => {
      const skills = (entry.dataset.skills || '').split(/\s+/);
      const matches = skills.includes(skill);
      entry.classList.toggle('is-highlighted', matches);
      entry.classList.toggle('is-dimmed', !matches);
    });

    projectBlocks.forEach((block) => {
      const skills = (block.dataset.skills || '').split(/\s+/);
      const matches = skills.includes(skill);
      block.classList.toggle('is-highlighted', matches);
      block.classList.toggle('is-dimmed', !matches);
    });
  }

  skillPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const skill = pill.dataset.skill;
      if (activeSkill === skill) {
        applySkillFilter(null, '');
      } else {
        applySkillFilter(skill, pill.textContent.trim());
      }
    });
  });

  if (clearFilterBtn) {
    clearFilterBtn.addEventListener('click', () => applySkillFilter(null, ''));
  }

  // 5. Collapsible Project Details
  document.querySelectorAll('.details-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const block = btn.closest('.project-block');
      if (!block) return;
      const isCollapsed = block.classList.toggle('is-collapsed');
      btn.setAttribute('aria-expanded', String(!isCollapsed));
    });
  });

  // 6. Scroll-Spy for Quick Navigation
  const navLinks = document.querySelectorAll('.quick-nav .nav-link');
  const sections = ['summary', 'experience', 'education']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (sections.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
});
