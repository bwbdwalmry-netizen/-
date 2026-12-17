import { useState } from 'react';

interface PortfolioImageProps {
  src?: string;
  alt: string;
  fallbackTitle?: string;
  iconName?: string;
  className?: string;
}

export function PortfolioImage({
  src,
  alt,
  fallbackTitle = 'نموذج أعمال موثق',
  iconName = 'handyman',
  className = 'h-36 w-full object-cover',
}: PortfolioImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-light-primary-container via-light-primary to-light-primary-container text-light-on-primary-container p-4 text-center ${className}`}
      >
        <span className="material-symbols-outlined text-headline-lg opacity-90" aria-hidden="true">
          {iconName}
        </span>
        <span className="font-label text-label-sm opacity-90 line-clamp-1">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
