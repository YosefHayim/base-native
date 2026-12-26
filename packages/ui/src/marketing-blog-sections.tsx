import { type ReactElement, useState } from 'react'
import {
  Image,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { Button, type ButtonVariant } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type MarketingBlogLayout =
  | 'featuredPost01'
  | 'featuredPost02'
  | 'featuredPost03'
  | 'featuredPost04'
  | 'simple01'
  | 'simple02'
  | 'simple03'
  | 'simple04'
  | 'simple05'
  | 'simple06'
  | 'sidebar01'
  | 'sidebar02'
  | 'alternative01'
  | 'alternative02'
  | 'alternative03'
  | 'alternative04'
  | 'leftAligned01'
  | 'leftAligned02'
  | 'centered01'
  | 'centered02'
  | 'split01'
  | 'split02'
  | 'carousel01'
  | 'carousel02'

export type BlogDesignFamily =
  | 'featuredPost'
  | 'simple'
  | 'sidebar'
  | 'alternative'
  | 'leftAligned'
  | 'centered'
  | 'split'
  | 'carousel'

export type BlogTone = 'default' | 'brand'
export type BlogCoverShape = 'hero' | 'tall' | 'square' | 'mini' | 'compact'
type BlogTextRole = 'title' | 'body' | 'muted' | 'caption' | 'link'
type BlogAlign = 'start' | 'center'
type BlogCarouselDirection = 'previous' | 'next'

export interface BlogPost {
  id: string
  title: string
  excerpt: string
  category: string
  date: string
  readTime: string
  author: string
  coverLabel: string
  // A photo address shows the photo, null shows no picture, left out shows a drawn plate.
  coverImageAddress?: string | null
}

export interface MarketingBlogSectionCopy {
  eyebrow: string
  heading: string
  description: string
  primaryAction: string
  secondaryAction: string
  featuredLabel: string
  latestLabel: string
  popularLabel: string
  readLabel: string
  allPostsLabel: string
  previousLabel: string
  nextLabel: string
  posts: readonly BlogPost[]
}

interface MarketingBlogSectionsProps {
  layout: MarketingBlogLayout
  copy: MarketingBlogSectionCopy
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  framed?: boolean
  onPrimaryPress?: (postId?: string) => void
  onSecondaryPress?: (postId?: string) => void
  onAllPostsPress?: () => void
}

// The handlers travel with the words, so every design hands them to its buttons.
interface BlogContent extends MarketingBlogSectionCopy {
  onPrimaryPress?: ((postId?: string) => void) | undefined
  onSecondaryPress?: ((postId?: string) => void) | undefined
  onAllPostsPress?: (() => void) | undefined
}

interface AllPostsActionProps {
  copy: BlogContent
  variant: ButtonVariant
}

interface LatestActionProps {
  copy: BlogContent
  tone: BlogTone
}

interface BlogDesignSpec {
  family: BlogDesignFamily
  tone: BlogTone
}

interface SectionShellProps {
  tone: BlogTone
  entrance: EntrancePreset
  isFramed: boolean
  style: StyleProp<ViewStyle>
  children: ReactElement
}

interface SectionHeadingProps {
  copy: BlogContent
  tone: BlogTone
  align?: BlogAlign
  label?: string
  showActions?: boolean
}

interface SectionFooterProps {
  copy: MarketingBlogSectionCopy
  tone: BlogTone
  label?: string
}

interface CoverPlateProps {
  label: string
  shape: BlogCoverShape
  tone: BlogTone
  tag?: string
  imageAddress: string | null | undefined
  isCardWide?: boolean
}

interface MetaLineProps {
  post: BlogPost
  tone: BlogTone
}

interface PostTileProps {
  post: BlogPost
  tone: BlogTone
  shape: BlogCoverShape
  showExcerpt?: boolean
  showMeta?: boolean
  align?: BlogAlign
  readLabel?: string
  coverTag?: string
}

interface PostRowProps {
  post: BlogPost
  tone: BlogTone
  shape: BlogCoverShape
  showExcerpt?: boolean
}

interface PostLineProps {
  post: BlogPost
  tone: BlogTone
}

interface FeatureBesideProps {
  post: BlogPost
  copy: BlogContent
  tone: BlogTone
  showSecondaryAction?: boolean
  reverse?: boolean
  badge?: string
}

interface OverlayFeatureProps {
  post: BlogPost
  copy: MarketingBlogSectionCopy
  tone: BlogTone
}

interface CarouselBoardProps {
  copy: MarketingBlogSectionCopy
  tone: BlogTone
  align: BlogAlign
  perPage: number
  showExcerpt: boolean
}

function SectionShell({
  tone,
  entrance,
  isFramed,
  style,
  children,
}: SectionShellProps) {
  const looks = useLooks(describeLooks)
  const plateLook: ViewStyle[] =
    tone == 'brand'
      ? [looks.section, looks.sectionBrand]
      : [looks.section, looks.sectionPlain]

  if (isFramed == false) {
    plateLook.push(looks.unframed)
  }

  return (
    <Entrance preset={entrance} style={[plateLook, style]}>
      {children}
    </Entrance>
  )
}

function SectionHeading({
  copy,
  tone,
  align = 'start',
  label,
  showActions = false,
}: SectionHeadingProps) {
  const looks = useLooks(describeLooks)
  const kicker = label ?? copy.eyebrow
  const headingLook =
    align == 'center'
      ? [pickTextLook(tone, 'title', looks), looks.centerText]
      : pickTextLook(tone, 'title', looks)

  function handlePrimaryPress() {
    copy.onPrimaryPress?.()
  }

  function handleSecondaryPress() {
    copy.onSecondaryPress?.()
  }

  return (
    <View style={align == 'center' ? looks.headingCenter : looks.headingStart}>
      <Text style={pickTextLook(tone, 'caption', looks)}>{kicker}</Text>
      <Text style={headingLook}>{copy.heading}</Text>
      <Text style={[pickTextLook(tone, 'muted', looks), looks.intro]}>
        {copy.description}
      </Text>

      {showActions ? (
        <View style={looks.actionRow}>
          <Button
            entrance="none"
            label={copy.primaryAction}
            onPress={handlePrimaryPress}
            size="sm"
            variant={pickActionVariant(tone)}
          />

          <Button
            entrance="none"
            label={copy.secondaryAction}
            onPress={handleSecondaryPress}
            size="sm"
            variant="outline"
          />
        </View>
      ) : null}
    </View>
  )
}

function SectionFooter({ copy, tone, label }: SectionFooterProps) {
  const looks = useLooks(describeLooks)
  const shownLabel = label ?? copy.allPostsLabel

  return (
    <View style={looks.footerLine}>
      <Text style={pickTextLook(tone, 'link', looks)}>{shownLabel}</Text>
    </View>
  )
}

function AllPostsAction({ copy, variant }: AllPostsActionProps) {
  function handleAllPostsPress() {
    copy.onAllPostsPress?.()
  }

  return (
    <Button
      entrance="none"
      label={copy.allPostsLabel}
      onPress={handleAllPostsPress}
      size="sm"
      variant={variant}
    />
  )
}

function LatestAction({ copy, tone }: LatestActionProps) {
  function handlePrimaryPress() {
    copy.onPrimaryPress?.()
  }

  return (
    <Button
      entrance="none"
      label={copy.primaryAction}
      onPress={handlePrimaryPress}
      size="sm"
      variant={pickActionVariant(tone)}
    />
  )
}

function CoverPlate({
  label,
  shape,
  tone,
  tag,
  imageAddress,
  isCardWide,
}: CoverPlateProps) {
  const looks = useLooks(describeLooks)
  let shapeLook = pickCoverShape(shape, looks)

  if (isCardWide) {
    shapeLook = looks.coverCardWide
  }

  if (imageAddress === null) {
    // Strict on purpose: a post that leaves the address out keeps its drawn plate.
    return null
  }

  if (imageAddress != undefined) {
    const photoSource = { uri: imageAddress }

    return (
      <View style={[looks.cover, shapeLook]}>
        <Image
          accessibilityLabel={label}
          resizeMode="cover"
          source={photoSource}
          style={looks.photo}
        />
      </View>
    )
  }

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="image"
      style={[looks.cover, shapeLook, pickCoverTone(tone, looks)]}
    >
      <View style={looks.coverBars}>
        <View style={[looks.coverBar, pickCoverBarLook(tone, looks)]} />
        <View
          style={[
            looks.coverBar,
            looks.coverBarShort,
            pickCoverBarLook(tone, looks),
          ]}
        />
      </View>

      <Text style={[looks.coverLabel, pickCoverLabelLook(tone, looks)]}>
        {label}
      </Text>

      {tag == null ? null : (
        <Text style={[looks.coverTag, pickCoverLabelLook(tone, looks)]}>
          {tag}
        </Text>
      )}
    </View>
  )
}

