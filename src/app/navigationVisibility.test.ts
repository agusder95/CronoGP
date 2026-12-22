import { expect, test } from 'vitest'
import { initialScrollPosition, navigationOnScroll } from './navigationVisibility'

test('accumulates down and up scroll independently in CSS pixels', () => {
  let state = initialScrollPosition()
  for (const y of [10, 19, 24]) state = navigationOnScroll(state, y)
  expect(state.hidden).toBe(false)
  state = navigationOnScroll(state, 25)
  expect(state.hidden).toBe(true)
  state = navigationOnScroll(state, 200)
  state = navigationOnScroll(state, 187)
  expect(state.hidden).toBe(true)
  state = navigationOnScroll(state, 176)
  expect(state.hidden).toBe(false)
})

test('resets accumulation on reversals and shows navigation near the top', () => {
  let state = initialScrollPosition(100)
  for (const y of [120, 115, 130, 125, 139]) state = navigationOnScroll(state, y)
  expect(state.hidden).toBe(false)
  state = navigationOnScroll(state, 149)
  expect(state.hidden).toBe(true)
  expect(navigationOnScroll(state, 24).hidden).toBe(false)
})
