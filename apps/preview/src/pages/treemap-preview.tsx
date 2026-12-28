import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'
import { Treemap } from 'touchmade/treemap'

import copy from '@/copy/treemap.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { writeEuros } from './treemap-showcase'

// The parts that have something inside, and all of them together.
const LEVELS = ['Home', 'Food', 'Travel']

export function TreemapPreview() {
  const [path, setPath] = useState(copy.openPath)
  const [openName = ''] = path

  function openLevel(name: string) {
    setPath([name])
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase line={copy.appLine} name={copy.appName} span="half">
          <Treemap
            entrance="none"
            formatValue={writeMegabytes}
            label={copy.appLabel}
            parts={copy.app}
          />
        </SampleCase>

        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <View style={looks.outside}>
            <Tabs entrance="none" onValueChange={openLevel} value={openName}>
              <TabsList style={looks.levels}>
                {LEVELS.map(function showLevel(name) {
                  return (
                    <TabsTrigger key={name} style={looks.level} value={name}>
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeMegabytes(amount: number) {
  return copy.megabytes.replace('{amount}', amount.toFixed(1))
}

const looks = StyleSheet.create({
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