function MetaLine({ post, tone }: MetaLineProps) {
  const looks = useLooks(describeLooks)
  const mutedLook = pickTextLook(tone, 'muted', looks)

  return (
    <View style={looks.metaRow}>
      <Text style={mutedLook}>{post.author}</Text>
      <Text style={mutedLook}>{post.date}</Text>
      <Text style={mutedLook}>{post.readTime}</Text>
    </View>
  )
}

function PostTile({
  post,
  tone,
  shape,
  showExcerpt = true,
  showMeta = true,
  align = 'start',
  readLabel,
  coverTag,
}: PostTileProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.tile, pickPlateLook(tone, looks)]}>
      <CoverPlate
        imageAddress={post.coverImageAddress}
        label={post.coverLabel}
        shape={shape}
        tone={tone}
        {...(coverTag == null ? {} : { tag: coverTag })}
      />

      <View style={[looks.tileBody, pickBodyAlign(align, looks)]}>
        <Text style={pickTextLook(tone, 'caption', looks)}>
          {post.category}
        </Text>
        <Text style={[pickTextLook(tone, 'title', looks), looks.postTitle]}>
          {post.title}
        </Text>

        {showExcerpt ? (
          <Text style={pickTextLook(tone, 'body', looks)}>{post.excerpt}</Text>
        ) : null}

        {showMeta ? <MetaLine post={post} tone={tone} /> : null}

        {readLabel == null ? null : (
          <Text style={pickTextLook(tone, 'link', looks)}>{readLabel}</Text>
        )}
      </View>
    </View>
  )
}

