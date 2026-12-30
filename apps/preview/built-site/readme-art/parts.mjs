// Drawings of the components as they look in an app. A shape with the class
// "brand" takes the brand color of the picture.

export function drawButton({ lettering, x, y, width, height, label }) {
  const middle = x + width / 2
  const wave = `M${x - 120} ${y + height - 18}q30 -12 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0V${y + height}H${x - 120}Z`
  const words = lettering.write(label, {
    x: middle,
    y: y + height / 2 + 7,
    size: 20,
    weight: 'bold',
    fill: 'fill="#fff"',
    align: 'middle',
  })
  const clip = `button-${width}-${x}`

  return `<clipPath id="${clip}"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="14"/></clipPath><rect class="brand" x="${x}" y="${y}" width="${width}" height="${height}" rx="14"/><g clip-path="url(#${clip})"><g class="surge"><path class="waves" d="${wave}" fill="#fff" opacity=".2"/></g></g>${words}`
}

export function drawSwitch({ x, y, theme, isOn, thumbClass = '' }) {
  let trackFill = `fill="${theme.track}"`
  let thumbX = x + 14

  if (isOn) {
    trackFill = 'class="brand"'
    thumbX = x + 34
  }

  return `<rect ${trackFill} x="${x}" y="${y}" width="48" height="28" rx="14"/><circle class="${thumbClass}" cx="${thumbX}" cy="${y + 14}" r="11" fill="#fff" stroke="#000" stroke-opacity=".12"/>`
}

export function drawCard({ x, y, width, height, theme, radius = 18 }) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${theme.card}" stroke="${theme.edge}"/>`
}

export function drawMarkArrow({ x, y }) {
  return `<path d="M${x - 9} ${y}h18m-7 -7l7 7l-7 7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
}
