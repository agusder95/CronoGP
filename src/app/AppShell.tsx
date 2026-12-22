import { useLayoutEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { usePreferences } from '../features/settings'
import { initialScrollPosition, navigationOnScroll } from './navigationVisibility'
import { PwaStatus } from './PwaStatus'
import { navigationRoutes, routeInfo } from './routes'

export function AppShell() {
  const { pathname } = useLocation()
  const { t, effective } = usePreferences()
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  const [hidden, setHidden] = useState(false)
  const route = routeInfo(pathname)

  useLayoutEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      window.scrollTo({ top: 0, behavior: 'auto' })
      main.current?.focus({ preventScroll: true })
    }

    let position = initialScrollPosition(window.scrollY)
    setHidden(false)
    function onScroll() {
      position = navigationOnScroll(position, window.scrollY)
      setHidden(position.hidden)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  const title = t(route.title)
  useLayoutEffect(() => {
    document.title = `${title} · CronoGP`
  }, [title])

  return (
    <div className="app-shell" lang={effective.locale}>
      <a className="skip-link" href="#main-content">{t('skipToContent')}</a>
      <header className="site-header" data-hidden={hidden}>
        <div className="shell-header-inner">
          <Link to="/races" className="brand">
            <span className="brand-mark" aria-hidden="true" />
            CronoGP
          </Link>
          <nav className="primary-nav" aria-label={t('navigation')}>
            {navigationRoutes.map(({ to, label }) => {
              const active = route.section === to
              return (
                <Link key={to} to={to} aria-current={active ? (route.title === label ? 'page' : 'location') : undefined}>
                  {t(label)}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>
      <main id="main-content" ref={main} tabIndex={-1} className="shell-main">
        <PwaStatus />
        <Outlet />
      </main>
    </div>
  )
}