function PostRow({ post, tone, shape, showExcerpt = false }: PostRowProps) {
  const looks = useLooks(describeLooks)
  const { width } = useWindowDimensions()
  const isCardWide =
    width < PHONE_WIDTH_LIMIT && typeof post.coverImageAddress == 'string'

  return (
    <View style={[looks.row, pickPlateLook(tone, looks), looks.rowWraps]}>
      <CoverPlate
        isCardWide={isCardWide}
        imageAddress={post.coverImageAddress}
        label={post.coverLabel}
        shape={shape}
        tone={tone}
      />

      <View style={[looks.grow, looks.rowWords]}>
        <Text style={pickTextLook(tone, 'caption', looks)}>
          {post.category}
        </Text>
        <Text style={[pickTextLook(tone, 'title', looks), looks.postTitle]}>
          {post.title}
        </Text>

        {showExcerpt ? (
          <Text style={pickTextLook(tone, 'body', looks)}>{post.excerpt}</Text>
        ) : null}

        <MetaLine post={post} tone={tone} />
      </View>
    </View>
  )
}

function PostLine({ post, tone }: PostLineProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.line, pickPlateLook(tone, looks)]}>
      <Text style={pickTextLook(tone, 'caption', looks)}>{post.category}</Text>
      <Text style={[pickTextLook(tone, 'title', looks), looks.postTitle]}>
        {post.title}
      </Text>
      <MetaLine post={post} tone={tone} />
    </View>
  )
}

function FeatureBeside({
  post,
  copy,
  tone,
  showSecondaryAction = false,
  reverse = false,
  badge,
}: FeatureBesideProps) {
  const looks = useLooks(describeLooks)

  function handlePrimaryPress() {
    copy.onPrimaryPress?.(post.id)
  }

  function handleSecondaryPress() {
    copy.onSecondaryPress?.(post.id)
  }

  return (
    <View style={[looks.row, reverse ? looks.rowReverse : looks.rowForward]}>
      <View style={looks.featureCover}>
        <CoverPlate
          imageAddress={post.coverImageAddress}
          label={post.coverLabel}
          shape="tall"
          tone={tone}
        />
      </View>

      <View style={[looks.grow, looks.rowWords]}>
        {badge == null ? null : (
          <Text style={pickTextLook(tone, 'link', looks)}>{badge}</Text>
        )}

        <Text style={pickTextLook(tone, 'caption', looks)}>
          {post.category}
        </Text>
        <Text style={[pickTextLook(tone, 'title', looks), looks.postTitle]}>
          {post.title}
        </Text>
        <Text style={pickTextLook(tone, 'body', looks)}>{post.excerpt}</Text>
        <MetaLine post={post} tone={tone} />

        <View style={looks.actionRow}>
          <Button
            entrance="none"
            label={copy.primaryAction}
            onPress={handlePrimaryPress}
            size="sm"
            variant={pickActionVariant(tone)}
          />

          {showSecondaryAction ? (
            <Button
              entrance="none"
              label={copy.secondaryAction}
              onPress={handleSecondaryPress}
              size="sm"
              variant="outline"
            />
          ) : null}
        </View>
      </View>
    </View>
  )
}

function OverlayFeature({ post, copy, tone }: OverlayFeatureProps) {
  const looks = useLooks(describeLooks)
  const overlayLook = tone == 'brand' ? looks.overlayBrand : looks.overlayPlain

  return (
    <View style={[looks.overlayPlate, overlayLook]}>
      <CoverPlate
        imageAddress={post.coverImageAddress}
        label={post.coverLabel}
        shape="hero"
        tone={tone}
      />

      <View style={looks.overlayCopy}>
        <Text style={pickTextLook(tone, 'caption', looks)}>
          {copy.featuredLabel}
        </Text>
        <Text style={[pickTextLook(tone, 'title', looks), looks.postTitle]}>
          {post.title}
        </Text>
        <Text style={pickTextLook(tone, 'body', looks)}>{post.excerpt}</Text>
        <MetaLine post={post} tone={tone} />
      </View>
    </View>
  )
}

function CarouselBoard({
  copy,
  tone,
  align,
  perPage,
  showExcerpt,
}: CarouselBoardProps) {
  const looks = useLooks(describeLooks)
  const [startIndex, setStartIndex] = useState(0)
  const total = copy.posts.length
  const visiblePosts = pickCarouselWindow(copy.posts, startIndex, perPage)
  const controlsLook =
    align == 'center' ? looks.carouselControlsCenter : looks.carouselControls

  function handlePrevious() {
    setStartIndex(pickNextCarouselIndex(startIndex, total, 'previous'))
  }

  function handleNext() {
    setStartIndex(pickNextCarouselIndex(startIndex, total, 'next'))
  }

  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} align={align} />

      <View style={perPage == 1 ? looks.carouselSingle : looks.gridTwo}>
        {visiblePosts.map(function showCarouselPost(post) {
          return (
            <PostTile
              key={post.id}
              post={post}
              tone={tone}
              shape="hero"
              align={align}
              readLabel={copy.readLabel}
              showExcerpt={showExcerpt}
            />
          )
        })}
      </View>

      <View style={controlsLook}>
        <Button
          entrance="none"
          label={copy.previousLabel}
          onPress={handlePrevious}
          size="sm"
          variant="outline"
        />

        <Button
          entrance="none"
          label={copy.nextLabel}
          onPress={handleNext}
          size="sm"
          variant={pickActionVariant(tone)}
        />
      </View>
    </View>
  )
}

