import { useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/split-view.json'
import { docsColors } from '@/docs/docs-colors'
import { Plants } from '@/pages/split-view-plants'

const FIRST_SIZE = 'tablet'
const ROOM_FOR_SIZES = 600

export function SplitViewShowcase() {
  const [sizeId, setSizeId] = useState(FIRST_SIZE)
  const [roomWidth, setRoomWidth] = useState(0)
  const size = copy.sizes.find(function isChosen({ id }) {
    return id == sizeId
  })

  function measureRoom(event: LayoutChangeEvent) {
    setRoomWidth(event.nativeEvent.layout.width)
  }

  return (
    <View style={looks.room} onLayout={measureRoom}>
      {/* On a phone the page already shows how it looks on a phone. */}
      {roomWidth >= ROOM_FOR_SIZES && (
        <Tabs entrance="none" value={sizeId} onValueChange={setSizeId}>
          <TabsList>
            {copy.sizes.map(function showSize({ id, title }) {
              return (
                <TabsTrigger key={id} value={id}>
                  {title}
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>
      )}

      <View style={[looks.screen, { maxWidth: size?.width }]}>
        <Plants defaultPlantId="fig" />
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  room: {
    width: '100%',
    alignItems: 'center',
    gap: 20,
  },
  screen: {
    width: '100%',
    height: 500,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
})
