import {
  type ComponentType,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
  useRef,
} from 'react'
import { CardPictureFrame } from '@/docs/card-pictures/card-picture-frame'
import { useIsNear } from '@/docs/card-pictures/use-is-near'
import {
  BuiltPicture,
  useLatePart,
  useLatePartsTogether,
} from '@/docs/window/late-part'
import type { CatalogueHref } from './component-groups'
import type { GalleryCardPictureProps } from './gallery-card-picture'
import { loadedCardPictures } from './loaded-card-pictures'

// A card picture is a script of its own. The page is built with a still copy of
// it, which stays until somebody comes near and the card picture itself is there.
export function GalleryCardPicture({
  href,
  isShownFirst = false,
  isFarDown = false,
}: GalleryCardPictureProps) {
  const { Part: CardPicture, showPart: showCardPicture } = useLatePart({
    parts: loadedCardPictures,
    name: href,
    isShownFirst,
    isLeftOut: isFarDown,
  })

  if (CardPicture == null) {
    return (
      <CardPictureFrame>
        <CardPicturePicture
          key="picture"
          href={href}
          isFarDown={isFarDown}
          onArrival={showCardPicture}
        />
      </CardPictureFrame>
    )
  }

  return (
    <CardPictureFrame>
      <div
        key="card-picture"
        data-testid="gallery-card-picture"
        style={cardPicturePlace}
      >
        <CardPicture />
      </div>
    </CardPictureFrame>
  )
}

export function useCardPicturesTogether(hrefs: readonly CatalogueHref[]) {
  useLatePartsTogether({ parts: loadedCardPictures, names: hrefs })
}

interface CardPicturePictureProps {
  href: CatalogueHref
  isFarDown: boolean
  onArrival: Dispatch<SetStateAction<ComponentType | null>>
}

function CardPicturePicture({
  href,
  isFarDown,
  onArrival,
}: CardPicturePictureProps) {
  const place = useRef<HTMLDivElement>(null)
  const isNear = useIsNear(place, pickDistance(isFarDown))

  return (
    <BuiltPicture
      data-testid="gallery-card-picture"
      isNear={isNear}
      name={href}
      parts={loadedCardPictures}
      placeRef={place}
      style={cardPicturePlace}
      onArrival={onArrival}
    />
  )
}

// Without a picture there is nothing to look at yet, so the card picture comes sooner.
function pickDistance(isFarDown: boolean) {
  if (isFarDown) {
    return '1600px'
  }

  return '400px'
}

const cardPicturePlace: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '100%',
}
