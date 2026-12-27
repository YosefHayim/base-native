import { type Direction, DirectionProvider } from 'base-native/direction'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import type { MarkerStrength } from 'base-native/moving-marker-shape'
import { Slider } from 'base-native/slider'
import { Switch } from 'base-native/switch'
import { TabBar, type TabBarTab } from 'base-native/tab-bar'
import { Tabs, TabsList, TabsTrigger } from 'base-native/tabs'
import { theme } from 'base-native/theme'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { type ReactNode, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/liquid.json'
import { docsColors } from '@/docs/docs-colors'
import { PageTitle } from '@/docs/page-title'

import { type LiquidChoice, LiquidChoices } from './choices'
import { LiquidMenu, type MenuChoice } from './menu'
import { LiquidSlider, LiquidSwitch } from './thumbs'

interface RowProps {
  title: string
  today: ReactNode
  liquid: ReactNode
  // An open menu lies over the row below it.
  isOnTop?: boolean
}

interface SideProps {
  name: string
  children: ReactNode
}

const BAR_CHOICES: readonly LiquidChoice[] = [
  { name: 'home', label: 'Home', icon: 'home' },
  { name: 'search', label: 'Search', icon: 'search' },
  { name: 'alerts', label: 'Alerts', icon: 'bell' },
  { name: 'saved', label: 'Saved', icon: 'bookmark' },
  { name: 'settings', label: 'Settings', icon: 'settings' },
]

const MENU_CHOICES: readonly MenuChoice[] = [
  { icon: 'edit', label: 'New invoice' },
  { icon: 'copy', label: 'Duplicate' },
  { icon: 'upload', label: 'Import' },
  { icon: 'share', label: 'Share' },
]

export function LiquidScreen() {
  const [strength, setStrength] = useState<MarkerStrength>('calm')
  const [direction, setDirection] = useState<Direction>('ltr')
  const [isSwitchOn, setIsSwitchOn] = useState(true)

  function changeStrength(nextStrength: string) {
    if (isStrength(nextStrength)) {
      setStrength(nextStrength)
    }
  }

  function changeDirection(nextDirection: string) {
    if (nextDirection == 'ltr' || nextDirection == 'rtl') {
      setDirection(nextDirection)
    }
  }

  return (
    <View style={looks.page}>
      <PageTitle title={copy.title} />

      <View style={looks.heading}>
        <Text aria-level={1} role="heading" style={looks.title}>
          {copy.title}
        </Text>
        <Text style={looks.line}>{copy.description}</Text>
      </View>

      <View style={looks.settings}>
        <ToggleGroup
          entrance="none"
          onValueChange={changeStrength}
          type="single"
          value={strength}
          variant="outline"
        >
          {copy.strengths.map(showToggle)}
        </ToggleGroup>

        <ToggleGroup
          entrance="none"
          onValueChange={changeDirection}
          type="single"
          value={direction}
          variant="outline"
        >
          <ToggleGroupItem value="ltr">{copy.leftToRight}</ToggleGroupItem>
          <ToggleGroupItem value="rtl">{copy.rightToLeft}</ToggleGroupItem>
        </ToggleGroup>
      </View>

      <DirectionProvider
        direction={direction}
        entrance="none"
        key={direction}
        style={looks.rows}
      >
        <Row
          liquid={
            <LiquidChoices
              choices={copy.group}
              label={copy.groupTitle}
              strength={strength}
              variant="group"
            />
          }
          title={copy.groupTitle}
          today={
            <ToggleGroup defaultValue="day" entrance="none" type="single">
              {copy.group.map(showToggle)}
            </ToggleGroup>
          }
        />

        <Row
          liquid={
            <LiquidChoices
              choices={copy.tabs}
              label={copy.tabsTitle}
              strength={strength}
              variant="tabs"
            />
          }
          title={copy.tabsTitle}
          today={
            <Tabs defaultValue="all" entrance="none">
              <TabsList>{copy.tabs.map(showTab)}</TabsList>
            </Tabs>
          }
        />

        <Row
          liquid={
            <LiquidChoices
              choices={BAR_CHOICES}
              label={copy.barTitle}
              strength={strength}
              variant="tab-bar"
            />
          }
          title={copy.barTitle}
          today={
            <TabBar
              defaultValue="home"
              entrance="none"
              tabs={BAR_CHOICES.map(readTab)}
            />
          }
        />

        <Row
          liquid={<LiquidSwitch label={copy.switchLabel} strength={strength} />}
          title={copy.switchTitle}
          today={
            <Switch
              checked={isSwitchOn}
              entrance="none"
              onCheckedChange={setIsSwitchOn}
            />
          }
        />

        <Row
          liquid={<LiquidSlider label={copy.sliderLabel} strength={strength} />}
          title={copy.sliderTitle}
          today={<Slider defaultValue={[40]} entrance="none" />}
        />

        <Row
          isOnTop={true}
          liquid={
            <LiquidMenu
              choices={MENU_CHOICES}
              label={copy.menuLabel}
              strength={strength}
            />
          }
          title={copy.menuTitle}
          today={
            <DropdownMenu entrance="none">
              <DropdownMenuTrigger style={looks.trigger}>
                <Text style={looks.triggerLabel}>{copy.menuLabel}</Text>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {MENU_CHOICES.map(showMenuItem)}
              </DropdownMenuContent>
            </DropdownMenu>
          }
        />
      </DirectionProvider>
    </View>
  )
}

function Row({ title, today, liquid, isOnTop = false }: RowProps) {
  return (
    <View style={[looks.row, isOnTop && looks.rowOnTop]}>
      <Text aria-level={2} role="heading" style={looks.rowTitle}>
        {title}
      </Text>
      <View style={looks.sides}>
        <Side name={copy.today}>{today}</Side>
        <Side name={copy.liquid}>{liquid}</Side>
      </View>
    </View>
  )
}

function Side({ name, children }: SideProps) {
  return (
    <View style={looks.side}>
      <Text style={looks.sideName}>{name}</Text>
      <View style={looks.stage}>{children}</View>
    </View>
  )
}

function showToggle(choice: LiquidChoice) {
  return (
    <ToggleGroupItem key={choice.name} value={choice.name}>
      {choice.label}
    </ToggleGroupItem>
  )
}

function showTab(choice: LiquidChoice) {
  return (
    <TabsTrigger key={choice.name} value={choice.name}>
      {choice.label}
    </TabsTrigger>
  )
}

function showMenuItem(choice: MenuChoice) {
  return <DropdownMenuItem key={choice.label}>{choice.label}</DropdownMenuItem>
}

function readTab({ name, label, icon = 'home' }: LiquidChoice): TabBarTab {
  return { name, label, icon, count: null, hasDot: false }
}

function isStrength(strength: string): strength is MarkerStrength {
  return strength == 'calm' || strength == 'soft' || strength == 'lively'
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: 1000,
    gap: 36,
  },
  heading: {
    gap: 12,
  },
  title: {
    color: theme.foreground,
    fontSize: 40,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 46,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 16,
    lineHeight: 26,
  },
  settings: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  rows: {
    gap: 32,
  },
  row: {
    gap: 12,
  },
  rowOnTop: {
    zIndex: 1,
    paddingBottom: 120,
  },
  rowTitle: {
    color: theme.foreground,
    fontSize: 18,
    fontWeight: '600',
  },
  sides: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  side: {
    flexGrow: 1,
    flexBasis: 300,
    gap: 8,
  },
  sideName: {
    color: theme.mutedForeground,
    fontSize: 14,
  },
  stage: {
    minHeight: 136,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  trigger: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
})
