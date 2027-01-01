import { Image, View } from 'react-native'
import { AudioPlayer } from 'touchmade/audio-player'
import { Lyrics } from 'touchmade/lyrics'
import { MiniPlayer } from 'touchmade/mini-player'
import { TabBar } from 'touchmade/tab-bar'

import audioCopy from '@/components/media/audio-player/words.json'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const screenSize = { width: 300, height: 560 }
const filledSquare = { width: '100%', height: '100%' } as const

export const miniPlayerPlayground = createPlayground({
  control: MiniPlayer,
  apiRows: copy.api,
  otherKitParts: [Lyrics, TabBar],
  importsByPath: {
    'touchmade/audio-player': { AudioPlayer },
    'touchmade/mini-player': { MiniPlayer },
    'react-native': { Image, View },
  },
  start: (
    <View style={screenSize}>
      <MiniPlayer
        cover={
          <Image
            source={{ uri: copy.playgroundPhotoAddress }}
            style={filledSquare}
          />
        }
        description={copy.playgroundBand}
        onOpenChange={changesSetting('open')}
        onPlayingChange={changesSetting('playing')}
        open={false}
        playing={false}
        position={40}
        seconds={200}
        tint="#e8788a"
        title={copy.playgroundTitle}
      >
        <AudioPlayer
          levels={audioCopy.playgroundLevels}
          seconds={200}
          skipSeconds={15}
        />
      </MiniPlayer>
    </View>
  ),
  kinds: {
    position: { type: 'number', least: 0, most: 200, step: 5 },
    seconds: { type: 'number', least: 60, most: 400, step: 10 },
    tabBarHeight: { type: 'number', least: 0, most: 80, step: 4 },
    topInset: { type: 'number', least: 0, most: 60, step: 4 },
    bottomInset: { type: 'number', least: 0, most: 40, step: 2 },
  },
  leavesOut: ['defaultOpen', 'panelOpen', 'defaultPanelOpen', 'words'],
})
