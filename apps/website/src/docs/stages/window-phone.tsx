import type { ReactNode } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'

import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'

import {
  FULL_PHONE_WIDTH,
  NARROWEST_PHONE,
  ROOM_BESIDE_PHONE,
} from './phone-widths'

interface WindowPhoneProps {
  children: ReactNode
}

// A phone as large as the window has room for.
export function WindowPhone({ children }: WindowPhoneProps) {
  const viewport = useWindowDimensions()
  const roomForPhone = viewport.width - ROOM_BESIDE_PHONE
  const widestThatFits = Math.min(FULL_PHONE_WIDTH, roomForPhone)
  const width = Math.max(NARROWEST_PHONE, widestThatFits)
  const scale = width / PHONE_WIDTH

  return (
    <View style={{ width, height: PHONE_HEIGHT * scale }}>
      <View style={[styles.phone, { transform: [{ scale }] }]}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  phone: {
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    transformOrigin: 'top left',
  },
})
