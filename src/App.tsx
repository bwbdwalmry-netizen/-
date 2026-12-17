import { useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CraftsmanProfile } from './components/customer/CraftsmanProfile';
import { CustomerHome } from './components/customer/CustomerHome';
import { OrderTracking } from './components/customer/OrderTracking';
import { WorkerDashboard } from './components/worker/WorkerDashboard';
import { WorkerOnboarding } from './components/worker/WorkerOnboarding';
import { WorkerWallet } from './components/worker/WorkerWallet';
import {
  INITIAL_CRAFTSMEN,
  INITIAL_DISPUTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_RECEIPTS,
  PLUMBING_IMAGE_URL,
} from './data/initialData';
import {
  AppNotification,
  CommissionReceipt,
  Craftsman,
  CustomerScreen,
  DisputeItem,
  OrderStatus,
  PortalRole,
  ServiceOrder,
  WorkerApprovalStatus,
  WorkerScreen,
} from './types';

const STORAGE_KEY = 'tawakkalna_hadhramaut_state_v1';

interface PersistedState {
  craftsmen: Craftsman[];
  orders: ServiceOrder[];
  disputes: DisputeItem[];
  receipts: CommissionReceipt[];
  notifications: AppNotification[];
  selectedLocation: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.craftsmen) && Array.isArray(parsed.orders)) {
        return {
          craftsmen: parsed.craftsmen,
          orders: parsed.orders,
          disputes: Array.isArray(parsed.disputes) ? parsed.disputes : INITIAL_DISPUTES,
          receipts: Array.isArray(parsed.receipts) ? parsed.receipts : INITIAL_RECEIPTS,
          notifications: Array.isArray(parsed.notifications)
            ? parsed.notifications
            : INITIAL_NOTIFICATIONS,
          selectedLocation: parsed.selectedLocation || 'المكلا • فوه',
        };
      }
    }
  } catch {
    // Ignore storage read errors and fall back to seed data
  }
  return {
    craftsmen: INITIAL_CRAFTSMEN,
    orders: INITIAL_ORDERS,
    disputes: INITIAL_DISPUTES,
    receipts: INITIAL_RECEIPTS,
    notifications: INITIAL_NOTIFICATIONS,
    selectedLocation: 'المكلا • فوه',
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  const [portal, setPortal] = useState<PortalRole>('customer');
  const [customerScreen, setCustomerScreen] = useState<CustomerScreen>('home');
  const [workerScreen, setWorkerScreen] = useState<WorkerScreen>('dashboard');

  const [selectedCraftsmanId, setSelectedCraftsmanId] = useState<string>('w-awad');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('TWK-905');
  const [activeWorkerId] = useState<string>('w-awad');

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const selectedCraftsman = useMemo(
    () =>
      state.craftsmen.find((c) => c.id === selectedCraftsmanId) ||
      state.craftsmen[0],
    [state.craftsmen, selectedCraftsmanId]
  );

  const activeWorker = useMemo(
    () =>
      state.craftsmen.find((c) => c.id === activeWorkerId) ||
      state.craftsmen[0],
    [state.craftsmen, activeWorkerId]
  );

  const selectedOrder = useMemo(
    () => state.orders.find((o) => o.id === selectedOrderId) || state.orders[0],
    [state.orders, selectedOrderId]
  );

  // Customer Handlers
  const handleCreateOrder = (payload: {
    craftsmanId: string;
    serviceTitle: string;
    notes: string;
    timing: 'فوري' | 'موعد لاحق';
    amount: number;
  }): string => {
    const worker = state.craftsmen.find((c) => c.id === payload.craftsmanId);
    const maxNum = state.orders.reduce((max, o) => {
      const n = parseInt(o.id.replace('TWK-', ''), 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 907);
    const newId = `TWK-${maxNum + 1}`;
    const [cityPart, districtPart] = state.selectedLocation.split('•').map((s) => s.trim());

    const newOrder: ServiceOrder = {
      id: newId,
      customerName: 'سعيد باحاج',
      city: cityPart || worker?.city || 'المكلا',
      district: districtPart || worker?.district || 'فوه',
      craftsmanId: payload.craftsmanId,
      craftsmanName: worker?.name || 'عوض بن شملان',
      craftTitle: worker?.craftCategory || 'سباكة',
      serviceTitle: payload.serviceTitle,
      notes: payload.notes,
      timing: payload.timing,
      distanceKm: '1.8 كم',
      amount: payload.amount,
      commission: Math.round(payload.amount * 0.1),
      status: 'pending_acceptance',
      createdAt: 'الآن',
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'customer',
          text: payload.notes,
          time: 'الآن',
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      notifications: [
        {
          id: `n-${Date.now()}`,
          target: 'worker',
          title: `طلب مباشر جديد (#${newId})`,
          body: `${payload.serviceTitle} في ${newOrder.city} (${newOrder.district})`,
          time: 'الآن',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    showToast(`تم إرسال الطلب #${newId} بنجاح`);
    return newId;
  };

  const handleSendMessage = (
    orderId: string,
    text: string,
    sender: 'customer' | 'worker'
  ) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              messages: [
                ...o.messages,
                {
                  id: `m-${Date.now()}`,
                  sender,
                  text,
                  time: 'الآن',
                },
              ],
            }
          : o
      ),
    }));
  };

  const handleCompleteOrder = (orderId: string, rating: number) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'completed', ratingGiven: rating } : o
      ),
    }));
    showToast(`تم إتمام الطلب #${orderId} وتسجيل التقييم (${rating} ★)`);
  };

  const handleSubmitDispute = (orderId: string, reason: string) => {
    const newDispute: DisputeItem = {
      id: `dsp-${Date.now()}`,
      type: 'dispute',
      title: `طلب #${orderId} — بلاغ زبون`,
      description: reason,
      orderId,
      status: 'open',
      createdAt: 'الآن',
    };
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'disputed' } : o
      ),
      disputes: [newDispute, ...prev.disputes],
    }));
    showToast('تم إرسال البلاغ لإدارة توكلنا حضرموت');
  };

  // Worker Handlers
  const handleToggleAvailability = (workerId: string) => {
    setState((prev) => ({
      ...prev,
      craftsmen: prev.craftsmen.map((c) =>
        c.id === workerId ? { ...c, available: !c.available } : c
      ),
    }));
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
    showToast(`تم تحديث حالة الطلب #${orderId}`);
  };

  const handleAcceptRequest = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'on_the_way' } : o
      ),
      notifications: [
        {
          id: `n-${Date.now()}`,
          target: 'customer',
          title: `تم قبول طلبك #${orderId}`,
          body: 'الحرفي في طريقه إليك الآن.',
          time: 'الآن',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    showToast(`تم قبول الطلب #${orderId} ونقله للمهمة النشطة`);
  };

  const handleDeclineRequest = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'cancelled' } : o
      ),
    }));
    showToast(`تم تجاهل الطلب #${orderId}`);
  };

  const handleAddPortfolioWork = (
    workerId: string,
    title: string,
    district: string
  ) => {
    setState((prev) => ({
      ...prev,
      craftsmen: prev.craftsmen.map((c) =>
        c.id === workerId
          ? {
              ...c,
              portfolioCount: c.portfolioCount + 1,
              portfolioWorks: [
                {
                  id: `pw-${Date.now()}`,
                  title,
                  district,
                  imageUrl: c.featuredImageUrl || PLUMBING_IMAGE_URL,
                  photoCount: 1,
                },
                ...c.portfolioWorks,
              ],
            }
          : c
      ),
    }));
    showToast('تم نشر العمل الجديد في معرضك');
  };

  const handleSubmitReceipt = (payload: {
    workerId: string;
    workerName: string;
    channel: string;
    reference: string;
    amount: number;
  }) => {
    const receipt: CommissionReceipt = {
      id: `rec-${Date.now()}`,
      workerId: payload.workerId,
      workerName: payload.workerName,
      channel: payload.channel,
      reference: payload.reference,
      amount: payload.amount,
      status: 'pending',
      createdAt: 'الآن',
    };
    const disputeNote: DisputeItem = {
      id: `dsp-${Date.now()}`,
      type: 'receipt',
      title: `سداد عمولة — ${payload.reference}`,
      description: `${payload.workerName} أرسل إيصال سداد ${payload.amount.toLocaleString('en-US')} ر.ي.`,
      workerId: payload.workerId,
      amount: payload.amount,
      status: 'open',
      createdAt: 'الآن',
    };
    setState((prev) => ({
      ...prev,
      receipts: [receipt, ...prev.receipts],
      disputes: [disputeNote, ...prev.disputes],
    }));
    showToast('تم إرسال إيصال السداد لمطابقة الإدارة');
  };

  const handleSubmitOnboarding = (payload: {
    name: string;
    craftTitle: string;
    experienceYears: number;
    cities: string[];
    photoCount: number;
  }): string => {
    const initials = payload.name
      .split(' ')
      .slice(0, 2)
      .map((p) => p[0] || '')
      .join(' ');
    const city = payload.cities[0]?.split('(')[0]?.trim() || 'المكلا';
    const category = payload.craftTitle.includes('كهرباء')
      ? 'كهرباء'
      : payload.craftTitle.includes('نجارة')
        ? 'نجارة'
        : payload.craftTitle.includes('دهان')
          ? 'دهان'
          : 'سباكة';

    const existing = state.craftsmen.find((c) => c.name === payload.name);
    if (!existing) {
      const newWorker: Craftsman = {
        id: `w-${Date.now()}`,
        initials: initials || 'ح ج',
        name: payload.name,
        craftCategory: category,
        craftTitle: payload.craftTitle,
        city,
        district: 'فوه',
        experienceYears: payload.experienceYears,
        rating: 4.8,
        reviewCount: 1,
        completedCount: 0,
        startingPrice: 3500,
        phone: '772 309 411',
        avatarTone: 'primary-container',
        status: 'pending',
        available: true,
        idVerified: true,
        portfolioCount: payload.photoCount,
        specialties: [payload.craftTitle, `${payload.photoCount} صور أعمال`],
        featuredImageUrl: PLUMBING_IMAGE_URL,
        portfolioWorks: [
          {
            id: `pw-${Date.now()}`,
            title: `${payload.craftTitle} • ${city}`,
            district: city,
            imageUrl: PLUMBING_IMAGE_URL,
            photoCount: payload.photoCount,
          },
        ],
        services: [
          {
            id: `srv-${Date.now()}`,
            title: `خدمة ${category} ومعاينة`,
            priceLabel: '3,500 ر.ي',
            priceValue: 3500,
          },
        ],
        reviews: [],
      };
      setState((prev) => ({
        ...prev,
        craftsmen: [newWorker, ...prev.craftsmen],
      }));
    }
    showToast('تم إرسال ملف الحرفي (#REG-408) لاعتماد الإدارة');
    return 'REG-408';
  };

  // Admin Handlers
  const handleUpdateWorkerStatus = (
    workerId: string,
    status: WorkerApprovalStatus
  ) => {
    setState((prev) => ({
      ...prev,
      craftsmen: prev.craftsmen.map((c) =>
        c.id === workerId ? { ...c, status } : c
      ),
    }));
    showToast(
      status === 'approved'
        ? 'تم اعتماد الحرفي وإتاحته للزبائن'
        : 'تم تحديث حالة الحرفي'
    );
  };

  const handleResolveDispute = (disputeId: string) => {
    setState((prev) => ({
      ...prev,
      disputes: prev.disputes.map((d) =>
        d.id === disputeId ? { ...d, status: 'resolved' } : d
      ),
    }));
    showToast('تم إغلاق البلاغ / اعتماد السداد');
  };

  const handleVerifyReceipt = (receiptId: string) => {
    setState((prev) => ({
      ...prev,
      receipts: prev.receipts.map((r) =>
        r.id === receiptId ? { ...r, status: 'verified' } : r
      ),
    }));
    showToast('تمت مطابقة الحوالة وتحديث رصيد العمولة');
  };

  const handleSendBroadcast = (title: string, body: string) => {
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `n-${Date.now()}`,
          target: 'all',
          title,
          body,
          time: 'الآن',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    showToast('تم إرسال الإشعار الجماعي بنجاح');
  };

  const handleResetDemo = () => {
    const fresh: PersistedState = {
      craftsmen: INITIAL_CRAFTSMEN,
      orders: INITIAL_ORDERS,
      disputes: INITIAL_DISPUTES,
      receipts: INITIAL_RECEIPTS,
      notifications: INITIAL_NOTIFICATIONS,
      selectedLocation: 'المكلا • فوه',
    };
    setState(fresh);
    showToast('تمت استعادة البيانات الافتراضية للمنصة');
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      {/* Unified 3-Zone Portal & Screen Bar */}
      <nav
        aria-label="التبديل بين بوابات المنصة"
        className="relative z-40 border-b border-light-outline-variant bg-light-surface-container-lowest"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => {
              setPortal('customer');
              setCustomerScreen('home');
            }}
            className="font-headline text-headline-sm text-light-primary whitespace-nowrap shrink-0"
          >
            توكلنا حضرموت
          </button>

          {/* Zone 2: 3 Role Portals */}
          <div className="flex items-center gap-1 rounded-full bg-light-surface-container p-1 shrink-0">
            {(
              [
                { id: 'customer', label: 'تطبيق الزبون' },
                { id: 'worker', label: 'تطبيق الحرفي' },
                { id: 'admin', label: 'لوحة الإدارة' },
              ] as const
            ).map((item) => {
              const isActive = portal === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPortal(item.id)}
                  className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Zone 3: Direct Screen Selector for Active Portal */}
          <div className="flex items-center gap-1.5 overflow-x-auto shrink-0">
            {portal === 'customer' &&
              (
                [
                  { id: 'home', label: 'الرئيسية' },
                  { id: 'craftsman', label: 'ملف الحرفي' },
                  { id: 'tracking', label: 'تتبع الطلب' },
                ] as const
              ).map((scr) => (
                <button
                  key={scr.id}
                  type="button"
                  onClick={() => setCustomerScreen(scr.id)}
                  className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors whitespace-nowrap ${
                    customerScreen === scr.id
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {scr.label}
                </button>
              ))}

            {portal === 'worker' &&
              (
                [
                  { id: 'dashboard', label: 'لوحة الحرفي' },
                  { id: 'wallet', label: 'المحفظة والعمولات' },
                  { id: 'onboarding', label: 'التسجيل والتوثيق' },
                ] as const
              ).map((scr) => (
                <button
                  key={scr.id}
                  type="button"
                  onClick={() => setWorkerScreen(scr.id)}
                  className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors whitespace-nowrap ${
                    workerScreen === scr.id
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {scr.label}
                </button>
              ))}

            {portal === 'admin' && (
              <span className="hidden md:inline font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                واجهة الويب الإدارية
              </span>
            )}
          </div>
        </div>
      </nav>

      {/* Active Portal Workspace */}
      <div className="flex-1">
        {portal === 'customer' && (
          <>
            {(customerScreen === 'home' ||
              customerScreen === 'orders' ||
              customerScreen === 'chat' ||
              customerScreen === 'profile') && (
              <CustomerHome
                activeTab={customerScreen}
                selectedLocation={state.selectedLocation}
                onSelectLocation={(loc) =>
                  setState((prev) => ({ ...prev, selectedLocation: loc }))
                }
                craftsmen={state.craftsmen}
                orders={state.orders}
                notifications={state.notifications}
                onMarkNotificationsRead={() =>
                  setState((prev) => ({
                    ...prev,
                    notifications: prev.notifications.map((n) => ({
                      ...n,
                      read: true,
                    })),
                  }))
                }
                onNavigateTab={setCustomerScreen}
                onOpenCraftsman={(id) => {
                  setSelectedCraftsmanId(id);
                  setCustomerScreen('craftsman');
                }}
                onOpenOrderTracking={(orderId) => {
                  setSelectedOrderId(orderId);
                  setCustomerScreen('tracking');
                }}
                onCreateQuickOrder={handleCreateOrder}
                onSwitchToWorker={() => {
                  setPortal('worker');
                  setWorkerScreen('onboarding');
                }}
                onResetDemo={handleResetDemo}
              />
            )}

            {customerScreen === 'craftsman' && selectedCraftsman && (
              <CraftsmanProfile
                craftsman={selectedCraftsman}
                onBack={() => setCustomerScreen('home')}
                onShare={(name) =>
                  showToast(`تم نسخ رابط ملف الحرفي ${name} للمشاركة`)
                }
                onSubmitOrder={handleCreateOrder}
                onGoToTracking={(orderId) => {
                  setSelectedOrderId(orderId);
                  setCustomerScreen('tracking');
                }}
              />
            )}

            {customerScreen === 'tracking' && selectedOrder && (
              <OrderTracking
                order={selectedOrder}
                craftsman={state.craftsmen.find(
                  (c) => c.id === selectedOrder.craftsmanId
                )}
                onBack={() => setCustomerScreen('home')}
                onSendMessage={handleSendMessage}
                onCompleteOrder={handleCompleteOrder}
                onSubmitDispute={handleSubmitDispute}
              />
            )}
          </>
        )}

        {portal === 'worker' && (
          <>
            {(workerScreen === 'dashboard' || workerScreen === 'requests') && (
              <WorkerDashboard
                activeTab={workerScreen}
                worker={activeWorker}
                orders={state.orders}
                onToggleAvailability={handleToggleAvailability}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onAcceptRequest={handleAcceptRequest}
                onDeclineRequest={handleDeclineRequest}
                onAddPortfolioWork={handleAddPortfolioWork}
                onSendMessage={handleSendMessage}
                onNavigateScreen={setWorkerScreen}
              />
            )}

            {workerScreen === 'wallet' && (
              <WorkerWallet
                worker={activeWorker}
                orders={state.orders}
                onSubmitReceipt={handleSubmitReceipt}
                onNavigateScreen={setWorkerScreen}
              />
            )}

            {workerScreen === 'onboarding' && (
              <WorkerOnboarding
                onBack={() => setWorkerScreen('dashboard')}
                onSubmitRegistration={handleSubmitOnboarding}
              />
            )}
          </>
        )}

        {portal === 'admin' && (
          <AdminDashboard
            craftsmen={state.craftsmen}
            orders={state.orders}
            disputes={state.disputes}
            receipts={state.receipts}
            onUpdateWorkerStatus={handleUpdateWorkerStatus}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onResolveDispute={handleResolveDispute}
            onVerifyReceipt={handleVerifyReceipt}
            onSendBroadcast={handleSendBroadcast}
          />
        )}
      </div>

      {/* Global Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-light-inverse-surface px-4 py-2 text-light-inverse-on-surface shadow-lg font-label text-label-sm whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
