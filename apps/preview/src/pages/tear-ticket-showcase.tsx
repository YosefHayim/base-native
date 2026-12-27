import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { TearTicket } from 'base-native/tear-ticket'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'

import copy from '@/copy/tear-ticket.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface LightRay {
  number: number
  place: number
  top: number
  height: number
  strength: number
}

export function TearTicketShowcase() {
  const [isTorn, setIsTorn] = useState(false)

  function startAgain() {
    setIsTorn(false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcase.heading}</Text>
        <Text style={looks.quiet}>{copy.showcase.doors}</Text>
      </View>

      <TearTicket
        layout="vertical"
        onTornChange={setIsTorn}
        stampLabel={copy.showcase.stamp}
        stub={<SeatStub />}
        tearLabel={copy.showcase.tear}
        torn={isTorn}
      >
        <View style={looks.film}>
          <Text style={looks.cinema}>{copy.showcase.cinema}</Text>
          <NorthernLights />

          <View style={looks.names}>
            <Text style={looks.filmTitle}>{copy.showcase.film}</Text>
            <View style={looks.row}>
              <Text style={looks.quiet}>{copy.showcase.date}</Text>
              <Text style={looks.time}>{copy.showcase.time}</Text>
            </View>
          </View>
        </View>
      </TearTicket>

      <View style={looks.footer}>
        {isTorn && (
          <Button
            entrance="none"
            label={copy.showcase.again}
            onPress={startAgain}
            size="sm"
            variant="ghost"
          />
        )}

        {isTorn == false && (
          <Text style={looks.quiet}>{copy.showcase.hint}</Text>
        )}
      </View>
    </ShowcaseSheet>
  )
}

function SeatStub() {
  return (
    <View style={looks.seatRow}>
      <View>
        <Text style={looks.quiet}>{copy.showcase.seatLabel}</Text>
        <Text style={looks.seat}>{copy.showcase.seat}</Text>
      </View>

      <View style={looks.seatDetails}>
        <Text style={looks.quiet}>{copy.showcase.screen}</Text>
        <Text style={looks.quiet}>{copy.showcase.price}</Text>
      </View>
    </View>
  )
}

function NorthernLights() {
  return (
    <Svg height={LIGHTS_HEIGHT} viewBox="0 0 252 104" width="100%">
      <Defs>
        <LinearGradient id={RAY_PAINT} x1="0" x2="0" y1="0" y2="1">
          <Stop offset={0} stopColor={design.primaryInk} stopOpacity={0} />
          <Stop offset={0.9} stopColor={design.primaryInk} stopOpacity={1} />
          <Stop offset={1} stopColor={design.primaryInk} stopOpacity={0.2} />
        </LinearGradient>
      </Defs>

      {lightRays.map(function drawRay(ray) {
        return (
          <Rect
            fill={`url(#${RAY_PAINT})`}
            fillOpacity={ray.strength}
            height={ray.height}
            key={ray.number}
            width={1.3}
            x={ray.place}
            y={ray.top}
          />
        )
      })}
    </Svg>
  )
}

const LIGHTS_HEIGHT = 104
const RAY_PAINT = 'tear-ticket-ray'
const RAY_COUNT = 280

const lightRays = listLightRays()

// A ribbon of light seen from the side. Where it folds back over itself the
// rays lie on top of each other and shine brighter, like the real ones.
function listLightRays() {
  const rays: LightRay[] = []

  while (rays.length < RAY_COUNT) {
    const share = rays.length / RAY_COUNT
    const bend = share * 19 + 2.4
    const place = -4 + share * 242 + Math.sin(bend) * 18
    const foot = 92 - share * 26 + Math.cos(bend) * 8
    const height = 56 + Math.sin(share * 23) * 11 + Math.sin(share * 71) * 4
    const strength = 0.24 * Math.sqrt(Math.sin(share * Math.PI))

    rays.push({
      number: rays.length,
      place: Math.round(place * 10) / 10,
      top: Math.round((foot - height) * 10) / 10,
      height: Math.round(height * 10) / 10,
      strength: Math.round(strength * 100) / 100,
    })
  }

  return rays
}

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
    fontVariant: ['tabular-nums'],
  },
  film: {
    gap: 14,
  },
  cinema: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '600',
  },
  names: {
    gap: 4,
  },
  filmTitle: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.7,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  time: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  seatRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  seat: {
    color: design.foreground,
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 38,
  },
  seatDetails: {
    alignItems: 'flex-end',
    paddingBottom: 3,
  },
  footer: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -6,
    marginBottom: -6,
  },
})
