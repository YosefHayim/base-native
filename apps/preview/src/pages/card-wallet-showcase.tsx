import { type ReactNode, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { CardWallet, type CardWalletCard } from 'touchmade/card-wallet'
import { design } from 'touchmade/design'

import copy from '@/copy/card-wallet.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface CardColors {
  paper: string
  ink: string
}

interface CardWords {
  name: string
  kind: string
  main: string
  detail: string
}

interface PrintedCardProps {
  colors: CardColors
  words: CardWords
  children: ReactNode
}

interface PlainCardProps {
  colors: CardColors
  name: string
  kind: string
}

interface ArtProps {
  colors: CardColors
}

export function CardWalletShowcase() {
  const [openCardId, setOpenCardId] = useState<string | null>(null)

  return (
    <ShowcaseSheet>
      <WalletNews openCardId={openCardId} />

      <CardWallet
        cards={everydayCards}
        label={copy.walletLabel}
        onValueChange={setOpenCardId}
        words={{ putBack: copy.putBack }}
        value={openCardId}
      />
    </ShowcaseSheet>
  )
}

interface WalletNewsProps {
  openCardId: string | null
}

function WalletNews({ openCardId }: WalletNewsProps) {
  const news = pickNews(openCardId)

  return (
    <View accessibilityLiveRegion="polite" style={looks.news}>
      <Text style={looks.newsTitle}>{news.title}</Text>
      <Text style={looks.newsDetail}>{news.detail}</Text>
    </View>
  )
}

function pickNews(openCardId: string | null) {
  for (const [cardId, words] of Object.entries(copy.cards)) {
    if (cardId == openCardId) {
      return { title: words.news, detail: words.newsDetail }
    }
  }

  return { title: copy.showcaseTitle, detail: copy.showcaseHint }
}

function PrintedCard({ colors, words, children }: PrintedCardProps) {
  const ink = { color: colors.ink }

  return (
    <View style={[looks.card, { backgroundColor: colors.paper }]}>
      {children}

      <CardTop colors={colors} kind={words.kind} name={words.name} />

      <View style={looks.cardFoot}>
        <Text numberOfLines={1} style={[looks.main, ink]}>
          {words.main}
        </Text>
        <Text numberOfLines={1} style={[looks.small, ink]}>
          {words.detail}
        </Text>
      </View>
    </View>
  )
}

export function PlainCard({ colors, name, kind }: PlainCardProps) {
  return (
    <View style={[looks.card, { backgroundColor: colors.paper }]}>
      <CardTop colors={colors} kind={kind} name={name} />
    </View>
  )
}

function CardTop({ colors, name, kind }: PlainCardProps) {
  const ink = { color: colors.ink }

  return (
    <View style={looks.cardTop}>
      <Text numberOfLines={1} style={[looks.name, ink]}>
        {name}
      </Text>
      <Text numberOfLines={1} style={[looks.small, ink]}>
        {kind}
      </Text>
    </View>
  )
}

const RAIL_LINE = 'M66 120V88Q66 40 114 40H160'

function RailArt({ colors }: ArtProps) {
  return (
    <Svg height={110} style={looks.art} viewBox="0 0 150 110" width={150}>
      <Path
        d={RAIL_LINE}
        fill="none"
        stroke={colors.ink}
        strokeOpacity={0.2}
        strokeWidth={14}
      />
      <Path d={RAIL_LINE} fill="none" stroke={colors.ink} strokeWidth={2} />
      <Circle
        cx={66}
        cy={86}
        fill={colors.paper}
        r={5}
        stroke={colors.ink}
        strokeWidth={2}
      />
      <Circle cx={116} cy={40} fill={colors.ink} r={6} />
    </Svg>
  )
}

