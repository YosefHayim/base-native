import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { SignedInDevices } from 'touchmade/signed-in-devices'

import copy from '@/copy/signed-in-devices.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { exampleApp } from '@/docs/example-apps/example-app'

import {
  devicesNow,
  hebrewLaptop,
  hebrewPhone,
  laptop,
  longDevice,
  mysteryDevice,
  phone,
  tablet,
  windowsComputer,
} from './signed-in-devices-list'

function writeCount(sentence: string, count: number) {
  return sentence.replace('{count}', String(count))
}

const hebrewWords = {
  ...copy.hebrewWords,
  question: function writeQuestion(device: string) {
    return copy.hebrewQuestion.replace('{name}', device)
  },
  othersQuestion: function writeOthersQuestion(count: number) {
    return writeCount(copy.hebrewOthersQuestion, count)
  },
  minutesAgo: function writeMinutes(minutes: number) {
    return writeCount(copy.hebrewMinutes, minutes)
  },
  hoursAgo: function writeHours(hours: number) {
    if (hours == 1) {
      return copy.hebrewHour
    }

    return writeCount(copy.hebrewHours, hours)
  },
  lastActive: function writeDay(day: string) {
    return copy.hebrewLastActive.replace('{day}', day)
  },
  signedOutDevice: function writeSignedOut(device: string) {
    return copy.hebrewSignedOutDevice.replace('{name}', device)
  },
}

export function SignedInDevicesExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.outNote} title={copy.outTitle}>
        <ExampleCase api={copy.allApi} name={copy.allName} span="half">
          <SignedInDevices
            devices={[phone, laptop, tablet]}
            now={devicesNow}
            thisDeviceId={phone.id}
            onSignOut={exampleApp.saysYes}
            onSignOutOthers={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.failsApi}
          line={copy.failsLine}
          name={copy.failsName}
          span="half"
        >
          <SignedInDevices
            devices={[phone, laptop, tablet]}
            now={devicesNow}
            thisDeviceId={phone.id}
            onSignOut={exampleApp.losesConnection}
            onSignOutOthers={exampleApp.losesConnection}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.unknownNote} title={copy.unknownTitle}>
        <ExampleCase api={copy.mysteryApi} name={copy.mysteryName} span="half">
          <SignedInDevices
            devices={[phone, mysteryDevice, windowsComputer]}
            now={devicesNow}
            thisDeviceId={phone.id}
            onSignOut={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase api={copy.thisApi} name={copy.thisName} span="half">
          <SignedInDevices
            devices={[laptop, tablet]}
            now={devicesNow}
            onSignOut={exampleApp.saysYes}
            onSignOutOthers={exampleApp.saysYes}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.loadingApi} name={copy.loadingName} span="half">
          <SignedInDevices devices={[]} status="loading" />
        </ExampleCase>
        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <SignedInDevices
            devices={[]}
            status="failed"
            onRetry={exampleApp.opensAnotherScreen}
          />
        </ExampleCase>
        <ExampleCase api={copy.aloneApi} name={copy.aloneName} span="half">
          <SignedInDevices
            devices={[phone]}
            now={devicesNow}
            thisDeviceId={phone.id}
            onSignOut={exampleApp.saysYes}
            onSignOutOthers={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase api={copy.readApi} name={copy.readName} span="half">
          <SignedInDevices
            devices={[phone, laptop]}
            now={devicesNow}
            thisDeviceId={phone.id}
          />
        </ExampleCase>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <SignedInDevices
            devices={[phone, longDevice]}
            now={devicesNow}
            thisDeviceId={phone.id}
            onSignOut={exampleApp.saysYes}
          />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.wide}>
            <DirectionProvider direction="rtl">
              <SignedInDevices
                devices={[hebrewPhone, hebrewLaptop]}
                now={devicesNow}
                thisDeviceId={hebrewPhone.id}
                words={hebrewWords}
                onSignOut={exampleApp.saysYes}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  wide: {
    alignSelf: 'stretch',
  },
})
