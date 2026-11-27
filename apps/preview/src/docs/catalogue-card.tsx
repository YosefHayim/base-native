import { theme } from 'base-native/theme'
import { Link } from 'expo-router'
import type { ReactElement, ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import en from '../en.json'
import type {
  CatalogueEntry,
  CatalogueHref,
  CatalogueLiveEntry,
} from './catalogue'
import { AccordionSample } from './samples/accordion-sample'
import { ActivityFeedSample } from './samples/activity-feed-sample'
import { ActivityGaugeSample } from './samples/activity-gauge-sample'
import { AlertDialogSample } from './samples/alert-dialog-sample'
import { AlertSample } from './samples/alert-sample'
import { AspectRatioSample } from './samples/aspect-ratio-sample'
import { AttachmentSample } from './samples/attachment-sample'
import { AvatarSample } from './samples/avatar-sample'
import { BackgroundPatternSample } from './samples/background-pattern-sample'
import { BadgeGroupSample } from './samples/badge-group-sample'
import { BadgeSample } from './samples/badge-sample'
import { BrandIconSample } from './samples/brand-icon-sample'
import { BreadcrumbSample } from './samples/breadcrumb-sample'
import { BubbleSample } from './samples/bubble-sample'
import { ButtonGroupSample } from './samples/button-group-sample'
import { ButtonSample } from './samples/button-sample'
import { CalendarSample } from './samples/calendar-sample'
import { CardHeaderSample } from './samples/card-header-sample'
import { CardSample } from './samples/card-sample'
import { CarouselSample } from './samples/carousel-sample'
import { ChartSample } from './samples/chart-sample'
import { CheckboxSample } from './samples/checkbox-sample'
import { CodeBlockSample } from './samples/code-block-sample'
import { CollapsibleSample } from './samples/collapsible-sample'
import { ColorPickerSample } from './samples/color-picker-sample'
import { ComboboxSample } from './samples/combobox-sample'
import { CommandSample } from './samples/command-sample'
import { ContextMenuSample } from './samples/context-menu-sample'
import { CreditCardSample } from './samples/credit-card-sample'
import { DatePickerSample } from './samples/date-picker-sample'
import { DialogSample } from './samples/dialog-sample'
import { DirectionSample } from './samples/direction-sample'
import { DotSample } from './samples/dot-sample'
import { DrawerSample } from './samples/drawer-sample'
import { DropdownMenuSample } from './samples/dropdown-menu-sample'
import { EmptySample } from './samples/empty-sample'
import { FeaturedIconSample } from './samples/featured-icon-sample'
import { FieldSample } from './samples/field-sample'
import { FileIconSample } from './samples/file-icon-sample'
import { FileUploadSample } from './samples/file-upload-sample'
import { FilterBarSample } from './samples/filter-bar-sample'
import { FlagSample } from './samples/flag-sample'
import { FormSample } from './samples/form-sample'
import { GradientPickerSample } from './samples/gradient-picker-sample'
import { HeaderNavigationSample } from './samples/header-navigation-sample'
import { HoverCardSample } from './samples/hover-card-sample'
import { IconSample } from './samples/icon-sample'
import { IllustrationSample } from './samples/illustration-sample'
import { ImagePickerSample } from './samples/image-picker-sample'
import { InlineCtaSample } from './samples/inline-cta-sample'
import { InputGroupSample } from './samples/input-group-sample'
import { InputOtpSample } from './samples/input-otp-sample'
import { ItemSample } from './samples/item-sample'
import { KbdSample } from './samples/kbd-sample'
import { LabelSample } from './samples/label-sample'
import { MarkerSample } from './samples/marker-sample'
import { MenubarSample } from './samples/menubar-sample'
import { MessageSample } from './samples/message-sample'
import { MessageScrollerSample } from './samples/message-scroller-sample'
import { MetricSample } from './samples/metric-sample'
import { MobileAppStoreButtonSample } from './samples/mobile-app-store-button-sample'
import { NativeSelectSample } from './samples/native-select-sample'
import { NavigationMenuSample } from './samples/navigation-menu-sample'
import { PageHeaderSample } from './samples/page-header-sample'
import { PaginationSample } from './samples/pagination-sample'
import { PieChartSample } from './samples/pie-chart-sample'
import { PlayButtonSample } from './samples/play-button-sample'
import { PopoverSample } from './samples/popover-sample'
import { ProgressSample } from './samples/progress-sample'
import { ProgressStepsSample } from './samples/progress-steps-sample'
import { QrCodeSample } from './samples/qr-code-sample'
import { QuestionnaireSample } from './samples/questionnaire-sample'
import { RadarChartSample } from './samples/radar-chart-sample'
import { RadioGroupSample } from './samples/radio-group-sample'
import { RatingSample } from './samples/rating-sample'
import { ResizableSample } from './samples/resizable-sample'
import { SampleFrame } from './samples/sample-frame'
import { ScrollAreaSample } from './samples/scroll-area-sample'
import { SectionFooterSample } from './samples/section-footer-sample'
import { SectionHeaderSample } from './samples/section-header-sample'
import { SelectSample } from './samples/select-sample'
import { SeparatorSample } from './samples/separator-sample'
import { SheetSample } from './samples/sheet-sample'
import { SidebarSample } from './samples/sidebar-sample'
import { SkeletonSample } from './samples/skeleton-sample'
import { SliderSample } from './samples/slider-sample'
import { SocialButtonSample } from './samples/social-button-sample'
import { SonnerSample } from './samples/sonner-sample'
import { SpinnerSample } from './samples/spinner-sample'
import { SwitchSample } from './samples/switch-sample'
import { TableSample } from './samples/table-sample'
import { TabsSample } from './samples/tabs-sample'
import { TagSample } from './samples/tag-sample'
import { TextFieldSample } from './samples/text-field-sample'
import { TextareaSample } from './samples/textarea-sample'
import { ToastSample } from './samples/toast-sample'
import { ToggleGroupSample } from './samples/toggle-group-sample'
import { ToggleSample } from './samples/toggle-sample'
import { TooltipSample } from './samples/tooltip-sample'
import { TraceSample } from './samples/trace-sample'
import { TreeViewSample } from './samples/tree-view-sample'
import { VideoPlayerSample } from './samples/video-player-sample'

export const cataloguePageGap = 28
export const cataloguePageMaxWidth = 1040
export const catalogueGridGap = 16

interface CatalogueCardProps {
  entry: CatalogueEntry
}

interface CardTitleProps {
  entry: CatalogueEntry
}

function CardTitle({ entry }: CardTitleProps) {
  const isGenericLine = entry.line == en.catalogueReadyLine
  if (isGenericLine) {
    return <Text style={looks.title}>{entry.name}</Text>
  }

  return (
    <>
      <Text style={looks.title}>{entry.name}</Text>
      <Text style={looks.subtitle}>{entry.line}</Text>
    </>
  )
}

interface LiveCatalogueCardProps {
  entry: CatalogueLiveEntry
}

function pickCatalogueSample(href: CatalogueHref): ReactNode {
  switch (href) {
    case '/components/accordion':
      return <AccordionSample />

    case '/components/alert':
      return <AlertSample />

    case '/components/alert-dialog':
      return <AlertDialogSample />

    case '/components/aspect-ratio':
      return <AspectRatioSample />

    case '/components/attachment':
      return <AttachmentSample />

    case '/components/avatar':
      return <AvatarSample />

    case '/components/background-pattern':
      return <BackgroundPatternSample />

    case '/components/badge':
      return <BadgeSample />

    case '/components/badge-group':
      return <BadgeGroupSample />

    case '/components/brand-icon':
      return <BrandIconSample />

    case '/components/breadcrumb':
      return <BreadcrumbSample />

    case '/components/bubble':
      return <BubbleSample />

    case '/components/button':
      return <ButtonSample />

    case '/components/button-group':
      return <ButtonGroupSample />

    case '/components/calendar':
      return <CalendarSample />

    case '/components/card':
      return <CardSample />

    case '/components/carousel':
      return <CarouselSample />

    case '/components/chart':
      return <ChartSample />

    case '/components/checkbox':
      return <CheckboxSample />

    case '/components/code-block':
      return <CodeBlockSample />

    case '/components/collapsible':
      return <CollapsibleSample />

    case '/components/combobox':
      return <ComboboxSample />

    case '/components/command':
      return <CommandSample />

    case '/components/context-menu':
      return <ContextMenuSample />

    case '/components/credit-card':
      return <CreditCardSample />

    case '/components/dialog':
      return <DialogSample />

    case '/components/direction':
      return <DirectionSample />

    case '/components/dot':
      return <DotSample />

    case '/components/drawer':
      return <DrawerSample />

    case '/components/dropdown-menu':
      return <DropdownMenuSample />

    case '/components/empty':
      return <EmptySample />

    case '/components/featured-icon':
      return <FeaturedIconSample />

    case '/components/field':
      return <FieldSample />

    case '/components/file-icon':
      return <FileIconSample />

    case '/components/file-upload':
      return <FileUploadSample />

    case '/components/flag':
      return <FlagSample />

    case '/components/form':
      return <FormSample />

    case '/components/hover-card':
      return <HoverCardSample />

    case '/components/icon':
      return <IconSample />

    case '/components/input-group':
      return <InputGroupSample />

    case '/components/input-otp':
      return <InputOtpSample />

    case '/components/item':
      return <ItemSample />

    case '/components/kbd':
      return <KbdSample />

    case '/components/label':
      return <LabelSample />

    case '/components/marker':
      return <MarkerSample />

    case '/components/menubar':
      return <MenubarSample />

    case '/components/message':
      return <MessageSample />

    case '/components/message-scroller':
      return <MessageScrollerSample />

    case '/components/native-select':
      return <NativeSelectSample />

    case '/components/navigation-menu':
      return <NavigationMenuSample />

    case '/components/pagination':
      return <PaginationSample />

    case '/components/play-button':
      return <PlayButtonSample />

    case '/components/popover':
      return <PopoverSample />

    case '/components/progress':
      return <ProgressSample />

    case '/components/questionnaire':
      return <QuestionnaireSample />

    case '/components/qr-code':
      return <QrCodeSample />

    case '/components/radio-group':
      return <RadioGroupSample />

    case '/components/rating':
      return <RatingSample />

    case '/components/resizable':
      return <ResizableSample />

    case '/components/scroll-area':
      return <ScrollAreaSample />

    case '/components/select':
      return <SelectSample />

    case '/components/separator':
      return <SeparatorSample />

    case '/components/sheet':
      return <SheetSample />

    case '/components/sidebar':
      return <SidebarSample />

    case '/components/skeleton':
      return <SkeletonSample />

    case '/components/slider':
      return <SliderSample />

    case '/components/social-button':
      return <SocialButtonSample />

    case '/components/sonner':
      return <SonnerSample />

    case '/components/spinner':
      return <SpinnerSample />

    case '/components/switch':
      return <SwitchSample />

    case '/components/table':
      return <TableSample />

    case '/components/tabs':
      return <TabsSample />

    case '/components/tag':
      return <TagSample />

    case '/components/text-field':
      return <TextFieldSample />

    case '/components/textarea':
      return <TextareaSample />

    case '/components/toast':
      return <ToastSample />

    case '/components/toggle':
      return <ToggleSample />

    case '/components/toggle-group':
      return <ToggleGroupSample />

    case '/components/tooltip':
      return <TooltipSample />

    case '/components/trace':
      return <TraceSample />

    case '/components/video-player':
      return <VideoPlayerSample />

    case '/components/card-header':
      return <CardHeaderSample />

    case '/components/image-picker':
      return <ImagePickerSample />

    case '/components/activity-gauge':
      return <ActivityGaugeSample />

    case '/components/filter-bar':
      return <FilterBarSample />

    case '/components/activity-feed':
      return <ActivityFeedSample />

    case '/components/header-navigation':
      return <HeaderNavigationSample />

    case '/components/radar-chart':
      return <RadarChartSample />

    case '/components/section-footer':
      return <SectionFooterSample />

    case '/components/metric':
      return <MetricSample />

    case '/components/inline-cta':
      return <InlineCtaSample />

    case '/components/page-header':
      return <PageHeaderSample />

    case '/components/progress-steps':
      return <ProgressStepsSample />

    case '/components/pie-chart':
      return <PieChartSample />

    case '/components/section-header':
      return <SectionHeaderSample />

    case '/components/dashboard-01':
      return null

    case '/components/dashboard-02':
      return null

    case '/components/settings-02':
      return null

    case '/components/settings-01':
      return null

    case '/components/informational-01':
      return null

    case '/components/informational-02':
      return null

    case '/components/sign-up':
      return null

    case '/components/log-in':
      return null

    case '/components/verification':
      return null

    case '/components/email-template':
      return null

    case '/components/forgot-password':
      return null

    case '/components/tree-view':
      return <TreeViewSample />

    case '/components/gradient-picker':
      return <GradientPickerSample />

    case '/components/not-found':
      return null

    case '/components/date-picker':
      return <DatePickerSample />

    case '/components/color-picker':
      return <ColorPickerSample />

    case '/components/illustrations':
      return <IllustrationSample />

    case '/components/mobile-app-store-buttons':
      return <MobileAppStoreButtonSample />

    default:
      return null
  }
}

function LiveCatalogueCard({ entry }: LiveCatalogueCardProps) {
  const sample = pickCatalogueSample(entry.href)
  const hasNoSample = sample == null

  if (hasNoSample) {
    return (
      <Link href={entry.href} asChild>
        <Pressable style={chosenCardLook}>
          <CardTitle entry={entry} />
        </Pressable>
      </Link>
    )
  }

  return (
    <Link href={entry.href} asChild>
      <Pressable style={chosenCardLook}>
        <SampleFrame>{sample}</SampleFrame>
        <CardTitle entry={entry} />
      </Pressable>
    </Link>
  )
}

export function CatalogueCard({ entry }: CatalogueCardProps): ReactElement {
  switch (entry.kind) {
    case 'coming':
      return (
        <View style={chosenCardLook}>
          <CardTitle entry={entry} />
        </View>
      )

    case 'live':
      return <LiveCatalogueCard entry={entry} />
  }
}

const cardMinWidth = 220

const looks = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: cardMinWidth,
    gap: theme.captionGap,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  subtitle: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

// Slot copies the style object, and a stylesheet id does not spread.
const chosenCardLook = StyleSheet.flatten(looks.card)
