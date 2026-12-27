import type { CSSProperties, ReactNode } from 'react'

import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'

import {
  FULL_PHONE_WIDTH,
  NARROWEST_PHONE,
  ROOM_BESIDE_PHONE,
} from './phone-widths'

interface WindowPhoneProps {
  children: ReactNode
}

const WIDTH = `clamp(${NARROWEST_PHONE}px, 100vw - ${ROOM_BESIDE_PHONE}px, ${FULL_PHONE_WIDTH}px)`

// How many times wider it is than drawn. The two functions undo each other, and
// leave a number where the browser can't divide two lengths.
const SCALE = `tan(atan2(${WIDTH}, ${PHONE_WIDTH}px))`

// A page is built ahead of time, before its window is known. Written for the
// browser, the phone has its size in the very first drawing.
export function WindowPhone({ children }: WindowPhoneProps) {
  return (
    <div style={place}>
      <div style={phone}>{children}</div>
    </div>
  )
}

const place: CSSProperties = {
  width: WIDTH,
  height: `calc(${PHONE_HEIGHT}px * ${SCALE})`,
}

const phone: CSSProperties = {
  width: PHONE_WIDTH,
  height: PHONE_HEIGHT,
  transform: `scale(${SCALE})`,
  transformOrigin: 'top left',
}
