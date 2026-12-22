interface ScrollPosition {
  y: number
  distance: number
  hidden: boolean
}

const threshold = 24

export function initialScrollPosition(y = 0): ScrollPosition {
  return { y: Math.max(y, 0), distance: 0, hidden: false }
}

export function navigationOnScroll(previous: ScrollPosition, scrollY: number): ScrollPosition {
  const y = Math.max(scrollY, 0)
  const change = y - previous.y
  if (change === 0) return previous

  const distance = Math.sign(previous.distance) === Math.sign(change) ? previous.distance + change : change
  if (y <= threshold) return { y, distance, hidden: false }
  if (Math.abs(distance) >= threshold) return { y, distance: 0, hidden: distance > 0 }
  return { y, distance, hidden: previous.hidden }
}
