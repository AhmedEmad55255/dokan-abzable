/* Dokan Abzable — shared UI helpers */

DZ.ui = (function () {
  'use strict';
  var S = DZ.store;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function topbar(o) {
    o = o || {};
    var right = o.back
      ? '<button class="back-btn" data-act="back">' + esc(o.back) + '</button>'
      : (o.glyph ? '<span class="icon-btn" aria-hidden="true">' + o.glyph + '</span>' : '');
    var left = o.action || '';
    return '' +
      '<header class="topbar">' +
        right +
        '<h1>' + esc(o.title || 'دكان أبو زعبل') +
          (o.sub ? '<span class="sub">' + esc(o.sub) + '</span>' : '') +
        '</h1>' +
        left +
      '</header>';
  }

  function nav(role, active) {
    var items = role === 'merchant'
      ? [
          { key: 'orders', href: '#/m/orders', ic: art({ id: 'receipt', emoji: '🧾' }), label: 'الطلبات' },
          { key: 'stock', href: '#/m/stock', ic: art({ id: 'box', emoji: '📦' }), label: 'المخزون' },
          { key: 'switch', href: '#/m', ic: art({ id: 'shop', emoji: '🔁' }), label: 'المحل' },
          { key: 'exit', href: '#/', ic: art({ id: 'home', emoji: '🏠' }), label: 'البداية' }
        ]
      : [
          { key: 'home', href: '#/c', ic: art({ id: 'cart', emoji: '🛒' }), label: 'السوق' },
          { key: 'cart', href: '#/c/cart', ic: art({ id: 'brand', emoji: '🧺' }), label: 'السلة' },
          { key: 'orders', href: '#/c/orders', ic: art({ id: 'receipt', emoji: '🧾' }), label: 'طلباتي' },
          { key: 'exit', href: '#/', ic: art({ id: 'home', emoji: '🏠' }), label: 'البداية' }
        ];
    var count = S.cartCount();
    var html = '<nav class="nav">';
    items.forEach(function (it) {
      html += '<a href="' + it.href + '" class="' + (it.key === active ? 'on' : '') + '">' +
        '<span class="ic" aria-hidden="true">' + it.ic + '</span>' +
        '<span>' + esc(it.label) + '</span>' +
        (it.key === 'cart' && count > 0 ? '<span class="nav-badge">' + S.fmtNum(count) + '</span>' : '') +
        '</a>';
    });
    return html + '</nav>';
  }

  function pill(status) {
    var meta = DZ.STATUS[status] || { label: status, tone: 'mute' };
    return '<span class="pill ' + meta.tone + '">' + esc(meta.label) + '</span>';
  }

  function art(p) {
    var id = p && p.id ? p.id : '';
    return '<svg class="art" aria-hidden="true" focusable="false"><use href="#' + id + '"/></svg>' +
      '<span class="art-fb" aria-hidden="true">' + (p && p.emoji ? p.emoji : '') + '</span>';
  }

  function productCard(p) {
    var shop = S.merchant(p.merchantId);
    var avail = S.available(p);
    var out = avail <= 0;
    var low = !out && avail <= 3;
    var badge = out ? '<span class="badge-out">خلص</span>' : (low ? '<span class="badge-low">آخر ' + S.fmtQty(avail) + '</span>' : '');
    var line = S.inCart(p.id);
    var control = line
      ? stepper(p.id, line.qty, {})
      : '<button class="add-btn" data-act="add" data-id="' + p.id + '" aria-label="ضيف ' + esc(p.name) + ' للسلة"' + (out ? ' disabled' : '') + '>+</button>';
    return '' +
      '<a class="pcard' + (out ? ' out' : '') + '" href="#/c/p/' + p.id + '">' +
        badge +
        '<div class="thumb" aria-hidden="true">' + art(p) + '</div>' +
        '<div class="body">' +
          '<div class="name">' + esc(p.name) + '</div>' +
          '<div class="shop">' + esc(shop ? shop.name : '') + '</div>' +
          '<div class="foot">' +
            '<div class="price">' + S.egp(p.price) + ' <span class="unit">/ ' + esc(p.unit) + '</span></div>' +
            control +
          '</div>' +
        '</div>' +
      '</a>';
  }

  function empty(glyph, title, text, cta) {
    return '<div class="empty"><div class="big">' + glyph + '</div>' +
      '<div class="t">' + esc(title) + '</div>' +
      '<div class="d">' + esc(text) + '</div>' +
      (cta ? '<div style="margin-top:16px">' + cta + '</div>' : '') +
      '</div>';
  }

  function stepper(pid, qty, opts) {
    opts = opts || {};
    var size = opts.large ? ' lg' : '';
    return '<div class="stepper' + size + '">' +
      '<button data-act="qty" data-id="' + pid + '" data-val="-1" aria-label="قلل الكمية">−</button>' +
      '<span class="q">' + S.fmtQty(qty) + '</span>' +
      '<button data-act="qty" data-id="' + pid + '" data-val="1" aria-label="زود الكمية">+</button>' +
      '</div>';
  }

  function toast(msg) {
    if (!msg) return '';
    return '<div class="toast" role="status">' + esc(msg) + '</div>';
  }

  function timeline(order) {
    var steps = DZ.CUSTOMER_STEPS;
    var current = order.status;
    var stopped = current === 'rejected' || current === 'canceled';
    var reached = {};
    order.history.forEach(function (h) { reached[h.status] = h.at; });
    var html = '<ul class="timeline">';
    if (stopped) {
      html += '<li class="current"><span class="dot">×</span><div><div class="tl-label">' +
        esc(DZ.STATUS[current].label) + '</div><div class="tl-time">' + S.fmtDateTime(order.statusAt) + '</div></div></li>';
      html += '</ul>';
      return html;
    }
    var rows = [];
    if (current === 'awaiting_weight' || current === 'awaiting_confirm') {
      rows.push({ st: 'pending', state: 'done' });
      rows.push({ st: current, state: 'current' });
      steps.slice(1).forEach(function (st) { rows.push({ st: st, state: 'todo' }); });
    } else {
      var orderIndex = steps.indexOf(current);
      steps.forEach(function (st, i) {
        rows.push({ st: st, state: orderIndex > i ? 'done' : (orderIndex === i ? 'current' : 'todo') });
      });
    }
    rows.forEach(function (r) {
      html += '<li class="' + r.state + '">' +
        '<span class="dot">' + (r.state === 'done' ? '✓' : '') + '</span>' +
        '<div><div class="tl-label">' + esc(DZ.STATUS[r.st].label) + '</div>' +
        (reached[r.st] ? '<div class="tl-time">' + S.fmtDateTime(reached[r.st]) + '</div>' : '') +
        '</div></li>';
    });
    return html + '</ul>';
  }

  return {
    esc: esc, topbar: topbar, nav: nav, pill: pill, productCard: productCard,
    empty: empty, stepper: stepper, toast: toast, timeline: timeline, art: art
  };
})();
