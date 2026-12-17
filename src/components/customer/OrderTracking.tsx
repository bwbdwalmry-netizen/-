import { useState } from 'react';
import { Craftsman, ServiceOrder } from '../../types';

interface OrderTrackingProps {
  order: ServiceOrder;
  craftsman?: Craftsman;
  onBack: () => void;
  onSendMessage: (orderId: string, text: string, sender: 'customer' | 'worker') => void;
  onCompleteOrder: (orderId: string, rating: number) => void;
  onSubmitDispute: (orderId: string, reason: string) => void;
}

const STEP_INDEX: Record<ServiceOrder['status'], number> = {
  pending_acceptance: 0,
  accepted: 1,
  on_the_way: 2,
  in_progress: 3,
  completed: 4,
  disputed: 2,
  cancelled: 0,
};

const STATUS_BANNER: Record<ServiceOrder['status'], { label: string; eta: string; pillClass: string }> = {
  pending_acceptance: {
    label: 'بانتظار قبول الحرفي',
    eta: 'متوقع الرد خلال 5 دقائق',
    pillClass: 'bg-light-secondary-container text-light-on-secondary-container',
  },
  accepted: {
    label: 'تم قبول الطلب',
    eta: 'يستعد الحرفي للتحرك',
    pillClass: 'bg-success text-on-success',
  },
  on_the_way: {
    label: 'في الطريق إليك',
    eta: 'يصل خلال 15 دقيقة',
    pillClass: 'bg-warning text-on-warning',
  },
  in_progress: {
    label: 'بدأ العمل الآن',
    eta: 'جاري التنفيذ في الموقع',
    pillClass: 'bg-warning text-on-warning',
  },
  completed: {
    label: 'تم الإنجاز ✓',
    eta: 'تم تأكيد الدفع نقداً',
    pillClass: 'bg-success text-on-success',
  },
  disputed: {
    label: 'بلاغ مفتوح لدى الإدارة',
    eta: 'قيد المراجعة',
    pillClass: 'bg-light-error-container text-light-on-error-container',
  },
  cancelled: {
    label: 'ملغي',
    eta: 'تم إلغاء الطلب',
    pillClass: 'bg-light-surface-container-high text-light-on-surface-variant',
  },
};

