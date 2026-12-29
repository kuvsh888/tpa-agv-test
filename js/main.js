(function () {
  'use strict';

  // Плавное появление: запускаем после первого кадра
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.body.classList.add('is-ready'); });
  });

  // Фолбэк на серый плейсхолдер, если фото не загрузилось
  var media = document.querySelector('.hero__media');
  if (media) {
    var img = media.querySelector('img');
    var setEmpty = function () { media.classList.add('is-empty'); };
    if (!img) setEmpty();
    else {
      img.addEventListener('error', setEmpty);
      if (img.complete && img.naturalWidth === 0) setEmpty();
    }
  }

  // Мобильное меню
  var header = document.getElementById('header');
  var burger = header && header.querySelector('.burger');
  if (burger) {
    var toggle = function (open) {
      header.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };
    burger.addEventListener('click', function () {
      toggle(!header.classList.contains('is-open'));
    });
    header.querySelectorAll('.mnav a').forEach(function (a) {
      a.addEventListener('click', function () { toggle(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') toggle(false);
    });
  }

  // Калькулятор окупаемости (всё считается локально, ничего не отправляется)
  var roi = document.getElementById('roi');
  if (roi) {
    var fmt = new Intl.NumberFormat('ru-RU');
    var num = function (id) {
      return parseFloat(String(document.getElementById(id).value).replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
    };
    var outSaving = document.getElementById('roi-saving');
    var outPayback = document.getElementById('roi-payback');
    var plural = function (n, a, b, c) {
      var m = n % 100, d = n % 10;
      if (m > 10 && m < 20) return c;
      if (d === 1) return a;
      if (d > 1 && d < 5) return b;
      return c;
    };
    var calc = function () {
      var people = num('roi-people'), cost = num('roi-cost');
      var capex = num('roi-capex'), service = num('roi-service');
      var saving = people * cost - service / 12;
      if (people <= 0 || cost <= 0 || capex <= 0) {
        outSaving.textContent = '—'; outPayback.textContent = '—'; return;
      }
      outSaving.textContent = saving > 0 ? fmt.format(Math.round(saving)) + ' ₽' : '—';
      if (saving <= 0) { outPayback.textContent = 'не окупается'; return; }
      var months = Math.ceil(capex / saving);
      var y = Math.floor(months / 12), m = months % 12;
      var parts = [];
      if (y) parts.push(y + ' ' + plural(y, 'год', 'года', 'лет'));
      if (m) parts.push(m + ' мес.');
      outPayback.textContent = parts.join(' ') || '1 мес.';
    };
    roi.addEventListener('submit', function (e) { e.preventDefault(); });
    roi.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('input', calc);
      inp.addEventListener('blur', function () {
        var v = num(inp.id);
        inp.value = fmt.format(v);
      });
      inp.addEventListener('focus', function () { inp.select(); });
    });
    calc();
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var hasIO = 'IntersectionObserver' in window;

  // Появление блоков при прокрутке
  var revealEls = document.querySelectorAll('.reveal-scroll');
  if (hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Активный пункт меню — секция, которая сейчас в зоне видимости
  var links = document.querySelectorAll('.nav__link');
  var setActive = function (id) {
    links.forEach(function (l) {
      l.classList.toggle('is-active', l.getAttribute('href') === '#' + id);
    });
  };
  if (hasIO) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setActive(e.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
    var hero = document.querySelector('.hero');
    if (hero) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) setActive('');
      }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
    }
  }
})();
