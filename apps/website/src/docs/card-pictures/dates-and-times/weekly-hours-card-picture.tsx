import { StyleSheet, View } from 'react-native'
import { WeeklyHours } from 'touchmade/weekly-hours'

import copy from '@/copy/weekly-hours.json'

const TUESDAY_AFTERNOON = new Date(2027, 0, 5, 15, 20)

export function WeeklyHoursCardPicture() {
  return (
    <View style={styles.plate}>
      <WeeklyHours
        readOnly
        clock={24}
        entrance="none"
        now={TUESDAY_AFTERNOON}
        value={copy.salonHours}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    width: 230,
  },
})
