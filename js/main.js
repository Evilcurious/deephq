// Shared navigation
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
if (toggle && links) {
  const setMenuOpen = (open) => {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };

  toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!toggle.contains(event.target) && !links.contains(event.target)) setMenuOpen(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 820) setMenuOpen(false);
  });
}

// Add a restrained pointer-driven 3D tilt to the homepage orbit graphic on mouse devices.
const heroArt = document.querySelector('.hero-art');
const orbitAssembly = heroArt?.querySelector('.art-orbit-assembly');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (heroArt && orbitAssembly && finePointer && !reducedMotion) {
  let frame = 0;
  const moveOrbit = (event) => {
    const bounds = heroArt.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - .5) * 2));
    const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - .5) * 2));
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      orbitAssembly.style.setProperty('--orbit-shift-x', `${(x * 6).toFixed(1)}px`);
      orbitAssembly.style.setProperty('--orbit-shift-y', `${(y * 6).toFixed(1)}px`);
      orbitAssembly.style.setProperty('--orbit-tilt-x', `${(-y * 8).toFixed(1)}deg`);
      orbitAssembly.style.setProperty('--orbit-tilt-y', `${(x * 8).toFixed(1)}deg`);
    });
  };
  const resetOrbit = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    orbitAssembly.style.setProperty('--orbit-shift-x', '0px');
    orbitAssembly.style.setProperty('--orbit-shift-y', '0px');
    orbitAssembly.style.setProperty('--orbit-tilt-x', '0deg');
    orbitAssembly.style.setProperty('--orbit-tilt-y', '0deg');
  };
  heroArt.addEventListener('pointermove', moveOrbit, { passive: true });
  heroArt.addEventListener('pointerleave', resetOrbit, { passive: true });
  heroArt.addEventListener('pointercancel', resetOrbit, { passive: true });
}

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const fmtPrice = (site, service) => `${site.currency}${Number(service.price).toLocaleString()}` + (service.period === 'one-time' ? ' one-time' : `/${service.period}`);

async function loadSite() {
  try {
    const response = await fetch('/api/site', { cache: 'no-store' });
    if (response.ok) return await response.json();
  } catch {}
  const response = await fetch('/data/site.json?v=' + Date.now(), { cache: 'no-store' });
  if (!response.ok) throw new Error('Site data could not be loaded');
  return response.json();
}

function serviceCard(service) {
  return `<a class="service-card card-link" href="/order?service=${encodeURIComponent(service.id)}" title="Start with ${esc(service.name)}">
    <div class="service-card-top">
      <span class="service-icon" aria-hidden="true">${esc(service.icon)}</span>
      <span class="service-arrow" aria-hidden="true">↗</span>
    </div>
    <span class="service-meta">DEEP.HQ service</span>
    <h3>${esc(service.name)}</h3>
    <p>${esc(service.description)}</p>
    <span class="service-card-bottom"><span>Start with this service</span><span aria-hidden="true">→</span></span>
  </a>`;
}

function enhanceServiceCards(container) {
  if (!container) return;
  const cards = [...container.querySelectorAll('.service-card')];
  if (!cards.length) return;

  if (!reducedMotion && 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        activeObserver.unobserve(entry.target);
        const index = Number(entry.target.dataset.motionIndex || 0);
        const animation = entry.target.animate([
          { opacity: 0, translate: '0px 18px', filter: 'blur(3px)' },
          { opacity: 1, translate: '0px 0px', filter: 'blur(0px)' }
        ], {
          duration: 560,
          delay: Math.min(index, 4) * 75,
          easing: 'cubic-bezier(.22,1,.36,1)',
          fill: 'backwards'
        });
        animation.addEventListener('finish', () => animation.cancel(), { once: true });
      });
    }, { threshold: .14, rootMargin: '0px 0px -4% 0px' });
    cards.forEach((card, index) => {
      card.dataset.motionIndex = String(index);
      observer.observe(card);
    });
  }

  if (!finePointer || reducedMotion) return;
  cards.forEach((card) => {
    let frame = 0;
    const tiltCard = (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = 0;
        card.style.setProperty('--card-tilt-x', `${((x - .5) * 4.4).toFixed(2)}deg`);
        card.style.setProperty('--card-tilt-y', `${((.5 - y) * 4.4).toFixed(2)}deg`);
        card.style.setProperty('--card-glow-x', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--card-glow-y', `${(y * 100).toFixed(1)}%`);
      });
    };
    const resetCard = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      card.style.removeProperty('--card-tilt-x');
      card.style.removeProperty('--card-tilt-y');
      card.style.removeProperty('--card-glow-x');
      card.style.removeProperty('--card-glow-y');
    };
    card.addEventListener('pointermove', tiltCard, { passive: true });
    card.addEventListener('pointerleave', resetCard, { passive: true });
    card.addEventListener('pointercancel', resetCard, { passive: true });
  });
}

