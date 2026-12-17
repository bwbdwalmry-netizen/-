import { useMemo, useState } from 'react';
import { Craftsman, ServiceOrder, WorkerScreen } from '../../types';

interface WorkerWalletProps {
  worker: Craftsman;
  orders: ServiceOrder[];
  onSubmitReceipt: (payload: {
    workerId: string;
    workerName: string;
    channel: string;
    reference: string;
    amount: number;
  }) => void;
  onNavigateScreen: (screen: WorkerScreen) => void;
}

export function WorkerWallet({
  worker,
  orders,
  onSubmitReceipt,
  onNavigateScreen,
}: WorkerWalletProps) {
  const [channel, setChannel] = useState('شركة العمقي للصرافة — حساب توكلنا');
  const [receiptRef, setReceiptRef] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const completedOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.craftsmanId === worker.id && o.status === 'completed'
      ),
    [orders, worker.id]
  );

  const totalCashEarned = useMemo(
    () => completedOrders.reduce((acc, o) => acc + o.amount, 0),
    [completedOrders]
  );

  const commissionDue = Math.round(totalCashEarned * 0.1);
  const maxThreshold = 15000;
  const fillPercent = Math.min(100, Math.round((commissionDue / maxThreshold) * 100));

  const handleSubmit = () => {
    const ref = receiptRef.trim() || `AMQ-${Math.floor(770000 + Math.random() * 9999)}`;
    onSubmitReceipt({
      workerId: worker.id,
      workerName: worker.name,
      channel,
      reference: ref,
      amount: commissionDue,
    });
    setReceiptRef(ref);
    setSubmitted(true);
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
                المحفظة والعمولات
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {worker.name} • {worker.city}
              </span>
            </div>
          </div>

          <span className="rounded-full bg-light-secondary-container px-2.5 py-1 font-label text-label-sm text-light-on-secondary-container">
            عمولة 10%
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
        {/* Deep Teal Commission Balance Card */}
        <section
          aria-label="رصيد العمولة المستحق"
          className="rounded-lg bg-light-primary-container p-gutter-md text-light-on-primary-container shadow-sm flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm opacity-90">
              العمولة المستحقة للمنصة
            </span>
            <span className="rounded-full bg-light-surface-container-lowest px-2.5 py-0.5 font-label text-label-sm text-light-primary">
              حساب نشط
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-display-lg-mobile tabular-nums">
              {commissionDue.toLocaleString('en-US')} ر.ي
            </p>
            <span className="font-body text-body-md opacity-85 tabular-nums">
              من أصل {totalCashEarned.toLocaleString('en-US')} ر.ي نقداً
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm opacity-85">
                الحد الأقصى قبل التجميد
              </span>
              <span className="font-mono text-mono-sm tabular-nums">
                {commissionDue.toLocaleString('en-US')} / 15,000 ر.ي
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-light-primary overflow-hidden">
              <div
                className="h-full rounded-full bg-light-secondary-container transition-all"
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>
        </section>

        {/* Completed Cash Orders Ledger */}
        <section aria-label="سجل الطلبات المكتملة">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              سجل الطلبات المكتملة نقداً
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              هذا الأسبوع
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {completedOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-sm flex items-center justify-between gap-2"
              >
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface">
                    {order.serviceTitle}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    #{order.id} • استلمت {order.amount.toLocaleString('en-US')} ر.ي
                  </span>
                </div>
                <span className="rounded-full bg-light-secondary-container px-2.5 py-1 font-mono text-mono-sm text-light-on-secondary-container tabular-nums shrink-0">
                  -{order.commission.toLocaleString('en-US')} ر.ي
                </span>
              </article>
            ))}
          </div>
        </section>

        {/* Commission Settlement Form */}
        <section
          aria-label="تسوية العمولة للإدارة"
          className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-3"
        >
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            سداد العمولة وإرسال الإيصال
          </h2>

          <div className="flex flex-col gap-1">
            <label htmlFor="pay-method" className="font-label text-label-lg text-light-on-surface">
              قناة السداد في حضرموت
            </label>
            <select
              id="pay-method"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              <option>شركة العمقي للصرافة — حساب توكلنا</option>
              <option>البنك الأهلي اليمني — المكلا</option>
              <option>تسليم نقدي في مكتب الإدارة</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="receipt-ref" className="font-label text-label-lg text-light-on-surface">
              رقم الحوالة أو الإيصال
            </label>
            <input
              id="receipt-ref"
              type="text"
              value={receiptRef}
              onChange={(e) => setReceiptRef(e.target.value)}
              placeholder="مثال: AMQ-774820"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>

          {submitted && (
            <div className="rounded-DEFAULT bg-success p-3 text-on-success">
              <span className="font-label text-label-lg block">
                تم إرسال إيصال السداد للإدارة ✓
              </span>
              <span className="font-body text-body-md">
                سيتم تحديث رصيدك فور مطابقة الحوالة ({receiptRef}).
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-full bg-light-primary py-2.5 text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container"
          >
            <span className="font-label text-label-lg">
              {submitted
                ? 'تم إرسال الإيصال للمراجعة ✓'
                : `إرسال إيصال سداد ${commissionDue.toLocaleString('en-US')} ر.ي`}
            </span>
          </button>
        </section>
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
            const isActive = item.id === 'wallet';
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
    </div>
  );
}
