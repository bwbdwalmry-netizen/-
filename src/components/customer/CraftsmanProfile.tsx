import { useState } from 'react';
import { Craftsman } from '../../types';
import { PortfolioImage } from '../PortfolioImage';

interface CraftsmanProfileProps {
  craftsman: Craftsman;
  onBack: () => void;
  onShare: (name: string) => void;
  onSubmitOrder: (payload: {
    craftsmanId: string;
    serviceTitle: string;
    notes: string;
    timing: 'فوري' | 'موعد لاحق';
    amount: number;
  }) => string;
  onGoToTracking: (orderId: string) => void;
}

export function CraftsmanProfile({
  craftsman,
  onBack,
  onShare,
  onSubmitOrder,
  onGoToTracking,
}: CraftsmanProfileProps) {
  const [selectedServiceId, setSelectedServiceId] = useState(
    craftsman.services[0]?.id || ''
  );
  const [selectedWorkIndex, setSelectedWorkIndex] = useState(0);
  const [notes, setNotes] = useState('');
  const [timing, setTiming] = useState<'فوري' | 'موعد لاحق'>('فوري');
  const [scheduledDate, setScheduledDate] = useState('غداً 10:00 صباحاً');
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  const selectedService =
    craftsman.services.find((s) => s.id === selectedServiceId) ||
    craftsman.services[0];

  const activeWork =
    craftsman.portfolioWorks[selectedWorkIndex] || craftsman.portfolioWorks[0];

  const handleSend = () => {
    if (createdOrderId) {
      onGoToTracking(createdOrderId);
      return;
    }
    const orderNotes =
      notes.trim() ||
      `طلب خدمة: ${selectedService?.title || craftsman.craftTitle} (${
        timing === 'موعد لاحق' ? scheduledDate : 'فوري الآن'
      })`;
    const newId = onSubmitOrder({
      craftsmanId: craftsman.id,
      serviceTitle: selectedService?.title || craftsman.craftTitle,
      notes: orderNotes,
      timing,
      amount: selectedService?.priceValue ?? craftsman.startingPrice,
    });
    setCreatedOrderId(newId);
  };

  return (
    <div className="mx-auto w-full min-h-[calc(100vh-56px)] max-w-[430px] overflow-x-hidden bg-light-surface flex flex-col pb-24 border-x border-light-outline-variant/60 shadow-sm">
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
          <h1 className="font-headline text-headline-sm text-light-on-surface">
            ملف الحرفي والطلب المباشر
          </h1>
          <button
            type="button"
            onClick={() => onShare(craftsman.name)}
            aria-label="مشاركة الملف"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              share
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
        {/* Craftsman Identity Card */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary">
              <span className="font-label text-label-lg whitespace-nowrap">
                {craftsman.initials}
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {craftsman.name}
                </h2>
                <span
                  className="material-symbols-outlined text-headline-sm text-light-primary material-symbols-filled"
                  aria-hidden="true"
                >
                  verified
                </span>
              </div>
              <span className="font-body text-body-md text-light-on-surface-variant">
                {craftsman.craftTitle} معتمد • {craftsman.city} ({craftsman.district})
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-DEFAULT bg-light-surface-container-low p-2.5 text-center">
              <span className="font-headline text-headline-sm text-light-secondary tabular-nums block">
                {craftsman.rating.toFixed(1)} ★
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {craftsman.reviewCount} تقييماً
              </span>
            </div>
            <div className="rounded-DEFAULT bg-light-surface-container-low p-2.5 text-center">
              <span className="font-headline text-headline-sm text-light-primary tabular-nums block">
                {craftsman.completedCount}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                طلب منجز
              </span>
            </div>
            <div className="rounded-DEFAULT bg-light-secondary-container p-2.5 text-center text-light-on-secondary-container">
              <span className="font-headline text-headline-sm tabular-nums block">
                {craftsman.experienceYears} سنوات
              </span>
              <span className="font-label text-label-sm">خبرة موثقة</span>
            </div>
          </div>
        </section>

        {/* Full Portfolio Gallery */}
        <section aria-label="معرض الأعمال المنشورة">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              معرض الأعمال ({craftsman.portfolioCount} صورة)
            </h3>
            <span className="font-label text-label-sm text-light-primary">
              معتمدة من الإدارة
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="relative overflow-hidden rounded-md border border-light-outline-variant">
              <PortfolioImage
                src={activeWork?.imageUrl || craftsman.featuredImageUrl}
                alt={activeWork?.title || craftsman.craftTitle}
                fallbackTitle={activeWork?.title || craftsman.craftTitle}
                className="h-44 w-full object-cover"
              />
              <div className="bg-light-surface-container-lowest px-3 py-2 flex items-center justify-between border-t border-light-outline-variant">
                <span className="font-body text-body-md text-light-on-surface">
                  {activeWork?.title || craftsman.craftTitle}
                </span>
                <span className="rounded-full bg-light-surface-container-low px-2 py-0.5 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {selectedWorkIndex + 1} / {craftsman.portfolioCount}
                </span>
              </div>
            </div>

            {craftsman.portfolioWorks.length > 1 && (
              <div className="grid grid-cols-2 gap-2">
                {craftsman.portfolioWorks.slice(0, 2).map((work, idx) => (
                  <button
                    key={work.id}
                    type="button"
                    onClick={() => setSelectedWorkIndex(idx)}
                    className={`rounded-DEFAULT border p-2.5 text-right transition-colors ${
                      selectedWorkIndex === idx
                        ? 'border-light-primary bg-light-surface-container-low'
                        : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary/60'
                    }`}
                  >
                    <span className="font-title text-title-md text-light-on-surface block">
                      {work.title}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {work.district}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Select Service & Direct Order Form */}
        <section
          aria-label="إنشاء طلب مباشر"
          className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-3"
        >
          <h3 className="font-headline text-headline-sm text-light-on-surface">
            اختر الخدمة وأرسل طلبك مباشرة
          </h3>

          {/* Selectable Service Chips */}
          <div className="flex flex-col gap-1.5">
            {craftsman.services.map((srv) => {
              const isSelected = srv.id === selectedServiceId;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => setSelectedServiceId(srv.id)}
                  className={`flex items-center justify-between rounded-DEFAULT border px-3 py-2.5 text-right transition-colors ${
                    isSelected
                      ? 'border-light-primary bg-light-surface-container-low'
                      : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary/50'
                  }`}
                >
                  <span className="font-title text-title-md text-light-on-surface">
                    {srv.title}
                  </span>
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      srv.priceValue === null
                        ? 'font-label text-label-sm text-light-secondary'
                        : isSelected
                          ? 'text-light-primary'
                          : 'text-light-on-surface-variant'
                    }`}
                  >
                    {srv.priceLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Description Input */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="order-notes" className="font-label text-label-lg text-light-on-surface">
              وصف الطلب والموقع في حضرموت
            </label>
            <textarea
              id="order-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={`مثال: تسرب تحت مغسلة المطبخ — ${craftsman.city}، ${craftsman.district}...`}
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low p-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>

          {/* Timing Toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTiming('فوري')}
              className={`rounded-full py-2 font-label text-label-sm transition-colors ${
                timing === 'فوري'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'border border-light-outline-variant text-light-on-surface-variant'
              }`}
            >
              فوري الآن
            </button>
            <button
              type="button"
              onClick={() => setTiming('موعد لاحق')}
              className={`rounded-full py-2 font-label text-label-sm transition-colors ${
                timing === 'موعد لاحق'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'border border-light-outline-variant text-light-on-surface-variant'
              }`}
            >
              تحديد موعد لاحق
            </button>
          </div>

          {timing === 'موعد لاحق' && (
            <input
              type="text"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              aria-label="الموعد المقترح"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface"
            />
          )}

          {/* Cash Payment Note */}
          <div className="flex items-center gap-2 rounded-DEFAULT bg-light-secondary-container p-2.5 text-light-on-secondary-container">
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              payments
            </span>
            <span className="font-label text-label-sm">
              الدفع نقداً للحرفي عند إتمام العمل بدون رسوم مسبقة.
            </span>
          </div>

          {/* Confirmation Banner */}
          {createdOrderId && (
            <div className="rounded-DEFAULT bg-success p-3 text-on-success flex flex-col gap-2">
              <div>
                <span className="font-label text-label-lg block">
                  تم إرسال طلبك #{createdOrderId} بنجاح!
                </span>
                <span className="font-body text-body-md">
                  سيصلك إشعار فور تأكيد {craftsman.name}.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onGoToTracking(createdOrderId)}
                className="self-start rounded-full bg-light-surface-container-lowest px-3.5 py-1.5 font-label text-label-sm text-success"
              >
                فتح تتبع الطلب والمحادثة ←
              </button>
            </div>
          )}
        </section>

        {/* Customer Review Preview */}
        {craftsman.reviews.length > 0 && (
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-title text-title-md text-light-on-surface">
                {craftsman.reviews[0].customerName} • {craftsman.reviews[0].cityDistrict}
              </span>
              <span className="font-label text-label-sm text-light-secondary tabular-nums">
                {craftsman.reviews[0].rating.toFixed(1)} ★
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {craftsman.reviews[0].comment}
            </p>
          </section>
        )}
      </main>

      {/* Fixed Bottom CTA Bar */}
      <footer className="fixed bottom-0 right-0 left-0 z-20 mx-auto max-w-[430px] border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3">
        <button
          type="button"
          onClick={handleSend}
          className="w-full rounded-full bg-light-primary py-3 text-light-on-primary shadow-sm transition-colors duration-state-change hover:bg-light-primary-container"
        >
          <span className="font-label text-label-lg">
            {createdOrderId
              ? `متابعة الطلب (#${createdOrderId})`
              : `إرسال الطلب مباشرة إلى ${craftsman.name}`}
          </span>
        </button>
      </footer>
    </div>
  );
}
