import { useState } from 'react';
import { CARPENTRY_IMAGE_URL, PLUMBING_IMAGE_URL } from '../../data/initialData';
import { PortfolioImage } from '../PortfolioImage';

interface WorkerOnboardingProps {
  onBack: () => void;
  onSubmitRegistration: (payload: {
    name: string;
    craftTitle: string;
    experienceYears: number;
    cities: string[];
    photoCount: number;
  }) => string;
}

const CITY_OPTIONS = [
  'المكلا (فوه • الديس)',
  'غيل باوزير',
  'الشحر',
  'سيئون وتريم',
];

export function WorkerOnboarding({
  onBack,
  onSubmitRegistration,
}: WorkerOnboardingProps) {
  const [name, setName] = useState('سالم باوزير');
  const [craftTitle, setCraftTitle] = useState('سباكة وكشف تسربات');
  const [experienceText, setExperienceText] = useState('7 سنوات');
  const [selectedCities, setSelectedCities] = useState<string[]>([
    'المكلا (فوه • الديس)',
  ]);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([
    PLUMBING_IMAGE_URL,
  ]);
  const [agreed, setAgreed] = useState(true);
  const [regId, setRegId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleCity = (city: string) => {
    setSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  };

  const handleAddPhoto = () => {
    if (uploadedPhotos.length >= 6) return;
    setUploadedPhotos((prev) => [
      ...prev,
      prev.length % 2 === 0 ? PLUMBING_IMAGE_URL : CARPENTRY_IMAGE_URL,
    ]);
  };

  const handleSubmit = () => {
    if (!agreed) {
      setErrorMsg('يرجى الموافقة على اتفاقية عمولة المنصة (10%) للمتابعة.');
      return;
    }
    if (!name.trim()) {
      setErrorMsg('يرجى إدخال الاسم الكامل.');
      return;
    }
    setErrorMsg(null);
    const parsedYears = parseInt(experienceText, 10) || 5;
    const id = onSubmitRegistration({
      name: name.trim(),
      craftTitle,
      experienceYears: parsedYears,
      cities: selectedCities.length ? selectedCities : ['المكلا'],
      photoCount: uploadedPhotos.length,
    });
    setRegId(id);
  };

  return (
    <div className="mx-auto w-full min-h-[calc(100vh-56px)] max-w-[430px] overflow-x-hidden bg-light-surface flex flex-col pb-24 border-x border-light-outline-variant/60 shadow-sm">
      {/* Contextual Header */}
      <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              arrow_forward
            </span>
          </button>
          <h1 className="font-headline text-headline-sm text-light-on-surface">
            تسجيل الحرفي والتوثيق
          </h1>
          <span className="rounded-full bg-warning px-2.5 py-1 font-label text-label-sm text-on-warning">
            قيد المراجعة
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
        {/* Admin Approval Notice */}
        <section className="rounded-lg bg-light-primary-container p-gutter-md text-light-on-primary-container shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              verified_user
            </span>
            <h2 className="font-headline text-headline-sm">اعتماد الحساب من الإدارة</h2>
          </div>
          <p className="font-body text-body-md opacity-90">
            لا يظهر ملفك للزبائن في حضرموت إلا بعد مراجعة الإدارة واعتماد نماذج الأعمال والهوية.
          </p>
        </section>

        {/* Basic & Craft Details Form */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            البيانات الأساسية والمهنة
          </h2>

          <div className="flex flex-col gap-1">
            <label htmlFor="worker-name" className="font-label text-label-lg text-light-on-surface">
              الاسم الكامل
            </label>
            <input
              id="worker-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="worker-craft" className="font-label text-label-lg text-light-on-surface">
                المهنة
              </label>
              <select
                id="worker-craft"
                value={craftTitle}
                onChange={(e) => setCraftTitle(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              >
                <option>سباكة وكشف تسربات</option>
                <option>كهرباء وطاقة شمسية</option>
                <option>نجارة وأثاث</option>
                <option>دهان وديكور</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="worker-exp" className="font-label text-label-lg text-light-on-surface">
                سنوات الخبرة
              </label>
              <input
                id="worker-exp"
                type="text"
                value={experienceText}
                onChange={(e) => setExperienceText(e.target.value)}
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              المدن التي تخدمها في حضرموت
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CITY_OPTIONS.map((city) => {
                const isActive = selectedCities.includes(city);
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => toggleCity(city)}
                    className={`rounded-full px-3 py-1 font-label text-label-sm transition-colors ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Portfolio Upload Section */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              نماذج الأعمال المنشورة
            </h2>
            <span className="font-mono text-mono-sm text-light-primary tabular-nums">
              {uploadedPhotos.length} / 6 صور
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {uploadedPhotos.map((imgUrl, index) => (
              <div
                key={`${imgUrl}-${index}`}
                className="relative overflow-hidden rounded-DEFAULT border border-light-outline-variant"
              >
                <PortfolioImage
                  src={imgUrl}
                  alt={`نموذج عمل مرفوع ${index + 1}`}
                  fallbackTitle="نموذج عمل مرفوع"
                  className="h-28 w-full object-cover"
                />
                <span className="absolute bottom-1.5 right-1.5 rounded-full bg-light-surface-container-lowest px-2 py-0.5 font-label text-label-sm text-success shadow-sm">
                  مرفوع ✓
                </span>
              </div>
            ))}

            {uploadedPhotos.length < 6 && (
              <button
                type="button"
                onClick={handleAddPhoto}
                className="flex h-28 flex-col items-center justify-center gap-1 rounded-DEFAULT border border-dashed border-light-primary bg-light-surface-container-low p-2 text-light-primary hover:bg-light-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  add_photo_alternate
                </span>
                <span className="font-label text-label-sm">+ إضافة صورة عمل</span>
              </button>
            )}
          </div>
        </section>

        {/* ID Verification & Commission Agreement */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between rounded-DEFAULT bg-light-surface-container-low p-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-headline-sm text-success" aria-hidden="true">
                badge
              </span>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-light-on-surface">
                  البطاقة الشخصية
                </span>
                <span className="font-label text-label-sm text-success">
                  تم إرفاق الوجهين بنجاح
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-success material-symbols-filled" aria-hidden="true">
              check_circle
            </span>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span className="font-body text-body-md text-light-on-surface-variant">
              أوافق على تسجيل عمولة منصة توكلنا (10%) على حسابي عند إتمام كل طلب نقداً.
            </span>
          </label>

          {errorMsg && (
            <div className="rounded-DEFAULT bg-light-error-container p-3 text-light-on-error-container font-label text-label-sm">
              {errorMsg}
            </div>
          )}

          {regId && (
            <div className="rounded-DEFAULT bg-success p-3 text-on-success">
              <span className="font-label text-label-lg block">
                تم إرسال ملفك للإدارة (#{regId})
              </span>
              <span className="font-body text-body-md">
                ستصلك رسالة تأكيد فور تفعيل حسابك (يمكنك اعتماده الآن من لوحة الإدارة).
              </span>
            </div>
          )}
        </section>
      </main>

      {/* Fixed Bottom CTA */}
      <footer className="fixed bottom-0 right-0 left-0 z-20 mx-auto max-w-[430px] border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full rounded-full bg-light-primary py-3 text-light-on-primary shadow-sm transition-colors duration-state-change hover:bg-light-primary-container"
        >
          <span className="font-label text-label-lg">
            {regId ? 'تم الإرسال للمراجعة ✓' : 'إرسال الملف للمراجعة والاعتماد'}
          </span>
        </button>
      </footer>
    </div>
  );
}