function GymArt({ colors }: ArtProps) {
  return (
    <Svg height={130} style={looks.art} viewBox="0 0 130 130" width={130}>
      <Circle cx={92} cy={86} fill={colors.ink} fillOpacity={0.1} r={62} />
      <Circle cx={92} cy={86} fill={colors.ink} fillOpacity={0.12} r={44} />
      <Circle cx={92} cy={86} fill={colors.ink} r={24} />
      <Circle cx={92} cy={86} fill={colors.paper} r={7} />
    </Svg>
  )
}

const BOOK_SPINES = [
  { left: 0, width: 13, height: 56, opacity: 0.9 },
  { left: 16, width: 18, height: 72, opacity: 0.32 },
  { left: 37, width: 10, height: 64, opacity: 0.6 },
  { left: 50, width: 20, height: 48, opacity: 0.2 },
  { left: 73, width: 12, height: 80, opacity: 0.9 },
  { left: 88, width: 16, height: 60, opacity: 0.4 },
]

function LibraryArt({ colors }: ArtProps) {
  return (
    <Svg height={84} style={looks.art} viewBox="0 0 122 84" width={122}>
      {BOOK_SPINES.map(function drawSpine(spine) {
        return (
          <Rect
            fill={colors.ink}
            fillOpacity={spine.opacity}
            height={spine.height + 4}
            key={spine.left}
            rx={2}
            width={spine.width}
            x={spine.left}
            y={84 - spine.height}
          />
        )
      })}
    </Svg>
  )
}

function BankArt({ colors }: ArtProps) {
  return (
    <Svg height={130} style={looks.art} viewBox="0 0 160 130" width={160}>
      <Circle cx={74} cy={122} fill={colors.ink} fillOpacity={0.09} r={70} />
      <Circle cx={128} cy={122} fill={colors.ink} fillOpacity={0.12} r={70} />
      <Path
        d="M118 26q5 8 0 16M125 22q8 12 0 24M132 18q11 16 0 32"
        fill="none"
        stroke={colors.ink}
        strokeLinecap="round"
        strokeOpacity={0.85}
        strokeWidth={2}
      />
    </Svg>
  )
}

// Real cards keep their print in the dark, so these do not follow the design.
export const cardColors = {
  pine: { paper: '#3d5f52', ink: '#eef4ee' },
  sand: { paper: '#dccfb6', ink: '#3b3326' },
  clay: { paper: '#ad5f47', ink: '#fff3ea' },
  midnight: { paper: '#222d42', ink: '#eef0f6' },
}

export const everydayCards: readonly CardWalletCard[] = [
  {
    id: 'train',
    label: `${copy.cards.train.name}, ${copy.cards.train.kind}`,
    content: (
      <PrintedCard colors={cardColors.pine} words={copy.cards.train}>
        <RailArt colors={cardColors.pine} />
      </PrintedCard>
    ),
  },
  {
    id: 'gym',
    label: `${copy.cards.gym.name}, ${copy.cards.gym.kind}`,
    content: (
      <PrintedCard colors={cardColors.sand} words={copy.cards.gym}>
        <GymArt colors={cardColors.sand} />
      </PrintedCard>
    ),
  },
  {
    id: 'library',
    label: `${copy.cards.library.name}, ${copy.cards.library.kind}`,
    content: (
      <PrintedCard colors={cardColors.clay} words={copy.cards.library}>
        <LibraryArt colors={cardColors.clay} />
      </PrintedCard>
    ),
  },
  {
    id: 'bank',
    label: `${copy.cards.bank.name}, ${copy.cards.bank.kind}`,
    content: (
      <PrintedCard colors={cardColors.midnight} words={copy.cards.bank}>
        <BankArt colors={cardColors.midnight} />
      </PrintedCard>
    ),
  },
]

const looks = StyleSheet.create({
  news: {
    gap: 4,
  },
  newsTitle: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  newsDetail: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  card: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  cardTop: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardFoot: {
    gap: 3,
    paddingBottom: 15,
  },
  name: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  main: {
    fontSize: 19,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  small: {
    fontSize: 12.5,
    opacity: 0.78,
  },
  art: {
    position: 'absolute',
    bottom: 0,
    end: 0,
  },
})
