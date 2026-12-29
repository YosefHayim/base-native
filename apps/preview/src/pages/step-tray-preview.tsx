import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { StepTray, type StepTrayStep } from 'touchmade/step-tray'

import copy from '@/copy/step-tray.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const dangerSteps: readonly StepTrayStep[] = copy.dangerSteps.map(
  function nameVariant(step) {
    if (step.variant == null) {
      return { ...step, variant: 'primary' }
    }

    return { ...step, variant: 'destructive' }
  },
)

export function StepTrayPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.stepsNote} title={copy.stepsTitle}>
        <SampleCase api={copy.flowApi} name={copy.flowName} span="half">
          <StepTray layout="page" steps={copy.flowSteps} style={looks.tray} />
        </SampleCase>

        <SampleCase api={copy.windowApi} name={copy.windowName} span="half">
          <TrayOverTheApp />
        </SampleCase>

        <SampleCase api={copy.dangerApi} name={copy.dangerName} span="half">
          <StepTray
            defaultStep="close"
            layout="page"
            steps={dangerSteps}
            style={looks.tray}
          />
        </SampleCase>

        <SampleCase api={copy.longApi} name={copy.longName} span="half">
          <StepTray layout="page" steps={copy.longSteps} style={looks.tray} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.notReadyApi} name={copy.notReadyName} span="half">
          <StepTray
            layout="page"
            steps={copy.notReadySteps}
            style={looks.tray}
          />
        </SampleCase>

        <SampleCase api={copy.waitingApi} name={copy.waitingName} span="half">
          <StepTray
            defaultStep="pay"
            layout="page"
            steps={copy.waitingSteps}
            style={looks.tray}
          />
        </SampleCase>

        <SampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={looks.tray}>
            <DirectionProvider direction="rtl" entrance="none">
              <StepTray
                backLabel={copy.rtlBack}
                defaultStep="book"
                layout="page"
                steps={copy.rtlSteps}
              />
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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

const looks = StyleSheet.create({
  tray: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
  },
})
