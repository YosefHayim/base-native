import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Breadcrumb } from 'touchmade/breadcrumb'
import { design } from 'touchmade/design'
import { Slider } from 'touchmade/slider'

import copy from '@/copy/breadcrumb.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const folderTrail = [copy.homeFolder, ...copy.folders]

const invoiceTrail = [
  { id: 'invoices', label: copy.invoices },
  { id: 'invoice', label: copy.invoice },
]

const contractTrail = [
  { id: 'customers', label: copy.customers },
  { id: 'customer', label: copy.customer },
  { id: 'contract', label: copy.contract },
]

export function BreadcrumbExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.roomNote} title={copy.roomTitle}>
        <ExampleCase line={copy.slideLine} name={copy.slideName} span="full">
          <TrailWithLessRoom />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.trailsNote} title={copy.trailsTitle}>
        <ExampleCase line={copy.twoLine} name={copy.twoName} span="half">
          <View style={styles.narrow}>
            <Breadcrumb crumbs={invoiceTrail} entrance="none" />
          </View>
        </ExampleCase>

        <ExampleCase line={copy.longLine} name={copy.longName} span="half">
          <View style={styles.narrow}>
            <Breadcrumb crumbs={contractTrail} entrance="none" />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const LEAST_WIDTH = 160
const MOST_WIDTH = 440
const FIRST_WIDTH = 260

function TrailWithLessRoom() {
  const [roomWidth, setRoomWidth] = useState(FIRST_WIDTH)

  function changeRoom([nextWidth = FIRST_WIDTH]: readonly number[]) {
    setRoomWidth(nextWidth)
  }

  return (
    <View style={styles.demo}>
      <View style={[styles.room, { width: roomWidth }]}>
        <Breadcrumb crumbs={folderTrail} entrance="none" />
      </View>

      <Slider
        entrance="none"
        label={copy.slideLabel}
        max={MOST_WIDTH}
        min={LEAST_WIDTH}
        onValueChange={changeRoom}
        value={[roomWidth]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  demo: {
    width: '100%',
    maxWidth: MOST_WIDTH,
    gap: 20,
  },
  room: {
    maxWidth: '100%',
    alignSelf: 'center',
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
    borderCurve: 'continuous',
  },
  narrow: {
    width: '100%',
    maxWidth: 300,
  },
})
