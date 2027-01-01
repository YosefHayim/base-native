import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'
import { Treemap } from 'touchmade/treemap'

import copy from '@/copy/treemap.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { writeEuros } from './treemap-showcase'

// The parts that have something inside, and all of them together.
const LEVELS = ['Home', 'Food', 'Travel']

export function TreemapExamples() {
  const [path, setPath] = useState(copy.openPath)
  const [openName = ''] = path

  function openLevel(name: string) {
    setPath([name])
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase line={copy.appLine} name={copy.appName} span="half">
          <Treemap
            entrance="none"
            formatValue={writeMegabytes}
            label={copy.appLabel}
            parts={copy.app}
          />
        </ExampleCase>

        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <View style={styles.outside}>
            <Tabs entrance="none" onValueChange={openLevel} value={openName}>
              <TabsList style={styles.levels}>
                {LEVELS.map(function showLevel(name) {
                  return (
                    <TabsTrigger key={name} style={styles.level} value={name}>
                      {name}
                    </TabsTrigger>
                  )
                })}
              </TabsList>
            </Tabs>

            <Treemap
              entrance="none"
              formatValue={writeEuros}
              label={copy.sampleLabel}
              onPathChange={setPath}
              parts={copy.spending}
              path={path}
            />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeMegabytes(amount: number) {
  return copy.megabytes.replace('{amount}', amount.toFixed(1))
}

const styles = StyleSheet.create({
  outside: {
    width: '100%',
    gap: 12,
  },
  levels: {
    width: '100%',
  },
  level: {
    flex: 1,
  },
})
