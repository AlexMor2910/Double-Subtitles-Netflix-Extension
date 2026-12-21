type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>

export function localBox(rect: Box, frame: DOMRect, width: number, height: number) {
  const x = width / frame.width
  const y = height / frame.height
  return { left: (rect.left-frame.left)*x, right: (rect.right-frame.left)*x,
    top: (rect.top-frame.top)*y, bottom: (rect.bottom-frame.top)*y }
}

export function placement(bounds: Box, group: Box, word: Box) {
  const left = bounds.left + 6
  const right = bounds.right - 6
  const top = bounds.top + 6
  const bottom = bounds.bottom - 6
  const width = Math.min(350, right-left)
  if (width <= 0 || bottom <= top || word.right <= bounds.left || word.left >= bounds.right ||
    word.top >= bounds.bottom || word.bottom <= bounds.top || word.right <= word.left || word.bottom <= word.top) return
  const center = (word.left + word.right)/2
  const x = Math.max(left, Math.min(center-width/2, right-width))
  let upper = group.top - 10
  let lower = group.bottom + 10
  // Reserve space for transport controls unless the player is too short.
  const floor = bottom - Math.min(48, (bottom-top)*0.13)
  if (Math.max(upper-top, floor-lower) < 112) {
    upper = word.top - 8
    lower = word.bottom + 8
  }
  const above = upper-top >= 180 || upper-top >= floor-lower
  const space = above ? upper-top : floor-lower
  const compact = space < 94
  const height = Math.min(390, bottom-top, compact ? 132 : space)
  const y = Math.max(top, Math.min(bottom-height, above ? upper-height : lower))
  const pointer = center-x
  return { x, y: above ? y+height : y, width, height, above,
    pointer: !compact && pointer > 16 && pointer < width-16 ? pointer : undefined }
}
