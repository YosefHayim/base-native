import { theme } from 'base-native/theme'
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'

import copy from '@/copy/rest-review.json'
import { docsColors } from '@/docs/docs-colors'
import { PageThemeToggle } from '@/docs/page-theme-toggle'
import {
  type ReviewedControl,
  type ReviewedGroup,
  reviewedGroups,
} from '@/pages/rest-review-showcases'
import { ReviewTile, reviewScrollerId } from '@/pages/rest-review-tile'

const narrowestTwoColumnWindow = 900

interface GroupProps {
  group: ReviewedGroup
}

export function RestReviewScreen() {
  return (
    <View style={looks.screen}>
      <View style={looks.bar}>
        <ScrollView
          contentContainerStyle={looks.jumpLinks}
          horizontal
          role="navigation"
          showsHorizontalScrollIndicator={false}
          style={looks.jumpLinksArea}
        >
          {reviewedGroups.map(showJumpLink)}
        </ScrollView>

        <PageThemeToggle label={copy.changeTheme} />
      </View>

      <ScrollView
        id={reviewScrollerId}
        contentContainerStyle={looks.page}
        role="main"
      >
        <View style={looks.introduction}>
          <Text aria-level={1} role="heading" style={looks.title}>
            {copy.title}
          </Text>
          <Text style={looks.note}>{copy.note}</Text>
        </View>

        {reviewedGroups.map(showGroup)}
      </ScrollView>
    </View>
  )
}

function showJumpLink(group: ReviewedGroup) {
  return <JumpLink key={group.id} group={group} />
}

function showGroup(group: ReviewedGroup) {
  return <Group key={group.id} group={group} />
}

function JumpLink({ group }: GroupProps) {
  function jumpToGroup() {
    document.getElementById(group.id)?.scrollIntoView({ block: 'start' })
  }

  return (
    <Pressable
      accessibilityRole="link"
      onPress={jumpToGroup}
      style={looks.jumpLink}
    >
      <Text style={looks.jumpLinkLabel}>{group.title}</Text>
      <Text style={looks.jumpLinkNumbers}>{writeNumbers(group)}</Text>
    </Pressable>
  )
}

function Group({ group }: GroupProps) {
  const viewport = useWindowDimensions()
  const isWide = viewport.width >= narrowestTwoColumnWindow

  function showTile(control: ReviewedControl) {
    return <ReviewTile key={control.href} control={control} isWide={isWide} />
  }

  return (
    <View id={group.id} style={looks.group}>
      <Text aria-level={2} role="heading" style={looks.groupTitle}>
        {group.title}
      </Text>
      <View style={looks.tiles}>{group.controls.map(showTile)}</View>
    </View>
  )
}

function writeNumbers(group: ReviewedGroup) {
  const firstNumber = group.controls[0]?.number
  const lastNumber = group.controls.at(-1)?.number.split(', ').at(-1)

  return `${firstNumber} to ${lastNumber}`
}

const looks = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: docsColors.hairline,
  },
  jumpLinksArea: {
    flex: 1,
  },
  jumpLinks: {
    gap: 4,
  },
  jumpLink: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  jumpLinkLabel: {
    color: theme.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  jumpLinkNumbers: {
    color: theme.mutedForeground,
    fontSize: 12,
  },
  page: {
    width: '100%',
    maxWidth: 1360,
    alignSelf: 'center',
    gap: 56,
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 120,
  },
  introduction: {
    gap: 8,
  },
  title: {
    color: theme.foreground,
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: -1,
  },
  note: {
    color: theme.mutedForeground,
    fontSize: 16,
  },
  group: {
    gap: 20,
    paddingTop: 16,
  },
  groupTitle: {
    color: theme.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 40,
  },
})
