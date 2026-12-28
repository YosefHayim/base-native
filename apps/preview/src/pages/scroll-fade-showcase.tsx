import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { ScrollFade } from 'touchmade/scroll-fade'
import { Text } from 'touchmade/text'

import copy from '@/copy/scroll-fade.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const allKinds = [copy.allKinds, ...copy.kinds]

export function ScrollFadeShowcase() {
  const [chosenKind, setChosenKind] = useState(copy.allKinds)
  const shownBreads = copy.breads.filter(function isOfKind({ kind }) {
    return chosenKind == copy.allKinds || kind == chosenKind
  })

  return (
    <ShowcaseSheet>
      <View style={looks.head}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.note}>{copy.showcaseNote}</Text>
      </View>

      <View style={looks.order}>
        <ScrollFade
          contentStyle={looks.kinds}
          entrance="none"
          orientation="horizontal"
        >
          <View
            accessibilityLabel={copy.kindsLabel}
            accessibilityRole="radiogroup"
            style={looks.kinds}
          >
            {allKinds.map(function showKind(kind) {
              return (
                <Kind
                  isChosen={kind == chosenKind}
                  key={kind}
                  kind={kind}
                  onChoose={setChosenKind}
                />
              )
            })}
          </View>
        </ScrollFade>

        <ScrollFade
          entrance="none"
          fadeSize={56}
          // Another kind begins at its top.
          key={chosenKind}
          label={copy.breadsLabel}
          style={looks.breads}
        >
          {shownBreads.map(function showBread({ name, price }) {
            return (
              <View key={name} style={looks.bread}>
                <Text style={looks.breadName}>{name}</Text>
                <Text style={looks.price}>{price}</Text>
              </View>
            )
          })}
        </ScrollFade>
      </View>
    </ShowcaseSheet>
  )
}

interface KindProps {
  kind: string
  isChosen: boolean
  onChoose: (kind: string) => void
}

function Kind({ kind, isChosen, onChoose }: KindProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen }}
      aria-checked={isChosen}
      style={looks.kind}
      onPress={function choose() {
        onChoose(kind)
      }}
    >
      <View style={[looks.pill, isChosen && looks.chosenPill]}>
        <Text style={[looks.pillWords, isChosen && looks.chosenPillWords]}>
          {kind}
        </Text>
      </View>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  head: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  order: {
    gap: 6,
  },
  kinds: {
    flexDirection: 'row',
    gap: 6,
  },
  kind: {
    minHeight: 44,
    justifyContent: 'center',
    // What stands outside of it is cut off, so the ring of the keys stays inside.
    outlineOffset: -2,
  },
  pill: {
    height: 34,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 17,
    backgroundColor: design.secondary,
  },
  chosenPill: {
    backgroundColor: design.primary,
  },
  pillWords: {
    color: design.secondaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
  chosenPillWords: {
    color: design.primaryForeground,
  },
  breads: {
    height: 284,
    marginBottom: -12,
  },
  bread: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  breadName: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 16,
  },
  price: {
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
})
