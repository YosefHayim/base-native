import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { CrossFade } from 'touchmade/cross-fade'
import type { Design } from 'touchmade/design'
import { useDesign, useStyles } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'
import type { CartItem } from 'touchmade/parts/cart-items'
import { ScreenButton } from 'touchmade/parts/screen-button'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { ProductOptions } from 'touchmade/product-options'
import { RatingStars } from 'touchmade/rating-stars'
import {
  type ReviewCounts,
  type ReviewFilter,
  ReviewSummary,
  type ReviewTopic,
} from 'touchmade/review-summary'
import { Text } from 'touchmade/text'

import { CartButton } from './shop-cart-button'
import {
  type Product,
  pickShownVariant,
  type Review,
  shopCurrency,
  shopLocale,
  shopWords,
  showPhoto,
  writeOption,
  writeVariants,
} from './shop-data'
import { countInCart } from './shop-rules'
import type { Shop } from './use-shop'

interface ProductScreenProps {
  product: Product
  shop: Shop
  insets: ScreenInsets
  onOpenCart: () => void
  onBack: () => void
}

export function ProductScreen({
  product,
  shop,
  insets,
  onOpenCart,
  onBack,
}: ProductScreenProps) {
  const styles = useStyles(createStyles)
  const { id, title, line, optionId, variants } = product
  const { stock, items, chosenValues } = shop
  const shownVariant =
    variants.find(function wasChosen({ valueId }) {
      return valueId == chosenValues[id]
    }) ?? pickShownVariant(product, stock)

  return (
    <ScreenFrame
      action={<CartButton count={countInCart(items)} onPress={onOpenCart} />}
      footer={
        <AddButton
          key={shownVariant.id}
          inCart={countThisOne(items, shownVariant.id)}
          inStock={stock[shownVariant.id] ?? 0}
          onAdd={function addOne() {
            shop.add(shownVariant.id)
          }}
          onOpenCart={onOpenCart}
        />
      }
      insets={insets}
      onBack={onBack}
    >
      <CrossFade milliseconds={240} name={shownVariant.valueId}>
        <View style={styles.photo}>{showPhoto(id, shownVariant.valueId)}</View>
      </CrossFade>

      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.line}>{line}</Text>
      </View>

      <ProductOptions
        currency={shopCurrency}
        entrance="none"
        locale={shopLocale}
        options={[writeOption(product)]}
        value={{ [optionId]: shownVariant.valueId }}
        variants={writeVariants(product, stock)}
        onTellMe={rememberWhoAsked}
        onValueChange={function choose({ [optionId]: valueId }) {
          if (valueId != null) {
            shop.chooseValue(id, valueId)
          }
        }}
      />

      <Reviews product={product} />
    </ScreenFrame>
  )
}

function countThisOne(items: readonly CartItem[], variantId: string) {
  const itemInCart = items.find(function isThisOne(item) {
    return item.id == variantId && item.savedForLater != true
  })

  return itemInCart?.quantity ?? 0
}

interface AddButtonProps {
  inCart: number
  inStock: number
  onAdd: () => void
  onOpenCart: () => void
}

const ADDED_MILLISECONDS = 1100

// Says for a moment that it worked, and then leads on. In that moment it can't
// be pressed, so a double press adds one and doesn't open the cart.
function AddButton({ inCart, inStock, onAdd, onOpenCart }: AddButtonProps) {
  const design = useDesign()
  const [moment, setMoment] = useState<'ready' | 'just-added' | 'added'>(
    'ready',
  )

  useEffect(
    function leadOn() {
      if (moment != 'just-added') {
        return
      }

      const timer = setTimeout(function showWayOn() {
        setMoment('added')
      }, ADDED_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [moment],
  )

  if (inStock == 0) {
    return <ScreenButton disabled={true} label={shopWords.soldOut} />
  }

  if (moment == 'just-added') {
    return (
      <ScreenButton
        label={shopWords.added}
        sign={
          <Icon
            color={design.primaryForeground}
            height={20}
            name="check"
            width={20}
          />
        }
      />
    )
  }

  if (moment == 'added') {
    return <ScreenButton label={shopWords.seeCart} onPress={onOpenCart} />
  }

  if (inCart >= inStock) {
    return <ScreenButton label={shopWords.allInCart} onPress={onOpenCart} />
  }

  return (
    <ScreenButton
      label={shopWords.addToCart}
      onPress={function add() {
        onAdd()
        setMoment('just-added')
      }}
    />
  )
}

// A real shop writes the address down here.
function rememberWhoAsked() {}

const EVERYTHING: ReviewFilter = { stars: null, topicId: null }

function Reviews({ product: { reviews, topics } }: { product: Product }) {
  const styles = useStyles(createStyles)
  const [filter, setFilter] = useState(EVERYTHING)

  const shownReviews = reviews.filter(function fits({ stars, text }) {
    const hasStars = filter.stars == null || stars == filter.stars
    const hasTopic =
      filter.topicId == null || mentionsTopic(text, filter.topicId)

    return hasStars && hasTopic
  })

  return (
    <View style={styles.reviews}>
      <Text accessibilityRole="header" style={styles.partTitle}>
        {shopWords.reviews}
      </Text>

      <ReviewSummary
        counts={countStars(reviews)}
        entrance="none"
        locale={shopLocale}
        shownCount={shownReviews.length}
        topics={countTopics(reviews, topics)}
        value={filter}
        onValueChange={setFilter}
      />

      <CrossFade name={`${filter.stars}-${filter.topicId}`}>
        {shownReviews.map(function showReview(review) {
          return <ReviewRow key={review.id} review={review} />
        })}
      </CrossFade>
    </View>
  )
}

function ReviewRow({ review }: { review: Review }) {
  const styles = useStyles(createStyles)
  const { author, stars, text, detail } = review

  return (
    <View style={styles.review}>
      <View style={styles.author}>
        <Text style={styles.name}>{author}</Text>
        <RatingStars entrance="none" size="sm" value={stars} />
      </View>
      <Text style={styles.words}>{text}</Text>
      <Text style={styles.detail}>{detail}</Text>
    </View>
  )
}

function mentionsTopic(text: string, topic: string) {
  return text.toLowerCase().includes(topic)
}

function countStars(reviews: readonly Review[]): ReviewCounts {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }

  for (const { stars } of reviews) {
    counts[stars] += 1
  }

  return counts
}

const HAPPY_STARS = 4

function countTopics(
  reviews: readonly Review[],
  topics: readonly string[],
): ReviewTopic[] {
  return topics.map(function countTopic(topic) {
    const reviewsAboutIt = reviews.filter(function isAboutIt({ text }) {
      return mentionsTopic(text, topic)
    })
    const happyReviews = reviewsAboutIt.filter(function isHappy({ stars }) {
      return stars >= HAPPY_STARS
    })

    return {
      id: topic,
      label: topic,
      count: reviewsAboutIt.length,
      happyCount: happyReviews.length,
    }
  })
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    photo: {
      aspectRatio: 1.35,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    heading: {
      gap: 6,
      marginTop: -4,
    },
    title: {
      color: design.foreground,
      fontSize: 28,
      fontWeight: '700',
      letterSpacing: -0.7,
      lineHeight: 34,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    reviews: {
      gap: 18,
      paddingTop: 24,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    partTitle: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    review: {
      gap: 4,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    author: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    name: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
    words: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 22,
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}
