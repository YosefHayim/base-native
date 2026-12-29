import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Glass } from 'touchmade/glass'
import { Icon, type IconName } from 'touchmade/icon'
import { ParallaxHeader } from 'touchmade/parallax-header'

import copy from '@/copy/parallax-header.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function ParallaxHeaderShowcase() {
  const [isSaved, setIsSaved] = useState(false)

  function changeSaved() {
    setIsSaved(isSaved == false)
  }

  return (
    <ShowcaseSheet>
      <View accessibilityLabel={copy.showcaseLabel} style={looks.phone}>
        <ParallaxHeader
          description={copy.showcaseLine}
          height={280}
          leading={
            <BarButton icon="chevron-left" label={copy.back} onPress={stay} />
          }
          picture={<MadeiraPicture place="waterfall" />}
          title={copy.showcaseTitle}
          trailing={<SaveButton isSaved={isSaved} onPress={changeSaved} />}
        >
          <View style={looks.page}>
            <View style={looks.facts}>
              {copy.showcaseFacts.map(function showFact(fact) {
                return (
                  <View key={fact.label} style={looks.fact}>
                    <Text style={looks.amount}>{fact.amount}</Text>
                    <Text style={looks.quiet}>{fact.label}</Text>
                  </View>
                )
              })}
            </View>

            <Text style={looks.quiet}>{copy.showcaseHint}</Text>

            {copy.showcaseParts.map(function showPart(part) {
              return (
                <View key={part.title} style={looks.part}>
                  <Text style={looks.partTitle}>{part.title}</Text>
                  <Text style={looks.words}>{part.words}</Text>
                </View>
              )
            })}
          </View>
        </ParallaxHeader>
      </View>
    </ShowcaseSheet>
  )
}

// The page in this picture has nothing before it to go back to.
function stay() {}

interface SaveButtonProps {
  isSaved: boolean
  onPress: () => void
}

function SaveButton({ isSaved, onPress }: SaveButtonProps) {
  if (isSaved) {
    return <BarButton icon="check" label={copy.saved} onPress={onPress} />
  }

  return <BarButton icon="bookmark" label={copy.save} onPress={onPress} />
}

interface BarButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

export function BarButton({ icon, label, onPress }: BarButtonProps) {
  return (
    <Glass layout="pill">
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        onPress={onPress}
        style={looks.barButton}
      >
        <Icon color={design.foreground} height={18} name={icon} width={18} />
      </Pressable>
    </Glass>
  )
}

const looks = StyleSheet.create({
  phone: {
    height: 460,
    overflow: 'hidden',
    margin: -24,
    borderRadius: 23,
    borderCurve: 'continuous',
  },
  barButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
  },
  page: {
    gap: 20,
    padding: 20,
    paddingBottom: 48,
  },
  facts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fact: {
    gap: 2,
  },
  amount: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  part: {
    gap: 4,
  },
  partTitle: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
  },
  words: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
})