loadSite().then((site) => {
  // Keep contact details and home stats editable in the admin panel.
  document.querySelectorAll('[data-wa]').forEach((anchor) => {
    anchor.href = `https://wa.me/${site.whatsapp}`;
    if (anchor.dataset.wa === 'text') anchor.textContent = '+' + site.whatsapp;
  });
  Object.entries(site.stats || {}).forEach(([key, value]) => {
    document.querySelectorAll(`[data-stat="${key}"]`).forEach((element) => { element.textContent = value; });
  });

  const home = document.getElementById('homeServices');
  if (home) {
    home.innerHTML = (site.services || []).slice(0, 3).map(serviceCard).join('');
    enhanceServiceCards(home);
  }
  const all = document.getElementById('allServices');
  if (all) {
    all.innerHTML = (site.services || []).map(serviceCard).join('');
    enhanceServiceCards(all);
  }

  const form = document.getElementById('orderForm');
  if (!form) return;

  const box = document.getElementById('serviceChecks');
  const params = new URLSearchParams(location.search);
  const preselected = (params.get('service') || '').split(',');
  const services = site.services || [];
  box.innerHTML = services.map((service, index) => `
    <label class="check">
      <input type="checkbox" name="services" value="${esc(service.id)}" ${preselected.includes(service.id) || (!params.get('service') && index < 2) ? 'checked' : ''} />
      <span>${esc(service.name)}<small>${esc(fmtPrice(site, service))}</small></span>
    </label>`).join('');

  const checks = () => [...form.querySelectorAll('input[name="services"]')];
  const sumList = document.getElementById('sumList');
  const sumTotal = document.getElementById('sumTotal');
  const selected = () => checks().filter((checkbox) => checkbox.checked).map((checkbox) => services.find((service) => service.id === checkbox.value)).filter(Boolean);

  function updateSummary() {
    const chosen = selected();
    sumList.innerHTML = chosen.length
      ? chosen.map((service) => `<div class="summary-row"><span>${esc(service.name)}</span><span>${esc(fmtPrice(site, service))}</span></div>`).join('')
      : '<div class="summary-row"><span>No services selected</span></div>';
    const monthly = chosen.filter((service) => service.period !== 'one-time').reduce((sum, service) => sum + Number(service.price), 0);
    const once = chosen.filter((service) => service.period === 'one-time').reduce((sum, service) => sum + Number(service.price), 0);
    const total = [];
    if (monthly) total.push(`${site.currency}${monthly.toLocaleString()}/mo`);
    if (once) total.push(`${site.currency}${once.toLocaleString()} one-time`);
    sumTotal.textContent = total.join(' + ') || `${site.currency}0`;
  }
  checks().forEach((checkbox) => checkbox.addEventListener('change', updateSummary));
  updateSummary();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.checkValidity()) return form.reportValidity();
    const chosen = selected();
    if (!chosen.length) return alert('Please select at least one service.');

    const details = Object.fromEntries(new FormData(form).entries());
    const lines = [
      '*New Project Request — DEEP.HQ*',
      '',
      `*Name:* ${details.name}`,
      `*Email:* ${details.email}`,
      `*Phone:* ${details.phone || '-'}`,
      `*Business:* ${details.business}`,
      `*Website / social:* ${details.website || '-'}`,
      '',
      '*Services:*',
      ...chosen.map((service) => `• ${service.name} — ${fmtPrice(site, service)}`),
      '',
      `*Estimated total:* ${sumTotal.textContent}`,
      `*Ad budget:* ${details.budget || '-'}`,
      `*Preferred start:* ${details.start || '-'}`,
      `*Goals:* ${details.message || '-'}`
    ];
    const url = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    document.getElementById('successName').textContent = details.name;
    document.getElementById('waLink').href = url;
    form.style.display = 'none';
    document.getElementById('successMsg').classList.add('show');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}).catch((error) => {
  console.error(error);
  const cards = document.getElementById('homeServices') || document.getElementById('allServices');
  if (cards) {
    cards.setAttribute('data-load-error', 'true');
    enhanceServiceCards(cards);
  }
});

// Reviews page
(function () {
  const list = document.getElementById('reviewsList');
  if (!list) return;
  const summary = document.getElementById('ratingSummary');
  const stars = (rating) => '★'.repeat(rating) + '☆'.repeat(5 - rating);
  const initials = (name) => String(name || '?').trim().split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase();

  function render(reviews) {
    if (!reviews.length) {
      summary.innerHTML = '<strong>—</strong><span>No reviews yet</span>';
      list.innerHTML = '<p class="review-empty">No reviews yet — be the first to share your experience.</p>';
      return;
    }
    const average = reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length;
    summary.innerHTML = `<strong>${average.toFixed(1)} <small class="star-gold">${stars(Math.round(average))}</small></strong><span>${reviews.length} review${reviews.length === 1 ? '' : 's'}</span>`;
    list.innerHTML = reviews.map((review) => `<article class="review-card">
      <div class="review-stars" aria-label="${Number(review.rating)} out of 5 stars">${stars(Number(review.rating) || 0)}</div>
      <p class="quote">“${esc(review.text)}”</p>
      <div class="author"><div class="avatar" aria-hidden="true">${esc(initials(review.name))}</div><div><strong>${esc(review.name)}</strong><small>${esc(review.business || '')}${review.business ? ' · ' : ''}${esc(review.date || '')}</small></div></div>
    </article>`).join('');
  }

  async function loadReviews() {
    try {
      const response = await fetch('/api/reviews', { cache: 'no-store' });
      if (!response.ok) throw new Error('Could not load reviews');
      render((await response.json()).reviews || []);
    } catch {
      try {
        const response = await fetch('/data/reviews.json?v=' + Date.now(), { cache: 'no-store' });
        render(response.ok ? await response.json() : []);
      } catch { render([]); }
    }
  }
  loadReviews();

  const form = document.getElementById('reviewForm');
  const note = document.getElementById('reviewNote');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.checkValidity()) return form.reportValidity();
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    note.textContent = 'Submitting…';
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Review could not be submitted');
      note.textContent = 'Thank you! Your review has been published.';
      form.reset();
      loadReviews();
    } catch (error) {
      note.textContent = 'Could not submit: ' + error.message;
    } finally {
      button.disabled = false;
    }
  });
})();
