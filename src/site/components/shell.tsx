'use client';

import { type ReactNode } from 'react';

import { CookieConsent } from './cookie-consent';

import { classNames } from './ui';
import { GlobalNav } from './navigation';
import { Footer } from './footer';
import { useI18n } from '../providers/i18n-context';

export const SiteShell = ({
  children,
  activePath = '/',
  navTone = 'dark',
  className,
  linkOrigin,
}: {
  children: ReactNode;
  activePath?: string;
  navTone?: 'light' | 'dark';
  className?: string;
  /** Prefix internal navigation with the canonical site when rendered on a service host. */
  linkOrigin?: string;
}) => {
  const { locale } = useI18n();
  return (
    <div className={classNames('site-shell', 'site-shell-openai', className)}>
      <a className="skip-link" href="#main-content">
        {locale === 'en' ? 'Skip to main content' : '跳至正文'}
      </a>
      <GlobalNav activePath={activePath} tone={navTone} linkOrigin={linkOrigin} />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer linkOrigin={linkOrigin} />
      <CookieConsent />
    </div>
  );
};
