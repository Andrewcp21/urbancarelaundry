/* ═══════════════════════════════════════════
   URBAN CARE JAKARTA — Landing Page Script
════════════════════════════════════════════ */

(function () {
  'use strict';

  // ─── Form Validation & Submit ───────────────
  const form        = document.getElementById('registrationForm');
  const formSuccess = document.getElementById('formSuccess');

  if (form) {
    const namaInput      = document.getElementById('nama');
    const instagramInput = document.getElementById('instagram');
    const namaError      = document.getElementById('namaError');
    const instagramError = document.getElementById('instagramError');
    const igWrapper      = instagramInput ? instagramInput.closest('.form__input-wrapper') : null;

    function validateNama() {
      const valid = namaInput.value.trim().length > 0;
      namaInput.classList.toggle('is-invalid', !valid);
      namaError.classList.toggle('visible', !valid);
      return valid;
    }

    function validateInstagram() {
      const raw   = instagramInput.value.trim();
      // Remove leading @ if user typed it
      const clean = raw.replace(/^@/, '');
      const valid = clean.length > 0 && /^[\w.]+$/.test(clean);
      if (igWrapper) igWrapper.classList.toggle('is-invalid', !valid);
      instagramError.classList.toggle('visible', !valid);
      return valid;
    }

    // Live validation on blur
    namaInput.addEventListener('blur', validateNama);
    instagramInput.addEventListener('blur', validateInstagram);

    // Clear error on input
    namaInput.addEventListener('input', () => {
      if (namaInput.value.trim()) {
        namaInput.classList.remove('is-invalid');
        namaError.classList.remove('visible');
      }
    });

    instagramInput.addEventListener('input', () => {
      const clean = instagramInput.value.trim().replace(/^@/, '');
      if (clean.length > 0) {
        if (igWrapper) igWrapper.classList.remove('is-invalid');
        instagramError.classList.remove('visible');
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const validNama      = validateNama();
      const validInstagram = validateInstagram();

      if (!validNama || !validInstagram) return;

      // ─── Submit ke Google Sheets via Apps Script ───
      const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxFnbVGOBxotPEEGY4InL4GfnCsXkTwBz2CXdNMiu0bUq5Iioc8wwN4jBPVfONLaNNT/exec';

      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Mengirim…';

      const payload = {
        nama:      namaInput.value.trim(),
        instagram: instagramInput.value.trim().replace(/^@/, '')
      };

      fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', // Apps Script tidak mengirim CORS header, no-cors diperlukan
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(() => {
          // no-cors → response selalu opaque, anggap sukses jika tidak throw
          form.hidden = true;
          formSuccess.hidden = false;
        })
        .catch(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Berlangganan Sekarang <svg class="btn__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clip-rule="evenodd" /></svg>';
          alert('Gagal mengirim data. Silakan coba lagi.');
        });
    });
  }

  // ─── Navbar scroll shadow ───────────────────
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.style.boxShadow = window.scrollY > 10
        ? '0 2px 16px rgba(26,95,106,0.1)'
        : 'none';
    }, { passive: true });
  }

  // ─── Scroll-in animations ───────────────────
  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll(
    '.service-card, .plan-card, .exp-item, .trust-item'
  ).forEach((el, i) => {
    el.style.transitionDelay = `${i * 60}ms`;
    el.classList.add('fade-up');
    observer.observe(el);
  });

})();
