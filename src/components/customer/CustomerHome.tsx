import { useMemo, useState } from 'react';
import {
  CRAFT_CATEGORIES,
  HADHRAMAUT_LOCATIONS,
} from '../../data/initialData';
import {
  AppNotification,
  Craftsman,
  CustomerScreen,
  ServiceOrder,
} from '../../types';
import { PortfolioImage } from '../PortfolioImage';

interface CustomerHomeProps {
  activeTab: 'home' | 'orders' | 'chat' | 'profile';
  selectedLocation: string;
  onSelectLocation: (loc: string) => void;
  craftsmen: Craftsman[];
  orders: ServiceOrder[];
  notifications: AppNotification[];
  onMarkNotificationsRead: () => void;
  onNavigateTab: (tab: CustomerScreen) => void;
  onOpenCraftsman: (craftsmanId: string) => void;
  onOpenOrderTracking: (orderId: string) => void;
  onCreateQuickOrder: (payload: {
    craftsmanId: string;
    serviceTitle: string;
    notes: string;
    timing: 'فوري' | 'موعد لاحق';
    amount: number;
  }) => string;
  onSwitchToWorker: () => void;
  onResetDemo: () => void;
}

const ORDER_STATUS_META: Record<
  ServiceOrder['status'],
  { label: string; badgeClass: string }
> = {
  pending_acceptance: {
    label: 'بانتظار القبول',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
  },
  accepted: {
    label: 'تم القبول',
    badgeClass: 'bg-light-primary text-light-on-primary',
  },
  on_the_way: {
    label: 'في الطريق',
    badgeClass: 'bg-warning text-on-warning',
  },
  in_progress: {
    label: 'قيد التنفيذ',
    badgeClass: 'bg-warning text-on-warning',
  },
  completed: {
    label: 'مكتمل',
    badgeClass: 'bg-success text-on-success',
  },
  disputed: {
    label: 'متنازع عليه',
    badgeClass: 'bg-light-error-container text-light-on-error-container',
  },
  cancelled: {
    label: 'ملغي',
    badgeClass: 'bg-light-surface-container-high text-light-on-surface-variant',
  },
};

