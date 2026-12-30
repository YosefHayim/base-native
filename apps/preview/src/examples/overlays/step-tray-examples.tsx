import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { StepTray, type StepTrayStep } from 'touchmade/step-tray'

import copy from '@/copy/step-tray.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const dangerSteps: readonly StepTrayStep[] = copy.dangerSteps.map(
  function nameVariant(step) {
    if (step.variant == null) {
      return { ...step, variant: 'primary' }
    }

    return { ...step, variant: 'destructive' }
  },
)

export function StepTrayExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.stepsNote} title={copy.stepsTitle}>
        <ExampleCase api={copy.flowApi} name={copy.flowName} span="half">
          <StepTray layout="page" steps={copy.flowSteps} style={styles.tray} />
        </ExampleCase>

        <ExampleCase api={copy.windowApi} name={copy.windowName} span="half">
          <TrayOverTheApp />
        </ExampleCase>

        <ExampleCase api={copy.dangerApi} name={copy.dangerName} span="half">
          <StepTray
            defaultStep="close"
            layout="page"
            steps={dangerSteps}
            style={styles.tray}
          />
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <StepTray layout="page" steps={copy.longSteps} style={styles.tray} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase
          api={copy.notReadyApi}
          name={copy.notReadyName}
          span="half"
        >
          <StepTray
            layout="page"
            steps={copy.notReadySteps}
            style={styles.tray}
          />
        </ExampleCase>

        <ExampleCase api={copy.waitingApi} name={copy.waitingName} span="half">
          <StepTray
            defaultStep="pay"
            layout="page"
            steps={copy.waitingSteps}
            style={styles.tray}
          />
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={styles.tray}>
            <DirectionProvider direction="rtl" entrance="none">
              <StepTray
                backLabel={copy.rtlBack}
                defaultStep="book"
                layout="page"
                steps={copy.rtlSteps}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function TrayOverTheApp() {
  const [isOpen, setIsOpen] = useState(false)
  const [stepId, setStepId] = useState('pause')

  function openTray() {
    setStepId('pause')
    setIsOpen(true)
  }

  return (
    <>
      <Button
        entrance="none"
        label={copy.windowTrigger}
        onPress={openTray}
        variant="outline"
      />
      <StepTray
        onOpenChange={setIsOpen}
        onStepChange={setStepId}
        open={isOpen}
        step={stepId}
        steps={copy.flowSteps}
      />
    </>
  )
}

const styles = StyleSheet.create({
  tray: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
  },
})
