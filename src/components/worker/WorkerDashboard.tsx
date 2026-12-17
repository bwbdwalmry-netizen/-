import { useMemo, useState } from 'react';
import { PLUMBING_IMAGE_URL } from '../../data/initialData';
import {
  Craftsman,
  OrderStatus,
  ServiceOrder,
  WorkerScreen,
} from '../../types';
import { PortfolioImage } from '../PortfolioImage';

interface WorkerDashboardProps {
  activeTab: 'dashboard' | 'requests';
  worker: Craftsman;
  orders: ServiceOrder[];
  onToggleAvailability: (workerId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onAcceptRequest: (orderId: string) => void;
  onDeclineRequest: (orderId: string) => void;
  onAddPortfolioWork: (workerId: string, title: string, district: string) => void;
  onSendMessage: (orderId: string, text: string, sender: 'customer' | 'worker') => void;
  onNavigateScreen: (screen: WorkerScreen) => void;
}

export function WorkerDashboard({
  activeTab,
  worker,
  orders,
  onToggleAvailability,
  onUpdateOrderStatus,
  onAcceptRequest,
  onDeclineRequest,
  onAddPortfolioWork,
  onSendMessage,
  onNavigateScreen,
}: WorkerDashboardProps) {
  const [showAddWorkModal, setShowAddWorkModal] = useState(false);
  const [workTitle, setWorkTitle] = useState('');
  const [workDistrict, setWorkDistrict] = useState('المكلا • فوه');
  const [chatOrderId, setChatOrderId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');

  const workerOrders = useMemo(
    () => orders.filter((o) => o.craftsmanId === worker.id),
    [orders, worker.id]
  );

  const completedCashTotal = useMemo(
    () =>
      workerOrders
        .filter((o) => o.status === 'completed')
        .reduce((acc, o) => acc + o.amount, 0),
    [workerOrders]
  );

  const commissionDue = Math.round(completedCashTotal * 0.1);

  const activeTask = useMemo(
    () =>
      workerOrders.find(
        (o) =>
          o.status === 'on_the_way' ||
          o.status === 'in_progress' ||
          o.status === 'accepted'
      ),
    [workerOrders]
  );

  const incomingRequests = useMemo(
    () => workerOrders.filter((o) => o.status === 'pending_acceptance'),
    [workerOrders]
  );

  const chatOrder = useMemo(
    () => workerOrders.find((o) => o.id === chatOrderId),
    [workerOrders, chatOrderId]
  );

  const statusBadgeText: Record<OrderStatus, string> = {
    pending_acceptance: 'بانتظار القبول',
    accepted: 'تم القبول',
    on_the_way: 'في الطريق',
    in_progress: 'قيد التنفيذ',
    completed: 'مكتمل',
    disputed: 'متنازع عليه',
    cancelled: 'ملغي',
  };

  const handleWorkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workTitle.trim()) return;
    onAddPortfolioWork(worker.id, workTitle.trim(), workDistrict.trim());
    setWorkTitle('');
    setShowAddWorkModal(false);
  };

