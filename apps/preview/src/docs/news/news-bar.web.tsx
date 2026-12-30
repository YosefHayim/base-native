import { Link } from 'expo-router'
import { useEffect } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/site-header.json'

import { docsColors } from '@/docs/theme/docs-colors'
import {
  type NewsMessage,
  newsMessages,
  pickNextId,
  pickShownNews,
  readClosedIds,
  saveClosedIds,
} from './news'
import { NEWS_HEIGHT } from './news-rules'

const NEXT_MESSAGE_MILLISECONDS = 7000

// The thin bar at the very top. Which message is seen stands on the root of the
// page and not in here, because it is decided before React is awake.
export function NewsBar() {
  useEffect(showFirstMessage, [])
  useEffect(changeMessages, [])

  return (
    <View
      accessibilityLabel={copy.news}
      id="news-bar"
      role="region"
      style={styles.bar}
    >
      <View id="news-messages" style={styles.messages}>
        {newsMessages.map(showMessage)}
      </View>

      <Pressable
        accessibilityLabel={copy.closeNews}
        role="button"
        style={styles.close}
        onPress={closeNews}
      >
        <Icon
          color={docsColors.newsWords}
          height={14}
          name="close"
          width={14}
        />
      </Pressable>
    </View>
  )
}

function showMessage({ id, text, linkLabel, href }: NewsMessage) {
  return (
    <Link key={id} href={href} asChild>
      <Pressable id={`news-${id}`} style={styles.message}>
        <Text numberOfLines={1} style={styles.text}>
          {text}
        </Text>
        <View style={styles.link}>
          <Text style={styles.linkLabel} testID="news-link-words">
            {linkLabel}
          </Text>
          <View testID="news-arrow">
            <Icon
              color={docsColors.newsAccent}
              height={14}
              name="arrow-right"
              width={14}
            />
          </View>
        </View>
      </Pressable>
    </Link>
  )
}

function listShownIds() {
  const shownNews = pickShownNews(newsMessages, new Date(), readClosedIds())

  return shownNews.map(function readId({ id }) {
    return id
  })
}

// A built page has decided already. See writeEarlyNewsScript.
function showFirstMessage() {
  const root = document.documentElement

  if (root.hasAttribute('data-news') == false) {
    root.setAttribute('data-news', listShownIds()[0] ?? 'none')
  }
}

function closeNews() {
  const root = document.documentElement

  saveClosedIds([...readClosedIds(), ...listShownIds()])
  root.setAttribute('data-news', 'none')
}

// Calmly from one message to the next, unless somebody is reading it, looks at
// another tab, or asked for less motion.
function changeMessages() {
  const bar = document.getElementById('news-bar')
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  function showNextMessage() {
    const root = document.documentElement
    const shownIds = listShownIds()
    const nextId = pickNextId(shownIds, root.getAttribute('data-news'))

    const isBeingRead =
      bar?.matches(':hover') == true || bar?.matches(':focus-within') == true

    if (isBeingRead || document.hidden || lessMotion.matches) {
      return
    }

    if (nextId != null && shownIds.length > 1) {
      root.setAttribute('data-news-turned', '')
      root.setAttribute('data-news', nextId)
    }
  }

  const timer = setInterval(showNextMessage, NEXT_MESSAGE_MILLISECONDS)

  return function stopChanging() {
    clearInterval(timer)
  }
}

const styles = StyleSheet.create({
  bar: {
    height: NEWS_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: docsColors.newsGround,
  },
  messages: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  message: {
    maxWidth: '100%',
    height: NEWS_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    outlineColor: docsColors.newsWords,
    outlineOffset: -3,
  },
  text: {
    flexShrink: 1,
    color: docsColors.newsWords,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 20,
  },
  link: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  linkLabel: {
    color: docsColors.newsAccent,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 20,
  },
  close: {
    width: 44,
    height: NEWS_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    outlineColor: docsColors.newsWords,
    outlineOffset: -3,
  },
})
