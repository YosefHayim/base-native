import { design } from 'base-native/design'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import en from '../en.json'
import { docsColors } from './docs-colors'

export interface PageSection {
  id: string
  title: string
}

interface OnThisPageProps {
  sections: readonly PageSection[]
}

interface SectionLinkProps {
  section: PageSection
  isCurrent: boolean
}

export function OnThisPage({ sections }: OnThisPageProps) {
  const [currentId, setCurrentId] = useState(sections[0]?.id)

  useEffect(
    function followScrolling() {
      if (typeof IntersectionObserver == 'undefined') {
        return
      }

      function markSectionAtTop(entries: IntersectionObserverEntry[]) {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setCurrentId(entry.target.id)
          }
        }
      }

      const observer = new IntersectionObserver(markSectionAtTop, {
        rootMargin: '-10% 0px -75% 0px',
      })

      for (const section of sections) {
        const sectionElement = document.getElementById(section.id)

        if (sectionElement != null) {
          observer.observe(sectionElement)
        }
      }

      return function stopFollowing() {
        observer.disconnect()
      }
    },
    [sections],
  )

  function showSection(section: PageSection) {
    return (
      <SectionLink
        key={section.id}
        isCurrent={section.id == currentId}
        section={section}
      />
    )
  }

  return (
    <View
      accessibilityLabel={en.onThisPage}
      role="navigation"
      style={looks.list}
    >
      <Text style={looks.title}>{en.onThisPage}</Text>
      <View style={looks.links}>{sections.map(showSection)}</View>
    </View>
  )
}

function SectionLink({ section, isCurrent }: SectionLinkProps) {
  function handlePress() {
    document.getElementById(section.id)?.scrollIntoView({ block: 'start' })
  }

  return (
    <Pressable
      accessibilityRole="link"
      style={[looks.link, isCurrent && looks.currentLink]}
      onPress={handlePress}
    >
      <Text style={[looks.label, isCurrent && looks.currentLabel]}>
        {section.title}
      </Text>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  list: {
    gap: 12,
  },
  title: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '600',
  },
  links: {
    borderStartWidth: 1,
    borderStartColor: docsColors.hairline,
  },
  link: {
    marginStart: -1,
    paddingStart: 14,
    paddingVertical: 5,
    borderStartWidth: 1,
    borderStartColor: design.transparent,
  },
  currentLink: {
    borderStartColor: docsColors.accent,
  },
  label: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  currentLabel: {
    color: design.foreground,
    fontWeight: '500',
  },
})
