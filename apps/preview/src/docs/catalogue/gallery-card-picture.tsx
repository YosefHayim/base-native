import { CardPictureFrame } from '@/docs/card-pictures/card-picture-frame'
import { catalogueCardPictures } from './catalogue-card-pictures'
import type { CatalogueHref } from './component-groups'

export interface GalleryCardPictureProps {
  href: CatalogueHref
  // The page before stays until this picture is there. Otherwise it is loaded
  // when somebody comes near it.
  isShownFirst?: boolean
  // The page is built without its picture, because the page would be too long
  // for Google: it reads only the first 2 MB.
  isFarDown?: boolean
}

// Only the website loads its card pictures, see gallery-card-picture.web.tsx.
export function useCardPicturesTogether(_hrefs: readonly CatalogueHref[]) {}

// The small picture of a component, as in the catalogue.
export function GalleryCardPicture({ href }: GalleryCardPictureProps) {
  const CardPicture = catalogueCardPictures[href]

  return (
    <CardPictureFrame>
      <CardPicture />
    </CardPictureFrame>
  )
}
