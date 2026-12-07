/* Chunks — site behaviour: mobile menu, cart (saved in the browser), pack picker,
   enquiry/contact forms (open an email to the team), and scroll reveals. */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  var EMAIL = 'teamchunks123@gmail.com';

  /* ---------- product catalogue (prices in rupees) ---------- */
  var PRODUCTS = {
    'nutella-filled': {
      name: 'Nutella Filled', img: 'images/nutella-filled.jpg',
      packs: { 3: 387, 5: 599, 10: 1149 }, compare: { 3: 447 }
    },
    'brookie': {
      name: 'Brookie', img: 'images/brookie.jpg',
      packs: { 3: 327, 5: 519, 10: 999 }, compare: { 3: 387 }
    },
    'chocolate-chip': {
      name: 'Chocolate Chip', img: 'images/chocolate-chip.jpg',
      packs: { 3: 267, 5: 419, 10: 799 }, compare: { 3: 297 }
    },
    'box-of-3': {
      name: 'Box of 3 (one of each)', img: 'images/box-of-3.jpg',
      packs: { 1: 299 }, compare: { 1: 377 }
    },
    'tin-nutella': {
      name: 'Nutella Filled Cookie Tin', img: 'images/tin-nutella.png',
      packs: { 1: 749 }, compare: { 1: 899 }
    },
    'tin-chocolate-chip': {
      name: 'Chocolate Chip Cookie Tin', img: 'images/tin-chocolate-chip.png',
      packs: { 1: 549 }, compare: { 1: 699 }
    }
  };

  // opens the visitor's email app; tests can swap window.__chunksMail to read the email instead
  function openMail(url) { (window.__chunksMail || function (u) { window.location.href = u; })(url); }

  function rs(n) { return 'Rs. ' + n.toLocaleString('en-IN'); }
  function packLabel(p) { return p === '1' || p === 1 ? '' : 'Pack of ' + p; }

  /* ---------- storage (falls back to memory if blocked) ---------- */
  var memory = [];
  function load() {
    try { var raw = localStorage.getItem('chunks-cart'); return raw ? JSON.parse(raw) : []; }
    catch (e) { return memory; }
  }
  function save(items) {
    memory = items;
    try { localStorage.setItem('chunks-cart', JSON.stringify(items)); } catch (e) { /* private mode */ }
  }

  /* ---------- toast ---------- */
  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- cart ---------- */
  var cartEl = document.querySelector('.cart');
  var overlay = document.querySelector('.cart-overlay');
  var itemsEl = document.querySelector('[data-cart-items]');
  var totalEl = document.querySelector('[data-cart-total]');
  var countEls = document.querySelectorAll('[data-cart-count]');
  var footEl = document.querySelector('[data-cart-foot]');
  var lastFocus = null;

  function total(items) {
    return items.reduce(function (sum, it) { return sum + PRODUCTS[it.id].packs[it.pack] * it.qty; }, 0);
  }

  function render() {
    var items = load().filter(function (it) { return PRODUCTS[it.id] && PRODUCTS[it.id].packs[it.pack]; });
    var count = items.reduce(function (n, it) { return n + it.qty; }, 0);
    countEls.forEach(function (el) { el.textContent = count; });
    if (!itemsEl) return;
    itemsEl.innerHTML = '';
    if (!items.length) {
      itemsEl.innerHTML = '<div class="cart__empty"><p>Your cart is empty. That can be fixed.</p><a class="btn btn--small" href="cookies.html">Pick your cookies</a></div>';
      footEl.hidden = true;
      return;
    }
    footEl.hidden = false;
    items.forEach(function (it, i) {
      var p = PRODUCTS[it.id];
      var line = document.createElement('div');
      line.className = 'line';
      line.innerHTML =
        '<img src="' + p.img + '" alt="" width="64" height="64">' +
        '<div><div class="line__name">' + p.name + '</div>' +
        (packLabel(it.pack) ? '<div class="line__pack">' + packLabel(it.pack) + '</div>' : '') +
        '<div class="qty"><button type="button" data-dec="' + i + '" aria-label="One less ' + p.name + '">−</button>' +
        '<span>' + it.qty + '</span>' +
        '<button type="button" data-inc="' + i + '" aria-label="One more ' + p.name + '">+</button></div></div>' +
        '<div class="line__price">' + rs(p.packs[it.pack] * it.qty) + '</div>';
      itemsEl.appendChild(line);
    });
    totalEl.textContent = rs(total(items));
  }

  function add(id, pack) {
    var items = load();
    var found = items.find(function (it) { return it.id === id && String(it.pack) === String(pack); });
    if (found) found.qty += 1; else items.push({ id: id, pack: String(pack), qty: 1 });
    save(items);
    render();
    countEls.forEach(function (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
    var label = PRODUCTS[id].name + (packLabel(pack) ? ' (' + packLabel(pack) + ')' : '');
    toast(label + ' added to your cart');
  }

  function openCart() {
    if (!cartEl) return;
    lastFocus = document.activeElement;
    cartEl.classList.add('open'); overlay.classList.add('open');
    cartEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    var close = cartEl.querySelector('[data-cart-close]');
    if (close) close.focus();
  }
  function closeCart() {
    if (!cartEl) return;
    cartEl.classList.remove('open'); overlay.classList.remove('open');
    cartEl.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add], [data-cart-open], [data-cart-close], [data-inc], [data-dec], .cart-overlay, [data-checkout]');
    if (!t) return;
    if (t.hasAttribute('data-add')) {
      var id = t.getAttribute('data-add');
      var picker = document.querySelector('input[name="pack-' + id + '"]:checked');
      add(id, picker ? picker.value : (t.getAttribute('data-pack') || '1'));
    } else if (t.hasAttribute('data-cart-open')) {
      openCart();
    } else if (t.hasAttribute('data-cart-close') || t.classList.contains('cart-overlay')) {
      closeCart();
    } else if (t.hasAttribute('data-inc') || t.hasAttribute('data-dec')) {
      var items = load();
      var i = +(t.getAttribute('data-inc') || t.getAttribute('data-dec'));
      items[i].qty += t.hasAttribute('data-inc') ? 1 : -1;
      if (items[i].qty < 1) items.splice(i, 1);
      save(items); render();
    } else if (t.hasAttribute('data-checkout')) {
      var list = load();
      if (!list.length) return;
      var lines = list.map(function (it) {
        var p = PRODUCTS[it.id];
        return '- ' + it.qty + ' x ' + p.name + (packLabel(it.pack) ? ' (' + packLabel(it.pack) + ')' : '') + ' = ' + rs(p.packs[it.pack] * it.qty);
      });
      var body = 'Hi Team Chunks,\n\nI would like to order:\n' + lines.join('\n') +
        '\n\nTotal: ' + rs(total(list)) +
        '\n\nName:\nPhone:\nDelivery address (with pincode):\n\nThanks!';
      openMail('mailto:' + EMAIL + '?subject=' + encodeURIComponent('New order from the website') + '&body=' + encodeURIComponent(body));
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && cartEl && cartEl.classList.contains('open')) closeCart();
  });

  /* ---------- pack pickers: update the shown price ---------- */
  document.querySelectorAll('[data-packs]').forEach(function (group) {
    var id = group.getAttribute('data-packs');
    var out = document.querySelector('[data-price-for="' + id + '"]');
    function update() {
      var checked = group.querySelector('input:checked');
      if (!checked || !out) return;
      var p = PRODUCTS[id], v = checked.value;
      out.innerHTML = rs(p.packs[v]) + (p.compare[v] ? ' <s>' + rs(p.compare[v]) + '</s>' : '');
    }
    group.addEventListener('change', update);
    update();
  });

  /* ---------- forms: validate, then open a pre-filled email ---------- */
  document.querySelectorAll('form[data-mail-form]').forEach(function (form) {
    var done = form.parentElement.querySelector('.form-done');
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      form.querySelectorAll('input, select, textarea').forEach(function (field) {
        var err = form.querySelector('[data-error-for="' + field.name + '"]');
        var msg = '';
        if (!field.checkValidity()) {
          if (field.validity.valueMissing) msg = 'Please fill this in.';
          else if (field.type === 'email') msg = 'That email address doesn’t look right.';
          else if (field.type === 'tel') msg = 'Use digits only, 10 or more.';
          else msg = 'Please check this.';
        }
        field.setAttribute('aria-invalid', msg ? 'true' : 'false');
        if (err) err.textContent = msg;
        if (msg && !firstBad) firstBad = field;
      });
      if (firstBad) { firstBad.focus(); return; }

      var lines = [];
      form.querySelectorAll('input, select, textarea').forEach(function (field) {
        if (!field.value.trim()) return;
        var label = form.querySelector('label[for="' + field.id + '"]');
        var name = label ? label.childNodes[0].textContent.trim() : field.name;
        lines.push(name + ': ' + field.value.trim());
      });
      var subject = form.getAttribute('data-subject') || 'Website enquiry';
      openMail('mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n')));
      if (done) { form.hidden = true; done.classList.add('show'); done.focus(); }
    });
  });
  document.querySelectorAll('[data-form-again]').forEach(function (b) {
    b.addEventListener('click', function () {
      var done = b.closest('.form-done'); var form = done.parentElement.querySelector('form');
      done.classList.remove('show'); form.hidden = false; form.reset();
    });
  });

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  render();
})();
