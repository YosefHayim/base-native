import { StyleSheet, Text, View } from 'react-native'
import { CreditCard } from 'touchmade/credit-card'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import { FrozenCard } from 'touchmade/frozen-card'

import copy from '@/copy/frozen-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface TileProps {
  title: string
  text: string
}

export function FrozenCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.cardsNote} title={copy.cardsTitle}>
        <ExampleCase api={copy.frozenApi} name={copy.frozenName} span="half">
          <FrozenCard defaultFrozen label={copy.showcase.label}>
            <BankCard />
          </FrozenCard>
        </ExampleCase>

        <ExampleCase api={copy.clearApi} name={copy.clearName} span="half">
          <FrozenCard label={copy.showcase.label}>
            <BankCard />
          </FrozenCard>
        </ExampleCase>

        <ExampleCase api={copy.tileApi} name={copy.tileName} span="half">
          <FrozenCard
            defaultFrozen
            freezeLabel={copy.tileFreeze}
            label={copy.tileLabel}
            style={styles.tileWidth}
            thawLabel={copy.tileThaw}
          >
            <Tile text={copy.tileText} title={copy.tileTitle} />
          </FrozenCard>
        </ExampleCase>

        <ExampleCase
          api={copy.stubbornApi}
          name={copy.stubbornName}
          span="half"
        >
          <FrozenCard defaultFrozen label={copy.showcase.label} thawAt={0.8}>
            <BankCard />
          </FrozenCard>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <FrozenCard defaultFrozen disabled label={copy.showcase.label}>
            <BankCard />
          </FrozenCard>
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={styles.tileWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <FrozenCard
                defaultFrozen
                freezeLabel={copy.rtlFreeze}
                label={copy.rtlLabel}
                thawLabel={copy.rtlThaw}
              >
                <Tile text={copy.rtlText} title={copy.rtlTitle} />
              </FrozenCard>
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function BankCard() {
  return (
    <CreditCard
      company={copy.showcase.company}
      entrance="none"
      expiry={copy.showcase.expiry}
      holder={copy.showcase.holder}
      lastDigits={copy.showcase.lastDigits}
      width={256}
    />
  )
}

function Tile({ title, text }: TileProps) {
  return (
    <View style={styles.tile}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  tileWidth: {
    width: '100%',
    maxWidth: 300,
    alignSelf: 'center',
  },
  tile: {
    gap: 4,
    padding: 20,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusExtraLarge,
    backgroundColor: design.card,
  },
  title: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
  },
  text: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
