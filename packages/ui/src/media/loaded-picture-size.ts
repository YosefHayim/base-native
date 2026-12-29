import {
  Image,
  type ImageLoadEvent,
  type ImageSourcePropType,
  type ImageURISource,
} from 'react-native'

import type { PictureSize } from './picture-rules'

interface LoadedPicture {
  event: ImageLoadEvent
  source: ImageSourcePropType | undefined
  // null when nothing tells the size.
  onSize: (size: PictureSize | null) => void
}

export function tellLoadedSize({ event, source, onSize }: LoadedPicture) {
  // React Native promises it, but in the browser of an Expo 58 app it is missing.
  const loadedFile: PictureSize | undefined = event.nativeEvent.source

  if (loadedFile != null) {
    onSize({ width: loadedFile.width, height: loadedFile.height })
    return
  }

  const address = readAddress(source)

  if (address == null) {
    onSize(null)
    return
  }

  Image.getSize(
    address,
    function tellSize(width, height) {
      onSize({ width, height })
    },
    function tellNothing() {
      onSize(null)
    },
  )
}

function readAddress(
  source: ImageSourcePropType | undefined,
): ImageURISource['uri'] {
  if (typeof source != 'object' || 'uri' in source == false) {
    return undefined
  }

  return source.uri
}
