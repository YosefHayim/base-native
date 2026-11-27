import { type ReactElement, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import { theme } from './theme'

export type MarketingFaqPageVariant =
  | 'centeredAccordion'
  | 'splitSidebar'
  | 'searchableHelp'
  | 'categoryTabs'
  | 'cardGrid'
  | 'answerList'
  | 'brandCentered'
  | 'brandSplit'
  | 'contactDesk'
  | 'quickGuide'

export interface FaqCategory {
  id: string
  label: string
  note: string
}

export interface FaqQuestion {
  id: string
  category: string
  question: string
  answer: string
}

export interface FaqGuideStep {
  id: string
  number: string
  title: string
  supporting: string
}

export interface MarketingFaqCopy {
  productName: string
  navLinks: readonly string[]
  navAction: string
  heroBadge: string
  heroTitle: string
  heroSupporting: string
  heroPrimaryAction: string
  heroSecondaryAction: string
  searchLabel: string
  searchPlaceholder: string
  emptyNote: string
  openLabel: string
  closeLabel: string
  generalTitle: string
  generalSupporting: string
  guideTitle: string
  contactTitle: string
  contactSupporting: string
  contactAction: string
  contactNote: string
  ctaTitle: string
  ctaSupporting: string
  ctaAction: string
  footerNote: string
  footerLinks: readonly string[]
  categories: readonly FaqCategory[]
  questions: readonly FaqQuestion[]
  guideSteps: readonly FaqGuideStep[]
}

export interface MarketingFaqPageProps {
  copy: MarketingFaqCopy
  page: MarketingFaqPageVariant
  entrance?: EntrancePreset
}

interface FaqNavProps {
  copy: MarketingFaqCopy
  isBrand: boolean
}

interface FaqHeroProps {
  copy: MarketingFaqCopy
  isBrand: boolean
  isCompact: boolean
  isSearch: boolean
  typedQuery: string
  onTypeQuery: (nextQuery: string) => void
}

interface HeroSearchProps {
  copy: MarketingFaqCopy
  isSearch: boolean
  typedQuery: string
  onTypeQuery: (nextQuery: string) => void
}

interface FaqCategoryListProps {
  categories: readonly FaqCategory[]
  isSidebar: boolean
  selectedCategory: string
  onPickCategory: (categoryId: string) => void
}

interface FaqCategoryButtonProps {
  category: FaqCategory
  isSelected: boolean
  isSidebar: boolean
  onPick: (categoryId: string) => void
}

interface FaqListProps {
  closeLabel: string
  isAccordion: boolean
  isCard: boolean
  openKey: string | null
  openLabel: string
  questions: readonly FaqQuestion[]
  onToggleQuestion: (questionId: string) => void
}

interface FaqQuestionRowProps {
  closeLabel: string
  isCard: boolean
  isOpen: boolean
  openLabel: string
  question: FaqQuestion
  onToggle: (questionId: string) => void
}

interface FaqDirectRowProps {
  isCard: boolean
  question: FaqQuestion
}

interface FaqCardGridProps {
  questions: readonly FaqQuestion[]
}

interface FaqEmptyNoteProps {
  isEmpty: boolean
  note: string
}

interface FaqGuideStepProps {
  step: FaqGuideStep
}

interface FaqContactCardProps {
  copy: MarketingFaqCopy
}

interface FaqCtaProps {
  copy: MarketingFaqCopy
  isBrand: boolean
}

interface FaqFooterProps {
  copy: MarketingFaqCopy
  isBrand: boolean
}

interface FaqBodyProps {
  copy: MarketingFaqCopy
  openKey: string | null
  page: MarketingFaqPageVariant
  selectedCategory: string
  typedQuery: string
  onPickCategory: (categoryId: string) => void
  onToggleQuestion: (questionId: string) => void
}

const ALL_FAQ_CATEGORY = 'all'
const PAGE_GAP = 28
const SECTION_GAP = 16
const NARROW_WIDTH = 560
const SIDEBAR_WIDTH = 190
const CARD_MIN_WIDTH = 240
const HERO_PADDING = 32
const FOOTER_PADDING = 16

function FaqNav({ copy, isBrand }: FaqNavProps) {
  function showNavLink(name: string) {
    const navLinkLook = isBrand ? looks.brandNavLink : looks.navLink

    return (
      <Text key={name} style={navLinkLook}>
        {name}
      </Text>
    )
  }

  const navLook = isBrand ? looks.brandNav : looks.nav
  const nameLook = isBrand ? looks.brandProductName : looks.productName

  return (
    <View style={navLook}>
      <Text style={nameLook}>{copy.productName}</Text>

      <View style={looks.navLinks}>{copy.navLinks.map(showNavLink)}</View>

      <Button label={copy.navAction} size="small" variant="outline" />
    </View>
  )
}

function showHeroActions(copy: MarketingFaqCopy, isCompact: boolean) {
  if (isCompact) {
    return null
  }

  return (
    <View style={looks.heroActions}>
      <Button label={copy.heroPrimaryAction} size="small" />

      <Button label={copy.heroSecondaryAction} size="small" variant="outline" />
    </View>
  )
}

function showHeroSearch({
  copy,
  isSearch,
  onTypeQuery,
  typedQuery,
}: HeroSearchProps) {
  if (isSearch == false) {
    return null
  }

  return (
    <View style={looks.search}>
      <TextField
        label={copy.searchLabel}
        placeholder={copy.searchPlaceholder}
        typedText={typedQuery}
        onType={onTypeQuery}
      />
    </View>
  )
}

function FaqHero({
  copy,
  isBrand,
  isCompact,
  isSearch,
  typedQuery,
  onTypeQuery,
}: FaqHeroProps) {
  const heroLook = isBrand ? looks.heroBrand : looks.hero
  const badgeLook = isBrand ? looks.brandHeroBadge : looks.heroBadge
  const titleLook = isBrand ? looks.brandHeroTitle : looks.heroTitle
  const supportingLook = pickHeroSupportingLook(isBrand)
  const heroActions = showHeroActions(copy, isCompact)
  const heroSearch = showHeroSearch({
    copy,
    isSearch,
    onTypeQuery,
    typedQuery,
  })

  return (
    <View style={heroLook}>
      <Text style={badgeLook}>{copy.heroBadge}</Text>

      <Text accessibilityRole="header" style={titleLook}>
        {copy.heroTitle}
      </Text>

      <Text style={supportingLook}>{copy.heroSupporting}</Text>

      {heroSearch}

      {heroActions}
    </View>
  )
}

function showCategoryNote(isSidebar: boolean, note: string) {
  if (isSidebar == false) {
    return null
  }

  return <Text style={looks.sidebarCategoryNote}>{note}</Text>
}

function FaqCategoryButton({
  category,
  isSelected,
  isSidebar,
  onPick,
}: FaqCategoryButtonProps) {
  function handlePress() {
    onPick(category.id)
  }

  const faceLook = pickCategoryFaceLook(isSidebar, isSelected)
  const labelLook = pickCategoryLabelLook(isSidebar, isSelected)
  const noteBlock = showCategoryNote(isSidebar, category.note)

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handlePress}
      style={faceLook}
    >
      <Text style={labelLook}>{category.label}</Text>
      {noteBlock}
    </Pressable>
  )
}

