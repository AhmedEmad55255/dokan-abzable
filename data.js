/* Dokan Abzable — seed data: Abu Zaabal grocery marketplace demo */

window.DZ = window.DZ || {};

DZ.MERCHANTS = [
  {
    id: 'm1',
    name: 'بقالة النور',
    tagline: 'بقالة وألبان ولحوم',
    area: 'شارع الترعة، أبو زعبل',
    emoji: '🏪'
  },
  {
    id: 'm2',
    name: 'خضار أبو زعبل',
    tagline: 'خضار وفاكهة طازة كل يوم',
    area: 'سوق أبو زعبل، القليوبية',
    emoji: '🥬'
  }
];

DZ.CATEGORIES = [
  { id: 'produce', name: 'خضار وفاكهة', emoji: '🥕' },
  { id: 'dairy', name: 'ألبان وأجبان', emoji: '🧀' },
  { id: 'meat', name: 'لحوم ودواجن', emoji: '🍗' },
  { id: 'grocery', name: 'بقالة', emoji: '🛒' },
  { id: 'bakery', name: 'مخبوزات', emoji: '🥖' },
  { id: 'drinks', name: 'مشروبات', emoji: '🥤' }
];

/* weighted: true means the shop weighs it and sets the final price, so the
   customer has to confirm before the order goes to preparation. */