export function OrderTracking({
  order,
  craftsman,
  onBack,
  onSendMessage,
  onCompleteOrder,
  onSubmitDispute,
}: OrderTrackingProps) {
  const [messageText, setMessageText] = useState('');
  const [selectedRating, setSelectedRating] = useState<number>(order.ratingGiven || 5);
  const [showCallModal, setShowCallModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  const currentStep = STEP_INDEX[order.status];
  const banner = STATUS_BANNER[order.status];

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = messageText.trim();
    if (!clean) return;
    onSendMessage(order.id, clean, 'customer');
    setMessageText('');
  };

  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitDispute(
      order.id,
      disputeReason.trim() || 'طلب مراجعة تسعير أو جودة التنفيذ من الإدارة.'
    );
    setDisputeReason('');
    setShowDisputeModal(false);
  };

  const steps = [
    { key: 1, label: 'تم القبول', icon: 'check' },
    { key: 2, label: 'في الطريق', icon: 'directions_car' },
    { key: 3, label: 'بدأ العمل', icon: 'build' },
    { key: 4, label: 'تم الإنجاز', icon: 'task_alt' },
  ];

  return (
    <div className="mx-auto w-full min-h-[calc(100vh-56px)] max-w-[430px] overflow-x-hidden bg-light-surface flex flex-col pb-12 border-x border-light-outline-variant/60 shadow-sm">
      {/* Contextual Detail Header */}
      <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة للرئيسية"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              arrow_forward
            </span>
          </button>
          <div className="flex flex-col items-center">
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              تتبع الطلب والمحادثة
            </h1>
            <span className="font-mono text-mono-sm text-light-primary tabular-nums">
              #{order.id}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowDisputeModal(true)}
            aria-label="إبلاغ الإدارة"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-error hover:bg-light-error-container/40 transition-colors"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              support_agent
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
        {/* Live Status Stepper Card */}
        <section
          aria-label="حالة الطلب الحالية"
          className="rounded-lg bg-light-primary-container p-gutter-md text-light-on-primary-container shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <span className={`rounded-full px-3 py-0.5 font-label text-label-sm ${banner.pillClass}`}>
              {banner.label}
            </span>
            <span className="font-label text-label-sm opacity-90 tabular-nums">
              {banner.eta}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 text-center">
            {steps.map((st) => {
              const isDone = currentStep > st.key || (order.status === 'completed' && st.key === 4);
              const isCurrent = currentStep === st.key && order.status !== 'completed';
              return (
                <div
                  key={st.key}
                  className={`flex flex-col items-center gap-1 ${
                    !isDone && !isCurrent ? 'opacity-60' : ''
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${
                      isDone
                        ? 'bg-success text-on-success'
                        : isCurrent
                          ? 'bg-warning text-on-warning'
                          : 'bg-light-primary text-light-on-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      {st.icon}
                    </span>
                  </span>
                  <span className="font-label text-label-sm">{st.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Assigned Craftsman & Order Info */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
                <span className="font-label text-label-lg whitespace-nowrap">
                  {craftsman?.initials || 'ع ش'}
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {order.craftsmanName}
                  </h2>
                  <span
                    className="material-symbols-outlined text-label-lg text-light-primary material-symbols-filled"
                    aria-hidden="true"
                  >
                    verified
                  </span>
                </div>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  {order.craftTitle} • {order.city} ({order.district})
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCallModal(true)}
              aria-label="اتصال بالحرفي"
              className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low px-3 py-1.5 text-light-primary border border-light-outline-variant hover:bg-light-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                call
              </span>
              <span className="font-label text-label-sm">اتصال</span>
            </button>
          </div>

          <div className="border-t border-light-outline-variant pt-2.5 flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                الخدمة المطلوبة
              </span>
              <span className="font-body text-body-md text-light-on-surface">
                {order.serviceTitle}
              </span>
            </div>
            <div className="flex flex-col text-left shrink-0">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                التكلفة (نقداً)
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {order.amount.toLocaleString('en-US')} ر.ي
              </span>
            </div>
          </div>
        </section>

        {/* Direct Chat Section */}
        <section
          aria-label="المحادثة المباشرة"
          className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-3"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              المحادثة المباشرة
            </h2>
            <span className="font-label text-label-sm text-success">متصل الآن</span>
          </div>

          <div className="flex flex-col gap-2.5 max-h-64 overflow-y-auto">
            {order.messages.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant text-center py-4">
                ابدأ المحادثة مع {order.craftsmanName} لتحديد تفاصيل الموقع والوصول.
              </p>
            ) : (
              order.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`max-w-[85%] rounded-md px-3 py-2 ${
                    msg.sender === 'customer'
                      ? 'self-end bg-light-primary text-light-on-primary'
                      : 'self-start bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  <p className="font-body text-body-md">{msg.text}</p>
                  <span
                    className={`font-mono text-mono-sm tabular-nums block mt-1 ${
                      msg.sender === 'customer'
                        ? 'opacity-80'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {msg.time}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Chat Input */}
          <form onSubmit={handleChatSubmit} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder={`اكتب رسالتك لـ ${order.craftsmanName}...`}
              aria-label="اكتب رسالة"
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
            <button
              type="submit"
              aria-label="إرسال"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                send
              </span>
            </button>
          </form>
        </section>

        {/* Rating & Completion Card */}
        <section
          aria-label="تأكيد الإنجاز والتقييم"
          className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">
              تقييم الحرفي بعد الإتمام
            </h2>
            <div className="flex items-center gap-0.5 text-light-secondary">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedRating(star)}
                  aria-label={`نجمة ${star}`}
                  className="p-0.5"
                >
                  <span
                    className={`material-symbols-outlined ${
                      star <= selectedRating
                        ? 'material-symbols-filled text-light-secondary'
                        : 'text-light-outline-variant'
                    }`}
                  >
                    star
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={order.status === 'completed'}
            onClick={() => onCompleteOrder(order.id, selectedRating)}
            className={`w-full rounded-full py-2.5 text-on-success transition-colors ${
              order.status === 'completed'
                ? 'bg-success/80 cursor-default'
                : 'bg-success hover:bg-success/90'
            }`}
          >
            <span className="font-label text-label-lg">
              {order.status === 'completed'
                ? 'تم تأكيد الإتمام وإرسال التقييم ✓'
                : 'تأكيد الدفع نقداً وإتمام الطلب'}
            </span>
          </button>
        </section>
      </main>

      {/* Call Modal */}
      {showCallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[360px] rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-lg text-center flex flex-col gap-3">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined" aria-hidden="true">
                call
              </span>
            </span>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              الاتصال بالحرفي {order.craftsmanName}
            </h2>
            <p className="font-mono text-headline-md text-light-primary tabular-nums" dir="ltr">
              +967 {craftsman?.phone || '771 420 815'}
            </p>
            <div className="flex items-center gap-2">
              <a
                href={`tel:+967${(craftsman?.phone || '771420815').replace(/\s+/g, '')}`}
                className="flex-1 rounded-full bg-success py-2 font-label text-label-lg text-on-success"
              >
                اتصال هاتفي
              </a>
              <button
                type="button"
                onClick={() => setShowCallModal(false)}
                className="rounded-full border border-light-outline-variant px-4 py-2 font-label text-label-lg text-light-on-surface"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report / Dispute Modal */}
      {showDisputeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleDisputeSubmit}
            className="w-full max-w-[360px] rounded-lg bg-light-surface-container-lowest p-gutter-md shadow-lg flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                إبلاغ الإدارة عن الطلب #{order.id}
              </h2>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setShowDisputeModal(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <textarea
              rows={3}
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder="اشرح سبب البلاغ أو الخلاف لإدارة توكلنا حضرموت..."
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low p-2.5 font-body text-body-md text-light-on-surface"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-light-error py-2.5 font-label text-label-lg text-light-on-error"
            >
              إرسال البلاغ للإدارة
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