function FaqCategoryList({
  categories,
  isSidebar,
  selectedCategory,
  onPickCategory,
}: FaqCategoryListProps) {
  function showCategory(category: FaqCategory) {
    const isSelected = category.id == selectedCategory

    return (
      <FaqCategoryButton
        key={category.id}
        category={category}
        isSelected={isSelected}
        isSidebar={isSidebar}
        onPick={onPickCategory}
      />
    )
  }

  const listLook = isSidebar ? looks.sidebar : looks.tabs

  return <View style={listLook}>{categories.map(showCategory)}</View>
}

function FaqQuestionRow({
  closeLabel,
  isCard,
  isOpen,
  openLabel,
  question,
  onToggle,
}: FaqQuestionRowProps) {
  function handlePress() {
    onToggle(question.id)
  }

  function pickFaceLook({ pressed }: PressableStateCallbackType) {
    const restingLook = isCard ? looks.cardQuestionFace : looks.questionFace

    if (pressed) {
      return [restingLook, looks.questionPressed]
    }

    return restingLook
  }

  const rowLook = isCard ? looks.cardRow : looks.row
  const questionLook = isCard ? looks.cardQuestion : looks.question
  const toggleLook = isCard ? looks.cardToggle : looks.toggle
  const toggleLabel = isOpen ? closeLabel : openLabel

  return (
    <View style={rowLook}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={handlePress}
        style={pickFaceLook}
      >
        <Text style={questionLook}>{question.question}</Text>
        <Text style={toggleLook}>{toggleLabel}</Text>
      </Pressable>

      {showAnswer(isOpen, question.answer, isCard)}
    </View>
  )
}

