import { useMemo, useState } from 'react';
import {
  AdminSection,
  CommissionReceipt,
  Craftsman,
  DisputeItem,
  OrderStatus,
  ServiceOrder,
  WorkerApprovalStatus,
} from '../../types';
import { PortfolioImage } from '../PortfolioImage';

interface AdminDashboardProps {
  craftsmen: Craftsman[];
  orders: ServiceOrder[];
  disputes: DisputeItem[];
  receipts: CommissionReceipt[];
  onUpdateWorkerStatus: (workerId: string, status: WorkerApprovalStatus) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onResolveDispute: (disputeId: string) => void;
  onVerifyReceipt: (receiptId: string) => void;
  onSendBroadcast: (title: string, body: string) => void;
}

const ADMIN_CITIES = [
  { id: 'all', label: 'كل حضرموت' },
  { id: 'المكلا', label: 'المكلا' },
  { id: 'سيئون', label: 'سيئون' },
  { id: 'الشحر', label: 'الشحر' },
  { id: 'تريم', label: 'تريم' },
];

const WORKER_STATUS_META: Record<
  WorkerApprovalStatus,
  { label: string; badgeClass: string }
> = {
  approved: {
    label: 'مفعّل',
    badgeClass: 'bg-success text-on-success',
  },
  pending: {
    label: 'قيد المراجعة',
    badgeClass: 'bg-warning text-on-warning',
  },
  suspended: {
    label: 'موقوف',
    badgeClass: 'bg-light-error-container text-light-on-error-container',
  },
};

const ORDER_STATUS_META: Record<
  OrderStatus,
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

