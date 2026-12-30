import { type ReactNode, useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { MenuButton, MenuButtonItem } from 'touchmade/menu-button'

import copy from '@/copy/menu-button.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

interface ExampleBarProps {
  startsWithButton?: boolean
  children: ReactNode
}

interface VisitMenuProps {
  iconSize?: number
  onChoose?: (label: string) => void
}

function ExampleBar({ startsWithButton = false, children }: ExampleBarProps) {
  return (
    <View style={[styles.bar, startsWithButton && styles.barFromStart]}>
      <Text style={styles.brand}>{copy.brand}</Text>
      {children}
    </View>
  )
}

function VisitMenu({ iconSize = 24, onChoose }: VisitMenuProps) {
  function showRow({ label, note }: VisitRow) {
    function choose() {
      onChoose?.(label)
    }

    return (
      <MenuButtonItem
        key={label}
        label={label}
        onPress={choose}
        {...(note != null && { note })}
      />
    )
  }

  return (
    <MenuButton entrance="none" iconSize={iconSize} label={copy.menu}>
      {visitRows.map(showRow)}
    </MenuButton>
  )
}

function EndExample() {
  const [openedRow, setOpenedRow] = useState<string | null>(null)

  return (
    <View style={styles.sample}>
      <ExampleBar>
        <VisitMenu onChoose={setOpenedRow} />
      </ExampleBar>

      {openedRow != null && (
        <Text style={styles.opened}>{copy.opened + openedRow}</Text>
      )}
    </View>
  )
}

function LongExample() {
  return (
    <ExampleBar>
      <MenuButton entrance="none" label={copy.menu}>
        {copy.cities.map(function showCity(city) {
          return <MenuButtonItem key={city} label={city} />
        })}
        <View style={styles.line} />
        <Button entrance="none" label={copy.signIn} />
      </MenuButton>
    </ExampleBar>
  )
}

export function MenuButtonExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sidesNote} title={copy.sidesTitle}>
        <ExampleCase api={copy.endApi} name={copy.endName} span="half">
          <EndExample />
        </ExampleCase>

        <ExampleCase line={copy.startLine} name={copy.startName} span="half">
          <ExampleBar startsWithButton={true}>
            <VisitMenu />
          </ExampleBar>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.rowsNote} title={copy.rowsTitle}>
        <ExampleCase line={copy.longLine} name={copy.longName} span="full">
          <LongExample />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="third">
          <ExampleBar>
            <VisitMenu iconSize={18} />
          </ExampleBar>
        </ExampleCase>

        <ExampleCase api={copy.usualApi} name={copy.usualName} span="third">
          <ExampleBar>
            <VisitMenu iconSize={24} />
          </ExampleBar>
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="third">
          <ExampleBar>
            <VisitMenu iconSize={44} />
          </ExampleBar>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

interface VisitRow {
  label: string
  note?: string
}

const visitRows: readonly VisitRow[] = [
  { label: copy.treatments, note: copy.treatmentsNote },
  { label: copy.book },
  { label: copy.team, note: copy.teamNote },
  { label: copy.giftCards },
  { label: copy.findUs, note: copy.findUsNote },
]

const styles = StyleSheet.create({
  sample: {
    width: '100%',
    gap: design.captionGap,
  },
  bar: {
    width: '100%',
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingStart: 18,
    paddingEnd: 8,
    borderRadius: 16,
    backgroundColor: design.background,
  },
  barFromStart: {
    flexDirection: 'row-reverse',
    justifyContent: 'flex-end',
    paddingStart: 8,
    paddingEnd: 18,
  },
  brand: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  opened: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  line: {
    height: 1,
    marginVertical: 12,
    backgroundColor: design.border,
  },
})
