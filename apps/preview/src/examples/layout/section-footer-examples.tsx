import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  SectionFooter,
  type SectionFooterChange,
} from 'touchmade/section-footer'

import copy from '@/copy/section-footer.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { waitForServer } from '@/examples/layout/section-footer-showcase'

interface FooterExampleProps {
  change: SectionFooterChange
  // The first try finds no connection.
  failsAtFirst?: boolean
}

const priceChange = {
  id: 'price',
  label: copy.priceLabel,
  from: copy.priceBefore,
  to: copy.priceAfter,
}

const photoChange = {
  id: 'photo',
  label: copy.photoLabel,
  to: copy.photoAfter,
}

const hoursChange = {
  id: 'hours',
  label: copy.hoursLabel,
  from: copy.hoursBefore,
  to: copy.hoursAfter,
}

function FooterExample({ change, failsAtFirst = false }: FooterExampleProps) {
  const [changes, setChanges] = useState([change])
  const [hasFailed, setHasFailed] = useState(false)

  function dropChanges() {
    setChanges([])
  }

  function changeAgain() {
    setHasFailed(false)
    setChanges([change])
  }

  async function saveChanges() {
    await waitForServer()

    if (failsAtFirst && hasFailed == false) {
      setHasFailed(true)
      return { message: copy.failedMessage }
    }

    dropChanges()
    return undefined
  }

  return (
    <View style={styles.example}>
      {changes.length == 0 && (
        <View style={styles.again}>
          <Button
            entrance="fade"
            label={copy.bringBack}
            onPress={changeAgain}
            size="sm"
            variant="outline"
          />
        </View>
      )}

      <SectionFooter
        changes={changes}
        entrance="none"
        onSave={saveChanges}
        onUndo={dropChanges}
      />
    </View>
  )
}

export function SectionFooterExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <FooterExample change={priceChange} />
        </ExampleCase>

        <ExampleCase api={copy.newApi} name={copy.newName} span="half">
          <FooterExample change={photoChange} />
        </ExampleCase>

        <ExampleCase
          api={copy.failedApi}
          line={copy.failedLine}
          name={copy.failedName}
          span="full"
        >
          <FooterExample change={hoursChange} failsAtFirst />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  example: {
    width: '100%',
    maxWidth: 420,
    minHeight: 88,
    justifyContent: 'center',
  },
  again: {
    position: 'absolute',
    start: 0,
    end: 0,
    alignItems: 'center',
  },
})
