import { expect, test, vi } from 'vitest'
import { reloadOnWorkerReplacement } from './pwaRegistration'

function createWorkerSlot(controller: ServiceWorker | null) {
  return Object.assign(new EventTarget(), { controller })
}

test('keeps the first installation open and reloads only once when it gets replaced', () => {
  const first = {} as ServiceWorker
  const second = {} as ServiceWorker
  const workers = createWorkerSlot(null)
  const reload = vi.fn()
  reloadOnWorkerReplacement(workers, reload)

  workers.controller = first
  workers.dispatchEvent(new Event('controllerchange'))
  expect(reload).not.toHaveBeenCalled()

  workers.controller = second
  workers.dispatchEvent(new Event('controllerchange'))
  workers.dispatchEvent(new Event('controllerchange'))
  expect(reload).toHaveBeenCalledTimes(1)
})

test('reloads a window that already had a controller when another window applies the update', () => {
  const workers = createWorkerSlot({} as ServiceWorker)
  const reload = vi.fn()
  reloadOnWorkerReplacement(workers, reload)
  workers.dispatchEvent(new Event('controllerchange'))
  expect(reload).not.toHaveBeenCalled()

  workers.controller = {} as ServiceWorker
  workers.dispatchEvent(new Event('controllerchange'))
  expect(reload).toHaveBeenCalledTimes(1)
})
