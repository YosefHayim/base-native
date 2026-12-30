import copy from '@/copy/thank-you.json'

import { drawStillWall } from './switch-wall'
import { composeWall } from './wall-words'

interface Keepsake {
  name: string
  date: string
}

// Drawn in the browser and saved from it. Nothing is sent anywhere.
export async function savePicture({ name, date }: Keepsake) {
  const canvas = document.createElement('canvas')

  canvas.width = 1200
  canvas.height = 630

  const pen = canvas.getContext('2d')

  if (pen == null) {
    return
  }

  await document.fonts.ready

  const lamp = pen.createRadialGradient(600, -60, 0, 600, -60, 720)

  lamp.addColorStop(0, '#1d379f')
  lamp.addColorStop(1, '#07080d')
  pen.fillStyle = lamp
  pen.fillRect(0, 0, canvas.width, canvas.height)

  const wall = composeWall({ name, columns: 58, rows: 23 })

  drawStillWall(pen, wall, { left: 20, top: 40, width: 1160, height: 480 })

  const family = getComputedStyle(document.body).getPropertyValue('--site-font')

  pen.fillStyle = '#ffffff'
  pen.font = `600 30px ${family}, sans-serif`
  pen.fillText(copy.card.brand, 56, 580)
  pen.textAlign = 'right'
  pen.fillStyle = '#c3c9e8'
  pen.font = `400 22px ${family}, sans-serif`
  pen.fillText(`${copy.card.label}, ${date}`, 1144, 578)

  canvas.toBlob(function download(picture) {
    if (picture == null) {
      return
    }

    const link = document.createElement('a')

    link.href = URL.createObjectURL(picture)
    link.download = 'touchmade-thank-you.png'
    link.click()
    URL.revokeObjectURL(link.href)
  })
}
