/* Dokan Abzable — router, events, boot */

(function () {
  'use strict';
  var S = DZ.store;
  var U = DZ.ui;
  var app = document.getElementById('app');

  var vs = DZ.vs = {
    search: '',
    cat: 'all',
    pdpQty: 1,
    addressId: null,
    addressForm: false,
    mTab: 'new',
    merchantId: null,
    stockSearch: '',
    toast: null,
    weightError: null,
    deliverError: null,
    conflict: null
  };

  var toastTimer = null;

  function toast(msg) {
    vs.toast = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      vs.toast = null;
      render({ keepScroll: true });
    }, 2400);
    // show it right away, even from handlers that do not re-render themselves
    render({ keepScroll: true });
  }

  function route() {
    var raw = location.hash.replace(/^#/, '');
    if (!raw || raw === '/') return { name: 'start' };
    var parts = raw.split('/').filter(Boolean);
    if (parts[0] === 'c') {
      if (parts.length === 1) return { name: 'home' };
      if (parts[1] === 'p') return { name: 'product', id: parts[2] };
      if (parts[1] === 'cart') return { name: 'cart' };
      if (parts[1] === 'checkout') return { name: 'checkout' };
      if (parts[1] === 'orders') return { name: 'orders' };
      if (parts[1] === 'o') return { name: 'order', id: parts[2] };
      return { name: 'home' };
    }
    if (parts[0] === 'm') {
      if (parts.length === 1) return { name: 'merchant-picker' };
      if (parts[1] === 'orders') return { name: 'merchant-orders' };
      if (parts[1] === 'stock') return { name: 'merchant-stock' };
      if (parts[1] === 'o') return { name: 'merchant-order', id: parts[2] };
      return { name: 'merchant-picker' };
    }
    return { name: 'start' };
  }

  function view() {
    var r = route();
    var C = DZ.views.customer;
    var M = DZ.views.merchant;
    switch (r.name) {
      case 'home': return C.home(vs);
      case 'product': return C.product(vs, r.id);
      case 'cart': return C.cart(vs);
      case 'checkout': return C.checkout(vs);
      case 'orders': return C.orders(vs);
      case 'order': return C.order(r.id);
      case 'merchant-picker': return M.picker(vs);
      case 'merchant-orders':
        if (!vs.merchantId) { location.hash = '#/m'; return ''; }
        return M.orders(vs);
      case 'merchant-order':
        if (!vs.merchantId) { location.hash = '#/m'; return ''; }
        return M.order(vs, r.id);
      case 'merchant-stock':
        if (!vs.merchantId) { location.hash = '#/m'; return ''; }
        return M.stock(vs);
      default: return C.start(vs);
    }
  }

  function conflictMarkup() {
    if (!vs.conflict) return '';
    var c = vs.conflict;
    var p = S.product(c.pid);
    var target = p ? S.merchant(p.merchantId) : null;
    return '<div class="card" style="position:fixed;inset-inline:16px;bottom:calc(var(--nav-h) + 16px);z-index:50;box-shadow:var(--shadow-lg);max-width:448px;margin:0 auto">' +
      '<div class="small bold" style="margin-bottom:6px">الطلب الواحد من محل واحد</div>' +
      '<div class="small muted" style="line-height:1.7">سلتك فيها منتجات من ' + U.esc(c.from) + '. تحب تفضيها وتضيف من ' + U.esc(target ? target.name : 'المحل التاني') + '؟</div>' +
      '<div class="btn-row" style="margin-top:10px">' +
        '<button class="btn ghost sm" data-act="conflict-cancel">سيبها زي ما هي</button>' +
        '<button class="btn primary sm" data-act="conflict-replace" data-id="' + c.pid + '">افضي وأضيف</button>' +
      '</div>' +
    '</div>';
  }

  function render(opts) {
    opts = opts || {};
    var scrollY = window.scrollY;
    var active = document.activeElement;
    var focusName = active && active.getAttribute ? active.getAttribute('data-input') : null;
    var focusId = active && active.id ? active.id : null;
    var caret = null;
    try { if (active && typeof active.selectionStart === 'number') caret = active.selectionStart; } catch (e) {}

    var html = '';
    try { html = view(); } catch (e) {
      html = '<div class="screen"><div class="note bad">حصل خطأ في العرض: ' + U.esc(e.message) + '</div></div>';
      if (window.console) console.error(e);
    }
    app.innerHTML = html + conflictMarkup() + U.toast(vs.toast);

    if (focusName || focusId) {
      var el = focusId ? document.getElementById(focusId) : document.querySelector('[data-input="' + focusName + '"]');
      if (el && el.focus) {
        el.focus();
        if (caret !== null) { try { el.setSelectionRange(caret, caret); } catch (e2) {} }
      }
    }

    if (opts.keepScroll) window.scrollTo(0, scrollY);
  }

  // ---------- click handling ----------

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    var val = el.getAttribute('data-val');

    if (act === 'add' || act === 'add-pdp') {
      e.preventDefault();
      var pid = act === 'add-pdp' ? id : id;
      var qty = act === 'add-pdp' ? (vs.pdpQty || 1) : 1;
      var conflict = S.cartConflict(pid);
      if (conflict) {
        vs.conflict = { pid: pid, qty: qty, from: conflict.name };
        render({ keepScroll: true });
        return;
      }
      var ok = S.addToCart(pid, qty);
      var p = S.product(pid);
      toast(ok ? 'ضيفنا ' + (p ? p.name : 'المنتج') + ' للسلة' : 'الكمية المتاحة خلصت');
      return;
    }

    switch (act) {
      case 'back':
        e.preventDefault();
        if (history.length > 1) history.back();
        else location.hash = '#/';
        return;

      case 'role':
        S.setRole(val);
        if (val === 'merchant') location.hash = '#/m';
        else location.hash = '#/c';
        return;

      case 'cat':
        vs.cat = val;
        render({ keepScroll: true });
        return;

      case 'qty': {
        e.preventDefault();
        var line = null;
        S.cartLines().forEach(function (l) { if (l.product.id === id) line = l; });
        if (!line) return;
        var next = S.round2(line.qty + Number(val));
        if (next > S.available(line.product) + line.qty) { toast('الكمية المتاحة خلصت'); return; }
        S.setCartQty(id, next);
        render({ keepScroll: true });
        return;
      }

      case 'remove':
        S.removeFromCart(id);
        render({ keepScroll: true });
        return;

      case 'pdp-qty': {
        var avail = S.available(S.product(id) || { stock: 0, reserved: 0 });
        var q = S.round2((vs.pdpQty || 1) + Number(val));
        if (q < 1) q = 1;
        if (q > avail) q = avail;
        vs.pdpQty = Math.max(1, q);
        render({ keepScroll: true });
        return;
      }

      case 'pick-address':
        vs.addressId = id;
        render({ keepScroll: true });
        return;

      case 'show-address-form':
        vs.addressForm = true;
        render({ keepScroll: true });
        return;

      case 'hide-address-form':
        vs.addressForm = false;
        render({ keepScroll: true });
        return;

      case 'place-order': {
        var res = S.placeOrder(id, 'cod');
        if (!res.ok) { toast(res.error); return; }
        vs.conflict = null;
        toast('طلبك وصل للمحل، ومستني القبول');
        location.hash = '#/c/o/' + res.order.id;
        return;
      }

      case 'approve-change': {
        var a = S.customerApprove(id);
        toast(a.ok ? 'تمام، المحل بيجهّز طلبك' : a.error);
        render({ keepScroll: true });
        return;
      }

      case 'reject-change': {
        var rj = S.customerRejectChange(id);
        toast(rj.ok ? 'اتلغى الطلب والكميات رجعت للمحل' : rj.error);
        render({ keepScroll: true });
        return;
      }

      case 'cancel-order': {
        var cn = S.customerCancel(id);
        toast(cn.ok ? 'الطلب اتلغى' : cn.error);
        render({ keepScroll: true });
        return;
      }

      case 'pick-merchant':
        vs.merchantId = id;
        S.selectMerchant(id);
        vs.mTab = 'new';
        location.hash = '#/m/orders';
        return;

      case 'm-tab':
        vs.mTab = val;
        render({ keepScroll: true });
        return;

      case 'm-accept': {
        var acc = S.merchantAccept(id);
        if (!acc.ok) { toast(acc.error); return; }
        toast(acc.needsWeight ? 'اتقبل — حدد الوزن النهائي' : 'اتقبل، ابدأ التجهيز');
        render({ keepScroll: true });
        return;
      }

      case 'm-reject': {
        var rej = S.merchantReject(id, '');
        toast(rej.ok ? 'الطلب اترفض والكميات رجعت للمخزون' : rej.error);
        render({ keepScroll: true });
        return;
      }

      case 'm-ready': {
        var rd = S.merchantReady(id);
        toast(rd.ok ? 'الطلب جاهز للتسليم' : rd.error);
        render({ keepScroll: true });
        return;
      }

      case 'm-handover': {
        var ho = S.merchantHandover(id);
        toast(ho.ok ? 'اتسلم للمندوب — باقي كود العميل' : ho.error);
        render({ keepScroll: true });
        return;
      }

      case 'stock-inc':
        S.adjustStock(id, 1);
        render({ keepScroll: true });
        return;

      case 'stock-dec':
        S.adjustStock(id, -1);
        render({ keepScroll: true });
        return;

      case 'conflict-replace':
        S.clearCart();
        S.addToCart(id, vs.conflict ? vs.conflict.qty : 1);
        vs.conflict = null;
        toast('السلة اتغيرت للمحل الجديد');
        render({ keepScroll: true });
        return;

      case 'conflict-cancel':
        vs.conflict = null;
        render({ keepScroll: true });
        return;

      default:
        return;
    }
  });

  // ---------- input handling ----------

  document.addEventListener('input', function (e) {
    var el = e.target;
    var kind = el.getAttribute && el.getAttribute('data-input');
    if (!kind) return;
    if (kind === 'search') {
      vs.search = el.value;
      render({ keepScroll: true });
    } else if (kind === 'stock-search') {
      vs.stockSearch = el.value;
      render({ keepScroll: true });
    }
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    var kind = el.getAttribute && el.getAttribute('data-input');
    if (kind === 'stock') {
      var r = S.setStock(el.getAttribute('data-id'), el.value);
      if (r.clamped) toast('نزلنا المخزون لحد المحجوز في طلبات مفتوحة (' + S.fmtQty(r.stock) + ')');
      render({ keepScroll: true });
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    var kind = form.getAttribute('data-form');
    var id = form.getAttribute('data-id');

    if (kind === 'address') {
      var data = {
        label: form.querySelector('[name="label"]').value,
        details: form.querySelector('[name="details"]').value,
        phone: form.querySelector('[name="phone"]').value
      };
      var res = S.addAddress(data);
      if (!res.ok) { toast(res.error); return; }
      vs.addressId = res.address.id;
      vs.addressForm = false;
      toast('العنوان اتحفظ');
      render({ keepScroll: true });
      return;
    }

    if (kind === 'weights') {
      var weights = {};
      var inputs = form.querySelectorAll('input[data-w]');
      Array.prototype.forEach.call(form.querySelectorAll('input'), function (inp) {
        if (inp.name && inp.name.indexOf('w-') === 0) weights[inp.name.slice(2)] = inp.value;
      });
      var w = S.merchantSetWeights(id, weights);
      if (!w.ok) { vs.weightError = w.error; render({ keepScroll: true }); return; }
      vs.weightError = null;
      toast(w.changed ? 'السعر اتغير — الطلب راح للعميل يوافق' : 'الوزن اتسجل والطلب قيد التجهيز');
      render({ keepScroll: true });
      return;
    }

    if (kind === 'deliver') {
      var code = form.querySelector('[name="code"]').value;
      var d = S.merchantDeliver(id, code);
      if (!d.ok) { vs.deliverError = d.error; render({ keepScroll: true }); return; }
      vs.deliverError = null;
      toast('تم التسليم والتحصيل');
      render({ keepScroll: true });
      return;
    }
  });

  window.addEventListener('hashchange', function () {
    vs.conflict = null;
    vs.weightError = null;
    vs.deliverError = null;
    render();
    window.scrollTo(0, 0);
  });


  // product artwork: pull the sprite in once so <use href="#pXX"> resolves
  fetch('./art.svg').then(function (r) {
    if (!r.ok) throw new Error('art');
    return r.text();
  }).then(function (txt) {
    var host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    host.innerHTML = txt;
    document.body.appendChild(host);
    document.documentElement.classList.add('has-art');
  }).catch(function () {
    document.documentElement.classList.add('no-art');
  });

  // boot
  if (!location.hash) location.hash = '#/';
  if (S.get().merchantId) vs.merchantId = S.get().merchantId;
  render();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
})();
