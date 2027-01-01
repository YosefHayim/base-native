import { design } from 'touchmade/design'
import { readStageColor } from '@/docs/theme/docs-colors'
import { narrowestWindowWithTopLinks } from '@/docs/window/window-widths'
import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'
import { PHONE_CHOICE_KEY } from './phone-choice'
import { phoneGaps } from './phone-places'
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
function writeScript(heightAroundPhones: number) {
  const { between } = phoneGaps

  return `
{
  const heightAroundPhones = ${heightAroundPhones}
  const sheet = document.createElement('style')
  let rules = []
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

    rules.push('[data-testid=waiting-piece]{visibility:inherit!important;transform:scale(' + times + ')!important;margin-block:' + -emptyEdge + 'px!important}')
  }

  document.head.append(sheet)

  if (phones != null) {
    fitPhones()

    // The words beside the phones can take a line more or less once their
    // letters have loaded.
    const words = document.querySelector('#stage-heading-beside')
    const wordsObserver = new ResizeObserver(fitPhonesAgain)
    wordsObserver.observe(words)
  }

  function fitPhonesAgain(_changes, wordsObserver) {
    const isWaiting = phones.matches('[data-testid=waiting-phones]')

    // The real phones have taken over, or the visitor went to another page.
    if (isWaiting == false || phones.isConnected == false) {
      wordsObserver.disconnect()

      return
    }

    rules = []
    sheet.textContent = ''
    fitPhones()
    sheet.textContent = rules.join('')
  }

  function fitPhones() {
    const room = document.querySelector('#stage-room-of-device')
    const roomWidth = room.offsetWidth
    const roomHeight = room.offsetHeight - heightAroundPhones
    const roomTop = document.querySelector('#stage-middle').getBoundingClientRect().top
    const heading = document.querySelector('#stage-heading-beside').getBoundingClientRect()
    const wordsHeight = Math.max(0, heading.bottom - roomTop - ${phoneRoom.phonesTop})

    const phone = phones.querySelector('[data-testid=device]')
    const drawnWidth = phone.offsetWidth
    const widthBeside = (roomWidth - ${between}) / 2
    const fitsTwo = widthBeside >= ${phoneGaps.narrowestBeside}
    const names = ['iphone', 'android', 'both']

    let choice = fitsTwo ? 'both' : 'iphone'

    try {
      const savedChoice = localStorage.getItem('${PHONE_CHOICE_KEY}')

      if (names.includes(savedChoice)) {
        choice = savedChoice
      }
    } catch {}

    let phoneWidth = Math.min(roomWidth, readPhoneWidth(roomHeight))
    let iphoneMiddle = 0
    let androidMiddle = 0
    let slotWidth = roomWidth
    let rowWidth = roomWidth

    if (choice == 'both' && fitsTwo) {
      phoneWidth = readWidthOfTwo()
    }

    if (choice == 'both' && fitsTwo == false) {
      phoneWidth = Math.min(roomWidth * ${phoneGaps.slidingPart}, phoneWidth)
    }

    phoneWidth = Math.floor(phoneWidth / 2) * 2

    if (choice == 'both' && fitsTwo) {
      iphoneMiddle = -(phoneWidth + ${between}) / 2
      androidMiddle = -iphoneMiddle
    }

    if (choice == 'both' && fitsTwo == false) {
      androidMiddle = phoneWidth + ${phoneGaps.whenSliding}
      rowWidth = roomWidth + androidMiddle
    }

    if (choice == 'both') {
      slotWidth = androidMiddle - iphoneMiddle - ${phoneRoom.betweenSlots}
    }

    const times = phoneWidth / drawnWidth
    const row = '[data-testid=waiting-phones]'

    // Everything around the phones already has its size. The browser counts a
    // box that changes later as a jump, also when nobody can see its edge.
    rules.push('#stage-object:has(' + row + '){visibility:inherit!important}')
    rules.push(':has(>' + row + '){width:' + roomWidth + 'px!important;height:' + room.offsetHeight + 'px!important}')
    rules.push(row + '{width:' + roomWidth + 'px!important;height:' + (roomHeight + ${phoneRoom.seenShadowHeight}) + 'px!important}')
    rules.push(row + '>*{width:' + rowWidth + 'px!important;height:' + roomHeight + 'px!important}')

    // The phones stand at the lower end of their row, each in its slot. Zoom
    // gives them their real size, so nothing moves when the app takes over and
    // draws them itself. Zoom also multiplies the width and the place written
    // here, so both are divided by it first.
    const roomMiddle = Math.round(roomWidth / 2)
    const slotStart = roomMiddle - slotWidth / 2
    const slot = row + ' [data-testid=stage-phone]'

    rules.push(slot + '{width:' + slotWidth / times + 'px!important;transform:none!important;zoom:' + times + '}')
    rules.push(slot + ':first-child{translate:' + (slotStart + iphoneMiddle) / times + 'px}')
    rules.push(slot + ':last-child{translate:' + (slotStart + androidMiddle) / times + 'px}')

    if (choice == 'iphone') {
      rules.push(row + ' [data-testid=stage-phone]:last-child{display:none}')
    }

    if (choice == 'android') {
      rules.push(row + ' [data-testid=stage-phone]:first-child{display:none}')
    }

    if (choice != 'both') {
      const button = '#stage-phone-switch:has(+' + row + ') [role=radio]'
      const chosenButton = button + ':nth-child(' + (names.indexOf(choice) + 1) + ')'

      rules.push(button + '{background:none!important;box-shadow:none!important}')
      rules.push(button + '>div{color:${design.mutedForeground}!important}')
      rules.push(chosenButton + '{background:${readStageColor('thumb')}!important;box-shadow:0 1px 2px ${readStageColor('thumbShade')}!important}')
      rules.push(chosenButton + '>div{color:${design.foreground}!important}')
    }

    if (piece != null) {
      // A switch above the phone keeps its size in the real drawing.
      const switchHeight = piece.offsetHeight - phone.offsetHeight
      const phoneHeight = phone.offsetHeight * times
      const phonePart = phoneHeight / (phoneHeight + switchHeight)

      fitPiece({ width: slotWidth / times, height: piece.offsetHeight * phonePart }, 1, ${LEAST_TIMES_ON_PHONE})
    }

    function readPhoneWidth(phoneHeight) {
      return (phoneHeight / ${PHONE_HEIGHT}) * ${PHONE_WIDTH}
    }

    function readWidthOfTwo() {
      if (wordsHeight == 0) {
        return Math.min(widthBeside, readPhoneWidth(roomHeight))
      }

      const widthBetweenWords = (roomWidth - ${phoneGaps.wordsWidth * 2 + between}) / 2
      const heightBelowWords = roomHeight - wordsHeight - ${phoneGaps.belowWords}

      return Math.max(
        Math.min(widthBetweenWords, readPhoneWidth(roomHeight)),
        Math.min(widthBeside, readPhoneWidth(heightBelowWords)),
      )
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

  sheet.textContent = rules.join('')
}
`
}

interface EarlyFitProps {
  // A line below the phones that says what to try.
  hasHint: boolean
}

export function EarlyFit({ hasHint }: EarlyFitProps) {
  if (useWasBuiltAhead() == false) {
    return null
  }

  let heightAroundPhones = phoneRoom.phonesTop + phoneRoom.shadowHeight

  if (hasHint) {
    heightAroundPhones = phoneRoom.heightAroundPhones
  }

  return <script>{writeScript(heightAroundPhones)}</script>
}
