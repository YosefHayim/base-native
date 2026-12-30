import { StyleSheet, View } from 'react-native'

interface LockSignProps {
  color: string
  buttonHeight: number
}

// Drawn from plain views, so a button needs no drawing library for it.
export function LockSign({ color, buttonHeight }: LockSignProps) {
  const side = Math.max(Math.round(buttonHeight * 0.41), 14)
  const unit = side / 18
  const line = 1.5 * unit

  return (
    <View aria-hidden={true} style={{ width: side, height: side }}>
      <View
        style={[
          styles.hoop,
          {
            top: 2 * unit,
            left: 5.25 * unit,
            width: 7.5 * unit,
            height: 7 * unit,
            borderColor: color,
            borderWidth: line,
            borderTopLeftRadius: 3.75 * unit,
            borderTopRightRadius: 3.75 * unit,
          },
        ]}
      />
      <View
        style={[
          styles.part,
          {
            top: 7.25 * unit,
            left: 3 * unit,
            width: 12 * unit,
            height: 8.5 * unit,
            borderColor: color,
            borderWidth: line,
            borderRadius: 2.5 * unit,
          },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  part: {
    position: 'absolute',
  },
  hoop: {
    position: 'absolute',
    borderBottomWidth: 0,
  },
})