function FaqDirectRow({ isCard, question }: FaqDirectRowProps) {
  const rowLook = isCard ? looks.cardRow : looks.row
  const questionLook = isCard ? looks.cardQuestion : looks.question
  const answerLook = isCard ? looks.cardAnswer : looks.answer

  return (
    <View style={rowLook}>
      <Text style={questionLook}>{question.question}</Text>
      <Text style={answerLook}>{question.answer}</Text>
    </View>
  )
}

function FaqList({
  closeLabel,
  isAccordion,
  isCard,
  openKey,
  openLabel,
  questions,
  onToggleQuestion,
}: FaqListProps) {
  function showQuestion(question: FaqQuestion) {
    if (isAccordion) {
      const isOpen = openKey == question.id

      return (
        <FaqQuestionRow
          key={question.id}
          closeLabel={closeLabel}
          isCard={isCard}
          isOpen={isOpen}
          openLabel={openLabel}
          question={question}
          onToggle={onToggleQuestion}
        />
      )
    }

    return (
      <FaqDirectRow key={question.id} isCard={isCard} question={question} />
    )
  }

  const listLook = isCard ? looks.cardList : looks.list

  return <View style={listLook}>{questions.map(showQuestion)}</View>
}

function FaqCardGrid({ questions }: FaqCardGridProps) {
  function showCardQuestion(question: FaqQuestion) {
    return <FaqDirectRow key={question.id} isCard={true} question={question} />
  }

  return <View style={looks.cardGrid}>{questions.map(showCardQuestion)}</View>
}

function FaqEmptyNote({ isEmpty, note }: FaqEmptyNoteProps) {
  if (isEmpty == false) {
    return null
  }

  return <Text style={looks.emptyNote}>{note}</Text>
}

function FaqGuideStep({ step }: FaqGuideStepProps) {
  return (
    <View style={looks.guideCard}>
      <Text style={looks.stepNumber}>{step.number}</Text>
      <Text style={looks.stepTitle}>{step.title}</Text>
      <Text style={looks.stepSupporting}>{step.supporting}</Text>
    </View>
  )
}

function FaqContactCard({ copy }: FaqContactCardProps) {
  return (
    <View style={looks.contactCard}>
      <Text accessibilityRole="header" style={looks.contactTitle}>
        {copy.contactTitle}
      </Text>

      <Text style={looks.contactSupporting}>{copy.contactSupporting}</Text>

      <Button label={copy.contactAction} size="small" />

      <Text style={looks.contactNote}>{copy.contactNote}</Text>
    </View>
  )
}

function FaqCta({ copy, isBrand }: FaqCtaProps) {
  const ctaLook = isBrand ? looks.ctaBrand : looks.cta
  const titleLook = isBrand ? looks.ctaBrandTitle : looks.ctaTitle
  const supportingLook = pickCtaSupportingLook(isBrand)

  return (
    <View style={ctaLook}>
      <Text accessibilityRole="header" style={titleLook}>
        {copy.ctaTitle}
      </Text>

      <Text style={supportingLook}>{copy.ctaSupporting}</Text>

      <Button label={copy.ctaAction} size="small" />
    </View>
  )
}

function FaqFooter({ copy, isBrand }: FaqFooterProps) {
  function showFooterLink(name: string) {
    const footerLinkLook = isBrand ? looks.brandFooterLink : looks.footerLink

    return (
      <Text key={name} style={footerLinkLook}>
        {name}
      </Text>
    )
  }

  const footerLook = isBrand ? looks.brandFooter : looks.footer
  const noteLook = isBrand ? looks.brandFooterNote : looks.footerNote

  return (
    <View style={footerLook}>
      <Text style={noteLook}>{copy.footerNote}</Text>

      <View style={looks.footerLinks}>
        {copy.footerLinks.map(showFooterLink)}
      </View>
    </View>
  )
}

