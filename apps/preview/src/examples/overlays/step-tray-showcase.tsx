import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DetailList } from 'touchmade/detail-list'
import { RadioGroup, RadioGroupItem } from 'touchmade/radio-group'
import { StepTray, type StepTrayStep } from 'touchmade/step-tray'

import copy from '@/copy/step-tray.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const words = copy.showcase

export function StepTrayShowcase() {
  const [isOpen, setIsOpen] = useState(false)
  const [stepId, setStepId] = useState('reason')
  const [reason, setReason] = useState('')
  const [isReturned, setIsReturned] = useState(false)

  function openTray() {
    setStepId('reason')
    setIsOpen(true)
  }

  function sendBack() {
    setIsReturned(true)
  }

  function startAgain() {
    setReason('')
    setIsReturned(false)
  }

  const steps: readonly StepTrayStep[] = [
    {
      id: 'reason',
      title: words.reasonTitle,
      buttonLabel: words.reasonButton,
      ready: reason != '',
      content: (
        <RadioGroup
          entrance="none"
          label={words.reasonTitle}
          onValueChange={setReason}
          value={reason}
        >
          {words.reasons.map(function showReason(oneReason) {
            return (
              <RadioGroupItem key={oneReason} value={oneReason}>
                {oneReason}
              </RadioGroupItem>
            )
          })}
        </RadioGroup>
      ),
    },
    {
      id: 'place',
      title: words.placeTitle,
      description: words.placeText,
      buttonLabel: words.placeButton,
    },
    {
      id: 'check',
      title: words.checkTitle,
      buttonLabel: words.checkButton,
      content: (
        <DetailList
          columns="one"
          details={[
            { label: words.reasonLabel, value: reason },
            { label: words.placeLabel, value: words.placeShort },
            { label: words.refundLabel, value: words.refund },
          ]}
          entrance="none"
        />
      ),
    },
  ]

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{words.order}</Text>
        {isReturned && <Text style={styles.line}>{words.returned}</Text>}
        {isReturned == false && (
          <Text style={styles.line}>{words.arrived}</Text>
        )}
      </View>

      {isReturned && (
        <Button
          entrance="none"
          label={words.again}
          onPress={startAgain}
          variant="outline"
        />
      )}
      {isReturned == false && (
        <Button entrance="none" label={words.trigger} onPress={openTray} />
      )}

      <StepTray
        onFinish={sendBack}
        onOpenChange={setIsOpen}
        onStepChange={setStepId}
        open={isOpen}
        step={stepId}
        steps={steps}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
