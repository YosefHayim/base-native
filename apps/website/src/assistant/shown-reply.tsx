import type { Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import { HoverLink } from '@/docs/shell/hover-link'

import { ComponentCard } from './component-card'
import type { AssistantAnswer, AssistantReply } from './service'
import { readReplyWords, words } from './words'

interface ShownReplyProps {
  reply: AssistantReply
  onSearch: () => void
}

export function ShownReply({ reply, onSearch }: ShownReplyProps) {
  const needsSearch =
    reply.kind == 'withheld' ||
    reply.kind == 'too-many' ||
    reply.kind == 'resting'

  return (
    <>
      <Bubble variant="secondary">
        <BubbleContent>{readReplyWords(reply)}</BubbleContent>
      </Bubble>

      {reply.kind == 'answer' && <FoundThings answer={reply} />}

      {needsSearch && (
        <Button
          icon={<Icon height={16} name="search" width={16} />}
          label={words.search}
          size="sm"
          style={styles.search}
          variant="outline"
          onPress={onSearch}
        />
      )}
    </>
  )
}

interface FoundThingsProps {
  answer: AssistantAnswer
}

function FoundThings({ answer }: FoundThingsProps) {
  return (
    <>
      {answer.components.map(function showComponent({ name, installCommand }) {
        return (
          <ComponentCard
            installCommand={installCommand}
            key={name}
            name={name}
          />
        )
      })}

      {answer.pages.length > 0 && (
        <View style={styles.pages}>
          {answer.pages.map(function showPage({ address, title }) {
            return (
              <HoverLink
                hoveredStyle={styles.hoveredPage}
                href={address as Href}
                key={address}
                style={styles.page}
              >
                <Icon height={16} name="file-text" width={16} />
                <Text style={styles.pageTitle}>{title}</Text>
              </HoverLink>
            )
          })}
        </View>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  search: {
    alignSelf: 'flex-start',
  },
  pages: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  page: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  hoveredPage: {
    borderColor: design.ring,
  },
  pageTitle: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