function showFeaturedPost01(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.featuredLabel} />

      {copy.posts.slice(0, 1).map(function showLead(post) {
        return (
          <PostTile
            key={post.id}
            post={post}
            tone={tone}
            shape="hero"
            readLabel={copy.readLabel}
          />
        )
      })}

      <SectionFooter copy={copy} tone={tone} />
    </View>
  )
}

function showFeaturedPost02(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading
        copy={copy}
        tone={tone}
        label={copy.latestLabel}
        showActions
      />

      {copy.posts.slice(0, 1).map(function showLead(post) {
        return (
          <FeatureBeside
            key={post.id}
            copy={copy}
            post={post}
            tone={tone}
            showSecondaryAction
          />
        )
      })}
    </View>
  )
}

function showFeaturedPost03(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.featuredLabel} />

      {copy.posts.slice(0, 1).map(function showLead(post) {
        return (
          <OverlayFeature key={post.id} copy={copy} post={post} tone={tone} />
        )
      })}

      <View style={looks.gridTwo}>
        {copy.posts.slice(1, 3).map(function showRailPost(post) {
          return <PostRow key={post.id} post={post} tone={tone} shape="mini" />
        })}
      </View>
    </View>
  )
}

function showFeaturedPost04(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.popularLabel} />

      {copy.posts.slice(0, 1).map(function showLead(post) {
        return (
          <FeatureBeside
            key={post.id}
            badge={copy.popularLabel}
            copy={copy}
            post={post}
            tone={tone}
          />
        )
      })}

      {copy.posts.slice(1, 3).map(function showFollowing(post) {
        return <PostLine key={post.id} post={post} tone={tone} />
      })}
    </View>
  )
}

function showSimple01(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.latestLabel} />

      <View style={looks.gridThirds}>
        {copy.posts.slice(0, 3).map(function showCard(post) {
          return (
            <PostTile
              key={post.id}
              post={post}
              tone={tone}
              shape="hero"
              showExcerpt={false}
            />
          )
        })}
      </View>
    </View>
  )
}

function showSimple02(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} showActions />

      <View style={looks.gridTwo}>
        {copy.posts.slice(0, 4).map(function showCard(post) {
          return (
            <PostTile
              key={post.id}
              post={post}
              tone={tone}
              shape="square"
              readLabel={copy.readLabel}
            />
          )
        })}
      </View>
    </View>
  )
}

function showSimple03(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} />

      {copy.posts.slice(0, 3).map(function showLine(post) {
        return (
          <PostRow
            key={post.id}
            post={post}
            tone={tone}
            shape="mini"
            showExcerpt
          />
        )
      })}
    </View>
  )
}

function showSimple04(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.latestLabel} />

      {copy.posts.slice(0, 4).map(function showTextLine(post) {
        return <PostLine key={post.id} post={post} tone={tone} />
      })}

      <SectionFooter copy={copy} tone={tone} />
    </View>
  )
}

function showSimple05(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  function showPopularCard(post: BlogPost) {
    return (
      <PostTile
        key={post.id}
        coverTag={copy.popularLabel}
        post={post}
        tone={tone}
        shape="compact"
        readLabel={copy.readLabel}
      />
    )
  }

  function showPlainCard(post: BlogPost) {
    return (
      <PostTile
        key={post.id}
        post={post}
        tone={tone}
        shape="compact"
        readLabel={copy.readLabel}
      />
    )
  }

  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} />

      <View style={looks.gridTwo}>
        {copy.posts.slice(0, 1).map(showPopularCard)}
        {copy.posts.slice(1, 4).map(showPlainCard)}
      </View>
    </View>
  )
}

function showSimple06(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.popularLabel} />

      <View style={looks.gridThirds}>
        {copy.posts.slice(0, 6).map(function showCompactCard(post) {
          return (
            <PostTile
              key={post.id}
              post={post}
              tone={tone}
              shape="mini"
              align="center"
              showExcerpt={false}
              showMeta={false}
            />
          )
        })}
      </View>
    </View>
  )
}

function showSidebar01(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} />

      <View style={looks.sidebarRow}>
        <View style={looks.sidebarMain}>
          {copy.posts.slice(0, 1).map(function showLead(post) {
            return (
              <PostTile
                key={post.id}
                post={post}
                tone={tone}
                shape="hero"
                readLabel={copy.readLabel}
              />
            )
          })}
        </View>

        <View style={looks.sidebarRail}>
          <Text style={pickTextLook(tone, 'caption', looks)}>
            {copy.popularLabel}
          </Text>

          {copy.posts.slice(1, 4).map(function showRailPost(post) {
            return <PostLine key={post.id} post={post} tone={tone} />
          })}
        </View>
      </View>
    </View>
  )
}

