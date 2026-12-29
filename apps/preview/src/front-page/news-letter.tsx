import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Envelope } from 'touchmade/envelope'

import { newsMessages } from '@/docs/news/news'
import { HoverLink } from '@/docs/shell/hover-link'

import words from './words.json'

const { letter } = words.news

// The kit's own envelope. The letter says what the bar at the top of the website
// says, so it is never older than the news.
export function NewsLetter() {
  return (
    <Envelope
      label={letter.open}
      sealLetter={letter.seal}
      words={{ putBack: letter.putBack }}
    >
      <View style={looks.letter}>
        <Text style={looks.sender}>{letter.sender}</Text>
        <Text style={looks.title}>{letter.title}</Text>
        {newsMessages.map(function showNews({ id, text, linkLabel, href }) {
          return (
            <View key={id} style={looks.news}>
              <Text style={looks.text}>{text}</Text>
              <HoverLink
                href={href}
                hoveredStyle={looks.hoveredLink}
                style={looks.link}
              >
                <Text style={looks.linkWords}>{linkLabel}</Text>
              </HoverLink>
            </View>
          )
        })}
      </View>
    </Envelope>
  )
}

const looks = StyleSheet.create({
  letter: {
    alignItems: 'stretch',
  },
  sender: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  title: {
    marginTop: 2,
    marginBottom: 14,
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
    lineHeight: 30,
  },
  news: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  text: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  link: {
    minHeight: 40,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  hoveredLink: {
    opacity: 0.7,
  },
  linkWords: {
    color: design.primaryInk,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
})
