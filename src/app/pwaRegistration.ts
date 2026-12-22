type UpdateState = 'idle' | 'ready' | 'applying' | 'failed'

let state: UpdateState = 'idle'
let registration: ServiceWorkerRegistration | undefined
let started = false
let activationTimer: number | undefined
const listeners = new Set<() => void>()

function publish(next: UpdateState) {
  if (state === next) return
  state = next
  for (const listener of listeners) listener()
}

export function subscribeToPwa(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export const readPwaState = () => state
export const initialPwaState = (): UpdateState => 'idle'

export function reloadOnWorkerReplacement(
  workers: Pick<ServiceWorkerContainer, 'controller' | 'addEventListener'>,
  reload: () => void,
) {
  let controller = workers.controller
  let reloading = false
  workers.addEventListener('controllerchange', () => {
    const next = workers.controller
    if (!next || next === controller || reloading) return
    if (controller) {
      reloading = true
      reload()
    }
    controller = next
  })
}

export function startPwa() {
  if (!import.meta.env.PROD || started || !('serviceWorker' in navigator)) return
  started = true

  const workers = navigator.serviceWorker
  reloadOnWorkerReplacement(workers, () => {
    window.clearTimeout(activationTimer)
    window.location.reload()
  })

  void workers.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then((current) => {
    registration = current
    function offerWaitingUpdate() {
      if (!current.waiting || !current.active) return false
      if (state === 'idle') publish('ready')
      return true
    }

    function watchInstall() {
      const worker = current.installing
      if (!worker) return
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && current.active && state !== 'applying') publish('ready')
      })
    }

    current.addEventListener('updatefound', watchInstall)
    watchInstall()
    offerWaitingUpdate()

    let lastCheck = 0
    function check() {
      const now = Date.now()
      if (offerWaitingUpdate() || !navigator.onLine || current.installing || now - lastCheck < 60_000) return
      lastCheck = now
      void current.update().then(offerWaitingUpdate, () => {})
    }
    window.addEventListener('focus', check)
    window.addEventListener('online', check)
  }).catch(() => {
    // The regular SPA remains available when the browser prevents registration.
  })
}

export function applyPwaUpdate() {
  if (state === 'applying') return
  const waiting = registration?.waiting
  if (!waiting) {
    publish('failed')
    return
  }
  publish('applying')
  try {
    waiting.postMessage({ type: 'SKIP_WAITING' })
    activationTimer = window.setTimeout(() => publish('failed'), 10_000)
  } catch {
    publish('failed')
  }
}