function showFaqBody({
  copy,
  openKey,
  page,
  selectedCategory,
  typedQuery,
  onPickCategory,
  onToggleQuestion,
}: FaqBodyProps): ReactElement {
  function showQuestionList(
    questions: readonly FaqQuestion[],
    isAccordion: boolean,
    isCard: boolean,
  ) {
    return (
      <FaqList
        closeLabel={copy.closeLabel}
        isAccordion={isAccordion}
        isCard={isCard}
        openKey={openKey}
        openLabel={copy.openLabel}
        questions={questions}
        onToggleQuestion={onToggleQuestion}
      />
    )
  }

  function showGuideStep(step: FaqGuideStep) {
    return <FaqGuideStep key={step.id} step={step} />
  }

  const categoryId = pickCategoryId(page, selectedCategory)
  const query = pickQuery(page, typedQuery)
  const visibleQuestions = pickFaqQuestions(copy.questions, query, categoryId)

  switch (page) {
    case 'centeredAccordion':
      return (
        <View style={looks.centeredBody}>
          <Text accessibilityRole="header" style={looks.sectionTitle}>
            {copy.generalTitle}
          </Text>

          <Text style={looks.sectionSupporting}>{copy.generalSupporting}</Text>

          {showQuestionList(visibleQuestions, true, false)}
        </View>
      )

    case 'splitSidebar':
      return (
        <View style={looks.split}>
          <FaqCategoryList
            categories={copy.categories}
            isSidebar={true}
            selectedCategory={selectedCategory}
            onPickCategory={onPickCategory}
          />

          <View style={looks.splitMain}>
            <Text accessibilityRole="header" style={looks.sectionTitle}>
              {copy.generalTitle}
            </Text>

            {showQuestionList(visibleQuestions, true, false)}
          </View>
        </View>
      )

    case 'searchableHelp':
      return (
        <View style={looks.helpBody}>
          <FaqEmptyNote
            isEmpty={visibleQuestions.length == 0}
            note={copy.emptyNote}
          />

          {showQuestionList(visibleQuestions, true, false)}
        </View>
      )

    case 'categoryTabs':
      return (
        <View style={looks.tabsBody}>
          <FaqCategoryList
            categories={copy.categories}
            isSidebar={false}
            selectedCategory={selectedCategory}
            onPickCategory={onPickCategory}
          />

          {showQuestionList(visibleQuestions, true, false)}
        </View>
      )

    case 'cardGrid':
      return (
        <View style={looks.centeredBody}>
          <Text accessibilityRole="header" style={looks.sectionTitle}>
            {copy.generalTitle}
          </Text>

          <FaqCardGrid questions={visibleQuestions} />
        </View>
      )

    case 'answerList':
      return (
        <View style={looks.centeredBody}>
          <Text style={looks.sectionSupporting}>{copy.generalSupporting}</Text>

          {showQuestionList(visibleQuestions, false, false)}
        </View>
      )

    case 'brandCentered':
      return (
        <View style={looks.centeredBody}>
          <FaqCardGrid questions={visibleQuestions} />
        </View>
      )

    case 'brandSplit':
      return (
        <View style={looks.split}>
          <FaqCategoryList
            categories={copy.categories}
            isSidebar={true}
            selectedCategory={selectedCategory}
            onPickCategory={onPickCategory}
          />

          <View style={looks.splitMain}>
            {showQuestionList(visibleQuestions, true, true)}
          </View>
        </View>
      )

    case 'contactDesk':
      return (
        <View style={looks.contactLayout}>
          <View style={looks.contactMain}>
            <Text accessibilityRole="header" style={looks.sectionTitle}>
              {copy.generalTitle}
            </Text>

            {showQuestionList(visibleQuestions, false, false)}
          </View>

          <FaqContactCard copy={copy} />
        </View>
      )

    case 'quickGuide':
      return (
        <View style={looks.guideBody}>
          <Text accessibilityRole="header" style={looks.sectionTitle}>
            {copy.guideTitle}
          </Text>

          <View style={looks.guideGrid}>
            {copy.guideSteps.map(showGuideStep)}
          </View>

          <Text accessibilityRole="header" style={looks.sectionTitle}>
            {copy.generalTitle}
          </Text>

          {showQuestionList(visibleQuestions, true, false)}
        </View>
      )
  }
}

