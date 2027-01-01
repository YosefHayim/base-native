import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { GroupedBars, type GroupedBarsLayout } from 'touchmade/grouped-bars'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/grouped-bars.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { listFerrySeries } from './grouped-bars-weeks'

const spring = { first: 14, last: 21 }
const islandSeries = listFerrySeries(copy.island)
const citySeries = listFerrySeries(copy.city)

export function GroupedBarsShowcase() {
  const [route, setRoute] = useState('island')
  const [layout, setLayout] = useState<GroupedBarsLayout>('grouped')
  let series = islandSeries

  if (route == 'city') {
    series = citySeries
  }

  function chooseLayout(chosen: string) {
    if (chosen == 'stacked') {
      setLayout('stacked')
      return
    }

    setLayout('grouped')
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.subtitle}>{copy.showcaseSubtitle}</Text>
      </View>

      <Tabs entrance="none" onValueChange={setRoute} value={route}>
        <TabsList style={styles.choices}>
          <TabsTrigger style={styles.choice} value="island">
            {copy.showcaseIsland}
          </TabsTrigger>
          <TabsTrigger style={styles.choice} value="city">
            {copy.showcaseCity}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <GroupedBars
        defaultSpan={spring}
        entrance="none"
        label={copy.showcaseLabel}
        layout={layout}
        series={series}
      />

      <Tabs entrance="none" onValueChange={chooseLayout} value={layout}>
        <TabsList style={styles.choices}>
          <TabsTrigger style={styles.choice} value="grouped">
            {copy.showcaseBeside}
          </TabsTrigger>
          <TabsTrigger style={styles.choice} value="stacked">
            {copy.showcaseStacked}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </ShowcaseSheet>
  )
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
  choices: {
    width: '100%',
  },
  choice: {
    flex: 1,
  },
})
