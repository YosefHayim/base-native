import type { ImageLoadEvent } from 'react-native'
import { expect, test, vi } from 'vitest'

import { tellLoadedSize } from './loaded-picture-size'
import type { PictureSize } from './picture-rules'

const PHOTO = { uri: 'https://example.com/photo.jpg' }

vi.mock('react-native', function createReactNative() {
  return {
    Image: {
      getSize(
        _address: string,
        tellSize: (width: number, height: number) => void,
      ) {
        tellSize(640, 480)
      },
    },
  }
})

function readSize(nativeEvent: object) {
  const event = { nativeEvent } as ImageLoadEvent
  let toldSize: PictureSize | null = null

  tellLoadedSize({
    event,
    source: PHOTO,
    onSize: function rememberSize(size) {
      toldSize = size
    },
  })

  return toldSize
}

test('a loaded picture tells its own size', function readsTheEvent() {
  const source = { ...PHOTO, width: 1200, height: 800 }

  expect(readSize({ source })).toEqual({ width: 1200, height: 800 })
})

test('in a browser with Expo 58 the size comes from the file, because the event has none', function asksTheFile() {
  expect(readSize({})).toEqual({ width: 640, height: 480 })
})
