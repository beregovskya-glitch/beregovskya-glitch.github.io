/* ЭКЛИПС — интерактив */
document.addEventListener('DOMContentLoaded', function () {

  /* ---- Подключение Метрики после указания реального ID счётчика ---- */
  const METRIKA_ID = String(window.ECLIPS_METRIKA_ID || '').trim();
  if (/^\d+$/.test(METRIKA_ID)) {
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1;
      k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(Number(METRIKA_ID), 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
  }
  const metricGoal = goal => {
    if (/^\d+$/.test(METRIKA_ID) && typeof window.ym === 'function') window.ym(Number(METRIKA_ID), 'reachGoal', goal);
  };

  /* ---- Schema.org для салона на опубликованном сайте ---- */
  if ((location.protocol === 'http:' || location.protocol === 'https:') && !document.querySelector('[data-eclips-schema]')) {
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.dataset.eclipsSchema = 'true';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': ['Organization', 'BeautySalon'],
      name: 'Салон красоты «ЭКЛИПС»', url: `${location.origin}/`,
      logo: `${location.origin}/assets/images/logo-eclipse.svg`,
      image: `${location.origin}/assets/images/logo-eclipse.svg`,
      description: 'Парикмахерское искусство, косметология, SPA, маникюр и массаж.'
    });
    document.head.appendChild(schema);
  }

  /* ---- Шапка: фон при прокрутке ---- */
  const header = document.querySelector('.header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Мобильное меню ---- */
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  if (burger && nav) {
    const setMenuOpen = open => {
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      nav.classList.toggle('mobile-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      setMenuOpen(open);
      if (open) nav.querySelector('a')?.focus();
    });
    nav.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => setMenuOpen(false))
    );
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        burger.focus();
      }
    });
  }

  /* ---- Анимация появления ---- */
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* ---- Счётчики ---- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const dur = 1600;
        const start = performance.now();
        const step = (now) => {
          const p = Math.min((now - start) / dur, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * ease).toLocaleString('ru-RU') + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---- FAQ ---- */
  document.querySelectorAll('.faq__q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq__item');
      const a = item.querySelector('.faq__a');
      const open = item.classList.contains('open');
      document.querySelectorAll('.faq__item.open').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq__a').style.maxHeight = null;
      });
      if (!open) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ---- Серверная запись ---- */
  const form = document.querySelector('.form');
  if (form) {
    const dateInput = form.elements.date;
    if (dateInput) dateInput.min = new Date().toLocaleDateString('en-CA');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const msg = form.querySelector('.form__msg');
      const button = form.querySelector('[type="submit"]');
      const payload = Object.fromEntries(new FormData(form));
      const digits = payload.phone.replace(/\D/g, '');
      msg.style.display = 'block';
      if (!payload.name.trim() || !/^[78]\d{10}$/.test(digits)) {
        msg.textContent = 'Укажите имя и телефон из 11 цифр, начиная с 7 или 8.';
        return;
      }
      button.disabled = true;
      try {
        msg.textContent = 'Демонстрация выполнена: поля заполнены корректно. Реальная заявка не отправлена.';
        form.reset();
      } catch (error) {
        msg.textContent = error.message === 'Failed to fetch'
          ? 'Не удалось подключиться к серверу. Проверьте соединение и повторите попытку.'
          : error.message;
      } finally { button.disabled = false; }
    });
  }

  /* ---- Отзывы и демонстрационная авторизация для статической версии ---- */
  const USERS = {
    admin: { password: 'Eclipse2026!', role: 'admin', name: 'Администратор' },
    client: { password: 'Client2026!', role: 'client', name: 'Анна Клиент', completedServices: ['Парикмахерские услуги'] }
  };
  const REVIEW_KEY = 'eclips.reviews.v1';
  const SESSION_KEY = 'eclips.session.v1';
  const PROMO_KEY = 'eclips.promotions.v1';
  const IMAGE_SEO_KEY = 'eclips.image-seo.v1';
  const readJson = (key, fallback) => {
    try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; }
    catch (_) { return fallback; }
  };
  const getReviews = () => readJson(REVIEW_KEY, []);
  const getSession = () => readJson(SESSION_KEY, null);
  const saveReviews = (reviews) => localStorage.setItem(REVIEW_KEY, JSON.stringify(reviews));
  const escapeText = (value) => String(value).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));

  /* ---- Акции дня, недели и месяца ---- */
  const dateString = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const addDays = (date, days) => { const result = new Date(date); result.setDate(result.getDate() + days); return result; };
  const addMonthMinusOneDay = date => { const result = new Date(date); const target = new Date(result.getFullYear(), result.getMonth() + 1, 1); target.setDate(Math.min(result.getDate(), new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate())); target.setDate(target.getDate() - 1); return target; };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const makeDemoPromotions = () => [
    { id:'demo-day', title:'День красоты для волос', type:'day', description:'Запишитесь на уходовую процедуру для волос и получите экспресс-маску в подарок.', badge:'Подарок к услуге', image:'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=900&q=80', start:dateString(today), end:dateString(today), link:'uslugi.html', published:true },
    { id:'demo-week', title:'Неделя идеального маникюра', type:'week', description:'Скидка 10% на маникюр при записи в течение недели. Подробности уточняйте у администратора.', badge:'−10% на маникюр', image:'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=80', start:dateString(today), end:dateString(addDays(today, 6)), link:'kontakty.html', published:true },
    { id:'demo-month', title:'Месяц заботы о себе', type:'month', description:'Специальное предложение на SPA-ритуалы и массаж. Выберите процедуру и узнайте условия при записи.', badge:'Предложение месяца', image:'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=80', start:dateString(today), end:dateString(addMonthMinusOneDay(today)), link:'uslugi.html', published:true }
  ];
  if (!Array.isArray(readJson(PROMO_KEY, null))) localStorage.setItem(PROMO_KEY, JSON.stringify(makeDemoPromotions()));
  const getPromotions = () => readJson(PROMO_KEY, []).filter(p => p && typeof p === 'object');
  const savePromotions = promotions => localStorage.setItem(PROMO_KEY, JSON.stringify(promotions));
  const promoTypes = { day:'Акция дня', week:'Акция недели', month:'Акция месяца' };
  const formatDate = value => { const parts = String(value).split('-'); return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : value; };
  const safeImage = value => /^https:\/\//i.test(String(value || '')) ? String(value) : '';
  const renderPromotions = () => {
    const container = document.querySelector('#promotionsList');
    if (!container) return;
    container.replaceChildren();
    const current = new Date(); current.setHours(0, 0, 0, 0);
    const active = getPromotions().filter(p => p.published && p.start && p.end && p.start <= dateString(current) && p.end >= dateString(current)).sort((a,b) => ['day','week','month'].indexOf(a.type) - ['day','week','month'].indexOf(b.type));
    if (!active.length) { container.innerHTML = '<p class="promotions-empty">Сейчас активных предложений нет. Следите за обновлениями.</p>'; return; }
    active.forEach(p => {
      const card = document.createElement('article'); card.className = 'promotion-card';
      const image = safeImage(p.image);
      card.innerHTML = `${image ? `<img class="promotion-card__image" src="${escapeText(image)}" alt="${escapeText(p.title)}" title="${escapeText(p.title)}" width="900" height="675" decoding="async" loading="lazy">` : ''}<div class="promotion-card__body"><div class="promotion-card__meta"><span>${escapeText(promoTypes[p.type] || 'Акция')}</span><span class="promotion-card__badge">${escapeText(p.badge)}</span></div><h3>${escapeText(p.title)}</h3><p>${escapeText(p.description)}</p><small class="promotion-card__dates">С ${formatDate(p.start)} по ${formatDate(p.end)}</small><a class="link-arrow" href="${p.link === 'kontakty.html' ? 'kontakty.html' : 'uslugi.html'}">Подробнее и запись <span>→</span></a></div>`;
      container.appendChild(card);
    });
  };
  renderPromotions();
  document.querySelector('#promotionsList')?.addEventListener('click', event => {
    if (event.target.closest('.promotion-card a')) metricGoal('promotion_details_click');
  });

  /* ---- SEO-поля изображений услуг ---- */
  const imageSeoDefaults = {
    'hair-service': ['Парикмахерские услуги салона ЭКЛИПС', 'Парикмахерское искусство — ЭКЛИПС'],
    cosmetology: ['Косметологические процедуры в салоне ЭКЛИПС', 'Косметология — ЭКЛИПС'],
    spa: ['SPA-ритуалы салона ЭКЛИПС', 'SPA-ритуалы — ЭКЛИПС'],
    manicure: ['Маникюр и педикюр в салоне ЭКЛИПС', 'Маникюр и педикюр — ЭКЛИПС'],
    massage: ['Массаж в салоне ЭКЛИПС', 'Массаж — ЭКЛИПС'],
    'face-care': ['Уход за лицом в салоне ЭКЛИПС', 'Уход за лицом — ЭКЛИПС']
  };
  const getImageSeo = () => readJson(IMAGE_SEO_KEY, {});
  const applyImageSeo = () => {
    const values = getImageSeo();
    document.querySelectorAll('img[data-image-seo]').forEach(img => {
      const saved = values[img.dataset.imageSeo];
      if (!saved) return;
      if (saved.alt) img.alt = saved.alt;
      if (saved.title) img.title = saved.title;
    });
  };
  applyImageSeo();
  const imageSeoForm = document.querySelector('#imageSeoForm');
  if (imageSeoForm) {
    const setSeoInputs = () => {
      const key = imageSeoForm.elements.key.value;
      const saved = getImageSeo()[key];
      const defaults = imageSeoDefaults[key] || ['', ''];
      imageSeoForm.elements.alt.value = saved?.alt || defaults[0];
      imageSeoForm.elements.title.value = saved?.title || defaults[1];
    };
    imageSeoForm.elements.key.addEventListener('change', setSeoInputs);
    setSeoInputs();
    imageSeoForm.addEventListener('submit', event => {
      event.preventDefault();
      const key = imageSeoForm.elements.key.value;
      const alt = imageSeoForm.elements.alt.value.trim();
      const title = imageSeoForm.elements.title.value.trim();
      if (!alt || !title) { document.querySelector('#imageSeoMessage').textContent = 'Заполните оба текстовых поля.'; return; }
      const values = getImageSeo(); values[key] = { alt, title };
      localStorage.setItem(IMAGE_SEO_KEY, JSON.stringify(values));
      applyImageSeo();
      document.querySelector('#imageSeoMessage').textContent = 'SEO-данные сохранены в этом браузере.';
    });
  }

  const reviewForm = document.querySelector('#reviewForm');
  const reviewMessage = document.querySelector('#reviewFormMessage');
  const reviewAccess = document.querySelector('#reviewAccessMessage');
  const loginLink = document.querySelector('#reviewLoginLink');
  const ratingValue = document.querySelector('#reviewRating');
  const stars = Array.from(document.querySelectorAll('.rating-star'));
  const reviewList = document.querySelector('#reviewsList');
  const renderReviews = () => {
    if (!reviewList) return;
    const storedReviews = getReviews();
    reviewList.querySelectorAll('[data-user-review]').forEach(node => node.remove());
    storedReviews.slice().reverse().forEach(review => {
      const card = document.createElement('article');
      card.className = 'review user-review';
      card.dataset.userReview = 'true';
      card.setAttribute('itemscope', '');
      card.setAttribute('itemtype', 'https://schema.org/Review');
      const safeName = escapeText(review.name);
      const safeService = escapeText(review.service);
      const safeText = escapeText(review.text);
      const starsText = '★'.repeat(Number(review.rating)) + '☆'.repeat(5 - Number(review.rating));
      card.innerHTML = `<div class="stars" itemprop="reviewRating" itemscope itemtype="https://schema.org/Rating"><meta itemprop="ratingValue" content="${Number(review.rating)}"><meta itemprop="bestRating" content="5">${starsText}</div><p class="review__text" itemprop="reviewBody">${safeText}</p><div class="review__author"><div><b itemprop="author">${safeName}</b><span>${safeService} · ${escapeText(review.date)}</span></div></div>`;
      reviewList.appendChild(card);
    });
    const aggregate = document.querySelector('#aggregateRating');
    if (aggregate && storedReviews.length) {
      const average = storedReviews.reduce((sum, review) => sum + Number(review.rating), 0) / storedReviews.length;
      document.querySelector('#averageRating').textContent = average.toFixed(1);
      document.querySelector('#reviewCount').textContent = String(storedReviews.length);
      aggregate.hidden = false;
    }
  };
  renderReviews();

  if (reviewForm && reviewAccess && loginLink) {
    const session = getSession();
    const isClient = session?.role === 'client';
    reviewForm.hidden = !isClient;
    loginLink.hidden = isClient;
    reviewAccess.textContent = isClient
      ? 'Демонстрационный аккаунт подтверждает завершённую парикмахерскую услугу. Оставьте отзыв о ней.'
      : 'Отзывы доступны всем. Чтобы написать отзыв, войдите как клиент с завершённой услугой.';
  }

  stars.forEach(star => star.addEventListener('click', () => {
    const value = Number(star.dataset.rating);
    if (ratingValue) ratingValue.value = String(value);
    stars.forEach(item => {
      const active = Number(item.dataset.rating) <= value;
      item.classList.toggle('is-selected', active);
      item.setAttribute('aria-pressed', String(active));
    });
  }));

  if (reviewForm) reviewForm.addEventListener('submit', event => {
    event.preventDefault();
    const session = getSession();
    const rating = Number(ratingValue?.value || 0);
    const service = document.querySelector('#reviewService')?.value || '';
    const text = document.querySelector('#reviewText')?.value.trim() || '';
    if (!session || session.role !== 'client') {
      if (reviewMessage) reviewMessage.textContent = 'Войдите как клиент, чтобы отправить отзыв.';
      return;
    }
    if (!session.completedServices?.includes(service)) {
      if (reviewMessage) reviewMessage.textContent = 'Отзыв могут оставить только клиенты, получившие выбранную услугу.';
      return;
    }
    if (rating < 1 || rating > 5 || text.length < 3) {
      if (reviewMessage) reviewMessage.textContent = 'Выберите оценку от 1 до 5 звёзд и введите не менее 3 символов.';
      return;
    }
    const reviews = getReviews();
    const existing = reviews.findIndex(item => item.user === session.login && item.service === service);
    const entry = { user: session.login, name: session.name, service, rating, text, date: new Date().toLocaleDateString('ru-RU') };
    if (existing >= 0) reviews[existing] = entry;
    else reviews.push(entry);
    saveReviews(reviews);
    metricGoal('review_submit');
    reviewForm.reset();
    if (ratingValue) ratingValue.value = '';
    stars.forEach(item => { item.classList.remove('is-selected'); item.setAttribute('aria-pressed', 'false'); });
    if (reviewMessage) reviewMessage.textContent = existing >= 0 ? 'Ваш отзыв обновлён.' : 'Спасибо! Ваш отзыв опубликован.';
    renderReviews();
  });

  const authForm = document.querySelector('#authForm');
  if (authForm) {
    const current = getSession();
    const signedIn = document.querySelector('#signedInMessage');
    if (current && signedIn) signedIn.textContent = `Вы вошли как ${current.name}.`;
    authForm.addEventListener('submit', event => {
      event.preventDefault();
      const login = authForm.querySelector('[name="login"]').value.trim();
      const password = authForm.querySelector('[name="password"]').value;
      const account = USERS[login];
      const output = document.querySelector('#authMessage');
      if (!account || account.password !== password) {
        if (output) output.textContent = 'Неверный логин или пароль.';
        return;
      }
      const newSession = { login, name: account.name, role: account.role, completedServices: account.completedServices || [] };
      localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
      location.href = account.role === 'admin' ? 'admin.html' : 'kabinet.html';
    });
  }

  const adminPanel = document.querySelector('#adminPanel');
  if (adminPanel) {
    const session = getSession();
    const gate = document.querySelector('#adminGate');
    if (session?.role === 'admin') {
      adminPanel.hidden = false;
      if (gate) gate.hidden = true;
      const rows = document.querySelector('#adminReviews');
      const refreshAdmin = () => {
        if (!rows) return;
        rows.replaceChildren();
        getReviews().slice().reverse().forEach(review => {
          const row = document.createElement('div');
          row.className = 'admin-review';
          row.innerHTML = `<div><strong>${escapeText(review.name)} · ${escapeText(review.service)}</strong><div class="stars">${'★'.repeat(Number(review.rating))}${'☆'.repeat(5 - Number(review.rating))}</div><p>${escapeText(review.text)}</p><small>${escapeText(review.date)}</small></div><button class="btn btn--outline" type="button" data-delete-review="${escapeText(review.user)}|${escapeText(review.service)}">Удалить</button>`;
          rows.appendChild(row);
        });
        if (!rows.children.length) rows.textContent = 'Пока нет отзывов, добавленных пользователями.';
      };
      refreshAdmin();
      rows?.addEventListener('click', event => {
        const button = event.target.closest('[data-delete-review]');
        if (!button) return;
        const [user, service] = button.dataset.deleteReview.split('|');
        saveReviews(getReviews().filter(item => !(item.user === user && item.service === service)));
        refreshAdmin();
      });
      const promoForm = document.querySelector('#promotionForm');
      const promoRows = document.querySelector('#adminPromotions');
      const promoMessage = document.querySelector('#promoMessage');
      const cancelEdit = document.querySelector('#cancelPromoEdit');
      const typeInput = promoForm?.elements.type;
      const startInput = promoForm?.elements.start;
      const endInput = promoForm?.elements.end;
      const addMonth = date => { const result = new Date(date); const target = new Date(result.getFullYear(), result.getMonth() + 1, 1); target.setDate(Math.min(result.getDate(), new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate())); return target; };
      const validatePromoDates = (type, start, end) => {
        const a = new Date(`${start}T00:00:00`), b = new Date(`${end}T00:00:00`);
        if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 'Укажите даты начала и окончания.';
        if (type === 'day' && start !== end) return 'Для акции дня даты начала и окончания должны совпадать.';
        if (type === 'week' && Math.round((b-a)/86400000) !== 6) return 'Акция недели должна длиться ровно семь календарных дней.';
        if (type === 'month') { const monthEnd = addMonth(a); monthEnd.setDate(monthEnd.getDate() - 1); if (dateString(monthEnd) !== end) return 'Акция месяца должна длиться один календарный месяц.'; }
        return b < a ? 'Дата окончания не может быть раньше даты начала.' : '';
      };
      const setPromoDuration = () => {
        if (!startInput?.value || !endInput) return;
        const start = new Date(`${startInput.value}T00:00:00`);
        if (typeInput.value === 'day') endInput.value = dateString(start);
        if (typeInput.value === 'week') endInput.value = dateString(addDays(start, 6));
        if (typeInput.value === 'month') { const next = addMonth(start); next.setDate(next.getDate() - 1); endInput.value = dateString(next); }
      };
      const refreshPromos = () => {
        if (!promoRows) return;
        promoRows.replaceChildren();
        getPromotions().slice().reverse().forEach(p => {
          const row = document.createElement('article'); row.className = 'admin-promotion';
          row.innerHTML = `<div><strong>${escapeText(p.title)}</strong><p>${escapeText(promoTypes[p.type] || 'Акция')} · ${formatDate(p.start)}—${formatDate(p.end)}</p><small>${p.published ? 'Опубликована' : 'Черновик'} · ${escapeText(p.badge)}</small></div><div class="admin-promotion__actions"><button class="btn btn--outline" type="button" data-edit-promo="${escapeText(p.id)}">Изменить</button><button class="btn btn--outline" type="button" data-toggle-promo="${escapeText(p.id)}">${p.published ? 'Снять с публикации' : 'Опубликовать'}</button><button class="btn btn--outline" type="button" data-delete-promo="${escapeText(p.id)}">Удалить</button></div>`;
          promoRows.appendChild(row);
        });
        if (!promoRows.children.length) promoRows.textContent = 'Акций пока нет.';
      };
      const resetPromoForm = () => { promoForm?.reset(); if (promoForm) promoForm.elements.id.value = ''; if (cancelEdit) cancelEdit.hidden = true; };
      refreshPromos();
      promoForm?.addEventListener('submit', event => {
        event.preventDefault();
        const data = new FormData(promoForm);
        const start = String(data.get('start') || ''), end = String(data.get('end') || ''), type = String(data.get('type') || '');
        const validation = validatePromoDates(type, start, end);
        if (validation) { promoMessage.textContent = validation; return; }
        const image = safeImage(data.get('image'));
        if (!image) { promoMessage.textContent = 'Укажите прямую ссылку на изображение с защищённым соединением https.'; return; }
        const promotions = getPromotions();
        const id = String(data.get('id') || `promo-${Date.now()}`);
        const value = { id, title:String(data.get('title')).trim(), type, description:String(data.get('description')).trim(), badge:String(data.get('badge')).trim(), image, start, end, link:data.get('link') === 'kontakty.html' ? 'kontakty.html' : 'uslugi.html', published:data.get('published') === 'on' };
        if (!value.title || !value.description || !value.badge) { promoMessage.textContent = 'Заполните название, описание и метку акции.'; return; }
        const index = promotions.findIndex(p => p.id === id);
        if (index >= 0) promotions[index] = value; else promotions.push(value);
        savePromotions(promotions); resetPromoForm(); promoMessage.textContent = 'Акция сохранена.'; refreshPromos(); renderPromotions();
      });
      typeInput?.addEventListener('change', setPromoDuration);
      startInput?.addEventListener('change', setPromoDuration);
      cancelEdit?.addEventListener('click', resetPromoForm);
      promoRows?.addEventListener('click', event => {
        const button = event.target.closest('button[data-edit-promo], button[data-toggle-promo], button[data-delete-promo]');
        if (!button) return;
        const id = button.dataset.editPromo || button.dataset.togglePromo || button.dataset.deletePromo;
        let promotions = getPromotions(); const promo = promotions.find(item => item.id === id); if (!promo) return;
        if (button.hasAttribute('data-edit-promo')) {
          ['id','title','type','description','badge','image','start','end','link'].forEach(name => { if (promoForm.elements[name]) promoForm.elements[name].value = promo[name] || ''; });
          promoForm.elements.published.checked = Boolean(promo.published); cancelEdit.hidden = false; promoMessage.textContent = 'Измените нужные поля и сохраните акцию.'; promoForm.scrollIntoView({behavior:'smooth', block:'start'}); return;
        }
        if (button.hasAttribute('data-toggle-promo')) promo.published = !promo.published;
        else promotions = promotions.filter(item => item.id !== id);
        savePromotions(promotions); refreshPromos(); renderPromotions();
      });
    }
  }
  document.querySelector('#logoutButton')?.addEventListener('click', () => {
    localStorage.removeItem(SESSION_KEY);
    location.href = 'login.html';
  });

  /* ---- Год в подвале ---- */
  const y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
});

