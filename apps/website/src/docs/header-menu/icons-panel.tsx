import type { Href } from 'expo-router'
import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import {
  BrandIcon,
  type BrandIconName,
  listBrandIconNames,
} from 'touchmade/brand-icon'
import { FileIcon, listFileIconKinds } from 'touchmade/file-icon'
import { Flag, listFlagCodes } from 'touchmade/flag'
import { Icon, type IconName, listIconNames } from 'touchmade/icon'
import { Illustration, type IllustrationSubject } from 'touchmade/illustrations'

import copy from '@/copy/site-header.json'

import { MenuBoard, MenuLink, MenuLive } from './menu-parts'

const words = copy.icons.sets

const iconNames: readonly IconName[] = [
  'heart',
  'camera',
  'map',
  'bell',
  'music',
  'cart',
  'sun',
  'key',
  'palette',
  'globe',
  'gift',
  'plane',
  'chart',
  'coffee',
  'trophy',
  'leaf',
]

const brandNames: readonly BrandIconName[] = [
  'claude',
  'chatgpt',
  'gemini',
  'mistral',
  'github',
  'npm',
  'figma',
  'slack',
  'google',
  'apple',
  'spotify',
  'discord',
  'notion',
  'gitlab',
  'copilot',
  'tiktok',
]

const flagCodes = [
  'IL',
  'US',
  'GB',
  'FR',
  'DE',
  'IT',
  'ES',
  'PT',
  'BR',
  'JP',
  'KR',
  'IN',
  'SE',
  'NL',
  'GR',
  'UA',
]

const fileKinds = [
  'pdf',
  'jpg',
  'mp4',
  'zip',
  'csv',
  'docx',
  'mp3',
  'json',
  'svg',
]

const sceneSubjects: readonly IllustrationSubject[] = [
  'box',
  'calendar',
  'chat',
  'cloud',
]

interface IconSet {
  title: string
  line: string
  href: Href
  count?: number
  sign: ReactNode
  wall: ReactNode
}

const lineIcons: IconSet = {
  ...words.icons,
  href: '/components/icon',
  count: listIconNames().length,
  sign: <Icon height={20} name="heart" width={20} />,
  wall: iconNames.map(function showIcon(name) {
    return (
      <WallCell key={name} perRow={4}>
        <Icon height={24} name={name} width={24} />
      </WallCell>
    )
  }),
}

const iconSets: readonly IconSet[] = [
  lineIcons,
  {
    ...words.brands,
    href: '/components/brand-icon',
    count: listBrandIconNames().length,
    sign: <BrandIcon name="figma" width={20} />,
    wall: brandNames.map(function showBrand(name) {
      return (
        <WallCell key={name} perRow={4}>
          <BrandIcon name={name} width={24} />
        </WallCell>
      )
    }),
  },
  {
    ...words.flags,
    href: '/components/flag',
    count: listFlagCodes().length,
    sign: <Flag code="IL" entrance="none" shape="circle" width={22} />,
    wall: flagCodes.map(function showFlag(code) {
      return (
        <WallCell key={code} perRow={4}>
          <Flag code={code} entrance="none" shape="circle" width={28} />
        </WallCell>
      )
    }),
  },
  {
    ...words.files,
    href: '/components/file-icon',
    count: listFileIconKinds().length,
    sign: <FileIcon entrance="none" height={24} kind="pdf" />,
    wall: fileKinds.map(function showFile(kind) {
      return (
        <WallCell key={kind} perRow={3}>
          <FileIcon entrance="none" height={40} kind={kind} />
        </WallCell>
      )
    }),
  },
  {
    ...words.scenes,
    href: '/components/illustrations',
    sign: <Icon height={20} name="picture" width={20} />,
    wall: sceneSubjects.map(function showScene(subject) {
      return (
        <WallCell key={subject} perRow={2}>
          <Illustration entrance="none" size="sm" subject={subject} />
        </WallCell>
      )
    }),
  },
]

// The sets of pictures, each with a wall of its real ones.
export function IconsPanel() {
  const [markedSet, setMarkedSet] = useState(lineIcons)

  return (
    <MenuBoard live={<IconWall set={markedSet} />}>
      {iconSets.map(function showSet(set) {
        return (
          <MenuLink
            key={set.title}
            count={set.count}
            href={set.href}
            isMarked={set.title == markedSet.title}
            isWide={true}
            line={set.line}
            sign={set.sign}
            title={set.title}
            onMark={function markSet() {
              setMarkedSet(set)
            }}
          />
        )
      })}
    </MenuBoard>
  )
}

function IconWall({ set }: { set: IconSet }) {
  return (
    <MenuLive href={set.href} title={set.title}>
      <View key={set.title} style={styles.wall}>
        {set.wall}
      </View>
    </MenuLive>
  )
}

interface WallCellProps {
  perRow: number
  children: ReactNode
}

function WallCell({ perRow, children }: WallCellProps) {
  const side = wallSide / perRow

  return (
    <View style={[styles.cell, { width: side, height: side }]}>{children}</View>
  )
}

const wallSide = 224

const styles = StyleSheet.create({
  wall: {
    width: wallSide,
    height: wallSide,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
