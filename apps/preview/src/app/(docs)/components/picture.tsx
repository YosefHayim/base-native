import copy from '@/copy/picture.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PicturePage } from '@/pages/picture-page'

export function generateMetadata() {
  return writeControlMetadata('Image', '/components/picture', copy.description)
}

export default function PictureRoute() {
  return <PicturePage />
}
