import { Button } from 'base-native/button'
import { DepartureBoard } from 'base-native/departure-board'
import { View } from 'react-native'

import copy from '@/copy/departure-board.json'

import {
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const showNextRows = changesSettingTo(
  'rows',
  copy.playgroundNextRows,
  'handleUpdatePress',
)

const boardAndButton = { maxWidth: '100%', gap: 20 } as const

export const departureBoardPlayground = createPlayground({
  control: DepartureBoard,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/departure-board': { DepartureBoard },
    'react-native': { View },
  },
  start: (
    <View style={boardAndButton}>
      <DepartureBoard
        columns={[
          { title: copy.timeTitle, cells: 5 },
          { title: copy.toTitle, cells: 7 },
          {
            title: copy.platformTitle,
            label: copy.platformLabel,
            cells: 2,
            accent: true,
          },
        ]}
        label={copy.showcaseBoardLabel}
        rows={copy.playgroundRows}
      />
      <Button
        label={copy.playgroundUpdate}
        variant="outline"
        onPress={showNextRows}
      />
    </View>
  ),
})