DZ.PRODUCTS = [
  // خضار أبو زعبل (m2)
  { id: 'p01', merchantId: 'm2', cat: 'produce', name: 'طماطم', unit: 'كجم', price: 27, weighted: true, stock: 40, emoji: '🍅', desc: 'طماطم بلدي من السوق، بتتوزن في المحل.' },
  { id: 'p02', merchantId: 'm2', cat: 'produce', name: 'بطاطس', unit: 'كجم', price: 22, weighted: true, stock: 60, emoji: '🥔', desc: 'بطاطس مصرية، مناسبة للتحمير والسلطة.' },
  { id: 'p03', merchantId: 'm2', cat: 'produce', name: 'خيار', unit: 'كجم', price: 25, weighted: true, stock: 25, emoji: '🥒', desc: 'خيار صغير مقرمش، بيتوزن في المحل.' },
  { id: 'p04', merchantId: 'm2', cat: 'produce', name: 'بصل أحمر', unit: 'كجم', price: 18, weighted: true, stock: 50, emoji: '🧅', desc: 'بصل أحمر بلدي.' },
  { id: 'p05', merchantId: 'm2', cat: 'produce', name: 'ليمون', unit: 'كجم', price: 40, weighted: true, stock: 15, emoji: '🍋', desc: 'ليمون أخضر بلدي.' },
  { id: 'p06', merchantId: 'm2', cat: 'produce', name: 'موز', unit: 'كجم', price: 35, weighted: true, stock: 20, emoji: '🍌', desc: 'موز مستورد، درجة أولى.' },
  { id: 'p07', merchantId: 'm2', cat: 'produce', name: 'برتقان', unit: 'كجم', price: 20, weighted: true, stock: 35, emoji: '🍊', desc: 'برتقان عصير، حلو ومتوسط الحجم.' },
  { id: 'p08', merchantId: 'm2', cat: 'produce', name: 'تفاح أحمر', unit: 'كجم', price: 78, weighted: true, stock: 18, emoji: '🍎', desc: 'تفاح أحمر مستورد.' },
  { id: 'p09', merchantId: 'm2', cat: 'produce', name: 'فراولة', unit: 'كجم', price: 65, weighted: true, stock: 8, emoji: '🍓', desc: 'فراولة طازة، كمية اليوم محدودة.' },
  { id: 'p10', merchantId: 'm2', cat: 'produce', name: 'جرجير', unit: 'حزمة', price: 10, weighted: false, stock: 30, emoji: '🌿', desc: 'حزمة جرجير طازة.' },
  { id: 'p11', merchantId: 'm2', cat: 'produce', name: 'بقدونس', unit: 'حزمة', price: 8, weighted: false, stock: 30, emoji: '🌱', desc: 'حزمة بقدونس.' },
  { id: 'p12', merchantId: 'm2', cat: 'produce', name: 'فلفل ألوان', unit: 'كجم', price: 30, weighted: true, stock: 12, emoji: '🫑', desc: 'فلفل أخضر وأحمر.' },
  { id: 'p13', merchantId: 'm2', cat: 'produce', name: 'بامية', unit: 'كجم', price: 45, weighted: true, stock: 10, emoji: '🌰', desc: 'بامية صغيرة.' },
  { id: 'p14', merchantId: 'm2', cat: 'produce', name: 'مانجا', unit: 'كجم', price: 90, weighted: true, stock: 0, emoji: '🥭', desc: 'مانجا عويس، خلصت النهاردة.' },

  // بقالة النور (m1)
  { id: 'p20', merchantId: 'm1', cat: 'grocery', name: 'أرز مصري', unit: 'كيس ١ كجم', price: 42, weighted: false, stock: 40, emoji: '🍚', desc: 'أرز مصري حبة قصيرة.' },
  { id: 'p21', merchantId: 'm1', cat: 'grocery', name: 'سكر', unit: 'كيس ١ كجم', price: 40, weighted: false, stock: 35, emoji: '🍬', desc: 'سكر أبيض ناعم.' },
  { id: 'p22', merchantId: 'm1', cat: 'grocery', name: 'مكرونة إسباجتي ٤٠٠ جم', unit: 'كيس', price: 18, weighted: false, stock: 50, emoji: '🍝', desc: 'مكرونة إسباجتي.' },
  { id: 'p23', merchantId: 'm1', cat: 'grocery', name: 'زيت عباد الشمس ١ لتر', unit: 'زجاجة', price: 105, weighted: false, stock: 22, emoji: '🫗', desc: 'زيت عباد شمس.' },
  { id: 'p24', merchantId: 'm1', cat: 'grocery', name: 'شاي العروسة ١٠٠ فتلة', unit: 'علبة', price: 68, weighted: false, stock: 18, emoji: '🫖', desc: 'شاي ناعم ١٠٠ فتلة.' },
  { id: 'p25', merchantId: 'm1', cat: 'grocery', name: 'صلصة طماطم ٣٢٠ جم', unit: 'علبة', price: 22, weighted: false, stock: 30, emoji: '🥫', desc: 'صلصة طماطم مركزة.' },
  { id: 'p26', merchantId: 'm1', cat: 'grocery', name: 'عدس أصفر ٥٠٠ جم', unit: 'كيس', price: 35, weighted: false, stock: 25, emoji: '🫘', desc: 'عدس أصفر منخول.' },
  { id: 'p27', merchantId: 'm1', cat: 'grocery', name: 'فول مدمس ٤٠٠ جم', unit: 'علبة', price: 18, weighted: false, stock: 40, emoji: '🥘', desc: 'فول مدمس جاهز.' },
  { id: 'p28', merchantId: 'm1', cat: 'grocery', name: 'تونة قطع ١٤٠ جم', unit: 'علبة', price: 48, weighted: false, stock: 26, emoji: '🐟', desc: 'تونة قطع في زيت.' },
  { id: 'p29', merchantId: 'm1', cat: 'grocery', name: 'نسكافيه ١٠٠ جم', unit: 'برطمان', price: 135, weighted: false, stock: 12, emoji: '☕', desc: 'نسكافيه جولد.' },
  { id: 'p30', merchantId: 'm1', cat: 'grocery', name: 'دقيق فاخر ١ كجم', unit: 'كيس', price: 30, weighted: false, stock: 30, emoji: '🌾', desc: 'دقيق فاخر للمخبوزات.' },
  { id: 'p31', merchantId: 'm1', cat: 'grocery', name: 'سمنة ٧٠٠ جم', unit: 'علبة', price: 240, weighted: false, stock: 8, emoji: '🧈', desc: 'سمنة بلدي.' },

  { id: 'p40', merchantId: 'm1', cat: 'dairy', name: 'لبن جهينة ١ لتر', unit: 'كرتونة', price: 38, weighted: false, stock: 24, emoji: '🥛', desc: 'لبن كامل الدسم.' },
  { id: 'p41', merchantId: 'm1', cat: 'dairy', name: 'جبنة بيضاء ٥٠٠ جم', unit: 'علبة', price: 78, weighted: false, stock: 15, emoji: '🧀', desc: 'جبنة بيضاء مالحة.' },
  { id: 'p42', merchantId: 'm1', cat: 'dairy', name: 'زبادي ١٠٠ جم', unit: 'علبة', price: 12, weighted: false, stock: 40, emoji: '🥣', desc: 'زبادي طبيعي.' },
  { id: 'p43', merchantId: 'm1', cat: 'dairy', name: 'بيض ٣٠ بيضة', unit: 'كرتونة', price: 165, weighted: false, stock: 14, emoji: '🥚', desc: 'بيض أبيض طازج.' },

  { id: 'p50', merchantId: 'm1', cat: 'meat', name: 'دجاج كامل طازج', unit: 'كجم', price: 195, weighted: true, stock: 9, emoji: '🍗', desc: 'دجاج بلدي طازج، بيتوزن قدامك.' },
  { id: 'p51', merchantId: 'm1', cat: 'meat', name: 'لحمة كندوز', unit: 'كجم', price: 420, weighted: true, stock: 6, emoji: '🥩', desc: 'لحمة كندوز للطبخ.' },

  { id: 'p60', merchantId: 'm1', cat: 'bakery', name: 'عيش فينو (٥ قطع)', unit: 'كيس', price: 6, weighted: false, stock: 60, emoji: '🥖', desc: 'فينو طازج من الفرن.' },
  { id: 'p61', merchantId: 'm1', cat: 'bakery', name: 'عيش بلدي', unit: 'رغيف', price: 2, weighted: false, stock: 100, emoji: '🫓', desc: 'عيش بلدي.' },

  { id: 'p70', merchantId: 'm1', cat: 'drinks', name: 'مياه معدنية ١.٥ لتر', unit: 'زجاجة', price: 7, weighted: false, stock: 80, emoji: '💧', desc: 'مياه معدنية.' },
  { id: 'p71', merchantId: 'm1', cat: 'drinks', name: 'بيبسي ١ لتر', unit: 'زجاجة', price: 22, weighted: false, stock: 36, emoji: '🥤', desc: 'بيبسي بارد.' },
  { id: 'p72', merchantId: 'm1', cat: 'drinks', name: 'عصير جهينة مانجا ١ لتر', unit: 'كرتونة', price: 32, weighted: false, stock: 20, emoji: '🧃', desc: 'عصير مانجا.' },
  { id: 'p73', merchantId: 'm1', cat: 'drinks', name: 'شيبسي ٢٠ جم', unit: 'كيس', price: 10, weighted: false, stock: 50, emoji: '🍟', desc: 'شيبسي بالملح.' },
  { id: 'p74', merchantId: 'm1', cat: 'drinks', name: 'شوكولاتة ٩٠ جم', unit: 'قطعة', price: 40, weighted: false, stock: 24, emoji: '🍫', desc: 'شوكولاتة باللبن.' },
  { id: 'p75', merchantId: 'm1', cat: 'drinks', name: 'بسكويت شاي', unit: 'باكو', price: 15, weighted: false, stock: 45, emoji: '🍪', desc: 'بسكويت شاي.' }
];