function showSidebar02(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.featuredLabel} />

      <View style={looks.sidebarRow}>
        <View style={looks.sidebarMain}>
          {copy.posts.slice(0, 1).map(function showLead(post) {
            return (
              <FeatureBeside
                key={post.id}
                copy={copy}
                post={post}
                tone={tone}
              />
            )
          })}
        </View>

        <View style={looks.sidebarRail}>
          {copy.posts.slice(1, 3).map(function showRailPost(post) {
            return (
              <PostRow key={post.id} post={post} tone={tone} shape="mini" />
            )
          })}

          <AllPostsAction copy={copy} variant="outline" />
        </View>
      </View>
    </View>
  )
}

function showAlternative01(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} />

      {copy.posts.slice(0, 2).map(function showAlternatingPost(post, index) {
        const isFlipped = index % 2 == 1

        return (
          <View
            key={post.id}
            style={isFlipped ? looks.rowReverse : looks.rowForward}
          >
            <View style={looks.featureCover}>
              <CoverPlate
                imageAddress={post.coverImageAddress}
                label={post.coverLabel}
                shape="compact"
                tone={tone}
              />
            </View>

            <View style={[looks.grow, looks.rowWords]}>
              <Text style={pickTextLook(tone, 'caption', looks)}>
                {post.category}
              </Text>
              <Text
                style={[pickTextLook(tone, 'title', looks), looks.postTitle]}
              >
                {post.title}
              </Text>
              <Text style={pickTextLook(tone, 'body', looks)}>
                {post.excerpt}
              </Text>
              <MetaLine post={post} tone={tone} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

function showAlternative02(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.featuredLabel} />

      {copy.posts.slice(0, 1).map(function showLead(post) {
        return (
          <PostTile
            key={post.id}
            post={post}
            tone={tone}
            shape="hero"
            readLabel={copy.readLabel}
          />
        )
      })}

      <View style={looks.gridTwo}>
        {copy.posts.slice(1, 3).map(function showSmallCard(post) {
          return (
            <PostTile
              key={post.id}
              post={post}
              tone={tone}
              shape="compact"
              showExcerpt={false}
            />
          )
        })}
      </View>
    </View>
  )
}

function showAlternative03(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.latestLabel} />

      {copy.posts.slice(0, 3).map(function showRankedPost(post) {
        return (
          <View key={post.id} style={looks.rankedRow}>
            <View style={looks.rankedBadge}>
              <Text style={pickTextLook(tone, 'caption', looks)}>
                {copy.latestLabel}
              </Text>
            </View>

            <View style={[looks.grow, looks.rowWords]}>
              <Text
                style={[pickTextLook(tone, 'title', looks), looks.postTitle]}
              >
                {post.title}
              </Text>
              <MetaLine post={post} tone={tone} />
            </View>

            <CoverPlate
              imageAddress={post.coverImageAddress}
              label={post.coverLabel}
              shape="mini"
              tone={tone}
            />
          </View>
        )
      })}
    </View>
  )
}

function showAlternative04(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} label={copy.popularLabel} />

      {copy.posts.slice(0, 2).map(function showBrandPost(post, index) {
        const isFlipped = index % 2 == 1

        return (
          <FeatureBeside
            key={post.id}
            copy={copy}
            post={post}
            tone={tone}
            reverse={isFlipped}
            showSecondaryAction={isFlipped == false}
          />
        )
      })}
    </View>
  )
}

function showLeftAligned01(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} align="start" />

      <View style={looks.gridTwo}>
        {copy.posts.slice(0, 2).map(function showCard(post) {
          return (
            <PostTile
              key={post.id}
              post={post}
              tone={tone}
              shape="compact"
              showExcerpt={false}
            />
          )
        })}
      </View>

      <SectionFooter copy={copy} tone={tone} />
    </View>
  )
}

function showLeftAligned02(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} align="start" />

      {copy.posts.slice(0, 3).map(function showLine(post) {
        return (
          <PostRow
            key={post.id}
            post={post}
            tone={tone}
            shape="compact"
            showExcerpt
          />
        )
      })}

      <View style={looks.actionRow}>
        <LatestAction copy={copy} tone={tone} />
      </View>
    </View>
  )
}

function showCentered01(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} align="center" />

      <View style={looks.gridThirds}>
        {copy.posts.slice(0, 3).map(function showCard(post) {
          return (
            <PostTile
              key={post.id}
              post={post}
              tone={tone}
              shape="square"
              align="center"
              showExcerpt={false}
            />
          )
        })}
      </View>
    </View>
  )
}

function showCentered02(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} tone={tone} align="center" />

      <View style={looks.gridTwo}>
        {copy.posts.slice(0, 2).map(function showCard(post) {
          return (
            <PostTile
              key={post.id}
              post={post}
              tone={tone}
              shape="hero"
              align="center"
              readLabel={copy.readLabel}
            />
          )
        })}
      </View>

      <View style={looks.centeredRow}>
        <AllPostsAction copy={copy} variant={pickActionVariant(tone)} />
      </View>
    </View>
  )
}

