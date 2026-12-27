import { design } from 'base-native/design'
import { Marquee } from 'base-native/marquee'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/marquee.json'
import { docsColors } from '@/docs/docs-colors'

export function MarqueeShowcase() {
  const [openReviewId, setOpenReviewId] = useState('ines')

  const openReview = copy.showcaseReviews.find(function isOpen(review) {
    return review.id == openReviewId
  })

  return (
    <View style={looks.panel}>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcasePlace}</Text>
      </View>

      <Marquee gap={12} label={copy.showcaseLabel} style={looks.reviews}>
        {copy.showcaseReviews.map(function showReview(review) {
          const isOpen = review.id == openReviewId

          function openThisReview() {
            setOpenReviewId(review.id)
          }

          return (
            <Pressable
              accessibilityRole="button"
              aria-pressed={isOpen}
              key={review.id}
              onPress={openThisReview}
              style={[looks.review, isOpen && looks.openReview]}
            >
              <Text style={looks.short}>{review.short}</Text>
              <Text style={looks.line}>{review.guest}</Text>
            </Pressable>
          )
        })}
      </Marquee>

      {openReview != null && (
        <View accessibilityLiveRegion="polite" style={looks.whole}>
          <Text style={looks.wholeText}>{openReview.whole}</Text>
          <Text style={looks.line}>
            {`${openReview.guest}, ${openReview.date}`}
          </Text>
        </View>
      )}
    </View>
  )
}

const looks = StyleSheet.create({
  panel: {
    width: '100%',
    maxWidth: 640,
    paddingVertical: 28,
    gap: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  heading: {
    gap: 4,
    paddingHorizontal: 28,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  reviews: {
    paddingVertical: 4,
  },
  review: {
    width: 216,
    minHeight: 104,
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  openReview: {
    borderColor: design.primaryInk,
  },
  short: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 21,
  },
  whole: {
    minHeight: 76,
    gap: 8,
    paddingHorizontal: 28,
  },
  wholeText: {
    maxWidth: 460,
    color: design.foreground,
    fontSize: 16,
    lineHeight: 24,
  },
})
