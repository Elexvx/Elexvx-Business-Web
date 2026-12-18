'use client';
import dynamic from 'next/dynamic';
import { Dialog } from 'radix-ui';
import { useState } from 'react';

import { useI18n } from '../providers/i18n-context';
import { useVisibleNavigationGroups } from '../providers/content-context';
import { resolveOriginHref } from '../routing/content-href';
import { MenuIcon } from './inline-icons';
import { classNames, Logo } from './ui';
import { useNavigationMenus } from './use-navigation-menus';

const DesktopMenuPanel = dynamic(() => import('./desktop-menu-panel').then((module) => module.DesktopMenuPanel), {
  ssr: false,
});
const MobileNavigationDrawer = dynamic(
  () => import('./mobile-navigation-drawer').then((module) => module.MobileNavigationDrawer),
  { ssr: false }
);

export const GlobalNav = ({
  activePath = '/',
  tone = 'light',
  linkOrigin,
}: {
  activePath?: string;
  tone?: 'light' | 'dark';
  linkOrigin?: string;
}) => {
  const { locale, t, href } = useI18n();
  const resolveHref = (value: string) => resolveOriginHref(href(value), linkOrigin);
  const visibleNavigationGroups = useVisibleNavigationGroups();
  const {
    menuOpen,
    setMenuOpen,
    openGroup,
    mobileOpenGroup,
    setMobileOpenGroup,
    panelGroup,
    panelContentVisible,
    navRef,
    mobileMenuButtonRef,
    activateGroup,
    openGroupAndFocusFirstLink,
    scheduleOpen,
    cancelScheduledOpen,
    closeDesktopMenu,
    scheduleClose,
    cancelScheduledClose,
  } = useNavigationMenus(visibleNavigationGroups);

  const [drawerMounted, setDrawerMounted] = useState(false);

  return (
    <Dialog.Root
      open={menuOpen}
      onOpenChange={(open) => {
        if (open) setDrawerMounted(true);
        setMenuOpen(open);
        if (open) {
          setMobileOpenGroup(null);
          closeDesktopMenu();
        }
      }}
    >
      <header
        className={classNames('global-nav', tone === 'dark' && 'global-nav-dark', menuOpen && 'global-nav-menu-open')}
        ref={navRef}
        onMouseEnter={cancelScheduledClose}
        onMouseLeave={scheduleClose}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) closeDesktopMenu();
        }}
      >
        <div className="global-nav-inner">
          <a className="brand-lockup" href={resolveHref('/')} aria-label={t('Elexvx Research 首页')}>
            <Logo inverse={tone === 'dark'} eager />
            <span className="brand-divider" aria-hidden="true" />
            <span className="research-wordmark">Research</span>
          </a>

          <nav className="desktop-nav" aria-label={t('主导航')}>
            {visibleNavigationGroups.map((group) => (
              <a
                className={classNames(
                  'nav-link',
                  group.paths.some((path) => activePath.startsWith(path)) && 'is-active',
                  openGroup === group.id && 'is-open'
                )}
                key={group.id}
                href={resolveHref(group.href)}
                aria-expanded={openGroup === group.id}
                aria-controls={openGroup === group.id ? 'desktop-menu-panel' : undefined}
                onMouseEnter={(event) => scheduleOpen(group.id, event.currentTarget)}
                onMouseLeave={cancelScheduledOpen}
                onFocus={(event) => activateGroup(group.id, event.currentTarget)}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowDown') return;
                  event.preventDefault();
                  openGroupAndFocusFirstLink(group.id, event.currentTarget);
                }}
                onClick={closeDesktopMenu}
              >
                {t(group.label)}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <Dialog.Trigger asChild>
              <button
                className="mobile-menu-button"
                ref={mobileMenuButtonRef}
                type="button"
                aria-label={t(menuOpen ? '关闭导航菜单' : '打开导航菜单')}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
              >
                <MenuIcon />
              </button>
            </Dialog.Trigger>
          </div>
        </div>

        {panelGroup && (
          <DesktopMenuPanel
            panelGroup={panelGroup}
            openGroup={openGroup}
            panelContentVisible={panelContentVisible}
            locale={locale}
            t={t}
            resolveHref={resolveHref}
            onNavigate={closeDesktopMenu}
          />
        )}
      </header>

      {drawerMounted && (
        <MobileNavigationDrawer
          triggerRef={mobileMenuButtonRef}
          tone={tone}
          menuOpen={menuOpen}
          locale={locale}
          t={t}
          visibleNavigationGroups={visibleNavigationGroups}
          mobileOpenGroup={mobileOpenGroup}
          onToggleGroup={(groupId) => setMobileOpenGroup((currentGroup) => (currentGroup === groupId ? null : groupId))}
          resolveHref={resolveHref}
          onClose={() => setMenuOpen(false)}
        />
      )}
    </Dialog.Root>
  );
};
