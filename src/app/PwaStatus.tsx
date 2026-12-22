import { useState, useSyncExternalStore } from 'react'
import { usePreferences } from '../features/settings'
import { applyPwaUpdate, initialPwaState, readPwaState, subscribeToPwa } from './pwaRegistration'
import './pwa.css'

function subscribeToConnection(listener: () => void) {
  window.addEventListener('offline', listener)
  window.addEventListener('online', listener)
  return () => {
    window.removeEventListener('offline', listener)
    window.removeEventListener('online', listener)
  }
}

export function PwaStatus() {
  const { t } = usePreferences()
  const update = useSyncExternalStore(subscribeToPwa, readPwaState, initialPwaState)
  const offline = useSyncExternalStore(subscribeToConnection, () => !navigator.onLine, () => false)
  const [deferred, setDeferred] = useState(false)
  return (
    <>
      {offline && <p className="pwa-offline" role="status">{t('pwaOffline')}</p>}
      {update !== 'idle' && (
        <aside className="pwa-update" aria-label={t('pwaUpdateAvailable')}>
          {deferred && update === 'ready' ? (
            <button type="button" onClick={() => setDeferred(false)}>{t('pwaUpdateAvailable')}</button>
          ) : (
            <>
              <p role="status">{t(update === 'applying' ? 'pwaUpdating'
                : update === 'failed' ? 'pwaUpdateFailed' : 'pwaUpdateAvailable')}</p>
              <p>{t('pwaUpdateEffect')}</p>
              <div className="pwa-update-actions">
                <button type="button" onClick={applyPwaUpdate} disabled={update === 'applying' || offline}>
                  {t('pwaUpdate')}
                </button>
                <button type="button" onClick={() => setDeferred(true)} disabled={update !== 'ready'}>
                  {t('pwaUpdateLater')}
                </button>
              </div>
            </>
          )}
        </aside>
      )}
    </>
  )
}
