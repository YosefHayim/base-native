import { StyleSheet, Text, View } from 'react-native'
import { Icon, type IconName } from 'touchmade/icon'
import { TiltCard, TiltLayer } from 'touchmade/tilt-card'

import words from './words.json'

const { pass } = words.access

// What one payment holds, on the kit's own card that leans under a finger.
export function AccessPass() {
  return (
    <TiltCard degrees={7} radius={28}>
      <View style={styles.pass}>
        <TiltLayer depth={14} style={styles.head}>
          <Text style={styles.name}>{pass.name}</Text>
          <Text accessibilityRole="header" aria-level={3} style={styles.title}>
            {pass.title}
          </Text>
        </TiltLayer>

        <View role="list" style={styles.rows}>
          {pass.holds.map(function showHolding({ icon, name, line }) {
            return (
              <View key={name} role="listitem" style={styles.row}>
                <Icon
                  color={QUIET_INK}
                  height={22}
                  name={icon as IconName}
                  width={22}
                />
                <View style={styles.rowWords}>
                  <Text style={styles.rowName}>{name}</Text>
                  <Text style={styles.rowLine}>{line}</Text>
                </View>
              </View>
            )
          })}
        </View>

        <Text style={styles.rowLine}>{pass.promise}</Text>
      </View>
    </TiltCard>
  )
}

// The card is dark in both looks of the page, like a card in a wallet.
const INK = '#ffffff'
const QUIET_INK = '#b4b4c0'

const styles = StyleSheet.create({
  pass: {
    gap: 28,
    padding: 32,
    backgroundColor: '#141419',
    experimental_backgroundImage:
      'linear-gradient(145deg, #2a2a35 0%, #141419 55%, #0b0b0e 100%)',
  },
  head: {
    gap: 6,
  },
  name: {
    color: QUIET_INK,
    fontSize: 15,
    lineHeight: 20,
  },
  title: {
    color: INK,
    fontSize: 36,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 40,
  },
  rows: {
    gap: 18,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
  },
  rowWords: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    color: INK,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 22,
  },
  rowLine: {
    color: QUIET_INK,
    fontSize: 14,
    lineHeight: 20,
  },
})
