import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { Marquee } from 'touchmade/marquee'

import copy from '@/copy/marquee.json'

export function MarqueeCardPicture() {
  return (
    <Marquee gap={32} label={copy.partnersLabel}>
      {copy.partners.map(function showPartner(partner) {
        return (
          <Text key={partner} style={looks.partner}>
            {partner}
          </Text>
        )
      })}
    </Marquee>
  )
}

const looks = StyleSheet.create({
  partner: {
    color: design.mutedForeground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
})
