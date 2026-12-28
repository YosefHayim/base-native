import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'

import { narrowestWindowWithTopLinks } from '../window-widths'
import {
  FILLED_PART,
  HEIGHT_AROUND_ROOM,
  LEAST_TIMES_FREE,
  LEAST_TIMES_ON_PHONE,
  LOWEST_ROOM,
  MOST_TIMES_FREE,
  phoneRoom,
  SMALLEST_HELPFUL_TIMES,
} from './stage-sizes'
import { useWasBuiltAhead } from './use-was-built-ahead'

// Fits the component or the phone into the real window before anybody sees the
// page. It counts like FittedPiece and Phones, which take over as soon as they
// have measured. Their parts then lose the names that these rules are for.
const fitBeforeFirstDrawing = `
{
  const rules = []
  const phones = document.querySelector('[data-testid=waiting-phones]')
  const piece = document.querySelector('[data-testid=waiting-piece]')

  function fitPiece(room, mostTimes, leastTimes) {
    const widthTimes = Math.max(1, room.width / piece.offsetWidth)
    const heightTimes = room.height / piece.offsetHeight
    let times = 1

    if (heightTimes > ${SMALLEST_HELPFUL_TIMES}) {
      const fittingTimes = Math.min(widthTimes, heightTimes, mostTimes)
      times = Math.max(leastTimes, fittingTimes)
    }

    const emptyEdge = Math.max(0, (piece.offsetHeight * (1 - times)) / 2)

    rules.push('[data-testid=waiting-piece]{transform:scale(' + times + ')!important;margin-block:' + -emptyEdge + 'px!important}')
  }

  if (phones != null) {
    const room = document.querySelector('#stage-room-of-device')
    const phone = phones.querySelector('[data-testid=device]')
    const roomForPhone = room.offsetHeight - ${phoneRoom.heightAroundPhones}
    const widthByHeight = (roomForPhone / ${PHONE_HEIGHT}) * ${PHONE_WIDTH}
    const phoneWidth = Math.min(room.offsetWidth, widthByHeight)
    const evenWidth = Math.floor(phoneWidth / 2) * 2

    rules.push('[data-testid=waiting-phones]{scale:' + evenWidth / phone.offsetWidth + ';transform-origin:top}')

    if (piece != null) {
      const slot = { width: phones.offsetWidth, height: phone.offsetHeight }

      fitPiece(slot, 1, ${LEAST_TIMES_ON_PHONE})
    }
  }

  if (phones == null && piece != null) {
    const seenHeight = Math.max(${LOWEST_ROOM}, window.innerHeight - ${HEIGHT_AROUND_ROOM})
    const room = {
      width: document.querySelector('#stage-room').offsetWidth,
      height: seenHeight * ${FILLED_PART},
    }

    if (window.innerWidth < ${narrowestWindowWithTopLinks}) {
      fitPiece(room, 1, 1)
    } else {
      fitPiece(room, ${MOST_TIMES_FREE}, ${LEAST_TIMES_FREE})
    }
  }

  const sheet = document.createElement('style')
  sheet.textContent = rules.join('')
  document.head.append(sheet)
}
`

export function EarlyFit() {
  if (useWasBuiltAhead()) {
    return <script>{fitBeforeFirstDrawing}</script>
  }

  return null
}
