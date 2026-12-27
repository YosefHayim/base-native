import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from 'base-native/item'
import { Fragment, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/item.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Device {
  name: string
  mark: string
  lastSeen: string
}

export function ItemShowcase() {
  const [devices, setDevices] = useState<readonly Device[]>(
    copy.showcaseDevices,
  )

  const [fullHeight, setFullHeight] = useState(0)
  const isAnySignedOut = devices.length < copy.showcaseDevices.length

  // The list keeps its full height, so the undo takes a removed row's place.
  const room = StyleSheet.create({ held: { minHeight: fullHeight } })

  function rememberFullHeight(event: LayoutChangeEvent) {
    if (isAnySignedOut) {
      return
    }

    setFullHeight(event.nativeEvent.layout.height)
  }

  function restoreDevices() {
    setDevices(copy.showcaseDevices)
  }

  function showDevice(device: Device) {
    function signOut() {
      setDevices(
        devices.filter(function isOtherDevice(other) {
          return other.name != device.name
        }),
      )
    }

    return (
      <Fragment key={device.name}>
        <ItemSeparator />

        <Item entrance="none" size="sm" style={looks.row}>
          <ItemMedia variant="icon">
            <Text style={looks.mark}>{device.mark}</Text>
          </ItemMedia>

          <ItemContent>
            <ItemTitle>{device.name}</ItemTitle>
            <ItemDescription>{device.lastSeen}</ItemDescription>
          </ItemContent>

          <ItemActions>
            <Button
              label={copy.showcaseSignOut}
              onPress={signOut}
              size="sm"
              variant="outline"
            />
          </ItemActions>
        </Item>
      </Fragment>
    )
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View onLayout={rememberFullHeight} style={room.held}>
        <CrossFade name={String(devices.length)}>
          <ItemGroup>{devices.map(showDevice)}</ItemGroup>

          {isAnySignedOut && (
            <Button
              label={copy.showcaseRestore}
              onPress={restoreDevices}
              variant="ghost"
            />
          )}
        </CrossFade>
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  row: {
    paddingHorizontal: 0,
  },
  mark: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '600',
  },
})
