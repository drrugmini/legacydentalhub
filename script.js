/* ==========================================================================
   Legacy Dental Hub — Interactive Navigation, Booking Calendar & Callback UX
   ========================================================================== */

(function () {
  const WHATSAPP_NUMBER = '917012291488';

  // Footer dynamic year
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // Quiet-luxury scroll reveal (respects reduced motion)
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Sticky header elevation on scroll
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile / Tablet Navigation Drawer
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');

  function setDrawerOpen(open) {
    if (!drawer || !backdrop || !menuBtn) return;
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuBtn && drawer && backdrop) {
    menuBtn.addEventListener('click', () => setDrawerOpen(true));
    backdrop.addEventListener('click', () => setDrawerOpen(false));
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawerOpen(false));
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    });
  }

  // Interactive Appointment Booking Calendar (present on index.html)
  const calGrid = document.getElementById('calendarGrid');
  const calTitle = document.getElementById('calMonthTitle');
  const prevBtn = document.getElementById('calPrev');
  const nextBtn = document.getElementById('calNext');
  const dateSummary = document.getElementById('dateSummary');
  const whatsappSubmit = document.getElementById('requestBooking');
  const topicSelect = document.getElementById('bookingTopic');
  const slotButtons = document.querySelectorAll('.slot-pill');
  const bookingCard = document.getElementById('bookingCard');

  if (!calGrid || !calTitle) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + 3, 1);

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDate = null;
  let selectedSlot = 'Morning (9:30 AM – 12:30 PM)';

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  function isUnavailable(date) {
    // Past dates, Sundays (0), and December 25
    if (date < today) return true;
    if (date.getDay() === 0) return true;
    if (date.getMonth() === 11 && date.getDate() === 25) return true;
    return false;
  }

  function formatReadableDate(date) {
    return date.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function updateSummary() {
    if (!selectedDate) {
      dateSummary.textContent = 'Select an available day on the calendar to continue.';
      whatsappSubmit.disabled = true;
      return;
    }
    const topic = topicSelect && topicSelect.value ? ` · ${topicSelect.value}` : '';
    dateSummary.textContent = `${formatReadableDate(selectedDate)} · ${selectedSlot}${topic}`;
    whatsappSubmit.disabled = false;
  }

  function renderCalendar() {
    calTitle.textContent = `${monthNames[viewMonth]} ${viewYear}`;
    calGrid.innerHTML = '';

    const currentViewDate = new Date(viewYear, viewMonth, 1);
    prevBtn.disabled = currentViewDate <= minMonth;
    nextBtn.disabled = currentViewDate >= maxMonth;

    const firstDayIdx = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < firstDayIdx; i++) {
      const spacer = document.createElement('span');
      spacer.className = 'cal-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      calGrid.appendChild(spacer);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      d.setHours(0, 0, 0, 0);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'calendar-day';
      btn.textContent = String(day);
      btn.setAttribute('aria-label', formatReadableDate(d));

      const disabled = isUnavailable(d);
      btn.disabled = disabled;

      if (d.getTime() === today.getTime()) {
        btn.classList.add('is-today');
      }

      if (selectedDate && d.getTime() === selectedDate.getTime()) {
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
      }

      if (!disabled) {
        btn.addEventListener('click', () => {
          selectedDate = d;
          renderCalendar();
          updateSummary();
        });
      }

      calGrid.appendChild(btn);
    }
  }

  prevBtn.addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    renderCalendar();
  });

  nextBtn.addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    renderCalendar();
  });

  slotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      slotButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      selectedSlot = btn.dataset.slot || selectedSlot;
      updateSummary();
    });
  });

  if (topicSelect) topicSelect.addEventListener('change', updateSummary);

  // Build formatted WhatsApp booking request
  whatsappSubmit.addEventListener('click', () => {
    if (!selectedDate) return;
    const topic = topicSelect && topicSelect.value ? topicSelect.value : 'General dental consultation';
    const msg = [
      'Hello Legacy Dental Hub,',
      'I would like to request an appointment:',
      `• Preferred Date: ${formatReadableDate(selectedDate)}`,
      `• Preferred Time: ${selectedSlot}`,
      `• Treatment Topic: ${topic}`
    ].join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener');
  });

  // Pre-select Treatment Topic when clicking service CTAs
  document.querySelectorAll('[data-select-topic]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const topicVal = trigger.getAttribute('data-select-topic');
      if (topicVal && topicSelect) {
        topicSelect.value = topicVal;
      }
      updateSummary();

      if (bookingCard) {
        bookingCard.classList.remove('is-highlighted');
        void bookingCard.offsetWidth;
        bookingCard.classList.add('is-highlighted');
        setTimeout(() => bookingCard.classList.remove('is-highlighted'), 2200);
      }
    });
  });

  // Pre-select topic via URL query parameter (e.g. index.html?topic=...#booking)
  const params = new URLSearchParams(window.location.search);
  if (params.get('topic') && topicSelect) {
    topicSelect.value = params.get('topic');
  }

  // Callback Form Toggle & Submission
  const callbackToggle = document.getElementById('callbackToggle');
  const callbackPanel = document.getElementById('callbackPanel');
  const callbackForm = document.getElementById('callbackForm');
  const callbackStatus = document.getElementById('callbackStatus');

  if (callbackToggle && callbackPanel) {
    callbackToggle.addEventListener('click', () => {
      const open = !callbackPanel.classList.contains('is-open');
      callbackPanel.classList.toggle('is-open', open);
      callbackToggle.setAttribute('aria-expanded', String(open));
      callbackToggle.textContent = open
        ? 'Hide callback request form'
        : 'Prefer a callback? Leave your number';
    });
  }

  if (callbackForm && callbackStatus) {
    callbackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cbName').value.trim();
      const phone = document.getElementById('cbPhone').value.trim();
      const note = document.getElementById('cbNote').value.trim();
      if (!name || !phone) return;

      const dateStr = selectedDate ? formatReadableDate(selectedDate) : 'Next available day';
      const topic = topicSelect && topicSelect.value ? topicSelect.value : 'General consultation';

      const mailSubject = `Callback Request — ${name} (${dateStr})`;
      const mailBody = [
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Preferred Date: ${dateStr}`,
        `Preferred Time: ${selectedSlot}`,
        `Topic: ${topic}`,
        note ? `Notes: ${note}` : ''
      ].filter(Boolean).join('\n');

      const mailtoHref = `mailto:drrugmini@legacydental.in?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
      const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Callback Request:\n' + mailBody)}`;

      callbackStatus.innerHTML = `
        <strong>Thank you, ${name.replace(/</g, '&lt;')}.</strong> Your request details for <em>${dateStr} (${selectedSlot})</em> are ready.
        <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;">
          <a class="btn sm" href="${waHref}" target="_blank" rel="noopener">Send via WhatsApp →</a>
          <a class="btn sm ghost" href="${mailtoHref}">Send via Email</a>
        </div>
      `;
      callbackStatus.classList.add('is-visible');
      callbackForm.reset();
    });
  }

  // True 360° Circular Care Wheel + Quick Symptom Filter
  const symptomPills = document.querySelectorAll('.symptom-pill');
  const arcNodes = document.querySelectorAll('.arc-node');
  const arcActiveGroup = document.getElementById('arcActiveGroup');
  const arcNum = document.getElementById('arcNum');
  const arcTag = document.getElementById('arcTag');
  const arcTitle = document.getElementById('arcTitle');
  const arcDesc = document.getElementById('arcDesc');
  const arcBtn = document.getElementById('arcBtn');

  function setActiveArc(node) {
    if (!node || !arcTitle) return;
    arcNodes.forEach((n) => {
      const active = n === node;
      n.classList.toggle('is-active', active);
      n.setAttribute('aria-selected', String(active));
    });

    const idx = parseInt(node.dataset.index || '0', 10);
    if (arcActiveGroup) {
      arcActiveGroup.style.transform = `rotate(${idx * 45}deg)`;
    }

    arcNum.textContent = node.dataset.num || '';
    arcTag.textContent = node.dataset.tag || '';
    arcTitle.textContent = node.dataset.title || '';
    arcDesc.textContent = node.dataset.desc || '';
    arcBtn.textContent = node.dataset.cta || 'Read more →';
    arcBtn.setAttribute('href', node.dataset.href || '#booking');

    const topic = node.getAttribute('data-select-topic');
    if (topic) {
      arcBtn.setAttribute('data-select-topic', topic);
    } else {
      arcBtn.removeAttribute('data-select-topic');
    }
  }

  if (arcNodes.length) {
    arcNodes.forEach((node) => {
      node.addEventListener('click', () => setActiveArc(node));
    });

    if (arcBtn) {
      arcBtn.addEventListener('click', () => {
        const topicVal = arcBtn.getAttribute('data-select-topic');
        if (topicVal && topicSelect) {
          topicSelect.value = topicVal;
          updateSummary();
          if (bookingCard) {
            bookingCard.classList.remove('is-highlighted');
            void bookingCard.offsetWidth;
            bookingCard.classList.add('is-highlighted');
            setTimeout(() => bookingCard.classList.remove('is-highlighted'), 2200);
          }
        }
      });
    }

    setActiveArc(arcNodes[0]);
  }

  if (symptomPills.length && arcNodes.length) {
    symptomPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const filter = pill.dataset.filter || 'all';
        symptomPills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-pressed', String(active));
        });

        let firstMatch = null;
        arcNodes.forEach((node) => {
          if (filter === 'all') {
            node.classList.remove('is-dimmed', 'is-matched');
            return;
          }
          const cats = (node.dataset.categories || '').split(/\s+/);
          const match = cats.includes(filter);
          node.classList.toggle('is-matched', match);
          node.classList.toggle('is-dimmed', !match);
          if (match && !firstMatch) firstMatch = node;
        });

        if (firstMatch) {
          setActiveArc(firstMatch);
        } else if (filter === 'all') {
          setActiveArc(arcNodes[0]);
        }
      });
    });
  }

  // Interactive Tooth-Layer Educational Guide (Enamel -> Dentin -> Pulp -> Root & Bone)
  const layerData = {
    enamel: {
      stage: 'Layer 01 · Early Prevention',
      title: 'Enamel — Your Protective Outer Shield',
      role: 'The hard, luminous mineral shell that shields teeth from everyday chewing, acids, and temperature changes.',
      signs: 'Usually zero pain at this stage — may show surface staining, plaque buildup, or subtle chalky spots.',
      care: 'Simple routine dental check-ups, painless professional teeth cleaning, and early preventive care keep enamel strong and help avoid major procedures.',
      primaryHref: 'preventive-family-dentistry.html',
      primaryLabel: 'Explore Preventive Care →',
      bookingTopic: 'Routine check-up & cleaning',
      bookingLabel: 'Book a Check-up'
    },
    dentin: {
      stage: 'Layer 02 · Early Restoration',
      title: 'Dentin — The Sensitive Supporting Layer',
      role: 'Beneath enamel lies living dentin with microscopic tubules that transmit cold, sweet, or biting sensations.',
      signs: 'Brief sensitivity to cold water or sweets, minor enamel wear, chipped edges, or early-to-moderate cavities.',
      care: 'Conservative tooth-coloured restorations, custom porcelain veneers, or durable zirconia crowns seal and strengthen the tooth comfortably before deeper pain starts.',
      primaryHref: 'restorative-dentistry.html',
      primaryLabel: 'Explore Restorative Care →',
      bookingTopic: 'Zirconia crowns / Restorative care',
      bookingLabel: 'Book Consultation'
    },
    pulp: {
      stage: 'Layer 03 · Pain Relief & Tooth Preservation',
      title: 'Pulp — The Inner Nerve & Vitality Core',
      role: 'The soft inner chamber housing delicate nerves and blood vessels inside the center of each tooth.',
      signs: 'Lingering hot/cold discomfort, spontaneous throbbing toothache, biting tenderness, or deep decay.',
      care: 'Gentle, modern painless root canal therapy clears infection calmly and preserves your natural tooth — paired with a custom crown for lasting strength.',
      primaryHref: '#booking',
      primaryLabel: 'Book Root Canal Consultation →',
      bookingTopic: 'Root canal / Tooth pain',
      bookingLabel: 'Call +91 70122 91488',
      secondaryTel: true
    },
    root: {
      stage: 'Layer 04 · Gums, Foundation & Replacement',
      title: 'Gum, Root & Supporting Bone — Long-Term Stability',
      role: 'Healthy gums seal the neck of the tooth while roots and jawbone anchor every tooth securely for lifelong stability and comfortable chewing.',
      signs: 'Bleeding gums, shifting or crowded teeth, impacted wisdom tooth pressure, or gaps from missing teeth.',
      care: 'Planned around diagnostic imaging: single or full-arch dental implants, discreet clear aligners & braces, gum care, or gentle wisdom tooth assessment.',
      primaryHref: 'dental-implants.html',
      primaryLabel: 'Explore Dental Implants →',
      bookingTopic: 'Dental implants / Missing teeth',
      bookingLabel: 'Explore Aligners →',
      secondaryHref: 'teeth-straightening.html'
    }
  };

  const layerTabs = document.querySelectorAll('.layer-tab');
  const layerSvgGroups = document.querySelectorAll('.tooth-layer');
  const layerPopGroups = document.querySelectorAll('.tooth-pop-group');
  const stageEl = document.getElementById('layerStage');
  const titleEl = document.getElementById('layerTitle');
  const roleEl = document.getElementById('layerRole');
  const signsEl = document.getElementById('layerSigns');
  const careEl = document.getElementById('layerCare');
  const primaryBtn = document.getElementById('layerPrimaryBtn');
  const secondaryBtn = document.getElementById('layerSecondaryBtn');

  function activateLayer(key) {
    const info = layerData[key];
    if (!info || !stageEl) return;

    layerTabs.forEach((tab) => {
      const active = tab.dataset.layer === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    layerSvgGroups.forEach((grp) => {
      const active = grp.dataset.layer === key;
      grp.classList.toggle('is-active', active);
    });

    layerPopGroups.forEach((pop) => {
      pop.classList.toggle('is-active', pop.dataset.pop === key);
    });

    stageEl.textContent = info.stage;
    titleEl.textContent = info.title;
    roleEl.textContent = info.role;
    signsEl.textContent = info.signs;
    careEl.textContent = info.care;

    primaryBtn.textContent = info.primaryLabel;
    primaryBtn.setAttribute('href', info.primaryHref);
    if (info.primaryHref === '#booking') {
      primaryBtn.setAttribute('data-select-topic', info.bookingTopic);
    } else {
      primaryBtn.removeAttribute('data-select-topic');
    }

    secondaryBtn.textContent = info.bookingLabel;
    if (info.secondaryTel) {
      secondaryBtn.setAttribute('href', 'tel:+917012291488');
      secondaryBtn.removeAttribute('data-select-topic');
    } else if (info.secondaryHref) {
      secondaryBtn.setAttribute('href', info.secondaryHref);
      secondaryBtn.removeAttribute('data-select-topic');
    } else {
      secondaryBtn.setAttribute('href', '#booking');
      secondaryBtn.setAttribute('data-select-topic', info.bookingTopic);
    }
  }

  if (layerTabs.length && stageEl) {
    layerTabs.forEach((tab) => {
      tab.addEventListener('click', () => activateLayer(tab.dataset.layer));
    });
    layerSvgGroups.forEach((grp) => {
      grp.addEventListener('click', () => activateLayer(grp.dataset.layer));
      grp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateLayer(grp.dataset.layer);
        }
      });
    });

    // Delegate topic pre-selection on dynamic layer action links
    [primaryBtn, secondaryBtn].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        const topicVal = btn.getAttribute('data-select-topic');
        if (topicVal && topicSelect) {
          topicSelect.value = topicVal;
          updateSummary();
          if (bookingCard) {
            bookingCard.classList.remove('is-highlighted');
            void bookingCard.offsetWidth;
            bookingCard.classList.add('is-highlighted');
            setTimeout(() => bookingCard.classList.remove('is-highlighted'), 2200);
          }
        }
      });
    });

    activateLayer('enamel');
  }

  // Initialize calendar & auto-select next available date for effortless UX
  const firstAvailable = new Date(today);
  for (let i = 0; i < 14; i++) {
    if (!isUnavailable(firstAvailable)) {
      selectedDate = new Date(firstAvailable);
      viewYear = selectedDate.getFullYear();
      viewMonth = selectedDate.getMonth();
      break;
    }
    firstAvailable.setDate(firstAvailable.getDate() + 1);
  }

  renderCalendar();
  updateSummary();
})();