export function AdminDashboard({
  craftsmen,
  orders,
  disputes,
  receipts,
  onUpdateWorkerStatus,
  onUpdateOrderStatus,
  onResolveDispute,
  onVerifyReceipt,
  onSendBroadcast,
}: AdminDashboardProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [activeTab, setActiveTab] = useState<'workers' | 'orders'>('workers');
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [inspectedWorkerId, setInspectedWorkerId] = useState<string | null>(null);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('تنبيه هام لحرفيي حضرموت');
  const [broadcastBody, setBroadcastBody] = useState('');

  const pendingWorkersCount = useMemo(
    () => craftsmen.filter((c) => c.status === 'pending').length,
    [craftsmen]
  );

  const openDisputesCount = useMemo(
    () => disputes.filter((d) => d.status === 'open').length,
    [disputes]
  );

  const approvedWorkersTotal = useMemo(() => {
    const approvedDelta = craftsmen.filter((c) => c.status === 'approved').length - 2;
    return Math.max(0, 142 + approvedDelta);
  }, [craftsmen]);

  const totalCommissionsDue = useMemo(() => {
    const dynamicDelta = orders
      .filter((o) => o.status === 'completed' && !['TWK-902', 'TWK-898', 'TWK-891'].includes(o.id))
      .reduce((acc, o) => acc + o.commission, 0);
    const verifiedReceipts = receipts
      .filter((r) => r.status === 'verified')
      .reduce((acc, r) => acc + r.amount, 0);
    return Math.max(0, 185400 + dynamicDelta - verifiedReceipts);
  }, [orders, receipts]);

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    // Prioritize pending workers and علي بلعيد as in Stitch reference
    const ordered = [...craftsmen].sort((a, b) => {
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (b.status === 'pending' && a.status !== 'pending') return 1;
      return 0;
    });
    return ordered.filter((w) => {
      const matchesCity =
        cityFilter === 'all' || w.city.includes(cityFilter) || w.district.includes(cityFilter);
      const matchesSearch =
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.craftTitle.toLowerCase().includes(q) ||
        w.city.toLowerCase().includes(q);
      return matchesCity && matchesSearch;
    });
  }, [craftsmen, cityFilter, searchQuery]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesCity =
        cityFilter === 'all' || o.city.includes(cityFilter) || o.district.includes(cityFilter);
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.craftsmanName.toLowerCase().includes(q) ||
        o.serviceTitle.toLowerCase().includes(q);
      return matchesCity && matchesSearch;
    });
  }, [orders, cityFilter, searchQuery]);

  const inspectedWorker = useMemo(
    () => craftsmen.find((c) => c.id === inspectedWorkerId) || null,
    [craftsmen, inspectedWorkerId]
  );

  const avatarColorMap: Record<Craftsman['avatarTone'], string> = {
    primary: 'bg-light-primary text-light-on-primary',
    secondary: 'bg-light-secondary text-light-on-secondary',
    'primary-container': 'bg-light-primary-container text-light-on-primary-container',
    'secondary-container': 'bg-light-secondary-container text-light-on-secondary-container',
  };

  const handleNavClick = (section: AdminSection) => {
    setActiveSection(section);
    if (section === 'workers') setActiveTab('workers');
    if (section === 'orders') setActiveTab('orders');
    setMobileMenuOpen(false);
  };

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastBody.trim()) return;
    onSendBroadcast(broadcastTitle.trim() || 'إشعار من الإدارة', broadcastBody.trim());
    setBroadcastBody('');
    setShowBroadcastModal(false);
  };

  const navItems: {
    id: AdminSection;
    label: string;
    icon: string;
    badge?: number;
    badgeTone?: 'secondary' | 'error';
  }[] = [
    { id: 'overview', label: 'لوحة العمليات', icon: 'dashboard' },
    {
      id: 'workers',
      label: 'اعتماد العمال',
      icon: 'verified_user',
      badge: pendingWorkersCount,
      badgeTone: 'secondary',
    },
    { id: 'orders', label: 'الطلبات المباشرة', icon: 'assignment' },
    { id: 'cities', label: 'المدن والمهن', icon: 'location_city' },
    { id: 'commissions', label: 'العمولات (10%)', icon: 'payments' },
    {
      id: 'disputes',
      label: 'الشكاوى والتقييمات',
      icon: 'gavel',
      badge: openDisputesCount,
      badgeTone: 'error',
    },
  ];

  const renderSidebarContent = () => (
    <>
      <div className="flex flex-col gap-gutter-lg p-gutter-md">
        {/* Brand Header */}
        <div className="flex items-center gap-3 rounded-md bg-light-primary-container p-3 text-light-on-primary-container">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-light-surface-container-lowest text-light-primary">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              handyman
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-headline-sm">منصة توكلنا</span>
            <span className="font-label text-label-sm opacity-90">حضرموت • إدارة الوساطة</span>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav aria-label="التنقل الرئيسي" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center justify-between rounded-DEFAULT px-3 py-2.5 transition-colors text-right ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg whitespace-nowrap">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-mono-sm tabular-nums ${
                      item.badgeTone === 'error'
                        ? 'bg-light-error-container text-light-on-error-container'
                        : 'bg-light-secondary-container text-light-on-secondary-container'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Admin Footer Card */}
      <div className="border-t border-light-outline-variant p-gutter-md">
        <div className="flex items-center gap-3 rounded-DEFAULT bg-light-surface-container-low p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
            <span className="font-label text-label-lg">إ م</span>
          </div>
          <div className="flex flex-col">
            <span className="font-title text-title-md text-light-on-surface">المشرف العام</span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              المركز الرئيسي — المكلا
            </span>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-[calc(100vh-56px)] flex bg-light-surface">
      {/* Persistent RTL Sidebar (Desktop) */}
      <aside
        aria-label="القائمة الجانبية"
        className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-l border-light-outline-variant bg-light-surface-container-lowest"
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col justify-between bg-light-surface-container-lowest shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md px-page-margin py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="فتح القائمة"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low text-light-on-surface"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  menu
                </span>
              </button>

              <div className="relative">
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
                  placeholder="ابحث عن عامل، زبون، رقم طلب..."
                  aria-label="ابحث عن عامل أو زبون أو طلب"
                  className="w-56 sm:w-64 md:w-72 rounded-full border border-light-outline-variant bg-light-surface-container-low py-2 pr-9 pl-4 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>

              {/* City Filter Segmented Control */}
              <div
                role="group"
                aria-label="تصفية حسب المدينة"
                className="hidden xl:flex items-center gap-1 rounded-full bg-light-surface-container p-1"
              >
                {ADMIN_CITIES.map((city) => {
                  const isActive = cityFilter === city.id;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => setCityFilter(city.id)}
                      className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {city.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container px-3 py-1.5 text-light-on-secondary-container">
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  payments
                </span>
                <span className="font-label text-label-sm whitespace-nowrap">
                  العملة: الريال اليمني (ر.ي)
                </span>
              </span>
              <button
                type="button"
                onClick={() => setShowBroadcastModal(true)}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-light-primary px-4 text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  campaign
                </span>
                <span className="font-label text-label-lg">إشعار جماعي</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
          {/* Page Header */}
          <section className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              لوحة الإشراف العام — توكلنا حضرموت
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              اعتماد الحرفيين بعد مراجعة نماذج الأعمال والهوية، متابعة الطلبات المباشرة، وتحصيل عمولة المنصة (10% نقداً عند الإتمام).
            </p>
          </section>

          {/* 4 KPI Cards */}
          <section
            aria-label="مؤشرات الأداء"
            className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4 items-stretch"
          >
            <article className="flex h-full flex-col justify-between rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
              <header className="mb-3 flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-light-on-surface-variant">
                  إجمالي الزبائن
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-light-surface-container-low text-light-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    group
                  </span>
                </span>
              </header>
              <div className="flex flex-col gap-1">
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  2,840 زبوناً
                </p>
                <p className="font-body text-body-md text-success tabular-nums">
                  +112 مسجل جديد هذا الأسبوع
                </p>
              </div>
            </article>

            <article className="flex h-full flex-col justify-between rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
              <header className="mb-3 flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-light-on-surface-variant">
                  العمال المعتمدون
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    engineering
                  </span>
                </span>
              </header>
              <div className="flex flex-col gap-1">
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {approvedWorkersTotal} عاملاً
                </p>
                <p className="font-body text-body-md text-light-secondary tabular-nums">
                  {pendingWorkersCount} ملفات بانتظار المراجعة
                </p>
              </div>
            </article>

            <article className="flex h-full flex-col justify-between rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
              <header className="mb-3 flex items-center justify-between gap-2">
                <span className="font-label text-label-lg text-light-on-surface-variant">
                  الطلبات اليومية
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-light-surface-container-low text-light-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    fact_check
                  </span>
                </span>
              </header>
              <div className="flex flex-col gap-1">
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {68 + orders.length} طلباً
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                  {61 + orders.filter((o) => o.status === 'completed').length} مكتمل •{' '}
                  {orders.filter((o) => o.status === 'on_the_way' || o.status === 'in_progress').length + 7}{' '}
                  جاري • 3 ملغي
                </p>
              </div>
            </article>

            <article className="flex h-full flex-col justify-between rounded-md border border-light-primary bg-light-primary-container p-gutter-lg text-light-on-primary-container shadow-sm">
              <header className="mb-3 flex items-center justify-between gap-2">
                <span className="font-label text-label-lg opacity-90">
                  العمولات المستحقة (10%)
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-light-surface-container-lowest text-light-primary">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    account_balance_wallet
                  </span>
                </span>
              </header>
              <div className="flex flex-col gap-1">
                <p className="font-headline text-headline-lg tabular-nums">
                  {totalCommissionsDue.toLocaleString('en-US')} ر.ي
                </p>
                <p className="font-body text-body-md opacity-90">مسجلة على حسابات العمال</p>
              </div>
            </article>
          </section>

          {/* Section Switch: Cities & Crafts */}
          {activeSection === 'cities' ? (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
                <h2 className="font-headline text-headline-sm text-light-on-surface mb-4">
                  تغطية مدن حضرموت
                </h2>
                <div className="flex flex-col gap-3">
                  {[
                    { city: 'المكلا وفوه والديس', workers: 68, share: '48%' },
                    { city: 'سيئون وتريم', workers: 44, share: '31%' },
                    { city: 'الشحر وغيل باوزير', workers: 30, share: '21%' },
                  ].map((item) => (
                    <div
                      key={item.city}
                      className="flex items-center justify-between rounded-DEFAULT bg-light-surface-container-low p-3"
                    >
                      <span className="font-title text-title-md text-light-on-surface">
                        {item.city}
                      </span>
                      <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                        {item.workers} حرفي ({item.share})
                      </span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
                <h2 className="font-headline text-headline-sm text-light-on-surface mb-4">
                  المهن المعتمدة على المنصة
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { name: 'سباكة وكشف تسربات', count: 38 },
                    { name: 'كهرباء وطاقة شمسية', count: 34 },
                    { name: 'نجارة وتفصيل أثاث', count: 29 },
                    { name: 'دهان وديكور داخلي', count: 24 },
                    { name: 'تكييف وتبريد', count: 19 },
                    { name: 'بناء وترميم', count: 17 },
                  ].map((craft) => (
                    <div
                      key={craft.name}
                      className="rounded-DEFAULT border border-light-outline-variant p-3"
                    >
                      <span className="font-title text-title-md text-light-on-surface block">
                        {craft.name}
                      </span>
                      <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                        {craft.count} فني معتمد
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            </section>
          ) : activeSection === 'commissions' ? (
            <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  إيصالات تسوية العمولات (10%)
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  المطابقة المالية — العمقي والأهلي
                </span>
              </div>
              <div className="overflow-x-auto rounded-md border border-light-outline-variant">
                <table className="w-full text-right border-collapse">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <tr>
                      <th className="px-gutter-sm py-3 font-label text-label-sm">الحرفي</th>
                      <th className="px-gutter-sm py-3 font-label text-label-sm">قناة السداد</th>
                      <th className="px-gutter-sm py-3 font-label text-label-sm">رقم الإيصال</th>
                      <th className="px-gutter-sm py-3 font-label text-label-sm">المبلغ</th>
                      <th className="px-gutter-sm py-3 font-label text-label-sm">الحالة</th>
                      <th className="px-gutter-sm py-3 font-label text-label-sm">الإجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {receipts.map((rec) => (
                      <tr key={rec.id} className="hover:bg-light-surface-container-low">
                        <td className="px-gutter-sm py-3 font-title text-title-md">
                          {rec.workerName}
                        </td>
                        <td className="px-gutter-sm py-3 font-body text-body-md text-light-on-surface-variant">
                          {rec.channel}
                        </td>
                        <td className="px-gutter-sm py-3 font-mono text-mono-sm tabular-nums">
                          {rec.reference}
                        </td>
                        <td className="px-gutter-sm py-3 font-mono text-mono-md text-light-primary tabular-nums">
                          {rec.amount.toLocaleString('en-US')} ر.ي
                        </td>
                        <td className="px-gutter-sm py-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 font-label text-label-sm ${
                              rec.status === 'verified'
                                ? 'bg-success text-on-success'
                                : 'bg-warning text-on-warning'
                            }`}
                          >
                            {rec.status === 'verified' ? 'تمت المطابقة' : 'بانتظار المطابقة'}
                          </span>
                        </td>
                        <td className="px-gutter-sm py-3">
                          {rec.status === 'pending' ? (
                            <button
                              type="button"
                              onClick={() => onVerifyReceipt(rec.id)}
                              className="rounded-full bg-success px-3 py-1 font-label text-label-sm text-on-success"
                            >
                              تأكيد الاستلام
                            </button>
                          ) : (
                            <span className="font-label text-label-sm text-success">معتمد ✓</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            /* Main Asymmetric Grid (8 / 4) for Overview / Workers / Orders / Disputes */
            <div className="grid grid-cols-1 gap-gutter-lg xl:grid-cols-12 items-start">
              {/* Primary Column (8 cols) */}
              <section className="xl:col-span-8 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div
                    role="tablist"
                    aria-label="إدارة العمال والطلبات"
                    className="inline-flex items-center gap-1 self-start rounded-full bg-light-surface-container p-1"
                  >
                    <button
                      role="tab"
                      type="button"
                      aria-selected={activeTab === 'workers'}
                      onClick={() => setActiveTab('workers')}
                      className={`whitespace-nowrap rounded-full px-4 py-1.5 font-label text-label-lg transition-colors duration-state-change ${
                        activeTab === 'workers'
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      مراجعة العمال ({filteredWorkers.length})
                    </button>
                    <button
                      role="tab"
                      type="button"
                      aria-selected={activeTab === 'orders'}
                      onClick={() => setActiveTab('orders')}
                      className={`whitespace-nowrap rounded-full px-4 py-1.5 font-label text-label-lg transition-colors duration-state-change ${
                        activeTab === 'orders'
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      الطلبات المباشرة ({filteredOrders.length})
                    </button>
                  </div>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    لا يظهر العامل للزبون قبل موافقة الإدارة
                  </span>
                </div>

                {/* Panel 1: Worker Approvals */}
                {activeTab === 'workers' && (
                  <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
                    <table className="w-full text-right border-collapse">
                      <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                        <tr>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface">
                            <span className="font-label text-label-sm">مقدم الخدمة والملف</span>
                          </th>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm">المهنة</span>
                          </th>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm">المدينة والخبرة</span>
                          </th>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm">الحالة</span>
                          </th>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm">قرار الإدارة</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {filteredWorkers.map((worker) => {
                          const statusMeta = WORKER_STATUS_META[worker.status];
                          return (
                            <tr key={worker.id} className="hover:bg-light-surface-container-low">
                              <td className="px-gutter-sm py-3.5">
                                <div className="flex items-center gap-2.5">
                                  <div
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                                      avatarColorMap[worker.avatarTone]
                                    }`}
                                  >
                                    <span className="font-label text-label-sm">{worker.initials}</span>
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="font-title text-title-md text-light-on-surface">
                                      {worker.name}
                                    </span>
                                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                                      {worker.portfolioCount} صور أعمال • بطاقة موثقة
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="px-gutter-sm py-3.5 text-light-on-surface">
                                <span className="font-body text-body-md">{worker.craftTitle}</span>
                              </td>
                              <td className="px-gutter-sm py-3.5 text-light-on-surface-variant">
                                <span className="font-body text-body-md">
                                  {worker.city} ({worker.district}) • {worker.experienceYears} سنوات
                                </span>
                              </td>
                              <td className="px-gutter-sm py-3.5">
                                <span
                                  className={`inline-flex items-center rounded-full px-3 py-1 font-label text-label-sm whitespace-nowrap ${statusMeta.badgeClass}`}
                                >
                                  {statusMeta.label}
                                </span>
                              </td>
                              <td className="px-gutter-sm py-3.5">
                                {worker.status === 'pending' ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => onUpdateWorkerStatus(worker.id, 'approved')}
                                      className="rounded-full bg-success px-3 py-1 text-on-success font-label text-label-sm whitespace-nowrap hover:opacity-90"
                                    >
                                      اعتماد
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onUpdateWorkerStatus(worker.id, 'suspended')}
                                      className="rounded-full border border-light-outline-variant px-3 py-1 text-light-on-surface-variant font-label text-label-sm whitespace-nowrap hover:bg-light-surface-container"
                                    >
                                      إيقاف
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setInspectedWorkerId(worker.id)}
                                      className="rounded-full border border-light-outline-variant px-2.5 py-1 text-light-primary font-label text-label-sm whitespace-nowrap"
                                    >
                                      معاينة
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setInspectedWorkerId(worker.id)}
                                      className="rounded-full border border-light-outline-variant px-3 py-1 text-light-on-surface font-label text-label-sm whitespace-nowrap hover:bg-light-surface-container"
                                    >
                                      معاينة الملف
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Panel 2: Live Orders */}
                {activeTab === 'orders' && (
                  <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
                    <table className="w-full text-right border-collapse">
                      <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                        <tr>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm">رقم الطلب</span>
                          </th>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface">
                            <span className="font-label text-label-sm">الزبون والموقع</span>
                          </th>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm">العامل المختار</span>
                          </th>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm">الحالة</span>
                          </th>
                          <th scope="col" className="px-gutter-sm py-3 text-light-on-surface-variant">
                            <span className="font-label text-label-sm">عمولة المنصة (10%)</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {filteredOrders.map((order) => {
                          const meta = ORDER_STATUS_META[order.status];
                          return (
                            <tr key={order.id} className="hover:bg-light-surface-container-low">
                              <td className="px-gutter-sm py-3.5 text-light-on-surface-variant tabular-nums">
                                <span className="font-mono text-mono-sm">{order.id}</span>
                              </td>
                              <td className="px-gutter-sm py-3.5 text-light-on-surface">
                                <div className="flex flex-col">
                                  <span className="font-title text-title-md">
                                    {order.customerName}
                                  </span>
                                  <span className="font-label text-label-sm text-light-on-surface-variant">
                                    {order.city} — {order.district}
                                  </span>
                                </div>
                              </td>
                              <td className="px-gutter-sm py-3.5 text-light-on-surface">
                                <span className="font-body text-body-md">
                                  {order.craftsmanName} ({order.craftTitle})
                                </span>
                              </td>
                              <td className="px-gutter-sm py-3.5">
                                <span
                                  className={`inline-flex items-center rounded-full px-3 py-1 font-label text-label-sm whitespace-nowrap ${meta.badgeClass}`}
                                >
                                  {meta.label}
                                </span>
                              </td>
                              <td className="px-gutter-sm py-3.5 text-light-primary tabular-nums">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-mono-md">
                                    {order.commission.toLocaleString('en-US')} ر.ي
                                  </span>
                                  {order.status !== 'completed' && order.status !== 'cancelled' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateOrderStatus(order.id, 'completed')}
                                      className="rounded-full border border-light-outline-variant px-2.5 py-0.5 font-label text-label-sm text-success hover:bg-light-surface-container whitespace-nowrap"
                                    >
                                      إغلاق
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Secondary Column (4 cols) */}
              <aside className="xl:col-span-4 flex flex-col gap-gutter-lg">
                {/* Disputes Card */}
                <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
                  <header className="mb-4 flex items-center justify-between">
                    <h2 className="font-headline text-headline-sm text-light-on-surface">
                      البلاغات والنزاعات
                    </h2>
                    <span className="rounded-full bg-light-error-container px-2.5 py-0.5 font-label text-label-sm text-light-on-error-container tabular-nums">
                      {openDisputesCount} مفتوحة
                    </span>
                  </header>
                  <div className="flex flex-col gap-3">
                    {disputes.map((dsp) => (
                      <div
                        key={dsp.id}
                        className={`rounded-DEFAULT p-3 ${
                          dsp.status === 'resolved'
                            ? 'bg-light-surface-container-low text-light-on-surface-variant'
                            : dsp.type === 'dispute'
                              ? 'bg-light-error-container text-light-on-error-container'
                              : 'bg-light-secondary-container text-light-on-secondary-container'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="font-label text-label-lg block">{dsp.title}</span>
                          {dsp.status === 'open' ? (
                            <button
                              type="button"
                              onClick={() => onResolveDispute(dsp.id)}
                              className="shrink-0 rounded-full bg-light-surface-container-lowest px-2.5 py-0.5 font-label text-label-sm text-light-primary shadow-sm"
                            >
                              {dsp.type === 'receipt' ? 'اعتماد' : 'تم الحل'}
                            </button>
                          ) : (
                            <span className="font-label text-label-sm text-success">مغلق ✓</span>
                          )}
                        </div>
                        <p className="font-body text-body-md text-balance tabular-nums">
                          {dsp.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>

                {/* Hadhramaut Cities Breakdown */}
                <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
                  <header className="mb-4 flex items-center justify-between">
                    <h2 className="font-headline text-headline-sm text-light-on-surface">
                      نشاط مدن حضرموت
                    </h2>
                    <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                      map
                    </span>
                  </header>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <span className="font-body text-body-md text-light-on-surface">
                          المكلا وفوه
                        </span>
                        <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                          48%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-light-surface-container-high overflow-hidden">
                        <div className="h-full w-[48%] rounded-full bg-light-primary" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <span className="font-body text-body-md text-light-on-surface">
                          سيئون وتريم
                        </span>
                        <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                          31%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-light-surface-container-high overflow-hidden">
                        <div className="h-full w-[31%] rounded-full bg-light-secondary" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <span className="font-body text-body-md text-light-on-surface">
                          الشحر وغيل باوزير
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          21%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-light-surface-container-high overflow-hidden">
                        <div className="h-full w-[21%] rounded-full bg-light-primary-container" />
                      </div>
                    </div>
                  </div>
                </article>
              </aside>
            </div>
          )}
        </main>
      </div>

      {/* Worker Profile Inspection Modal */}
      {inspectedWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-lg bg-light-surface-container-lowest p-gutter-lg shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${
                    avatarColorMap[inspectedWorker.avatarTone]
                  }`}
                >
                  <span className="font-label text-label-lg">{inspectedWorker.initials}</span>
                </div>
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {inspectedWorker.name}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {inspectedWorker.craftTitle} • {inspectedWorker.city} ({inspectedWorker.district})
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setInspectedWorkerId(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-DEFAULT bg-light-surface-container-low p-2.5">
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  سنوات الخبرة
                </span>
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  {inspectedWorker.experienceYears} سنوات
                </span>
              </div>
              <div className="rounded-DEFAULT bg-light-surface-container-low p-2.5">
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  صور الأعمال
                </span>
                <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                  {inspectedWorker.portfolioCount} صورة
                </span>
              </div>
              <div className="rounded-DEFAULT bg-light-surface-container-low p-2.5">
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  الهوية الوطنية
                </span>
                <span className="font-label text-label-lg text-success">موثقة ✓</span>
              </div>
            </div>

            <div className="overflow-hidden rounded-md border border-light-outline-variant">
              <PortfolioImage
                src={inspectedWorker.featuredImageUrl}
                alt={`نماذج أعمال ${inspectedWorker.name}`}
                fallbackTitle={inspectedWorker.craftTitle}
                className="h-44 w-full object-cover"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              {inspectedWorker.status !== 'approved' && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateWorkerStatus(inspectedWorker.id, 'approved');
                    setInspectedWorkerId(null);
                  }}
                  className="rounded-full bg-success px-5 py-2 font-label text-label-lg text-on-success"
                >
                  اعتماد وتفعيل الحساب
                </button>
              )}
              {inspectedWorker.status !== 'suspended' && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateWorkerStatus(inspectedWorker.id, 'suspended');
                    setInspectedWorkerId(null);
                  }}
                  className="rounded-full border border-light-error px-5 py-2 font-label text-label-lg text-light-error"
                >
                  إيقاف الحساب
                </button>
              )}
              <button
                type="button"
                onClick={() => setInspectedWorkerId(null)}
                className="rounded-full border border-light-outline-variant px-4 py-2 font-label text-label-lg text-light-on-surface"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Broadcast Notification Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleBroadcastSubmit}
            className="w-full max-w-md rounded-lg bg-light-surface-container-lowest p-gutter-lg shadow-xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                إرسال إشعار جماعي للمستخدمين
              </h2>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setShowBroadcastModal(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <input
              type="text"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              placeholder="عنوان الإشعار"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface"
            />
            <textarea
              rows={3}
              required
              value={broadcastBody}
              onChange={(e) => setBroadcastBody(e.target.value)}
              placeholder="اكتب نص الإشعار لجميع الزبائن والحرفيين في حضرموت..."
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low p-3 font-body text-body-md text-light-on-surface"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-light-primary py-2.5 font-label text-label-lg text-light-on-primary"
            >
              إرسال الإشعار الآن
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
