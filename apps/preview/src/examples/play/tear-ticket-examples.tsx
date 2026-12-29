import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { TearTicket } from 'touchmade/tear-ticket'

import copy from '@/copy/tear-ticket.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface TicketWordsProps {
  title: string
  detail: string
}

interface StubWordsProps {
  label: string
  mark: string
}

export function TearTicketExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase
          api={copy.horizontalApi}
          name={copy.horizontalName}
          span="half"
        >
          <TearTicket
            stampLabel={copy.coatStamp}
            stub={<StubWords label={copy.coatStubLabel} mark={copy.coatStub} />}
            style={looks.ticket}
            tearLabel={copy.coatTear}
          >
            <TicketWords detail={copy.coatDetail} title={copy.coatTitle} />
          </TearTicket>
        </ExampleCase>

        <ExampleCase
          api={copy.verticalApi}
          name={copy.verticalName}
          span="half"
        >
          <TearTicket
            layout="vertical"
            stampLabel={copy.ferryStamp}
            stub={
              <StubWords label={copy.ferryStubLabel} mark={copy.ferryStub} />
            }
            style={looks.narrowTicket}
            tearLabel={copy.ferryTear}
          >
            <TicketWords detail={copy.ferryDetail} title={copy.ferryTitle} />
          </TearTicket>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.usedApi} name={copy.usedName} span="half">
          <TearTicket
            defaultTorn
            stampLabel={copy.usedStamp}
            stub={<StubWords label={copy.usedStubLabel} mark={copy.usedStub} />}
            style={looks.ticket}
          >
            <TicketWords detail={copy.usedDetail} title={copy.usedTitle} />
          </TearTicket>
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <TearTicket
            disabled
            stub={
              <StubWords
                label={copy.disabledStubLabel}
                mark={copy.disabledStub}
              />
            }
            style={looks.ticket}
          >
            <TicketWords
              detail={copy.disabledDetail}
              title={copy.disabledTitle}
            />
          </TearTicket>
        </ExampleCase>

        <ExampleCase api={copy.appApi} name={copy.appName} span="half">
          <LunchVoucher />
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={looks.ticket}>
            <DirectionProvider direction="rtl" entrance="none">
              <TearTicket
                stampLabel={copy.rtlStamp}
                stub={
                  <StubWords label={copy.rtlStubLabel} mark={copy.rtlStub} />
                }
                tearLabel={copy.rtlTear}
              >
                <TicketWords detail={copy.rtlDetail} title={copy.rtlTitle} />
              </TearTicket>
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function LunchVoucher() {
  const [isTorn, setIsTorn] = useState(false)

  function changeVoucher() {
    setIsTorn(isTorn == false)
  }

  function pickButtonLabel() {
    if (isTorn) {
      return copy.appBack
    }

    return copy.appUse
  }

  return (
    <View style={looks.withButton}>
      <TearTicket
        onTornChange={setIsTorn}
        stampLabel={copy.appStamp}
        stub={<StubWords label={copy.appStubLabel} mark={copy.appStub} />}
        torn={isTorn}
      >
        <TicketWords detail={copy.appDetail} title={copy.appTitle} />
      </TearTicket>

      <Button
        entrance="none"
        label={pickButtonLabel()}
        onPress={changeVoucher}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

function TicketWords({ title, detail }: TicketWordsProps) {
  return (
    <View style={looks.words}>
      <Text style={looks.title}>{title}</Text>
      <Text style={looks.quiet}>{detail}</Text>
    </View>
  )
}

function StubWords({ label, mark }: StubWordsProps) {
  return (
    <View style={looks.stub}>
      <Text style={looks.quiet}>{label}</Text>
      <Text style={looks.mark}>{mark}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  ticket: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  narrowTicket: {
    width: 210,
    alignSelf: 'center',
  },
  withButton: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
    alignItems: 'center',
    gap: 16,
  },
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  stub: {
    alignItems: 'center',
  },
  mark: {
    color: design.foreground,
    fontSize: 24,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.6,
    lineHeight: 30,
  },
})
