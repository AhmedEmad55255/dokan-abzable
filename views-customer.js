/* Dokan Abzable — customer screens */

DZ.views = DZ.views || {};

DZ.views.customer = (function () {
  'use strict';
  var S = DZ.store;
  var U = DZ.ui;

  function start() {
    return '' +
      '<div class="screen no-nav">' +
        '<div class="hero">' +
          '<div class="mark" aria-hidden="true">' + U.art({ id: 'brand', emoji: '🧺' }) + '</div>' +
          '<h1>دكان أبو زعبل</h1>' +
          '<p>سوق الحي: بقالة وخضار من محلات أبو زعبل المعتمدة، وتوصيل لحد باب البيت. الدفع عند الاستلام.</p>' +
        '</div>' +
        '<div class="role-grid">' +
          '<button class="role-card" data-act="role" data-val="customer">' +
            '<span class="glyph" aria-hidden="true">' + U.art({ id: 'cart', emoji: '🛒' }) + '</span>' +
            '<span style="flex:1">' +
              '<span class="t">أنا عميل</span>' +
              '<span class="d">اتفرج على المنتجات، اطلب، وتابع طلبك</span>' +
            '</span>' +
            '<span class="chev" aria-hidden="true">‹</span>' +
          '</button>' +
          '<button class="role-card merchant" data-act="role" data-val="merchant">' +
            '<span class="glyph" aria-hidden="true">' + U.art({ id: 'shop', emoji: '🏪' }) + '</span>' +
            '<span style="flex:1">' +
              '<span class="t">أنا تاجر</span>' +
              '<span class="d">شوف الطلبات، اقبلها، وجهّزها، وحدّث المخزون</span>' +
            '</span>' +
            '<span class="chev" aria-hidden="true">‹</span>' +
          '</button>' +
        '</div>' +

        '<div class="section" style="margin-top:18px">' +
          '<details class="acc">' +
            '<summary>النسخة دي تجريبية — إيه الحقيقي وإيه اللي لسه؟</summary>' +
            '<div class="acc-body small muted">' +
              '<p style="margin:0 0 8px">شغال فعلًا: تصفح المنتجات، السلة، العناوين، الطلب، متابعة الحالة، شاشة التاجر (قبول/رفض، الوزن النهائي، التجهيز، التسليم بكود العميل)، والمخزون مع منع بيع المحجوز مرتين.</p>' +
              '<p style="margin:0 0 8px">مش حقيقي لسه: البيانات محفوظة على الجهاز ده بس (مفيش سيرفر ولا حساب برقم تليفون)، والدفع أونلاين مش مفعّل، ومفيش مندوبين ولا لوحة إدارة.</p>' +
              '<p style="margin:0">الحساب برقم التليفون وقاعدة بيانات حقيقية والدفع أونلاين محتاجين استضافة مدفوعة، وقرارها لصاحب المشروع.</p>' +
            '</div>' +
          '</details>' +
        '</div>' +

        '<p class="tiny muted center" style="margin-top:14px">أبو زعبل، القليوبية · نسخة تجريبية ١</p>' +
      '</div>';
  }

  function home(vs) {
    var all = S.get().products;
    var q = (vs.search || '').trim();
    var cat = vs.cat || 'all';

    var list = all.filter(function (p) {
      if (cat !== 'all' && p.cat !== cat) return false;
      if (!q) return true;
      var shop = S.merchant(p.merchantId);
      return (p.name + ' ' + (shop ? shop.name : '')).indexOf(q) !== -1;
    });

    var body = '';
    if (!list.length) {
      body = U.empty('🔍', 'مفيش نتايج', 'جرّب كلمة تانية أو اختار قسم مختلف.');
    } else if (q || cat !== 'all') {
      body = '<div class="grid">' + list.map(U.productCard).join('') + '</div>';
    } else {
      body = DZ.CATEGORIES.map(function (c) {
        var items = list.filter(function (p) { return p.cat === c.id; });
        if (!items.length) return '';
        return '<section class="section">' +
          '<div class="section-head"><h2>' + U.art(c) + ' ' + U.esc(c.name) + '</h2>' +
          '<span class="count">' + S.fmtNum(items.length) + ' منتج</span></div>' +
          '<div class="grid">' + items.map(U.productCard).join('') + '</div>' +
          '</section>';
      }).join('');
    }

    return U.topbar({
      title: 'دكان أبو زعبل',
      sub: 'أبو زعبل، القليوبية · ' + S.fmtNum(all.length) + ' منتج من محلين',
      glyph: U.art({ id: 'brand', emoji: '🧺' }),
      action: '<a class="icon-btn" href="#/c/cart" aria-label="السلة">' + U.art({ id: 'brand', emoji: '🧺' }) + '</a>'
    }) +
    '<div class="screen">' +
      '<div class="search">' +
        '<input id="q" type="search" inputmode="search" placeholder="بتدور على إيه؟ طماطم، لبن، عيش…" value="' + U.esc(vs.search || '') + '" data-input="search" aria-label="ابحث في المنتجات">' +
        '<span class="mag" aria-hidden="true">' + U.art({ id: 'search', emoji: '🔍' }) + '</span>' +
      '</div>' +
      '<div class="chips">' +
        '<button class="chip" data-act="cat" data-val="all" aria-pressed="' + (cat === 'all') + '">الكل</button>' +
        DZ.CATEGORIES.map(function (c) {
          return '<button class="chip" data-act="cat" data-val="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + U.art(c) + ' ' + U.esc(c.name) + '</button>';
        }).join('') +
      '</div>' +
      body +
    '</div>' +
    U.nav('customer', 'home');
  }

  function productView(vs, id) {
    var p = S.product(id);
    if (!p) return U.topbar({ back: 'رجوع', title: 'المنتج' }) + '<div class="screen">' + U.empty('🤷', 'المنتج مش موجود', '') + '</div>';
    var shop = S.merchant(p.merchantId);
    var avail = S.available(p);
    var qty = vs.pdpQty || 1;
    var out = avail <= 0;
    var lineTotal = S.round2(p.price * qty);

    return U.topbar({ back: 'رجوع', title: p.name, sub: shop ? shop.name : '' }) +
    '<div class="screen pdp with-cta">' +
      '<div class="pdp-hero" aria-hidden="true">' + U.art(p) + '</div>' +
      '<div class="row between" style="align-items:flex-start">' +
        '<div>' +
          '<h2>' + U.esc(p.name) + '</h2>' +
          '<div class="small muted">' + U.esc(shop ? shop.name : '') + ' · ' + U.esc(shop ? shop.area : '') + '</div>' +
        '</div>' +
        (out ? '<span class="pill bad">خلص</span>' : (avail <= 3 ? '<span class="pill warn">آخر ' + S.fmtQty(avail) + '</span>' : '<span class="pill ok">متاح</span>')) +
      '</div>' +
      '<div class="price-line"><span class="price">' + S.egp(p.price) + '</span><span class="small muted">/ ' + U.esc(p.unit) + '</span></div>' +
      '<p class="small muted" style="margin:0 0 12px">' + U.esc(p.desc || '') + '</p>' +

      (p.weighted
        ? '<div class="note warn" style="margin-bottom:12px">المنتج بيتوزن في المحل. السعر هنا تقريبي، والوزن النهائي والسعر بيتأكدوا معاك قبل ما الطلب يتجهّز.</div>'
        : '<div class="note" style="margin-bottom:12px">الكمية المتاحة عند المحل: ' + S.fmtQty(avail) + ' ' + U.esc(p.unit) + '</div>') +

      '<div class="card">' +
        '<div class="row between">' +
          '<span class="bold">الكمية</span>' +
          '<div class="stepper lg">' +
            '<button data-act="pdp-qty" data-val="-1" aria-label="قلل">−</button>' +
            '<span class="q">' + S.fmtQty(qty) + '</span>' +
            '<button data-act="pdp-qty" data-val="1" aria-label="زود">+</button>' +
          '</div>' +
        '</div>' +
        '<hr class="sep">' +
        '<div class="row between"><span class="small muted">الإجمالي التقديري</span><span class="bold">' + S.egp(lineTotal) + '</span></div>' +
      '</div>' +

      '<div class="sticky-cta">' +
        '<button class="btn primary" data-act="add-pdp" data-id="' + p.id + '"' + (out ? ' disabled' : '') + '>' +
          (out ? 'المنتج خلص' : 'ضيف للسلة · ' + S.egp(lineTotal)) +
        '</button>' +
      '</div>' +
    '</div>' +
    U.nav('customer', 'home');
  }

  function cartView(vs) {
    var lines = S.cartLines();
    if (!lines.length) {
      return U.topbar({ back: 'رجوع', title: 'السلة' }) +
        '<div class="screen">' +
          U.empty(U.art({ id: 'brand', emoji: '🧺' }), 'السلة فاضية', 'اختار من منتجات المحلات وابدأ طلبك.',
            '<a class="btn primary" href="#/c">اتفرج على المنتجات</a>') +
        '</div>' + U.nav('customer', 'cart');
    }

    var m = S.cartMerchant();
    var productValue = S.cartValue();
    var delivery = S.get().settings.customerDeliveryFee;

    return U.topbar({ back: 'رجوع', title: 'السلة', sub: m ? m.name : '' }) +
    '<div class="screen with-cta">' +
      (m ? '<div class="section"><span class="shop-tag">' + m.emoji + ' ' + U.esc(m.name) + '</span> <span class="tiny muted">الطلب كله من محل واحد</span></div>' : '') +
      '<div class="card">' +
        lines.map(function (l) {
          return '<div class="citem">' +
            '<div class="thumb" aria-hidden="true">' + U.art(l.product) + '</div>' +
            '<div class="info">' +
              '<div class="n">' + U.esc(l.product.name) + '</div>' +
              '<div class="m">' + S.egp(l.product.price) + ' / ' + U.esc(l.product.unit) + '</div>' +
              '<div class="row" style="margin-top:7px">' +
                U.stepper(l.product.id, l.qty) +
                '<button class="btn sm ghost" data-act="remove" data-id="' + l.product.id + '">شيل</button>' +
              '</div>' +
            '</div>' +
            '<div class="bold" style="font-size:13.5px">' + S.egp(l.lineTotal) + '</div>' +
          '</div>';
        }).join('') +
      '</div>' +

      '<div class="card" style="margin-top:10px">' +
        '<div class="summary-row"><span>قيمة المنتجات</span><span>' + S.egp(productValue) + '</span></div>' +
        '<div class="summary-row"><span>التوصيل (حصة العميل)</span><span>' + S.egp(delivery) + '</span></div>' +
        '<div class="summary-row total"><span>الإجمالي</span><span>' + S.egp(S.round2(productValue + delivery)) + '</span></div>' +
        '<p class="tiny muted" style="margin:8px 0 0">حصة المحل من التوصيل ونسبة المنصة لسه مش معتمدين تجاريًا، فبيتحسبوا صفر في النسخة دي.</p>' +
      '</div>' +

      '<div class="note" style="margin-top:12px">الدفع عند الاستلام شغال. الدفع أونلاين مش مفعّل لسه.</div>' +

      '<div class="sticky-cta">' +
        '<a class="btn primary" href="#/c/checkout">كمّل الطلب</a>' +
      '</div>' +
    '</div>' +
    U.nav('customer', 'cart');
  }

  function checkoutView(vs) {
    var lines = S.cartLines();
    if (!lines.length) {
      return U.topbar({ back: 'رجوع', title: 'إتمام الطلب' }) +
        '<div class="screen">' + U.empty(U.art({ id: 'brand', emoji: '🧺' }), 'السلة فاضية', 'ارجع اختار منتجات الأول.',
          '<a class="btn primary" href="#/c">اتفرج على المنتجات</a>') + '</div>';
    }
    var addrs = S.addresses();
    var selectedId = vs.addressId || (addrs.filter(function (a) { return a.isDefault; })[0] || addrs[0] || {}).id;
    var productValue = S.cartValue();
    var delivery = S.get().settings.customerDeliveryFee;

    return U.topbar({ back: 'رجوع', title: 'إتمام الطلب' }) +
    '<div class="screen with-cta">' +
      '<div class="section">' +
        '<div class="section-head"><h2>عنوان التوصيل</h2><span class="count">' + S.fmtNum(addrs.length) + ' من ٣ عناوين</span></div>' +
        addrs.map(function (a) {
          return '<button class="opt" data-act="pick-address" data-id="' + a.id + '" aria-pressed="' + (a.id === selectedId) + '">' +
            '<span class="radio" aria-hidden="true"></span>' +
            '<span style="flex:1">' +
              '<span class="t">' + U.esc(a.label) + (a.isDefault ? ' · الافتراضي' : '') + '</span>' +
              '<span class="d">' + U.esc(a.details) + '<br>' + U.esc(a.phone) + '</span>' +
            '</span>' +
          '</button>';
        }).join('') +
        (addrs.length < 3
          ? (vs.addressForm
              ? '<form class="card" data-form="address" style="margin-top:4px">' +
                  '<div class="field"><label for="al">اسم العنوان</label><input id="al" name="label" placeholder="مثال: البيت، الشغل" maxlength="20"></div>' +
                  '<div class="field"><label for="ad">تفاصيل العنوان</label><input id="ad" name="details" placeholder="الشارع، رقم العمارة، علامة مميزة" maxlength="120"></div>' +
                  '<div class="field"><label for="ap">رقم التليفون</label><input id="ap" name="phone" inputmode="tel" placeholder="01xxxxxxxxx" maxlength="15"></div>' +
                  '<div class="btn-row"><button class="btn ghost sm" type="button" data-act="hide-address-form">إلغاء</button><button class="btn primary sm" type="submit">حفظ العنوان</button></div>' +
                '</form>'
              : '<button class="btn ghost" data-act="show-address-form">+ ضيف عنوان تاني</button>')
          : '<p class="tiny muted">وصلت لأقصى ٣ عناوين محفوظة. امسح عنوان من الإعدادات لو عايز تضيف غيره.</p>') +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><h2>طريقة الدفع</h2></div>' +
        '<button class="opt" aria-pressed="true" data-act="noop">' +
          '<span class="radio" aria-hidden="true"></span>' +
          '<span style="flex:1"><span class="t">الدفع عند الاستلام</span>' +
          '<span class="d">هتدفع كاش للمندوب وقت التسليم</span></span>' +
        '</button>' +
        '<button class="opt disabled" disabled>' +
          '<span class="radio" aria-hidden="true"></span>' +
          '<span style="flex:1"><span class="t">دفع أونلاين (فيزا / محفظة)</span>' +
          '<span class="d">لسه مش مفعّل — محتاج بوابة دفع وحساب تجاري</span></span>' +
          '<span class="pill mute">قريبًا</span>' +
        '</button>' +
      '</div>' +

      '<div class="card">' +
        '<div class="small bold" style="margin-bottom:6px">ملخص الطلب</div>' +
        lines.map(function (l) {
          return '<div class="summary-row"><span>' + U.esc(l.product.name) + ' × ' + S.fmtQty(l.qty) + '</span><span>' + S.egp(l.lineTotal) + '</span></div>';
        }).join('') +
        '<div class="summary-row"><span>التوصيل</span><span>' + S.egp(delivery) + '</span></div>' +
        '<div class="summary-row total"><span>الإجمالي</span><span>' + S.egp(S.round2(productValue + delivery)) + '</span></div>' +
      '</div>' +

      '<div class="sticky-cta">' +
        '<button class="btn primary" data-act="place-order" data-id="' + U.esc(selectedId || '') + '"' + (selectedId ? '' : ' disabled') + '>أكّد الطلب · ' + S.egp(S.round2(productValue + delivery)) + '</button>' +
        (selectedId ? '' : '<p class="tiny muted center" style="margin:8px 0 0">اختار عنوان توصيل الأول.</p>') +
      '</div>' +
    '</div>' +
    U.nav('customer', 'cart');
  }

  function ordersView() {
    var list = S.orders();
    return U.topbar({ back: 'رجوع', title: 'طلباتي', sub: list.length ? S.fmtNum(list.length) + ' طلب' : '' }) +
    '<div class="screen">' +
      (list.length ? list.map(function (o) {
        var m = S.merchant(o.merchantId);
        var items = o.items.reduce(function (n, it) { return n + 1; }, 0);
        return '<a class="ocard" href="#/c/o/' + o.id + '">' +
          '<div class="top"><span class="oid">' + o.id + '</span>' + U.pill(o.status) + '</div>' +
          '<div class="meta">' + U.esc(m ? m.name : '') + ' · ' + items + ' صنف · ' + S.fmtDateTime(o.createdAt) + '</div>' +
          '<div class="tot">' + S.egp(o.customerTotal) + '</div>' +
        '</a>';
      }).join('')
      : U.empty('🧾', 'مفيش طلبات لسه', 'اطلب أول حاجة من السوق وارجع تابعها هنا.',
          '<a class="btn primary" href="#/c">اتفرج على المنتجات</a>')) +
    '</div>' +
    U.nav('customer', 'orders');
  }

  function orderView(id) {
    var o = S.order(id);
    if (!o) return U.topbar({ back: 'رجوع', title: 'الطلب' }) + '<div class="screen">' + U.empty('🤷', 'الطلب مش موجود', '') + '</div>';
    var m = S.merchant(o.merchantId);
    var showCode = ['preparing', 'ready', 'out_for_delivery'].indexOf(o.status) !== -1;

    return U.topbar({ back: 'رجوع', title: o.id, sub: m ? m.name : '' }) +
    '<div class="screen">' +
      (o.status === 'awaiting_confirm' && o.change
        ? '<div class="card" style="border-color:#ecd9ab;background:#fffdf6">' +
            '<div class="row between" style="margin-bottom:6px"><span class="bold">الوزن النهائي غيّر السعر</span><span class="pill warn">محتاج موافقتك</span></div>' +
            '<div class="small" style="line-height:1.8">المحل وزن الطلب. قيمة المنتجات بقت ' + S.egp(o.change.newTotal) + ' بدل ' + S.egp(o.change.oldTotal) + '.</div>' +
            '<div class="btn-row" style="margin-top:12px">' +
              '<button class="btn ghost sm" data-act="reject-change" data-id="' + o.id + '">أرفض وألغي</button>' +
              '<button class="btn primary sm" data-act="approve-change" data-id="' + o.id + '">أوافق، كمّلوا</button>' +
            '</div>' +
          '</div>'
        : '') +

      (showCode
        ? '<div class="code-box" style="margin-bottom:12px">' +
            '<div style="flex:1"><div class="small bold">كود الاستلام</div><div class="tiny muted">قوله للمندوب وقت التسليم. من غيره الطلب مايتقفلش.</div></div>' +
            '<div class="digits">' + o.code + '</div>' +
          '</div>'
        : '') +

      '<div class="card">' +
        '<div class="row between" style="margin-bottom:10px"><span class="bold">حالة الطلب</span>' + U.pill(o.status) + '</div>' +
        U.timeline(o) +
        (o.status === 'rejected' && o.rejectReason ? '<p class="small muted" style="margin:10px 0 0">سبب الرفض: ' + U.esc(o.rejectReason) + '</p>' : '') +
      '</div>' +

      '<div class="card" style="margin-top:10px">' +
        '<div class="small bold" style="margin-bottom:4px">الأصناف</div>' +
        o.items.map(function (it) {
          return '<div class="citem">' +
            '<div class="thumb" aria-hidden="true">' + U.art(it) + '</div>' +
            '<div class="info"><div class="n">' + U.esc(it.name) + '</div>' +
              '<div class="m">' + S.egp(it.price) + ' / ' + U.esc(it.unit) + ' · ' + S.fmtQty(it.finalQty) + ' ' + U.esc(it.unit) +
              (it.weighted && it.finalQty !== it.orderedQty ? '' : '') + '</div></div>' +
            '<div class="bold" style="font-size:13.5px">' + S.egp(it.lineTotal) + '</div>' +
          '</div>';
        }).join('') +
        '<hr class="sep">' +
        '<div class="summary-row"><span>قيمة المنتجات</span><span>' + S.egp(o.productValue) + '</span></div>' +
        '<div class="summary-row"><span>التوصيل</span><span>' + S.egp(o.accounting.customerDeliveryContribution) + '</span></div>' +
        '<div class="summary-row total"><span>الإجمالي</span><span>' + S.egp(o.customerTotal) + '</span></div>' +
        '<div class="kv" style="margin-top:8px"><span>الدفع</span><span class="v">' + (o.payment.method === 'cod' ? 'كاش عند الاستلام' : 'أونلاين') +
          (o.payment.status === 'collected' ? ' · اتحصّل' : ' · لسه ما اتحصّلش') + '</span></div>' +
      '</div>' +

      '<div class="card" style="margin-top:10px">' +
        '<div class="small bold" style="margin-bottom:4px">التوصيل</div>' +
        '<div class="small muted" style="line-height:1.8">' + U.esc(o.address.label) + '<br>' + U.esc(o.address.details) + '<br>' + U.esc(o.address.phone) + '</div>' +
      '</div>' +

      (o.status === 'pending'
        ? '<div style="margin-top:12px"><button class="btn danger" data-act="cancel-order" data-id="' + o.id + '">إلغاء الطلب</button></div>'
        : '') +
    '</div>' +
    U.nav('customer', 'orders');
  }

  return {
    start: start,
    home: home,
    product: productView,
    cart: cartView,
    checkout: checkoutView,
    orders: ordersView,
    order: orderView
  };
})();
