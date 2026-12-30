import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { ConfirmSlider } from 'touchmade/confirm-slider'
import { design } from 'touchmade/design'
import { Entrance } from 'touchmade/entrance'
import { Picture } from 'touchmade/picture'
import { Slider } from 'touchmade/slider'
import { Switch } from 'touchmade/switch'
import { TrendLine } from 'touchmade/trend-line'
import { TurningMedal } from 'touchmade/turning-medal'

import { PhoneStage } from '@/docs/stages/phone-stage'
import { photoFiles } from '@/pricing/booking-app/photo-files'

import { SAMPLE_GREEN } from './sample-green'
import words from './words.json'

const { screen } = words.first

// The screen the visitor builds. A part is in it once its name is shown.
export function FirstScreenPhone({ shownParts }: { shownParts: string[] }) {
  const [tip, setTip] = useState<readonly number[]>([15])
  const [isReminding, setIsReminding] = useState(true)
  const [isPaid, setIsPaid] = useState(false)

  function handleTipChange(nextThumbs: readonly number[]) {
    setTip(nextThumbs)
  }

  function handlePay() {
    setIsPaid(true)
  }

  const tipPercent = String(tip[0])

  return (
    <PhoneStage device="iphone" width={290}>
      <ScrollView contentContainerStyle={styles.screen} style={styles.ground}>
        <Text style={styles.title}>{screen.title}</Text>

        {shownParts.includes('picture') && (
          <Entrance preset="rise">
            <Picture
              label={screen.photo}
              previewColor={SAMPLE_GREEN}
              ratio={2}
              source={photoFiles.color}
              style={styles.picture}
            />
          </Entrance>
        )}

        {shownParts.includes('turning-medal') && (
          <Entrance preset="rise" style={styles.medal}>
            <TurningMedal
              date={screen.medalDate}
              icon="gift"
              label={screen.medal}
              record={screen.medalRecord}
              size={104}
            />
            <Text style={styles.medalWords}>{screen.medal}</Text>
          </Entrance>
        )}

        {shownParts.includes('trend-line') && (
          <Entrance preset="rise">
            <TrendLine
              amounts={screen.visits}
              label={screen.visitsLabel}
              size="lg"
            />
          </Entrance>
        )}

        {shownParts.includes('slider') && (
          <Entrance preset="rise">
            <Text style={styles.rowName}>
              {screen.tip.replace('{percent}', tipPercent)}
            </Text>
            <Slider
              label={screen.tipLabel}
              max={30}
              step={5}
              value={tip}
              onValueChange={handleTipChange}
            />
          </Entrance>
        )}

        {shownParts.includes('switch') && (
          <Entrance preset="rise">
            <View style={styles.row}>
              <Text style={styles.rowName}>{screen.remind}</Text>
              <Switch
                checked={isReminding}
                label={screen.remind}
                onCheckedChange={setIsReminding}
              />
            </View>
          </Entrance>
        )}

        {shownParts.includes('confirm-slider') && (
          <Entrance preset="rise" style={styles.pay}>
            <ConfirmSlider
              confirmed={isPaid}
              confirmedLabel={screen.paid}
              label={screen.pay}
              onConfirm={handlePay}
            />
          </Entrance>
        )}
      </ScrollView>
    </PhoneStage>
  )
}

const styles = StyleSheet.create({
  ground: {
    backgroundColor: design.background,
  },
  screen: {
    flexGrow: 1,
    gap: 18,
    padding: 22,
  },
  title: {
    color: design.foreground,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  picture: {
    borderRadius: 18,
    backgroundColor: SAMPLE_GREEN,
  },
  medal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  medalWords: {
    flex: 1,
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  row: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowName: {
    color: design.foreground,
    fontSize: 16,
  },
  pay: {
    marginTop: 'auto',
  },
})
