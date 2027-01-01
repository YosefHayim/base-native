import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { Card, CardDescription, CardTitle } from 'touchmade/card'
import { useDesign } from 'touchmade/design-provider'
import { GlowBorder } from 'touchmade/glow-border'

import copy from '@/copy/glow-border.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function GlowBorderExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.whenNote} title={copy.whenTitle}>
        <ExampleCase api={copy.alwaysApi} name={copy.alwaysName} span="third">
          <GlowBorder style={styles.wide}>
            <Card entrance="none">
              <CardTitle>{copy.alwaysTitle}</CardTitle>
              <CardDescription>{copy.alwaysLine}</CardDescription>
            </Card>
          </GlowBorder>
        </ExampleCase>

        <ExampleCase api={copy.workingApi} name={copy.workingName} span="third">
          <PhotoCopy />
        </ExampleCase>

        <ExampleCase api={copy.onceApi} name={copy.onceName} span="third">
          <DeliveryAddress />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.shapeNote} title={copy.shapeTitle}>
        <ExampleCase api={copy.buttonApi} name={copy.buttonName} span="third">
          <CallButton />
        </ExampleCase>

        <ExampleCase api={copy.roundApi} name={copy.roundName} span="third">
          <GlowBorder radius={999} thickness={2}>
            <Avatar entrance="none" name={copy.roundPerson} size="xl" />
          </GlowBorder>
        </ExampleCase>

        <ExampleCase api={copy.colorApi} name={copy.colorName} span="third">
          <GlowBorder color="#0f8a5f" style={styles.wide}>
            <Card entrance="none">
              <CardTitle>{copy.colorTitle}</CardTitle>
              <CardDescription>{copy.colorLine}</CardDescription>
            </Card>
          </GlowBorder>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function PhotoCopy() {
  const [isCopying, setIsCopying] = useState(true)
  let line = copy.workingDone
  let action = copy.workingStart

  if (isCopying) {
    line = copy.workingLine
    action = copy.workingStop
  }

  function switchCopying() {
    setIsCopying(isCopying == false)
  }

  return (
    <GlowBorder active={isCopying} style={styles.wide}>
      <Card entrance="none">
        <CardTitle>{copy.workingTitle}</CardTitle>
        <CardDescription>{line}</CardDescription>
        <Button
          entrance="none"
          label={action}
          onPress={switchCopying}
          size="sm"
          variant="outline"
        />
      </Card>
    </GlowBorder>
  )
}

function DeliveryAddress() {
  const [address, setAddress] = useState(copy.onceOldAddress)
  const [isNew, setIsNew] = useState(false)
  let nextAddress = copy.onceNewAddress
  let action = copy.onceSave

  if (address == copy.onceNewAddress) {
    nextAddress = copy.onceOldAddress
    action = copy.onceBack
  }

  function changeAddress() {
    setAddress(nextAddress)
    setIsNew(true)
  }

  function forgetChange() {
    setIsNew(false)
  }

  return (
    <GlowBorder active={isNew} onFinish={forgetChange} once style={styles.wide}>
      <Card entrance="none">
        <CardTitle>{copy.onceTitle}</CardTitle>
        <CardDescription>{address}</CardDescription>
        <Button
          entrance="none"
          label={action}
          onPress={changeAddress}
          size="sm"
          variant="outline"
        />
      </Card>
    </GlowBorder>
  )
}

function CallButton() {
  const { radiusMedium } = useDesign()

  return (
    <GlowBorder radius={radiusMedium}>
      <Button entrance="none" label={copy.buttonLabel} variant="outline" />
    </GlowBorder>
  )
}

const styles = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
  },
})
