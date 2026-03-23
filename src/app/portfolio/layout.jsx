'use client';

import { useTheme } from 'next-themes';
import { useEffect } from 'react';

export default function PortfolioLayout({ children }) {
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme('light');
    return () => {
      setTheme('system');
    };
  }, [setTheme]);

  return <>{children}</>;
}
