import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/split-view.json'
import { docsColors } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { Plants } from '@/examples/layout/split-view-plants'

const FIRST_SIZE = 'tablet'
// In a smaller window the unfolded phone has no room beside the page edges.
const HIDDEN_ON_A_PHONE: WindowLook[] = [
  { below: 682, look: { display: 'none' } },
]

export function SplitViewShowcase() {
  const [sizeId, setSizeId] = useState(FIRST_SIZE)
  const size = copy.sizes.find(function isChosen({ id }) {
    return id == sizeId
  })

  return (
    <View style={styles.room}>
      {/* On a phone the page already shows how it looks on a phone. */}
      <WindowBox id="split-view-sizes" windowLooks={HIDDEN_ON_A_PHONE}>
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
      </WindowBox>

      <View style={[styles.screen, { maxWidth: size?.width }]}>
        <Plants defaultPlantId="fig" />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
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
