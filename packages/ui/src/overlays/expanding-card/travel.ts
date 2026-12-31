export interface Frame {
  x: number
  y: number
  width: number
  height: number
}

export interface StageSize {
  width: number
  height: number
}

// Where the card stands on the screen, and where its parts stand on the card.
export interface CardParts {
  card: Frame
  picture: Frame
  title: Frame
  description: Frame
}

export interface TravelOptions {
  parts: CardParts
  stage: StageSize
  padding: number
  isRightToLeft: boolean
}

interface FrameTravel {
  from: Frame
  to: Frame
}

interface WordTravel extends FrameTravel {
  growth: number
  passesPicture: boolean
}

export interface Travel {
  card: FrameTravel
  picture: FrameTravel
  title: WordTravel
  description: WordTravel
  bodyTop: number
  fillsScreen: boolean
}

interface WordTravelOptions {
  from: Frame
  picture: Frame
  openTop: number
  mostGrowth: number
  pageWidth: number
  padding: number
  isRightToLeft: boolean
}

interface PullRelease {
  distance: number
  speed: number
}

export function describeTravel({
  parts,
  stage,
  padding,
  isRightToLeft,
}: TravelOptions): Travel {
  const openCard = pickOpenCard(stage)
  const openPicture = pickOpenPicture(openCard)
  const shared = {
    picture: parts.picture,
    pageWidth: openCard.width,
    padding,
    isRightToLeft,
  }

  const title = describeWordTravel({
    ...shared,
    from: parts.title,
    openTop: openPicture.height + padding,
    mostGrowth: MOST_TITLE_GROWTH,
  })
  const titleBottom = title.to.y + title.to.height

  const description = describeWordTravel({
    ...shared,
    from: parts.description,
    openTop: titleBottom + TITLE_GAP,
    mostGrowth: MOST_DESCRIPTION_GROWTH,
  })

  return {
    card: { from: parts.card, to: openCard },
    picture: { from: parts.picture, to: openPicture },
    title,
    description,
    bodyTop: description.to.y + description.to.height + padding,
    fillsScreen: openCard.width == stage.width,
  }
}

// On a phone the card becomes the whole screen. On a wide window lines of that
// length are hard to read, so there it becomes a page in the middle.
export function pickOpenCard(stage: StageSize): Frame {
  if (stage.width < PAGE_WIDTH + PAGE_MARGIN * 2) {
    return { x: 0, y: 0, width: stage.width, height: stage.height }
  }

  return {
    x: (stage.width - PAGE_WIDTH) / 2,
    y: PAGE_MARGIN,
    width: PAGE_WIDTH,
    height: stage.height - PAGE_MARGIN * 2,
  }
}

// Half of the page at most, so the words under the picture are always in sight.
function pickOpenPicture(openCard: Frame): Frame {
  const height = Math.min(openCard.width, openCard.height / 2)

  return { x: 0, y: 0, width: openCard.width, height: Math.round(height) }
}

// The words and their box grow by the same share, so every line breaks at the
// same word on the card and on the page.
function describeWordTravel({
  from,
  picture,
  openTop,
  mostGrowth,
  pageWidth,
  padding,
  isRightToLeft,
}: WordTravelOptions): WordTravel {
  const growth = pickWordGrowth({
    closedWidth: from.width,
    room: pageWidth - padding * 2,
    mostGrowth,
  })
  const width = from.width * growth

  const to = {
    x: pickWordLeft({ width, pageWidth, padding, isRightToLeft }),
    y: openTop,
    width,
    height: from.height * growth,
  }

  const passesPicture = from.y < picture.y + picture.height

  return { from, to, growth, passesPicture }
}

interface WordRoom {
  closedWidth: number
  room: number
  mostGrowth: number
}

export function pickWordGrowth({
  closedWidth,
  room,
  mostGrowth,
}: WordRoom): number {
  if (closedWidth == 0) {
    return 1
  }

  return Math.min(room / closedWidth, mostGrowth)
}

interface WordPlace {
  width: number
  pageWidth: number
  padding: number
  isRightToLeft: boolean
}

function pickWordLeft({
  width,
  pageWidth,
  padding,
  isRightToLeft,
}: WordPlace): number {
  if (isRightToLeft) {
    return pageWidth - padding - width
  }

  return padding
}

// A quick flick closes from anywhere, and a pull that is thrown back up doesn't
// close at all.
export function shouldCloseAfterPull({
  distance,
  speed,
}: PullRelease): boolean {
  if (speed < -FLICK_SPEED) {
    return false
  }

  return distance > CLOSING_PULL || speed > FLICK_SPEED
}

const PAGE_WIDTH = 680
const PAGE_MARGIN = 40
const TITLE_GAP = 6
const MOST_TITLE_GROWTH = 1.6
const MOST_DESCRIPTION_GROWTH = 1.15

const CLOSING_PULL = 100
// In pixels for each millisecond.
const FLICK_SPEED = 0.5
