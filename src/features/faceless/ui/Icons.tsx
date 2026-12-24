import type { ReactNode } from 'react';

const icon = (children: ReactNode) =>
  function Icon() {
    return (
      <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
        {children}
      </svg>
    );
  };

export const CloseIcon = icon(<path d="M6 6L18 18M18 6L6 18" />);
export const CheckIcon = icon(<path d="M5 13L10 18L19 7" />);
export const ArrowIcon = icon(<path d="M5 12H18M12 6L18 12L12 18" />);
export const ShareIcon = icon(<path d="M12 15V4M7 8L12 3.5L17 8M5 13V20H19V13" />);
export const SoundOnIcon = icon(<path d="M4 10V14H8L12 18V6L8 10ZM16 9C17.3 10.6 17.3 13.4 16 15M18.5 6.5C21.4 9.6 21.4 14.4 18.5 17.5" />);
export const SoundOffIcon = icon(<path d="M4 10V14H8L12 18V6L8 10ZM16 10L21 15M21 10L16 15" />);
