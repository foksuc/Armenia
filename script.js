(() => {
  const mapUrl = query => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  document.querySelectorAll('[data-map]').forEach(link => {
    link.href = mapUrl(link.dataset.map);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (!link.getAttribute('aria-label')) link.setAttribute('aria-label', `${link.textContent.trim()} — открыть Google Maps`);
  });

  const menu = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', String(!open));
    menu.setAttribute('aria-label', open ? 'Открыть меню' : 'Закрыть меню');
    mobileNav.hidden = open;
  });
  mobileNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mobileNav.hidden = true;
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Открыть меню');
  }));

  const photos = {
    garni: {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/The_Temple_of_Garni_%2829365546500%29.jpg?width=1920',
      alt: 'Храм Гарни в Армении',
      caption: 'Храм Гарни · фото Clay Gilliland / Wikimedia Commons, CC BY-SA 2.0'
    },
    khor: {
      src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Khor_Virap_-_Armenia_%282911406199%29.jpg?width=1920',
      alt: 'Монастырь Хор Вирап на фоне гор',
      caption: 'Хор Вирап · фото Rita Willaert / Wikimedia Commons, CC BY 2.0'
    }
  };
  const lightbox = document.querySelector('#lightbox');
  const image = lightbox.querySelector('img');
  const caption = lightbox.querySelector('p');
  let returnFocus = null;
  document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
    const photo = photos[button.dataset.photo];
    if (!photo) return;
    returnFocus = button;
    image.src = photo.src;
    image.alt = photo.alt;
    caption.textContent = photo.caption;
    lightbox.hidden = false;
    document.body.classList.add('locked');
    lightbox.querySelector('.lightbox-close').focus();
  }));
  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove('locked');
    image.removeAttribute('src');
    returnFocus?.focus();
  };
  lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
    if (e.key === 'Tab' && !lightbox.hidden) {
      e.preventDefault();
      lightbox.querySelector('.lightbox-close').focus();
    }
  });

  // Calculate in integer micro-roubles, round only displayed amounts.
  const unit = 1000000, usd = 83445800, eur = 89378800, amd = 232731;
  const rubles = (value, step = 1) =>
    (Math.round(value / (step * unit)) * step).toLocaleString('ru-RU').replace(/\s/g,' ');
  const range = value => '≈ ' + rubles(value, 100) + '–' + rubles(value + 5000 * unit, 100) + ' ₽';
  const display = (id, value) => { document.getElementById(id).textContent = value; };
  function renderBudget() {
    const viaSochi = document.querySelector('[data-budget-route].active').dataset.budgetRoute === 'sochi';
    const south = document.querySelector('[data-plan].active').dataset.plan === 'areni';
    const flights = (viaSochi ? 249 : 293) * usd;
    const tours = 23 * eur + 1800 * amd + (south ? 53 * eur + 1000 * amd : 0);
    const base = flights + tours + 17289 * unit / 2 + 20000 * amd;
    display('flight-total', '≈ ' + rubles(flights) + ' ₽');
    display('tours-total', '≈ ' + rubles(tours) + ' ₽');
    display('tours-label', south ? 'Два тура и три входа' : 'Гарни и два входа');
    display('budget-total', range(base + 15000 * unit));
    display('pair-total', '≈ ' + rubles(2 * (base + 15000 * unit),100) + '–' + rubles(2 * (base + 20000 * unit),100) + ' ₽');
    document.getElementById('rail-note').hidden = !viaSochi;
  }
  document.querySelectorAll('.budget-toggle').forEach(group => {
    const buttons = group.querySelectorAll('button');
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(other => {
        other.classList.toggle('active', other === button);
        other.setAttribute('aria-pressed', String(other === button));
      });
      renderBudget();
    }));
  });
  renderBudget();

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-photo', { scale: 1.12, duration: 1.8, ease: 'power2.out' });
    gsap.from('.hero-content > *', { y: 35, opacity: 0, duration: 1, stagger: 0.16, ease: 'power3.out' });
    document.querySelectorAll('.reveal').forEach(el => {
      gsap.from(el, { y: 32, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
  }
})();
