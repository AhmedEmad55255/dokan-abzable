/* Dokan Abzable — state, persistence and business rules */

DZ.store = (function () {
  'use strict';

  var KEY = 'dokan.state.v1';
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  var state = load();
  var listeners = [];

  function seed() {
    return {
      v: 1,
      role: null,
      merchantId: null,
      seq: 1041,
      /* لا توجد نسب عمولة أو تقسيم توصيل معتمدة تجاريًا بعد (قسم ٥ في الـPRD)،
         فالحقول بتتخزن صفر وبتتعرض في الواجهة كـ«لسه مش معتمد». */
      settings: { customerDeliveryFee: 10, merchantDeliveryFee: 0, commission: 0 },
      products: DZ.PRODUCTS.map(function (p) {
        var c = {};
        for (var k in p) c[k] = p[k];
        c.reserved = 0;
        return c;
      }),
      addresses: [
        { id: 'a1', label: 'البيت', details: '٦ شارع الترعة، أبو زعبل، القليوبية', phone: '01004571319', isDefault: true }
      ],
      cart: [],
      orders: []
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.v === 1 && parsed.products && parsed.products.length) return parsed;
      }
    } catch (e) { /* storage blocked: the demo keeps working in memory */ }
    var fresh = seed();
    persist(fresh);
    return fresh;
  }

  function persist(s) {
    try {
      localStorage.setItem(KEY, JSON.stringify(s || state));
    } catch (e) { /* private mode or full storage */ }
  }

  function save() {
    persist(state);
    listeners.forEach(function (fn) { fn(); });
  }

  function onChange(fn) { listeners.push(fn); }

  function reset() {
    state = seed();
    save();
    return state;
  }

  function get() { return state; }

  // ---------- helpers ----------

  function round2(n) { return Math.round(n * 100) / 100; }
  function nowIso() { return new Date().toISOString(); }

  function fmtNum(n) {
    var v = round2(n);
    var s = (v % 1 === 0) ? String(v) : v.toFixed(2).replace(/0$/, '');
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function egp(n) { return fmtNum(n) + ' ج.م'; }

  function fmtQty(n) {
    var v = round2(n);
    return (v % 1 === 0) ? String(v) : String(v);
  }

  function fmtDateTime(iso) {
    var d = new Date(iso);
    var h = d.getHours();
    var m = d.getMinutes();
    var suffix = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + '، ' + h12 + ':' + (m < 10 ? '0' + m : m) + ' ' + suffix;
  }

  function fmtTime(iso) {
    var d = new Date(iso);
    var h = d.getHours(); var m = d.getMinutes();
    var suffix = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + (m < 10 ? '0' + m : m) + ' ' + suffix;
  }

  function product(id) {
    for (var i = 0; i < state.products.length; i++) if (state.products[i].id === id) return state.products[i];
    return null;
  }

  function merchant(id) {
    for (var i = 0; i < DZ.MERCHANTS.length; i++) if (DZ.MERCHANTS[i].id === id) return DZ.MERCHANTS[i];
    return null;
  }

  function category(id) {
    for (var i = 0; i < DZ.CATEGORIES.length; i++) if (DZ.CATEGORIES[i].id === id) return DZ.CATEGORIES[i];
    return null;
  }

  function available(p) { return Math.max(0, round2(p.stock - p.reserved)); }

  function inCart(pid) {
    for (var i = 0; i < state.cart.length; i++) if (state.cart[i].pid === pid) return state.cart[i];
    return null;
  }

  // ---------- role & merchant ----------

  function setRole(role) { state.role = role; save(); }

  function selectMerchant(id) { state.merchantId = id; save(); }

  // ---------- cart ----------

  function cartLines() {
    var out = [];
    state.cart.forEach(function (line) {
      var p = product(line.pid);
      if (!p) return;
      out.push({ product: p, qty: line.qty, lineTotal: round2(p.price * line.qty) });
    });
    return out;
  }

  function cartMerchant() {
    var lines = cartLines();
    if (!lines.length) return null;
    return merchant(lines[0].product.merchantId);
  }

  /* one order = one merchant (PRD rule), so a cart from another shop has to be
     emptied first. Returns the other shop when there is a conflict. */
  function cartConflict(pid) {
    var p = product(pid);
    if (!p) return null;
    var m = cartMerchant();
    if (!m || m.id === p.merchantId) return null;
    return m;
  }

  function addToCart(pid, qty) {
    qty = qty || 1;
    var p = product(pid);
    if (!p) return false;
    var line = inCart(pid);
    var current = line ? line.qty : 0;
    if (current + qty > available(p)) return false;
    if (line) line.qty = round2(line.qty + qty);
    else state.cart.push({ pid: pid, qty: qty });
    save();
    return true;
  }

  function setCartQty(pid, qty) {
    var p = product(pid);
    var line = inCart(pid);
    if (!p || !line) return;
    var next = Math.min(qty, available(p) + line.qty);
    if (next <= 0) state.cart = state.cart.filter(function (l) { return l.pid !== pid; });
    else line.qty = round2(next);
    save();
  }

  function removeFromCart(pid) {
    state.cart = state.cart.filter(function (l) { return l.pid !== pid; });
    save();
  }

  function clearCart() { state.cart = []; save(); }

  function cartCount() {
    return state.cart.reduce(function (n, l) { return n + l.qty; }, 0);
  }

  function cartValue() {
    return round2(cartLines().reduce(function (n, l) { return n + l.lineTotal; }, 0));
  }

  // ---------- addresses (max three, per the PRD) ----------

  function addresses() { return state.addresses; }

  function address(id) {
    for (var i = 0; i < state.addresses.length; i++) if (state.addresses[i].id === id) return state.addresses[i];
    return null;
  }

  function addAddress(data) {
    if (state.addresses.length >= 3) return { ok: false, error: 'أقصى عدد عناوين محفوظة ٣ عناوين.' };
    var a = {
      id: 'a' + (Date.now().toString(36)),
      label: (data.label || '').trim() || 'عنوان ' + (state.addresses.length + 1),
      details: (data.details || '').trim(),
      phone: (data.phone || '').trim(),
      isDefault: state.addresses.length === 0
    };
    if (!a.details) return { ok: false, error: 'اكتب تفاصيل العنوان.' };
    if (!a.phone) return { ok: false, error: 'اكتب رقم التليفون.' };
    state.addresses.push(a);
    save();
    return { ok: true, address: a };
  }

  function removeAddress(id) {
    state.addresses = state.addresses.filter(function (a) { return a.id !== id; });
    if (state.addresses.length && !state.addresses.some(function (a) { return a.isDefault; })) {
      state.addresses[0].isDefault = true;
    }
    save();
  }

  // ---------- orders ----------

  function newCode() {
    var used = {};
    state.orders.forEach(function (o) { used[o.code] = true; });
    var code;
    do { code = String(1000 + Math.floor(Math.random() * 9000)); } while (used[code]);
    return code;
  }

  function recompute(order) {
    order.productValue = round2(order.items.reduce(function (n, it) { return n + it.lineTotal; }, 0));
    var customerDelivery = state.settings.customerDeliveryFee;
    var merchantDelivery = state.settings.merchantDeliveryFee;
    var commission = state.settings.commission;
    order.accounting = {
      productValue: order.productValue,
      customerDeliveryContribution: customerDelivery,
      merchantDeliveryContribution: merchantDelivery,
      platformCommission: commission,
      merchantPayable: round2(order.productValue + merchantDelivery - commission),
      riderPayable: round2(customerDelivery + merchantDelivery)
    };
    order.customerTotal = round2(order.productValue + customerDelivery);
    return order;
  }

  function reserveItems(order, sign) {
    order.items.forEach(function (it) {
      var p = product(it.pid);
      if (!p) return;
      p.reserved = Math.max(0, round2(p.reserved + sign * it.orderedQty));
    });
  }

  function pushHistory(order, status) {
    order.status = status;
    order.statusAt = nowIso();
    order.history.push({ status: status, at: order.statusAt });
  }

  function placeOrder(addressId, method) {
    var lines = cartLines();
    if (!lines.length) return { ok: false, error: 'السلة فاضية.' };
    var addr = address(addressId);
    if (!addr) return { ok: false, error: 'اختار عنوان التوصيل.' };
    var m = cartMerchant();

    var order = {
      id: 'DZ-' + (state.seq++),
      code: newCode(),
      createdAt: nowIso(),
      statusAt: nowIso(),
      merchantId: m.id,
      status: 'pending',
      items: lines.map(function (l) {
        return {
          pid: l.product.id,
          name: l.product.name,
          emoji: l.product.emoji,
          unit: l.product.unit,
          price: l.product.price,
          orderedQty: l.qty,
          finalQty: l.qty,
          weighted: !!l.product.weighted,
          lineTotal: l.lineTotal
        };
      }),
      address: { label: addr.label, details: addr.details, phone: addr.phone },
      payment: { method: method || 'cod', status: 'pending', collectedAt: null },
      change: null,
      history: [{ status: 'pending', at: nowIso() }]
    };
    recompute(order);
    reserveItems(order, +1);
    state.orders.push(order);
    state.cart = [];
    save();
    return { ok: true, order: order };
  }

  function order(id) {
    for (var i = 0; i < state.orders.length; i++) if (state.orders[i].id === id) return state.orders[i];
    return null;
  }

  function orders() {
    return state.orders.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }

  function ordersForMerchant(mid) {
    return orders().filter(function (o) { return o.merchantId === mid; });
  }

  function merchantAccept(id) {
    var o = order(id);
    if (!o || o.status !== 'pending') return { ok: false, error: 'الطلب مش في حالة تسمح بالقبول.' };
    var needsWeight = o.items.some(function (it) { return it.weighted; });
    pushHistory(o, needsWeight ? 'awaiting_weight' : 'preparing');
    save();
    return { ok: true, needsWeight: needsWeight };
  }

  function merchantReject(id, reason) {
    var o = order(id);
    if (!o) return { ok: false, error: 'الطلب مش موجود.' };
    if (['delivered', 'rejected', 'canceled'].indexOf(o.status) !== -1) return { ok: false, error: 'الطلب اتقفل خلاص.' };
    reserveItems(o, -1);
    o.rejectReason = reason || '';
    pushHistory(o, 'rejected');
    save();
    return { ok: true };
  }

  /* final weights: capped at what is actually free in stock, so a reserved
     kilogram is never sold twice. */
  function merchantSetWeights(id, weights) {
    var o = order(id);
    if (!o || o.status !== 'awaiting_weight') return { ok: false, error: 'الطلب مش بانتظار الوزن.' };
    var before = o.productValue;
    var capped = [];
    o.items.forEach(function (it) {
      if (!it.weighted) return;
      var p = product(it.pid);
      var raw = weights[it.pid];
      var qty = round2(parseFloat(raw));
      if (!isFinite(qty) || qty <= 0) { qty = it.orderedQty; }
      var freeForThisLine = p ? round2(p.stock - (p.reserved - it.orderedQty)) : qty;
      var finalQty = Math.max(0.1, Math.min(qty, freeForThisLine));
      if (finalQty < qty) capped.push(it.name);
      if (p) p.reserved = Math.max(0, round2(p.reserved - it.orderedQty + finalQty));
      it.orderedQty = finalQty;
      it.finalQty = finalQty;
      it.lineTotal = round2(it.price * finalQty);
    });
    recompute(o);
    if (round2(before) !== round2(o.productValue)) {
      o.change = { oldTotal: round2(before), newTotal: o.productValue, at: nowIso() };
      pushHistory(o, 'awaiting_confirm');
    } else {
      o.change = null;
      pushHistory(o, 'preparing');
    }
    save();
    return { ok: true, changed: !!o.change, capped: capped };
  }

  function customerApprove(id) {
    var o = order(id);
    if (!o || o.status !== 'awaiting_confirm') return { ok: false, error: 'مفيش تغيير محتاج تأكيد.' };
    o.change = null;
    pushHistory(o, 'preparing');
    save();
    return { ok: true };
  }

  function customerRejectChange(id) {
    var o = order(id);
    if (!o || o.status !== 'awaiting_confirm') return { ok: false, error: 'مفيش تغيير محتاج تأكيد.' };
    reserveItems(o, -1);
    pushHistory(o, 'canceled');
    save();
    return { ok: true };
  }

  function customerCancel(id) {
    var o = order(id);
    if (!o || o.status !== 'pending') return { ok: false, error: 'مش ممكن تلغي الطلب دلوقتي.' };
    reserveItems(o, -1);
    pushHistory(o, 'canceled');
    save();
    return { ok: true };
  }

  function merchantReady(id) {
    var o = order(id);
    if (!o || o.status !== 'preparing') return { ok: false, error: 'الطلب مش قيد التجهيز.' };
    pushHistory(o, 'ready');
    save();
    return { ok: true };
  }

  function merchantHandover(id) {
    var o = order(id);
    if (!o || o.status !== 'ready') return { ok: false, error: 'الطلب مش جاهز للتسليم.' };
    pushHistory(o, 'out_for_delivery');
    save();
    return { ok: true };
  }

  /* delivery only closes with the recipient's code — the customer sees it on
     their order page and reads it to the rider at the door. */
  function merchantDeliver(id, code) {
    var o = order(id);
    if (!o) return { ok: false, error: 'الطلب مش موجود.' };
    if (o.status !== 'out_for_delivery') return { ok: false, error: 'الطلب مش في الطريق.' };
    if (String(code || '').trim() !== o.code) return { ok: false, error: 'الكود غلط. اطلب الكود من العميل تاني.' };
    o.items.forEach(function (it) {
      var p = product(it.pid);
      if (!p) return;
      p.stock = Math.max(0, round2(p.stock - it.finalQty));
      p.reserved = Math.max(0, round2(p.reserved - it.orderedQty));
    });
    o.payment.status = 'collected';
    o.payment.collectedAt = nowIso();
    pushHistory(o, 'delivered');
    save();
    return { ok: true };
  }

  // ---------- merchant stock ----------

  function setStock(pid, value) {
    var p = product(pid);
    if (!p) return { ok: false };
    var v = round2(parseFloat(value));
    if (!isFinite(v) || v < 0) v = 0;
    var floor = p.reserved;
    var clamped = v < floor;
    p.stock = Math.max(v, floor);
    save();
    return { ok: true, clamped: clamped, stock: p.stock };
  }

  function adjustStock(pid, delta) {
    var p = product(pid);
    if (!p) return;
    p.stock = Math.max(p.reserved, round2(p.stock + delta));
    save();
  }

  function merchantProducts(mid) {
    return state.products.filter(function (p) { return p.merchantId === mid; });
  }

  return {
    get: get,
    onChange: onChange,
    save: save,
    reset: reset,
    round2: round2,
    fmtNum: fmtNum,
    egp: egp,
    fmtQty: fmtQty,
    fmtDateTime: fmtDateTime,
    fmtTime: fmtTime,
    product: product,
    merchant: merchant,
    category: category,
    available: available,
    inCart: inCart,
    setRole: setRole,
    selectMerchant: selectMerchant,
    cartLines: cartLines,
    cartMerchant: cartMerchant,
    cartConflict: cartConflict,
    addToCart: addToCart,
    setCartQty: setCartQty,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    cartCount: cartCount,
    cartValue: cartValue,
    addresses: addresses,
    address: address,
    addAddress: addAddress,
    removeAddress: removeAddress,
    placeOrder: placeOrder,
    order: order,
    orders: orders,
    ordersForMerchant: ordersForMerchant,
    merchantAccept: merchantAccept,
    merchantReject: merchantReject,
    merchantSetWeights: merchantSetWeights,
    customerApprove: customerApprove,
    customerRejectChange: customerRejectChange,
    customerCancel: customerCancel,
    merchantReady: merchantReady,
    merchantHandover: merchantHandover,
    merchantDeliver: merchantDeliver,
    setStock: setStock,
    adjustStock: adjustStock,
    merchantProducts: merchantProducts
  };
})();