function showSplit01(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.splitEqual}>
      {copy.posts.slice(0, 1).map(function showCover(post) {
        return (
          <CoverPlate
            key={post.id}
            imageAddress={post.coverImageAddress}
            label={post.coverLabel}
            shape="hero"
            tone={tone}
          />
        )
      })}

      <View style={[looks.grow, looks.rowWords]}>
        <SectionHeading
          copy={copy}
          tone={tone}
          align="start"
          label={copy.featuredLabel}
          showActions
        />

        {copy.posts.slice(1, 3).map(function showTeaser(post) {
          return <PostLine key={post.id} post={post} tone={tone} />
        })}
      </View>
    </View>
  )
}

function showSplit02(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.splitEqual}>
      <View style={[looks.grow, looks.rowWords]}>
        <SectionHeading copy={copy} tone={tone} align="start" />

        {copy.posts.slice(0, 2).map(function showRow(post) {
          return (
            <PostRow
              key={post.id}
              post={post}
              tone={tone}
              shape="compact"
              showExcerpt
            />
          )
        })}
      </View>

      {copy.posts.slice(2, 3).map(function showCover(post) {
        return (
          <CoverPlate
            key={post.id}
            imageAddress={post.coverImageAddress}
            label={post.coverLabel}
            shape="tall"
            tone={tone}
          />
        )
      })}
    </View>
  )
}

function showCarousel01(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
): ReactElement {
  return (
    <CarouselBoard
      align="start"
      copy={copy}
      perPage={2}
      showExcerpt={false}
      tone={tone}
    />
  )
}

function showCarousel02(
  copy: MarketingBlogSectionCopy,
  tone: BlogTone,
): ReactElement {
  return (
    <CarouselBoard
      align="center"
      copy={copy}
      perPage={1}
      showExcerpt
      tone={tone}
    />
  )
}

export function MarketingBlogSections({
  layout,
  copy,
  style,
  entrance = 'rise',
  framed: isFramed = true,
  onPrimaryPress,
  onSecondaryPress,
  onAllPostsPress,
}: MarketingBlogSectionsProps): ReactElement {
  const looks = useLooks(describeLooks)
  const tone = pickBlogTone(layout)
  const content: BlogContent = {
    ...copy,
    onPrimaryPress,
    onSecondaryPress,
    onAllPostsPress,
  }

  return (
    <SectionShell
      tone={tone}
      entrance={entrance}
      isFramed={isFramed}
      style={style}
    >
      {showDesign(layout, content, looks)}
    </SectionShell>
  )
}