export function CustomerHome({
  activeTab,
  selectedLocation,
  onSelectLocation,
  craftsmen,
  orders,
  notifications,
  onMarkNotificationsRead,
  onNavigateTab,
  onOpenCraftsman,
  onOpenOrderTracking,
  onCreateQuickOrder,
  onSwitchToWorker,
  onResetDemo,
}: CustomerHomeProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickOrderModal, setShowQuickOrderModal] = useState(false);

  const [quickCraftsmanId, setQuickCraftsmanId] = useState<string>('');
  const [quickNotes, setQuickNotes] = useState('');
  const [quickTiming, setQuickTiming] = useState<'فوري' | 'موعد لاحق'>('فوري');

  const approvedCraftsmen = useMemo(
    () => craftsmen.filter((c) => c.status === 'approved'),
    [craftsmen]
  );

  const filteredCraftsmen = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvedCraftsmen.filter((c) => {
      const matchesCat =
        selectedCategory === 'all' ||
        c.craftCategory === selectedCategory ||
        c.craftTitle.includes(selectedCategory);
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.craftTitle.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.specialties.some((s) => s.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [approvedCraftsmen, selectedCategory, searchQuery]);

  const customerNotifications = useMemo(
    () => notifications.filter((n) => n.target === 'all' || n.target === 'customer'),
    [notifications]
  );
  const unreadCount = customerNotifications.filter((n) => !n.read).length;

  const customerOrders = useMemo(
    () => orders.filter((o) => o.customerName === 'سعيد باحاج' || o.id === 'TWK-905' || o.id.startsWith('TWK-9')),
    [orders]
  );

  const visibleCategories = showAllCategories
    ? CRAFT_CATEGORIES.slice(1)
    : CRAFT_CATEGORIES.slice(1, 5);

  const handleOpenQuickOrder = () => {
    const first = approvedCraftsmen[0];
    if (first) setQuickCraftsmanId(first.id);
    setQuickNotes('');
    setQuickTiming('فوري');
    setShowQuickOrderModal(true);
  };

  const handleSubmitQuickOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const target = approvedCraftsmen.find((c) => c.id === quickCraftsmanId) || approvedCraftsmen[0];
    if (!target) return;
    const newId = onCreateQuickOrder({
      craftsmanId: target.id,
      serviceTitle: target.services[0]?.title || target.craftTitle,
      notes: quickNotes.trim() || `طلب خدمة ${target.craftCategory} في ${selectedLocation}`,
      timing: quickTiming,
      amount: target.startingPrice,
    });
    setShowQuickOrderModal(false);
    onOpenOrderTracking(newId);
  };

  const avatarColorMap: Record<Craftsman['avatarTone'], string> = {
    primary: 'bg-light-primary text-light-on-primary',
    secondary: 'bg-light-secondary text-light-on-secondary',
    'primary-container': 'bg-light-primary-container text-light-on-primary-container',
    'secondary-container': 'bg-light-secondary-container text-light-on-secondary-container',
  };

  return (
    <div className="mx-auto w-full min-h-[calc(100vh-56px)] max-w-[430px] overflow-x-hidden bg-light-surface flex flex-col pb-20 border-x border-light-outline-variant/60 shadow-sm">
      {/* Mobile Header */}
      <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                handyman
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-headline-sm text-light-on-surface">توكلنا</span>
              <button
                type="button"
                onClick={() => setShowLocationModal(true)}
                className="inline-flex items-center gap-1 text-light-primary hover:opacity-80 transition-opacity"
              >
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  location_on
                </span>
                <span className="font-label text-label-sm whitespace-nowrap">{selectedLocation}</span>
                <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                  expand_more
                </span>
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-label="الإشعارات"
            onClick={() => {
              setShowNotifications(true);
              onMarkNotificationsRead();
            }}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              notifications
            </span>
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-light-secondary" />
            )}
          </button>
        </div>

        {/* Search Bar on Home */}
        {activeTab === 'home' && (
          <div className="relative mt-3">
            <span
              className="material-symbols-outlined pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-body-lg"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن سباك، كهربائي، نجار في منطقتك..."
              aria-label="ابحث عن خدمة أو عامل"
              className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-low py-2.5 pr-10 pl-4 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
        {activeTab === 'home' && (
          <>
            {/* Flagship Hero CTA */}
            <section className="rounded-lg bg-light-primary-container p-gutter-md text-light-on-primary-container shadow-sm">
              <div className="flex items-center justify-between mb-1.5">
                <span className="rounded-full bg-light-secondary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-secondary-container">
                  حرفيون معتمدون في حضرموت
                </span>
              </div>
              <h1 className="font-headline text-headline-md mb-1 text-balance">
                تحتاج فني صيانة موثوق الآن؟
              </h1>
              <p className="font-body text-body-md opacity-90 mb-3">
                تصفح صور أعمال العمال الحقيقية في المكلا وسيئون والشحر واختر الأنسب لك، والدفع نقداً عند الإتمام.
              </p>
              <button
                type="button"
                onClick={handleOpenQuickOrder}
                className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container-lowest px-4 py-2 text-light-primary shadow-sm hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  add_circle
                </span>
                <span className="font-label text-label-lg">أنشئ طلباً جديداً</span>
              </button>
            </section>

            {/* Categories Grid */}
            <section aria-label="تصنيفات المهن">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  التصنيفات والمهن
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAllCategories((prev) => !prev)}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  {showAllCategories ? 'عرض أقل' : '8 مهن متاحة'}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {visibleCategories.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategory((prev) => (prev === cat.id ? 'all' : cat.id))
                      }
                      className={`flex flex-col items-center gap-1.5 rounded-DEFAULT border p-2.5 transition-colors ${
                        isActive
                          ? 'border-light-primary bg-light-surface-container-lowest shadow-sm'
                          : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary/60'
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full ${cat.colorClass}`}
                      >
                        <span className="material-symbols-outlined" aria-hidden="true">
                          {cat.icon}
                        </span>
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface whitespace-nowrap">
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {selectedCategory !== 'all' && (
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    التصفية: {selectedCategory}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    عرض كل المهن
                  </button>
                </div>
              )}
            </section>

            {/* Published Workers & Portfolios */}
            <section aria-label="العمال الموصى بهم">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  اختر العامل من أعماله المنشورة
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  المكلا وسيئون
                </span>
              </div>

              {filteredCraftsmen.length === 0 ? (
                <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg text-center">
                  <span
                    className="material-symbols-outlined text-headline-lg text-light-on-surface-variant mb-2 block"
                    aria-hidden="true"
                  >
                    search_off
                  </span>
                  <p className="font-title text-title-md text-light-on-surface mb-1">
                    لا يوجد حرفيون مطابقون للبحث
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant mb-3">
                    جرب البحث باسم مهنة أخرى أو إعادة ضبط التصفية.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="rounded-full bg-light-primary px-4 py-2 font-label text-label-sm text-light-on-primary"
                  >
                    إظهار جميع الحرفيين
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3.5">
                  {filteredCraftsmen.map((worker) => (
                    <article
                      key={worker.id}
                      className="overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-sm"
                    >
                      <div className="relative">
                        <PortfolioImage
                          src={worker.featuredImageUrl}
                          alt={`نموذج أعمال ${worker.craftTitle}`}
                          fallbackTitle={worker.craftTitle}
                          iconName={
                            worker.craftCategory === 'كهرباء'
                              ? 'bolt'
                              : worker.craftCategory === 'دهان'
                                ? 'format_paint'
                                : worker.craftCategory === 'نجارة'
                                  ? 'carpenter'
                                  : 'plumbing'
                          }
                          className="h-36 w-full object-cover"
                        />
                        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest px-2.5 py-1 text-light-on-surface shadow-sm tabular-nums">
                          <span
                            className="material-symbols-outlined text-label-sm text-light-secondary material-symbols-filled"
                            aria-hidden="true"
                          >
                            star
                          </span>
                          <span className="font-label text-label-sm">
                            {worker.rating.toFixed(1)} ({worker.reviewCount} تقييم)
                          </span>
                        </span>
                      </div>

                      <div className="p-gutter-md">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                                avatarColorMap[worker.avatarTone]
                              }`}
                            >
                              <span className="font-label text-label-lg whitespace-nowrap">
                                {worker.initials}
                              </span>
                            </div>
                            <div className="flex flex-col">
                              <div className="flex items-center gap-1">
                                <h3 className="font-title text-title-md text-light-on-surface">
                                  {worker.name}
                                </h3>
                                <span
                                  className="material-symbols-outlined text-label-lg text-light-primary material-symbols-filled"
                                  aria-hidden="true"
                                >
                                  verified
                                </span>
                              </div>
                              <span className="font-body text-body-md text-light-on-surface-variant">
                                {worker.craftTitle} • {worker.city} ({worker.district}) •{' '}
                                {worker.experienceYears} سنوات
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {worker.specialties.map((spec, idx) => (
                            <span
                              key={spec}
                              className={`rounded-full px-2.5 py-1 font-label text-label-sm tabular-nums ${
                                idx === 2
                                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                                  : 'bg-light-surface-container-low text-light-on-surface'
                              }`}
                            >
                              {spec}
                            </span>
                          ))}
                        </div>

                        <footer className="mt-3 flex items-center justify-between border-t border-light-outline-variant pt-3">
                          <div className="flex flex-col">
                            <span className="font-label text-label-sm text-light-on-surface-variant">
                              {worker.craftCategory === 'سباكة'
                                ? 'الكشفية التقديرية'
                                : 'الخدمة التقديرية'}
                            </span>
                            <span className="font-mono text-mono-md text-light-primary tabular-nums">
                              يبدأ من {worker.startingPrice.toLocaleString('en-US')} ر.ي
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenCraftsman(worker.id)}
                            className="rounded-full bg-light-primary px-4 py-2 text-light-on-primary hover:bg-light-primary-container transition-colors whitespace-nowrap"
                          >
                            <span className="font-label text-label-sm">عرض الملف والطلب</span>
                          </button>
                        </footer>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'orders' && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h1 className="font-headline text-headline-md text-light-on-surface">طلباتي المباشرة</h1>
              <button
                type="button"
                onClick={handleOpenQuickOrder}
                className="rounded-full bg-light-primary px-3 py-1.5 font-label text-label-sm text-light-on-primary whitespace-nowrap"
              >
                + طلب جديد
              </button>
            </div>
            {customerOrders.map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              return (
                <article
                  key={order.id}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      #{order.id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {order.serviceTitle}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    الحرفي: {order.craftsmanName} • {order.city} ({order.district})
                  </p>
                  <div className="flex items-center justify-between border-t border-light-outline-variant pt-2.5 mt-1">
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {order.amount.toLocaleString('en-US')} ر.ي (نقداً)
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenOrderTracking(order.id)}
                      className="rounded-full bg-light-primary px-4 py-1.5 font-label text-label-sm text-light-on-primary whitespace-nowrap"
                    >
                      تتبع ومحادثة
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {activeTab === 'chat' && (
          <section className="flex flex-col gap-3">
            <h1 className="font-headline text-headline-md text-light-on-surface">المحادثات المباشرة</h1>
            {customerOrders
              .filter((o) => o.status !== 'cancelled')
              .map((order) => {
                const lastMsg = order.messages[order.messages.length - 1];
                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => onOpenOrderTracking(order.id)}
                    className="w-full text-right rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex items-center justify-between gap-3 hover:border-light-primary transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
                        <span className="font-label text-label-lg">
                          {order.craftsmanName.slice(0, 2)}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-title text-title-md text-light-on-surface truncate">
                            {order.craftsmanName}
                          </span>
                          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                            #{order.id}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-light-on-surface-variant truncate">
                          {lastMsg ? lastMsg.text : order.serviceTitle}
                        </p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-light-on-surface-variant shrink-0" aria-hidden="true">
                      chevron_left
                    </span>
                  </button>
                );
              })}
          </section>
        )}

        {activeTab === 'profile' && (
          <section className="flex flex-col gap-3">
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
                <span className="font-label text-label-lg">س ب</span>
              </div>
              <div className="flex flex-col">
                <h1 className="font-headline text-headline-md text-light-on-surface">سعيد باحاج</h1>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  زبون موثق • {selectedLocation}
                </span>
              </div>
            </div>

            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm text-light-on-surface">إعدادات الحساب</h2>
              <button
                type="button"
                onClick={() => setShowLocationModal(true)}
                className="flex items-center justify-between rounded-DEFAULT bg-light-surface-container-low px-3 py-2.5 text-right"
              >
                <span className="font-body text-body-md text-light-on-surface">المنطقة الافتراضية</span>
                <span className="font-label text-label-sm text-light-primary">{selectedLocation}</span>
              </button>
              <button
                type="button"
                onClick={onSwitchToWorker}
                className="flex items-center justify-between rounded-DEFAULT bg-light-secondary-container px-3 py-2.5 text-right text-light-on-secondary-container"
              >
                <span className="font-label text-label-lg">التبديل إلى بوابة الحرفي / التسجيل</span>
                <span className="material-symbols-outlined" aria-hidden="true">
                  engineering
                </span>
              </button>
              <button
                type="button"
                onClick={onResetDemo}
                className="flex items-center justify-between rounded-DEFAULT border border-light-outline-variant px-3 py-2.5 text-right text-light-on-surface-variant hover:text-light-on-surface"
              >
                <span className="font-label text-label-sm">إعادة ضبط البيانات التجريبية</span>
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  restart_alt
                </span>
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Fixed Bottom Navigation Bar */}
      <nav
        aria-label="التنقل السفلي"
        className="fixed bottom-0 right-0 left-0 z-20 mx-auto max-w-[430px] border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-2"
      >
        <div className="grid grid-cols-4 gap-1 text-center">
          {(
            [
              { id: 'home', label: 'الرئيسية', icon: 'home' },
              { id: 'orders', label: 'طلباتي', icon: 'receipt_long' },
              { id: 'chat', label: 'المحادثات', icon: 'chat' },
              { id: 'profile', label: 'حسابي', icon: 'person' },
            ] as const
          ).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigateTab(item.id)}
                className={`flex flex-col items-center gap-0.5 py-1 transition-colors ${
                  isActive ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined ${isActive ? 'material-symbols-filled' : ''}`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-label-sm">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Location Picker Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[390px] rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                اختر مدينتك في حضرموت
              </h2>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setShowLocationModal(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {HADHRAMAUT_LOCATIONS.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    onSelectLocation(loc);
                    setShowLocationModal(false);
                  }}
                  className={`flex items-center justify-between rounded-DEFAULT border px-3 py-2.5 text-right ${
                    selectedLocation === loc
                      ? 'border-light-primary bg-light-surface-container-low text-light-primary'
                      : 'border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  <span className="font-title text-title-md">{loc}</span>
                  {selectedLocation === loc && (
                    <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                      check_circle
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[390px] rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-headline text-headline-sm text-light-on-surface">الإشعارات</h2>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setShowNotifications(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
              {customerNotifications.map((n) => (
                <div
                  key={n.id}
                  className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low p-3"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-title text-title-md text-light-on-surface">{n.title}</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {n.time}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Order Modal */}
      {showQuickOrderModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSubmitQuickOrder}
            className="w-full max-w-[390px] rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-lg flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                إنشاء طلب صيانة جديد
              </h2>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setShowQuickOrderModal(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-light-surface-container-low text-light-on-surface"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="quick-worker" className="font-label text-label-lg text-light-on-surface">
                اختر الحرفي المعتمد
              </label>
              <select
                id="quick-worker"
                value={quickCraftsmanId}
                onChange={(e) => setQuickCraftsmanId(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface"
              >
                {approvedCraftsmen.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} — {w.craftCategory} ({w.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="quick-notes" className="font-label text-label-lg text-light-on-surface">
                وصف المشكلة والموقع
              </label>
              <textarea
                id="quick-notes"
                rows={2}
                value={quickNotes}
                onChange={(e) => setQuickNotes(e.target.value)}
                placeholder={`مثال: صيانة في ${selectedLocation}...`}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low p-2.5 font-body text-body-md text-light-on-surface"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['فوري', 'موعد لاحق'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setQuickTiming(t)}
                  className={`rounded-full py-2 font-label text-label-sm ${
                    quickTiming === t
                      ? 'bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  {t === 'فوري' ? 'فوري الآن' : 'تحديد موعد لاحق'}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-light-primary py-2.5 font-label text-label-lg text-light-on-primary hover:bg-light-primary-container transition-colors"
            >
              إرسال الطلب الآن
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
