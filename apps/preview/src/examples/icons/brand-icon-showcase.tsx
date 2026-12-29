import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BrandIcon, type BrandIconName } from 'touchmade/brand-icon'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/brand-icon.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface ServiceProps {
  brand: BrandIconName
  title: string
  startsConnected: boolean
}

export function BrandIconShowcase() {
  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <Service
        brand="slack"
        startsConnected={true}
        title={copy.showcaseSlack}
      />
      <Service
        brand="figma"
        startsConnected={false}
        title={copy.showcaseFigma}
      />
      <Service
        brand="notion"
        startsConnected={false}
        title={copy.showcaseNotion}
      />
    </ShowcaseSheet>
  )
}

function Service({ brand, title, startsConnected }: ServiceProps) {
  const [isConnected, setIsConnected] = useState(startsConnected)

  function handlePress() {
    const willConnect = isConnected == false

    setIsConnected(willConnect)
  }

  return (
    <View style={looks.service}>
      <BrandIcon name={brand} width={24} />
      <Text style={looks.name}>{title}</Text>
      <ConnectButton isConnected={isConnected} onPress={handlePress} />
    </View>
  )
}

interface ConnectButtonProps {
  isConnected: boolean
  onPress: () => void
}

function ConnectButton({ isConnected, onPress }: ConnectButtonProps) {
  function readLabel() {
    if (isConnected) {
      return copy.showcaseDisconnect
    }

    return copy.showcaseConnect
  }

  const label = readLabel()

  return <Button label={label} size="sm" variant="outline" onPress={onPress} />
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
  },
  service: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    flex: 1,
    color: design.foreground,
    fontSize: 15,
  },
})
