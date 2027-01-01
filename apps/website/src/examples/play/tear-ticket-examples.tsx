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
            words={{ used: copy.coatStamp, tearOffStub: copy.coatTear }}
            stub={<StubWords label={copy.coatStubLabel} mark={copy.coatStub} />}
            style={styles.ticket}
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
            words={{ used: copy.ferryStamp, tearOffStub: copy.ferryTear }}
            stub={
              <StubWords label={copy.ferryStubLabel} mark={copy.ferryStub} />
            }
            style={styles.narrowTicket}
          >
            <TicketWords detail={copy.ferryDetail} title={copy.ferryTitle} />
          </TearTicket>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.usedApi} name={copy.usedName} span="half">
          <TearTicket
            defaultTorn
            words={{ used: copy.usedStamp }}
            stub={<StubWords label={copy.usedStubLabel} mark={copy.usedStub} />}
            style={styles.ticket}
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
            style={styles.ticket}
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
          <View style={styles.ticket}>
            <DirectionProvider direction="rtl" entrance="none">
              <TearTicket
                words={{ used: copy.rtlStamp, tearOffStub: copy.rtlTear }}
                stub={
                  <StubWords label={copy.rtlStubLabel} mark={copy.rtlStub} />
                }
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
    <View style={styles.withButton}>
      <TearTicket
        onTornChange={setIsTorn}
        words={{ used: copy.appStamp }}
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
    <View style={styles.words}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.quiet}>{detail}</Text>
    </View>
  )
}

function StubWords({ label, mark }: StubWordsProps) {
  return (
    <View style={styles.stub}>
      <Text style={styles.quiet}>{label}</Text>
      <Text style={styles.mark}>{mark}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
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