const COVER_BAR_SHORT_WIDTH = 56
const COVER_BAR_HEIGHT = 4
const COVER_COVER_MIN_HEIGHT = 88
const PHONE_WIDTH_LIMIT = 600
const COVER_HERO_HEIGHT = 200
const COVER_TALL_WIDTH = 168
const COVER_TALL_HEIGHT = 220
const COVER_MINI_WIDTH = 104
const COVER_COMPACT_WIDTH = 144
const COVER_COMPACT_HEIGHT = 108
const CARD_BORDER_WIDTH = 1

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    section: {
      alignSelf: 'stretch',
      width: '100%',
      padding: theme.dialogPadding,
      borderWidth: CARD_BORDER_WIDTH,
      borderRadius: theme.radiusLarge,
      gap: theme.dialogGap,
    },
    unframed: {
      padding: 0,
      borderWidth: 0,
      borderRadius: 0,
    },
    intro: {
      fontSize: 15,
      lineHeight: 22,
    },
    photo: {
      ...StyleSheet.absoluteFill,
      width: '100%',
      height: '100%',
    },
    sectionPlain: {
      backgroundColor: theme.background,
      borderColor: theme.border,
    },
    sectionBrand: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    stack: {
      width: '100%',
      gap: theme.dialogGap,
    },
    headingStart: {
      width: '100%',
      gap: theme.captionGap,
    },
    headingCenter: {
      width: '100%',
      alignItems: 'center',
      gap: theme.captionGap,
    },
    centerText: {
      textAlign: 'center',
    },
    title: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    postTitle: {
      fontSize: 20,
      lineHeight: 26,
    },
    body: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    muted: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    caption: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      letterSpacing: 0.4,
    },
    link: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    brandTitle: {
      color: theme.primaryForeground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    brandBody: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    brandMuted: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
    },
    brandCaption: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      letterSpacing: 0.4,
    },
    brandLink: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    plate: {
      width: '100%',
      padding: theme.dialogGap,
      borderWidth: CARD_BORDER_WIDTH,
      borderRadius: theme.radiusMedium,
      gap: theme.captionGap,
    },
    platePlain: {
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
    plateBrand: {
      backgroundColor: theme.primaryPanel,
      borderColor: theme.primaryForeground,
    },
    cover: {
      width: '100%',
      minHeight: COVER_COVER_MIN_HEIGHT,
      justifyContent: 'flex-end',
      overflow: 'hidden',
      padding: theme.dialogGap,
      borderRadius: theme.radiusMedium,
    },
    coverHero: {
      height: COVER_HERO_HEIGHT,
    },
    coverTall: {
      width: COVER_TALL_WIDTH,
      height: COVER_TALL_HEIGHT,
    },
    coverSquare: {
      aspectRatio: 1,
    },
    coverMini: {
      width: COVER_MINI_WIDTH,
      height: COVER_COVER_MIN_HEIGHT,
    },
    coverCompact: {
      width: COVER_COMPACT_WIDTH,
      height: COVER_COMPACT_HEIGHT,
    },
    coverOnPlain: {
      backgroundColor: theme.secondary,
    },
    coverOnBrand: {
      backgroundColor: theme.primaryForeground,
    },
    coverLabel: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    coverLabelPlain: {
      color: theme.secondaryForeground,
    },
    coverLabelBrand: {
      color: theme.primary,
    },
    coverTag: {
      position: 'absolute',
      top: theme.captionGap,
      end: theme.captionGap,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    coverBars: {
      position: 'absolute',
      top: theme.dialogGap,
      start: theme.dialogGap,
      gap: theme.captionGap,
    },
    coverBar: {
      width: CARD_BORDER_WIDTH * 40,
      height: COVER_BAR_HEIGHT,
    },
    coverBarPlain: {
      backgroundColor: theme.background,
    },
    coverBarBrand: {
      backgroundColor: theme.primary,
    },
    coverBarShort: {
      width: COVER_BAR_SHORT_WIDTH,
    },
    tile: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.captionGap,
    },
    tileBody: {
      width: '100%',
      gap: theme.captionGap,
    },
    alignStart: {
      alignItems: 'flex-start',
    },
    alignCenter: {
      alignItems: 'center',
    },
    row: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: theme.dialogGap,
    },
    rowWraps: {
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    coverCardWide: {
      width: '100%',
      minHeight: 0,
      aspectRatio: 16 / 9,
    },
    rowWords: {
      flexBasis: 200,
    },
    rowForward: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    rowReverse: {
      flexDirection: 'row-reverse',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    grow: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.captionGap,
    },
    line: {
      width: '100%',
      gap: theme.captionGap,
      paddingVertical: theme.captionGap,
      borderBottomWidth: CARD_BORDER_WIDTH,
      borderColor: theme.border,
    },
    metaRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    gridTwo: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    gridThirds: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    sidebarRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    sidebarMain: {
      flexGrow: 2,
      flexShrink: 1,
      gap: theme.dialogGap,
    },
    sidebarRail: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.captionGap,
    },
    featureCover: {
      flexShrink: 0,
    },
    rankedRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.dialogGap,
      paddingVertical: theme.captionGap,
      borderBottomWidth: CARD_BORDER_WIDTH,
      borderColor: theme.border,
    },
    rankedBadge: {
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.switchInset,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    overlayPlate: {
      width: '100%',
      position: 'relative',
      paddingBottom: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
      overflow: 'hidden',
    },
    overlayPlain: {
      backgroundColor: theme.card,
    },
    overlayBrand: {
      backgroundColor: theme.primaryPanel,
    },
    overlayCopy: {
      width: '100%',
      gap: theme.captionGap,
      padding: theme.dialogGap,
    },
    actionRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    centeredRow: {
      width: '100%',
      alignItems: 'center',
    },
    footerLine: {
      width: '100%',
      alignItems: 'flex-start',
    },
    splitEqual: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    carouselSingle: {
      width: '100%',
    },
    carouselControls: {
      width: '100%',
      flexDirection: 'row',
      gap: theme.actionGap,
    },
    carouselControlsCenter: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: theme.actionGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function showDesign(
  design: MarketingBlogLayout,
  copy: MarketingBlogSectionCopy,
  looks: Looks,
): ReactElement {
  const tone = pickBlogTone(design)

  switch (design) {
    case 'featuredPost01':
      return showFeaturedPost01(copy, tone, looks)
    case 'featuredPost02':
      return showFeaturedPost02(copy, tone, looks)
    case 'featuredPost03':
      return showFeaturedPost03(copy, tone, looks)
    case 'featuredPost04':
      return showFeaturedPost04(copy, tone, looks)
    case 'simple01':
      return showSimple01(copy, tone, looks)
    case 'simple02':
      return showSimple02(copy, tone, looks)
    case 'simple03':
      return showSimple03(copy, tone, looks)
    case 'simple04':
      return showSimple04(copy, tone, looks)
    case 'simple05':
      return showSimple05(copy, tone, looks)
    case 'simple06':
      return showSimple06(copy, tone, looks)
    case 'sidebar01':
      return showSidebar01(copy, tone, looks)
    case 'sidebar02':
      return showSidebar02(copy, tone, looks)
    case 'alternative01':
      return showAlternative01(copy, tone, looks)
    case 'alternative02':
      return showAlternative02(copy, tone, looks)
    case 'alternative03':
      return showAlternative03(copy, tone, looks)
    case 'alternative04':
      return showAlternative04(copy, tone, looks)
    case 'leftAligned01':
      return showLeftAligned01(copy, tone, looks)
    case 'leftAligned02':
      return showLeftAligned02(copy, tone, looks)
    case 'centered01':
      return showCentered01(copy, tone, looks)
    case 'centered02':
      return showCentered02(copy, tone, looks)
    case 'split01':
      return showSplit01(copy, tone, looks)
    case 'split02':
      return showSplit02(copy, tone, looks)
    case 'carousel01':
      return showCarousel01(copy, tone)
    case 'carousel02':
      return showCarousel02(copy, tone)
  }
}

function pickTextLook(
  tone: BlogTone,
  role: BlogTextRole,
  looks: Looks,
): TextStyle {
  if (tone == 'brand') {
    if (role == 'title') return looks.brandTitle
    if (role == 'body') return looks.brandBody
    if (role == 'muted') return looks.brandMuted
    if (role == 'caption') return looks.brandCaption
    return looks.brandLink
  }

  if (role == 'title') return looks.title
  if (role == 'body') return looks.body
  if (role == 'muted') return looks.muted
  if (role == 'caption') return looks.caption
  return looks.link
}

function pickPlateLook(tone: BlogTone, looks: Looks) {
  return tone == 'brand'
    ? [looks.plate, looks.plateBrand]
    : [looks.plate, looks.platePlain]
}

function pickCoverShape(shape: BlogCoverShape, looks: Looks): ViewStyle {
  switch (shape) {
    case 'hero':
      return looks.coverHero
    case 'tall':
      return looks.coverTall
    case 'square':
      return looks.coverSquare
    case 'mini':
      return looks.coverMini
    case 'compact':
      return looks.coverCompact
  }
}

function pickCoverTone(tone: BlogTone, looks: Looks): ViewStyle {
  return tone == 'brand' ? looks.coverOnBrand : looks.coverOnPlain
}

function pickCoverLabelLook(tone: BlogTone, looks: Looks): TextStyle {
  return tone == 'brand' ? looks.coverLabelBrand : looks.coverLabelPlain
}

function pickCoverBarLook(tone: BlogTone, looks: Looks): ViewStyle {
  return tone == 'brand' ? looks.coverBarBrand : looks.coverBarPlain
}

function pickBodyAlign(align: BlogAlign, looks: Looks): ViewStyle {
  return align == 'center' ? looks.alignCenter : looks.alignStart
}

function pickActionVariant(tone: BlogTone): ButtonVariant {
  return tone == 'brand' ? 'secondary' : 'primary'
}

function pickBlogTone(design: MarketingBlogLayout): BlogTone {
  return BLOG_DESIGN_SPECS[design].tone
}

export function pickBlogDesignFamily(
  design: MarketingBlogLayout,
): BlogDesignFamily {
  return BLOG_DESIGN_SPECS[design].family
}

export function pickNextCarouselIndex(
  currentIndex: number,
  total: number,
  direction: BlogCarouselDirection,
): number {
  if (total <= 0) {
    return 0
  }

  const step = direction == 'next' ? 1 : -1

  return (currentIndex + step + total) % total
}

export function pickCarouselWindow<T>(
  items: readonly T[],
  startIndex: number,
  size: number,
): readonly T[] {
  const window: T[] = []
  const total = items.length

  if (total <= 0) {
    return window
  }

  for (let offset = 0; offset < size; offset += 1) {
    const item = items[(startIndex + offset) % total]

    if (item != null) {
      window.push(item)
    }
  }

  return window
}

const BLOG_DESIGN_SPECS: Record<MarketingBlogLayout, BlogDesignSpec> = {
  featuredPost01: { family: 'featuredPost', tone: 'default' },
  featuredPost02: { family: 'featuredPost', tone: 'default' },
  featuredPost03: { family: 'featuredPost', tone: 'default' },
  featuredPost04: { family: 'featuredPost', tone: 'brand' },
  simple01: { family: 'simple', tone: 'default' },
  simple02: { family: 'simple', tone: 'default' },
  simple03: { family: 'simple', tone: 'default' },
  simple04: { family: 'simple', tone: 'default' },
  simple05: { family: 'simple', tone: 'default' },
  simple06: { family: 'simple', tone: 'default' },
  sidebar01: { family: 'sidebar', tone: 'default' },
  sidebar02: { family: 'sidebar', tone: 'default' },
  alternative01: { family: 'alternative', tone: 'default' },
  alternative02: { family: 'alternative', tone: 'default' },
  alternative03: { family: 'alternative', tone: 'default' },
  alternative04: { family: 'alternative', tone: 'brand' },
  leftAligned01: { family: 'leftAligned', tone: 'default' },
  leftAligned02: { family: 'leftAligned', tone: 'default' },
  centered01: { family: 'centered', tone: 'default' },
  centered02: { family: 'centered', tone: 'default' },
  split01: { family: 'split', tone: 'default' },
  split02: { family: 'split', tone: 'default' },
  carousel01: { family: 'carousel', tone: 'default' },
  carousel02: { family: 'carousel', tone: 'brand' },
}

prepareLooks(describeLooks)
