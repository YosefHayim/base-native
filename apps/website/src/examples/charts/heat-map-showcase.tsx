import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { HeatMap } from 'touchmade/heat-map'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/heat-map.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function HeatMapShowcase() {
  const [season, setSeason] = useState('term')
  let values = copy.termValues

  if (season == 'holidays') {
    values = copy.holidayValues
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <HeatMap
        columns={copy.hours}
        entrance="none"
        formatValue={writePercent}
        label={copy.showcaseLabel}
        max={100}
        rows={copy.weekdays}
        values={values}
      />

      <Tabs entrance="none" onValueChange={setSeason} value={season}>
        <TabsList style={styles.seasons}>
          <TabsTrigger style={styles.season} value="term">
            {copy.showcaseTerm}
          </TabsTrigger>
          <TabsTrigger style={styles.season} value="holidays">
            {copy.showcaseHolidays}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </ShowcaseSheet>
  )
}

function writePercent(amount: number) {
  return copy.percent.replace('{amount}', String(amount))
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    textAlign: 'center',
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  subtitle: {
    textAlign: 'center',
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  seasons: {
    width: '100%',
  },
  season: {
    flex: 1,
  },
})
