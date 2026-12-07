/* Dokan Abzable — merchant screens */

DZ.views.merchant = (function () {
  'use strict';
  var S = DZ.store;
  var U = DZ.ui;

  function picker() {
    return U.topbar({ back: 'رجوع', title: 'أنا تاجر', sub: 'اختار المحل اللي بتديره' }) +
    '<div class="screen no-nav">' +
      '<div class="role-grid">' +
        DZ.MERCHANTS.map(function (m) {
          var items = S.merchantProducts(m.id);
          var open = S.ordersForMerchant(m.id).filter(function (o) {
            return ['delivered', 'rejected', 'canceled'].indexOf(o.status) === -1;
          }).length;
          return '<button class="role-card" data-act="pick-merchant" data-id="' + m.id + '">' +
            '<span class="glyph" aria-hidden="true">' + U.art(m) + '</span>' +
            '<span style="flex:1">' +
              '<span class="t">' + U.esc(m.name) + '</span>' +
              '<span class="d">' + U.esc(m.tagline) + ' · ' + U.esc(m.area) + '</span>' +
              '<span class="d" style="margin-top:4px">' + S.fmtNum(items.length) + ' منتج · ' + S.fmtNum(open) + ' طلب مفتوح</span>' +
            '</span>' +
            '<span class="chev" aria-hidden="true">‹</span>' +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="note info" style="margin-top:16px">كل محل له مخزونه وطلباته لوحده. الطلب الواحد بيتنفذ من محل واحد بس.</div>' +
    '</div>';
  }

  function orders(vs) {
    var m = S.merchant(vs.merchantId);
    var all = S.ordersForMerchant(vs.merchantId);
    var tab = vs.mTab || 'new';
    var tabs = [
      { id: 'new', label: 'جديد', test: function (o) { return o.status === 'pending'; } },
      { id: 'open', label: 'شغال', test: function (o) { return ['awaiting_weight', 'awaiting_confirm', 'preparing', 'ready', 'out_for_delivery'].indexOf(o.status) !== -1; } },
      { id: 'closed', label: 'مقفول', test: function (o) { return ['delivered', 'rejected', 'canceled'].indexOf(o.status) !== -1; } }
    ];
    var counts = {};
    tabs.forEach(function (t) { counts[t.id] = all.filter(t.test).length; });
    var active = tabs.filter(function (t) { return t.id === tab; })[0] || tabs[0];
    var list = all.filter(active.test);

    return U.topbar({
      title: m ? m.name : 'المحل',
      sub: m ? m.tagline : '',
      back: 'المحل',
      action: '<a class="icon-btn" href="#/m/stock" aria-label="المخزون">📦</a>'
    }) +
    '<div class="screen">' +
      '<div class="chips">' +
        tabs.map(function (t) {
          return '<button class="chip" data-act="m-tab" data-val="' + t.id + '" aria-pressed="' + (t.id === active.id) + '">' + t.label +
            (counts[t.id] ? ' · ' + S.fmtNum(counts[t.id]) : '') + '</button>';
        }).join('') +
      '</div>' +
      (list.length ? list.map(function (o) {
        var addr = o.address;
        return '<a class="ocard" href="#/m/o/' + o.id + '">' +
          '<div class="top"><span class="oid">' + o.id + '</span>' + U.pill(o.status) + '</div>' +
          '<div class="meta">' + o.items.length + ' صنف · ' + S.fmtDateTime(o.createdAt) + '<br>' + U.esc(addr.label) + ' — ' + U.esc(addr.details) + '</div>' +
          '<div class="row between" style="margin-top:8px">' +
            '<span class="tot" style="margin:0">' + S.egp(o.productValue) + ' <span class="tiny muted">قيمة المنتجات</span></span>' +
            '<span class="tiny muted">' + (o.payment.method === 'cod' ? 'كاش عند الاستلام' : 'أونلاين') + '</span>' +
          '</div>' +
        '</a>';
      }).join('')
      : U.empty('📭', 'مفيش طلبات هنا', 'الطلبات الجديدة بتظهر أول ما العميل يطلب من المحل.') ) +
    '</div>' +
    U.nav('merchant', 'orders');
  }

  function accounting(o) {
    var a = o.accounting;
    return '<details class="acc">' +
      '<summary>حساب الطلب (الحقول المنفصلة)</summary>' +
      '<div class="acc-body">' +
        '<div class="kv"><span>قيمة المنتجات</span><span class="v">' + S.egp(a.productValue) + '</span></div>' +
        '<div class="kv"><span>حصة العميل من التوصيل</span><span class="v">' + S.egp(a.customerDeliveryContribution) + '</span></div>' +
        '<div class="kv pending"><span>حصة المحل من التوصيل</span><span class="v">لسه مش معتمد</span></div>' +
        '<div class="kv pending"><span>عمولة المنصة</span><span class="v">لسه مش معتمدة</span></div>' +
        '<div class="kv"><span>مستحقات المحل</span><span class="v">' + S.egp(a.merchantPayable) + '</span></div>' +
        '<div class="kv"><span>مستحقات المندوب</span><span class="v">' + S.egp(a.riderPayable) + '</span></div>' +
        '<div class="kv"><span>التحصيل</span><span class="v">' + (o.payment.status === 'collected' ? 'اتحصّل ' + S.egp(o.customerTotal) : 'لسه ' + S.egp(o.customerTotal)) + '</span></div>' +
        '<p class="tiny muted" style="margin:8px 0 0">النسب مش محددة في الـPRD لحد ما تتحدد تجاريًا، فعمولة المنصة وحصة المحل من التوصيل محسوبين صفر هنا.</p>' +
      '</div>' +
    '</details>';
  }

  function orderView(vs, id) {
    var o = S.order(id);
    if (!o) return U.topbar({ back: 'الطلبات', title: 'الطلب' }) + '<div class="screen">' + U.empty('🤷', 'الطلب مش موجود', '') + '</div>';
    var st = o.status;
    var weightedItems = o.items.filter(function (it) { return it.weighted; });
    var actions = '';

    if (st === 'pending') {
      actions = '<div class="btn-row">' +
        '<button class="btn danger" data-act="m-reject" data-id="' + o.id + '">ارفض</button>' +
        '<button class="btn primary" data-act="m-accept" data-id="' + o.id + '">اقبل الطلب</button>' +
      '</div>' +
      (weightedItems.length ? '<p class="tiny muted center" style="margin:8px 0 0">فيه أصناف بتتوزن — هتحدد الوزن النهائي بعد القبول.</p>' : '');
    } else if (st === 'awaiting_weight') {
      actions = '<form data-form="weights" data-id="' + o.id + '">' +
        '<div class="small bold" style="margin-bottom:8px">الوزن النهائي</div>' +
        weightedItems.map(function (it) {
          var p = S.product(it.pid);
          var maxFree = p ? S.round2(p.stock - (p.reserved - it.orderedQty)) : it.orderedQty;
          return '<div class="field">' +
            '<label for="w-' + it.pid + '">' + U.esc(it.name) + ' — اطلب ' + S.fmtQty(it.orderedQty) + ' ' + U.esc(it.unit) + ' (متاح لحد ' + S.fmtQty(maxFree) + ')</label>' +
            '<input id="w-' + it.pid + '" name="w-' + it.pid + '" inputmode="decimal" value="' + S.fmtQty(it.orderedQty) + '">' +
          '</div>';
        }).join('') +
        (vs.weightError ? '<div class="note bad" style="margin-bottom:10px">' + U.esc(vs.weightError) + '</div>' : '') +
        '<button class="btn primary" type="submit">اعتمد الوزن وحدّد السعر</button>' +
        '<p class="tiny muted" style="margin:8px 0 0">لو السعر اتغير، الطلب بيروح للعميل يوافق قبل التجهيز.</p>' +
      '</form>';
    } else if (st === 'awaiting_confirm') {
      actions = '<div class="note warn">مستنيين موافقة العميل على السعر بعد الوزن (' + S.egp(o.change ? o.change.oldTotal : 0) + ' ← ' + S.egp(o.change ? o.change.newTotal : 0) + ').</div>' +
        '<div style="margin-top:10px"><button class="btn danger" data-act="m-reject" data-id="' + o.id + '">العميل مش بيرد — الغي الطلب</button></div>';
    } else if (st === 'preparing') {
      actions = '<button class="btn primary" data-act="m-ready" data-id="' + o.id + '">خلصت التجهيز</button>';
    } else if (st === 'ready') {
      actions = '<button class="btn primary" data-act="m-handover" data-id="' + o.id + '">سلّمت الطلب للمندوب</button>' +
        '<p class="tiny muted center" style="margin:8px 0 0">توزيع المندوبين بيتدار مركزيًا — الواجهة دي لسه مش مبنية.</p>';
    } else if (st === 'out_for_delivery') {
      actions = '<form data-form="deliver" data-id="' + o.id + '">' +
        '<div class="field"><label for="code">كود العميل (٤ أرقام)</label>' +
          '<input id="code" name="code" inputmode="numeric" maxlength="4" placeholder="····" style="letter-spacing:6px;text-align:center;font-size:20px">' +
        '</div>' +
        (vs.deliverError ? '<div class="note bad" style="margin-bottom:10px">' + U.esc(vs.deliverError) + '</div>' : '') +
        '<button class="btn primary" type="submit">أكّد التسليم</button>' +
        '<p class="tiny muted" style="margin:8px 0 0">التسليم مايتقفلش غير بكود العميل.</p>' +
      '</form>';
    } else {
      actions = '<div class="note ' + (st === 'delivered' ? '' : 'bad') + '">' + U.esc(DZ.STATUS[st] ? DZ.STATUS[st].label : st) + ' · ' + S.fmtDateTime(o.statusAt) + '</div>';
    }

    return U.topbar({ back: 'الطلبات', title: o.id, sub: S.fmtDateTime(o.createdAt) }) +
    '<div class="screen">' +
      '<div class="card">' +
        '<div class="row between" style="margin-bottom:8px"><span class="bold">' + U.esc(o.address.label) + '</span>' + U.pill(o.status) + '</div>' +
        '<div class="small muted" style="line-height:1.8">' + U.esc(o.address.details) + '<br>' + U.esc(o.address.phone) + '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:10px">' +
        '<div class="small bold" style="margin-bottom:4px">الأصناف</div>' +
        o.items.map(function (it) {
          return '<div class="citem">' +
            '<div class="thumb" aria-hidden="true">' + U.art(it) + '</div>' +
            '<div class="info"><div class="n">' + U.esc(it.name) + '</div>' +
              '<div class="m">' + S.egp(it.price) + ' / ' + U.esc(it.unit) + ' · ' + S.fmtQty(it.finalQty) + ' ' + U.esc(it.unit) + (it.weighted ? ' · بيتوزن' : '') + '</div></div>' +
            '<div class="bold" style="font-size:13.5px">' + S.egp(it.lineTotal) + '</div>' +
          '</div>';
        }).join('') +
        '<hr class="sep">' +
        '<div class="summary-row"><span>قيمة المنتجات</span><span>' + S.egp(o.productValue) + '</span></div>' +
        '<div class="summary-row"><span>التوصيل (على العميل)</span><span>' + S.egp(o.accounting.customerDeliveryContribution) + '</span></div>' +
        '<div class="summary-row total"><span>اللي بيتحصّل</span><span>' + S.egp(o.customerTotal) + '</span></div>' +
      '</div>' +

      '<div style="margin-top:10px">' + accounting(o) + '</div>' +

      '<div class="card" style="margin-top:10px">' + actions + '</div>' +
    '</div>' +
    U.nav('merchant', 'orders');
  }

  function stock(vs) {
    var m = S.merchant(vs.merchantId);
    var items = S.merchantProducts(vs.merchantId);
    var q = (vs.stockSearch || '').trim();
    if (q) items = items.filter(function (p) { return p.name.indexOf(q) !== -1; });

    return U.topbar({
      back: 'الطلبات',
      title: 'المخزون',
      sub: m ? m.name : '',
      action: '<a class="icon-btn" href="#/m/orders" aria-label="الطلبات">🧾</a>'
    }) +
    '<div class="screen">' +
      '<div class="search"><input id="sq" type="search" placeholder="دوّر على منتج…" value="' + U.esc(vs.stockSearch || '') + '" data-input="stock-search" aria-label="ابحث في المخزون"><span class="mag" aria-hidden="true">🔍</span></div>' +
      '<div class="note info" style="margin-bottom:12px">«المتاح» هو اللي العميل يقدر يطلبه. الكميات المحجوزة في طلبات مفتوحة مش بتتحسب متاح، فمش ممكن تتبيع مرتين.</div>' +
      items.map(function (p) {
        var avail = S.available(p);
        return '<div class="card" style="margin-bottom:10px">' +
          '<div class="row" style="gap:11px">' +
            '<div class="thumb" style="width:46px;height:46px;border-radius:12px;background:var(--sand-100);display:grid;place-items:center;font-size:23px" aria-hidden="true">' + U.art(p) + '</div>' +
            '<div style="flex:1;min-width:0">' +
              '<div class="bold" style="font-size:13.5px">' + U.esc(p.name) + '</div>' +
              '<div class="tiny muted">' + S.egp(p.price) + ' / ' + U.esc(p.unit) + ' · متاح ' + S.fmtQty(avail) + ' · محجوز ' + S.fmtQty(p.reserved) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="row" style="margin-top:10px">' +
            '<button class="btn sm ghost" data-act="stock-dec" data-id="' + p.id + '">−</button>' +
            '<input type="number" inputmode="decimal" min="0" step="1" value="' + S.fmtQty(p.stock) + '" data-input="stock" data-id="' + p.id + '" aria-label="مخزون ' + U.esc(p.name) + '" style="width:84px;text-align:center;border:1px solid var(--line);border-radius:11px;padding:9px">' +
            '<button class="btn sm ghost" data-act="stock-inc" data-id="' + p.id + '">+</button>' +
            '<span class="tiny muted">إجمالي المخزون</span>' +
          '</div>' +
        '</div>';
      }).join('') +
    '</div>' +
    U.nav('merchant', 'stock');
  }

  return { picker: picker, orders: orders, order: orderView, stock: stock };
})();