DZ.STATUS = {
  pending:          { label: 'بانتظار قبول المحل', tone: 'warn', customer: 'طلبك وصل للمحل ومستني القبول' },
  awaiting_weight:  { label: 'المحل بيحدد الوزن', tone: 'warn', customer: 'المحل بيوزن الطلب وبيحدد السعر النهائي' },
  awaiting_confirm: { label: 'محتاج تأكيدك على السعر', tone: 'warn', customer: 'الوزن النهائي غيّر السعر، محتاجين موافقتك' },
  preparing:        { label: 'قيد التجهيز', tone: 'info', customer: 'المحل بيجهّز طلبك' },
  ready:            { label: 'جاهز للتسليم', tone: 'info', customer: 'طلبك جاهز ومستني المندوب' },
  out_for_delivery: { label: 'في الطريق إليك', tone: 'info', customer: 'المندوب في الطريق' },
  delivered:        { label: 'تم التسليم', tone: 'ok', customer: 'وصل واتسلم' },
  rejected:         { label: 'مرفوض من المحل', tone: 'bad', customer: 'المحل رفض الطلب' },
  canceled:         { label: 'ملغي', tone: 'bad', customer: 'الطلب اتلغى' }
};

DZ.CUSTOMER_STEPS = ['pending', 'preparing', 'ready', 'out_for_delivery', 'delivered'];