export function MarketingFaqPage({
  copy,
  page,
  entrance = 'rise',
}: MarketingFaqPageProps): ReactElement {
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState(
    function readStartCategory() {
      return readFirstCategory(copy.categories).id
    },
  )
  const [typedQuery, setTypedQuery] = useState('')

  function handlePickCategory(categoryId: string) {
    setSelectedCategory(categoryId)
  }

  function handleToggleQuestion(questionId: string) {
    function toggleOpen(currentKey: string | null) {
      return pickNextFaqKey(currentKey, questionId)
    }

    setOpenKey(toggleOpen)
  }

  function handleTypeQuery(nextQuery: string) {
    setTypedQuery(nextQuery)
  }

  const isBrand = isBrandHero(page)
  const isCompact = isCompactHero(page)
  const isSearch = usesHeroSearch(page)

  return (
    <Entrance preset={entrance} style={looks.screen}>
      <FaqNav copy={copy} isBrand={isBrand} />

      <FaqHero
        copy={copy}
        isBrand={isBrand}
        isCompact={isCompact}
        isSearch={isSearch}
        typedQuery={typedQuery}
        onTypeQuery={handleTypeQuery}
      />

      <View style={looks.body}>
        {showFaqBody({
          copy,
          openKey,
          page,
          selectedCategory,
          typedQuery,
          onPickCategory: handlePickCategory,
          onToggleQuestion: handleToggleQuestion,
        })}
      </View>

      <FaqCta copy={copy} isBrand={isBrand} />

      <FaqFooter copy={copy} isBrand={isBrand} />
    </Entrance>
  )
}

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'stretch',
    width: '100%',
    gap: PAGE_GAP,
    paddingBottom: FOOTER_PADDING,
    backgroundColor: theme.background,
  },
  nav: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SECTION_GAP,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: FOOTER_PADDING,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  brandNav: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SECTION_GAP,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: FOOTER_PADDING,
    borderBottomWidth: 1,
    borderBottomColor: theme.background,
    backgroundColor: theme.foreground,
  },
  productName: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  brandProductName: {
    color: theme.background,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  navLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SECTION_GAP,
  },
  navLink: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  brandNavLink: {
    color: theme.background,
    fontSize: theme.labelSize,
  },
  hero: {
    width: '100%',
    alignItems: 'center',
    gap: theme.dialogGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: HERO_PADDING,
  },
  heroBrand: {
    width: '100%',
    alignItems: 'center',
    gap: theme.dialogGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: HERO_PADDING,
    backgroundColor: theme.foreground,
  },
  heroBadge: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  brandHeroBadge: {
    color: theme.background,
    fontSize: theme.labelSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  heroTitle: {
    maxWidth: NARROW_WIDTH,
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  brandHeroTitle: {
    maxWidth: NARROW_WIDTH,
    color: theme.background,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  heroSupporting: {
    maxWidth: NARROW_WIDTH,
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
    textAlign: 'center',
  },
  brandHeroSupporting: {
    maxWidth: NARROW_WIDTH,
    color: theme.background,
    fontSize: theme.bodySize,
    lineHeight: 24,
    textAlign: 'center',
  },
  search: {
    width: '100%',
    maxWidth: NARROW_WIDTH,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.actionGap,
  },
  body: {
    width: '100%',
    paddingHorizontal: theme.dialogPadding,
  },
  centeredBody: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: NARROW_WIDTH,
    gap: SECTION_GAP,
  },
  split: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: SECTION_GAP,
  },
  sidebar: {
    width: SIDEBAR_WIDTH,
    gap: theme.actionGap,
  },
  splitMain: {
    flexGrow: 1,
    minWidth: CARD_MIN_WIDTH,
    gap: SECTION_GAP,
  },
  helpBody: {
    width: '100%',
    gap: theme.actionGap,
  },
  tabsBody: {
    width: '100%',
    gap: SECTION_GAP,
  },
  tabs: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  list: {
    width: '100%',
  },
  cardList: {
    width: '100%',
    gap: theme.actionGap,
  },
  cardGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  row: {
    width: '100%',
    paddingVertical: theme.buttonPaddingSmall,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    gap: theme.captionGap,
  },
  cardRow: {
    flexGrow: 1,
    minWidth: CARD_MIN_WIDTH,
    padding: theme.dialogPadding,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.card,
    gap: theme.captionGap,
  },
  questionFace: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
  },
  cardQuestionFace: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
  },
  questionPressed: {
    backgroundColor: theme.accent,
  },
  question: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  cardQuestion: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  toggle: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  cardToggle: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  answer: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  cardAnswer: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  emptyNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  sectionSupporting: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  sidebarCategory: {
    width: '100%',
    padding: theme.buttonPaddingSmall,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    gap: theme.captionGap,
  },
  sidebarCategorySelected: {
    backgroundColor: theme.secondary,
    borderColor: theme.ring,
  },
  tabCategory: {
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.buttonPaddingExtraSmall,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  tabCategorySelected: {
    backgroundColor: theme.secondary,
    borderColor: theme.ring,
  },
  sidebarCategoryLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  tabCategoryLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  sidebarCategorySelectedLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  tabCategorySelectedLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  sidebarCategoryNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  contactLayout: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: SECTION_GAP,
  },
  contactMain: {
    flexGrow: 1,
    minWidth: CARD_MIN_WIDTH,
    gap: theme.actionGap,
  },
  contactCard: {
    width: SIDEBAR_WIDTH,
    gap: theme.actionGap,
    padding: theme.dialogPadding,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  contactTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  contactSupporting: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  contactNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  guideBody: {
    width: '100%',
    gap: SECTION_GAP,
  },
  guideGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  guideCard: {
    flexGrow: 1,
    minWidth: CARD_MIN_WIDTH,
    gap: theme.captionGap,
    padding: theme.dialogPadding,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  stepNumber: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  stepTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  stepSupporting: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  cta: {
    alignSelf: 'center',
    alignItems: 'center',
    width: '100%',
    maxWidth: NARROW_WIDTH,
    gap: theme.actionGap,
    marginHorizontal: theme.dialogPadding,
    padding: theme.dialogPadding,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  ctaBrand: {
    alignSelf: 'center',
    alignItems: 'center',
    width: '100%',
    maxWidth: NARROW_WIDTH,
    gap: theme.actionGap,
    marginHorizontal: theme.dialogPadding,
    padding: theme.dialogPadding,
    borderWidth: 1,
    borderColor: theme.background,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.foreground,
  },
  ctaTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  ctaBrandTitle: {
    color: theme.background,
    fontSize: theme.titleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  ctaSupporting: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  ctaBrandSupporting: {
    color: theme.background,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  footer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: FOOTER_PADDING,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  brandFooter: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: FOOTER_PADDING,
    borderTopWidth: 1,
    borderTopColor: theme.background,
    backgroundColor: theme.foreground,
  },
  footerNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  brandFooterNote: {
    color: theme.background,
    fontSize: theme.labelSize,
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SECTION_GAP,
  },
  footerLink: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  brandFooterLink: {
    color: theme.background,
    fontSize: theme.labelSize,
  },
})

function showAnswer(isOpen: boolean, answer: string, isCard: boolean) {
  if (isOpen == false) {
    return null
  }

  const answerLook = isCard ? looks.cardAnswer : looks.answer

  return <Text style={answerLook}>{answer}</Text>
}

function pickHeroSupportingLook(isBrand: boolean) {
  if (isBrand) {
    return looks.brandHeroSupporting
  }

  return looks.heroSupporting
}

function pickCtaSupportingLook(isBrand: boolean) {
  if (isBrand) {
    return looks.ctaBrandSupporting
  }

  return looks.ctaSupporting
}

function pickSelectedCategoryFaceLook(isSidebar: boolean) {
  if (isSidebar) {
    return looks.sidebarCategorySelected
  }

  return looks.tabCategorySelected
}

function pickCategoryFaceLook(isSidebar: boolean, isSelected: boolean) {
  const baseLook = isSidebar ? looks.sidebarCategory : looks.tabCategory

  if (isSelected) {
    return [baseLook, pickSelectedCategoryFaceLook(isSidebar)]
  }

  return baseLook
}

function pickSelectedCategoryLabelLook(isSidebar: boolean) {
  if (isSidebar) {
    return looks.sidebarCategorySelectedLabel
  }

  return looks.tabCategorySelectedLabel
}

function pickCategoryLabelLook(isSidebar: boolean, isSelected: boolean) {
  if (isSelected) {
    return pickSelectedCategoryLabelLook(isSidebar)
  }

  if (isSidebar) {
    return looks.sidebarCategoryLabel
  }

  return looks.tabCategoryLabel
}

function readFirstCategory(categories: readonly FaqCategory[]): FaqCategory {
  const firstCategory = categories[0]

  if (firstCategory == null) {
    throw new Error('A marketing FAQ page needs a category')
  }

  return firstCategory
}

function pickCategoryId(
  page: MarketingFaqPageVariant,
  selectedCategory: string,
): string {
  const isFiltered = usesCategoryFilter(page)

  if (isFiltered) {
    return selectedCategory
  }

  return ALL_FAQ_CATEGORY
}

function pickQuery(page: MarketingFaqPageVariant, typedQuery: string): string {
  const isSearch = page == 'searchableHelp'

  if (isSearch) {
    return typedQuery
  }

  return ''
}

function usesCategoryFilter(page: MarketingFaqPageVariant): boolean {
  switch (page) {
    case 'splitSidebar':
    case 'categoryTabs':
    case 'brandSplit':
      return true

    case 'centeredAccordion':
    case 'searchableHelp':
    case 'cardGrid':
    case 'answerList':
    case 'brandCentered':
    case 'contactDesk':
    case 'quickGuide':
      return false
  }
}

function isBrandHero(page: MarketingFaqPageVariant): boolean {
  switch (page) {
    case 'brandCentered':
    case 'brandSplit':
      return true

    case 'centeredAccordion':
    case 'splitSidebar':
    case 'searchableHelp':
    case 'categoryTabs':
    case 'cardGrid':
    case 'answerList':
    case 'contactDesk':
    case 'quickGuide':
      return false
  }
}

function isCompactHero(page: MarketingFaqPageVariant): boolean {
  switch (page) {
    case 'contactDesk':
    case 'quickGuide':
      return true

    case 'centeredAccordion':
    case 'splitSidebar':
    case 'searchableHelp':
    case 'categoryTabs':
    case 'cardGrid':
    case 'answerList':
    case 'brandCentered':
    case 'brandSplit':
      return false
  }
}

function usesHeroSearch(page: MarketingFaqPageVariant): boolean {
  switch (page) {
    case 'searchableHelp':
      return true

    case 'centeredAccordion':
    case 'splitSidebar':
    case 'categoryTabs':
    case 'cardGrid':
    case 'answerList':
    case 'brandCentered':
    case 'brandSplit':
    case 'contactDesk':
    case 'quickGuide':
      return false
  }
}

export function pickFaqQuestions(
  questions: readonly FaqQuestion[],
  query: string,
  categoryId: string,
): readonly FaqQuestion[] {
  const normalizedQuery = query.trim().toLowerCase()
  const isEveryCategory = categoryId == ALL_FAQ_CATEGORY

  function belongsToCategory(question: FaqQuestion) {
    if (isEveryCategory) {
      return true
    }

    return question.category == categoryId
  }

  function hasQueryMatch(question: FaqQuestion) {
    const isQueryEmpty = normalizedQuery == ''

    if (isQueryEmpty) {
      return true
    }

    const searchableText =
      `${question.question} ${question.answer}`.toLowerCase()

    return searchableText.includes(normalizedQuery)
  }

  function belongsInResults(question: FaqQuestion) {
    const isCategoryMatch = belongsToCategory(question)

    if (isCategoryMatch == false) {
      return false
    }

    return hasQueryMatch(question)
  }

  return questions.filter(belongsInResults)
}

export function pickNextFaqKey(
  openKey: string | null,
  pressedKey: string,
): string | null {
  const isPressedOpen = openKey == pressedKey

  if (isPressedOpen) {
    return null
  }

  return pressedKey
}