  const handleSendWorkerChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatOrder || !chatInput.trim()) return;
    onSendMessage(chatOrder.id, chatInput.trim(), 'worker');
    setChatInput('');
  };

  return (
    <div className="mx-auto w-full min-h-[calc(100vh-56px)] max-w-[430px] overflow-x-hidden bg-light-surface flex flex-col pb-20 border-x border-light-outline-variant/60 shadow-sm">
      {/* Worker Mobile Header */}
      <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
              <span className="font-label text-label-lg whitespace-nowrap">
                {worker.initials}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-headline-sm text-light-on-surface">
                {worker.name}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {worker.craftCategory === 'سباكة' ? 'فني سباكة معتمد' : worker.craftTitle} •{' '}
                {worker.city}
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-pressed={worker.available}
            onClick={() => onToggleAvailability(worker.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors duration-state-change whitespace-nowrap ${
              worker.available
                ? 'bg-success text-on-success'
                : 'bg-light-surface-container-highest text-light-on-surface-variant'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                worker.available
                  ? 'bg-light-surface-container-lowest'
                  : 'bg-light-on-surface-variant'
              }`}
            />
            <span className="font-label text-label-sm">
              {worker.available ? 'متاح للطلبات' : 'غير متاح'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
        {activeTab === 'dashboard' ? (
          <>
            {/* Deep Teal Wallet & Commission Summary */}
            <section
              aria-label="ملخص الأرباح والعمولة"
              className="rounded-lg bg-light-primary-container p-gutter-md text-light-on-primary-container shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-label text-label-sm opacity-90">
                  محفظة العامل • الريال اليمني
                </span>
                <span className="rounded-full bg-light-surface-container-lowest px-2.5 py-0.5 font-label text-label-sm text-light-primary">
                  {worker.status === 'approved' ? 'حساب مفعّل' : 'قيد المراجعة'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-DEFAULT bg-light-primary p-3">
                  <span className="font-label text-label-sm opacity-85">أرباح الأسبوع</span>
                  <p className="font-headline text-headline-md tabular-nums mt-0.5">
                    {completedCashTotal.toLocaleString('en-US')} ر.ي
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateScreen('wallet')}
                  className="rounded-DEFAULT bg-light-primary p-3 text-right hover:bg-light-primary/80 transition-colors"
                >
                  <span className="font-label text-label-sm opacity-85 block">
                    عمولة المنصة (10%)
                  </span>
                  <p className="font-headline text-headline-md tabular-nums mt-0.5">
                    {commissionDue.toLocaleString('en-US')} ر.ي
                  </p>
                </button>
              </div>
            </section>

            {/* Active Task Card */}
            <section aria-label="المهمة النشطة الآن">
              <h2 className="font-headline text-headline-sm text-light-on-surface mb-2">
                المهمة النشطة الآن
              </h2>
              {activeTask ? (
                <article className="rounded-md border border-light-primary bg-light-surface-container-lowest p-gutter-md shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      #{activeTask.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setChatOrderId(activeTask.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant px-2.5 py-0.5 font-label text-label-sm text-light-primary hover:bg-light-surface-container-low"
                      >
                        <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                          chat
                        </span>
                        <span>محادثة</span>
                      </button>
                      <span
                        className={`rounded-full px-3 py-0.5 font-label text-label-sm ${
                          activeTask.status === 'completed'
                            ? 'bg-success text-on-success'
                            : 'bg-warning text-on-warning'
                        }`}
                      >
                        {statusBadgeText[activeTask.status]}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {activeTask.serviceTitle}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                    الزبون: {activeTask.customerName} • {activeTask.district}، {activeTask.city}
                  </p>
                  <p className="font-mono text-mono-sm text-light-primary tabular-nums mt-1">
                    التسعير التقديري: {activeTask.amount.toLocaleString('en-US')} ر.ي (نقداً)
                  </p>

                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { status: 'on_the_way', label: 'في الطريق' },
                        { status: 'in_progress', label: 'بدأت العمل' },
                        { status: 'completed', label: 'تم الإنجاز' },
                      ] as const
                    ).map((step) => {
                      const isCurrent = activeTask.status === step.status;
                      return (
                        <button
                          key={step.status}
                          type="button"
                          onClick={() => onUpdateOrderStatus(activeTask.id, step.status)}
                          className={`rounded-full py-1.5 font-label text-label-sm transition-colors whitespace-nowrap ${
                            isCurrent
                              ? 'bg-light-primary text-light-on-primary'
                              : 'border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                          }`}
                        >
                          {step.label}
                        </button>
                      );
                    })}
                  </div>
                </article>
              ) : (
                <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    لا توجد مهمة نشطة حالياً — اقبل أحد الطلبات الواردة بالأسفل للبدء.
                  </p>
                </div>
              )}
            </section>

            {/* Incoming Direct Requests */}
            <section aria-label="طلبات جديدة موجهة لك">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  طلبات جديدة اختارتك ({incomingRequests.length})
                </h2>
                <span className="font-label text-label-sm text-light-primary">تحديث مباشر</span>
              </div>

              {incomingRequests.length === 0 ? (
                <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    لا توجد طلبات جديدة بانتظار الرد حالياً.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {incomingRequests.map((req) => (
                    <article
                      key={req.id}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1 gap-2">
                        <span className="font-title text-title-md text-light-on-surface">
                          {req.serviceTitle}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-label text-label-sm shrink-0 ${
                            req.timing === 'فوري'
                              ? 'bg-light-secondary-container text-light-on-secondary-container'
                              : 'bg-light-surface-container-low text-light-on-surface-variant'
                          }`}
                        >
                          {req.timing}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {req.district} • {req.distanceKm || req.city} •{' '}
                        {req.amount.toLocaleString('en-US')} ر.ي تقديري
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAcceptRequest(req.id)}
                          className="flex-1 rounded-full bg-light-primary py-2 text-light-on-primary hover:bg-light-primary-container transition-colors"
                        >
                          <span className="font-label text-label-lg">قبول الطلب</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeclineRequest(req.id)}
                          className="rounded-full border border-light-outline-variant px-4 py-2 text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors"
                        >
                          <span className="font-label text-label-lg">تجاهل</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Published Portfolio Quick Action */}
            <section className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <PortfolioImage
                  src={worker.featuredImageUrl || PLUMBING_IMAGE_URL}
                  alt="صورة من معرض أعمالي"
                  fallbackTitle="معرض أعمالي"
                  className="h-14 w-14 shrink-0 rounded-DEFAULT object-cover"
                />
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface">
                    معرض أعمالي ({worker.portfolioCount} صورة)
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    يظهر للزبائن عند اختيارك
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddWorkModal(true)}
                className="shrink-0 rounded-full border border-light-primary bg-light-surface-container-lowest px-3 py-1.5 text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors whitespace-nowrap"
              >
                <span className="font-label text-label-sm">+ نشر عمل</span>
              </button>
            </section>
          </>
        ) : (
          <section className="flex flex-col gap-3">
            <h1 className="font-headline text-headline-md text-light-on-surface">
              سجل طلبات الحرفي ({workerOrders.length})
            </h1>
            {workerOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    #{order.id}
                  </span>
                  <span className="rounded-full bg-light-surface-container-low px-2.5 py-0.5 font-label text-label-sm text-light-on-surface">
                    {statusBadgeText[order.status]}
                  </span>
                </div>
                <h2 className="font-title text-title-md text-light-on-surface">
                  {order.serviceTitle}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  الزبون: {order.customerName} • {order.city} ({order.district})
                </p>
                <div className="flex items-center justify-between border-t border-light-outline-variant pt-2 mt-1">
                  <span className="font-mono text-mono-md text-light-primary tabular-nums">
                    {order.amount.toLocaleString('en-US')} ر.ي
                  </span>
                  <button
                    type="button"
                    onClick={() => setChatOrderId(order.id)}
                    className="rounded-full border border-light-outline-variant px-3 py-1 font-label text-label-sm text-light-primary"
                  >
                    المحادثة ({order.messages.length})
                  </button>
                </div>
              </article>
            ))}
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
              { id: 'dashboard', label: 'الرئيسية', icon: 'dashboard' },
              { id: 'requests', label: 'الطلبات', icon: 'work' },
              { id: 'wallet', label: 'المحفظة', icon: 'account_balance_wallet' },
              { id: 'onboarding', label: 'ملفي', icon: 'person' },
            ] as const
          ).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigateScreen(item.id)}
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

      {/* Add Portfolio Work Modal */}
      {showAddWorkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleWorkSubmit}
            className="w-full max-w-[360px] rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-lg flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                نشر عمل جديد في معرضك
              </h2>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setShowAddWorkModal(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <input
              type="text"
              required
              value={workTitle}
              onChange={(e) => setWorkTitle(e.target.value)}
              placeholder="عنوان العمل (مثال: تركيب مضخة ماء صامتة)"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface"
            />
            <input
              type="text"
              value={workDistrict}
              onChange={(e) => setWorkDistrict(e.target.value)}
              placeholder="المنطقة (مثال: المكلا • الديس)"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-light-primary py-2.5 font-label text-label-lg text-light-on-primary"
            >
              نشر في المعرض
            </button>
          </form>
        </div>
      )}

      {/* Quick Worker Chat Modal */}
      {chatOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[380px] rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  محادثة #{chatOrder.id}
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  الزبون: {chatOrder.customerName}
                </span>
              </div>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setChatOrderId(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
              {chatOrder.messages.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant text-center py-3">
                  لا توجد رسائل بعد.
                </p>
              ) : (
                chatOrder.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] rounded-md px-3 py-2 ${
                      m.sender === 'worker'
                        ? 'self-end bg-light-primary text-light-on-primary'
                        : 'self-start bg-light-surface-container-low text-light-on-surface'
                    }`}
                  >
                    <p className="font-body text-body-md">{m.text}</p>
                    <span className="font-mono text-mono-sm opacity-80 block mt-0.5">{m.time}</span>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSendWorkerChat} className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="اكتب ردك للزبون..."
                className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2 font-body text-body-md text-light-on-surface"
              />
              <button
                type="submit"
                aria-label="إرسال"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-light-primary text-light-on-primary"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  send
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
