import { StyleSheet, View } from 'react-native'
import { Button, type ButtonSize, type ButtonVariant } from 'touchmade/button'
import { CountButton } from 'touchmade/count-button'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/button.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import en from '@/en.json'
import {
  CartButtons,
  DeletePhotoButton,
  LockedButton,
  SyncingButton,
  WorkingButton,
} from '@/examples/buttons/button-status-examples'

interface LookExample {
  id: string
  name: string
  label: string
  api: string
  variant: ButtonVariant
  isDisabled: boolean
}

interface SizeExample {
  id: string
  name: string
  wordLabel: string
  wordSize: ButtonSize
  iconSize: ButtonSize
  api: string
}

interface MixExample {
  id: string
  name: string
  label: string
  api: string
  variant: ButtonVariant
  size: ButtonSize
}

function ignorePress() {}

function showLook(example: LookExample) {
  return (
    <ExampleCase
      key={example.id}
      api={example.api}
      name={example.name}
      span="third"
    >
      <Button
        entrance="none"
        disabled={example.isDisabled}
        label={example.label}
        variant={example.variant}
        onPress={ignorePress}
      />
    </ExampleCase>
  )
}

function showSize(example: SizeExample) {
  return (
    <ExampleCase
      key={example.id}
      api={example.api}
      name={example.name}
      span="quarter"
    >
      <View style={styles.pair}>
        <Button
          entrance="none"
          label={example.wordLabel}
          size={example.wordSize}
          onPress={ignorePress}
        />

        <Button
          entrance="none"
          label={en.buttonIconMark}
          size={example.iconSize}
          onPress={ignorePress}
        />
      </View>
    </ExampleCase>
  )
}

function showMix(example: MixExample) {
  return (
    <ExampleCase
      key={example.id}
      api={example.api}
      name={example.name}
      span="quarter"
    >
      <Button
        entrance="none"
        label={example.label}
        size={example.size}
        variant={example.variant}
        onPress={ignorePress}
      />
    </ExampleCase>
  )
}

export function ButtonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={en.buttonLooksNote} title={en.buttonLooks}>
        {LOOK_EXAMPLES.map(showLook)}
      </ExampleGroup>

      <ExampleGroup note={en.buttonSizesNote} title={en.buttonSizes}>
        {SIZE_EXAMPLES.map(showSize)}
      </ExampleGroup>

      <ExampleGroup
        note={en.buttonCombinationsNote}
        title={en.buttonCombinations}
      >
        {MIX_EXAMPLES.map(showMix)}
      </ExampleGroup>

      <ExampleGroup note={copy.statusNote} title={copy.statusTitle}>
        <ExampleCase api={copy.payApi} name={copy.payName} span="third">
          <WorkingButton
            endLabel={copy.payDone}
            ending="done"
            label={copy.payLabel}
            loadingLabel={copy.payLoading}
            variant="primary"
          />
        </ExampleCase>

        <ExampleCase api={copy.sendApi} name={copy.sendName} span="third">
          <WorkingButton
            endLabel={copy.sendFailed}
            ending="failed"
            label={copy.sendLabel}
            loadingLabel={copy.sendLoading}
            variant="outline"
          />
        </ExampleCase>

        <ExampleCase api={copy.syncApi} name={copy.syncName} span="third">
          <SyncingButton />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.reasonNote} title={copy.reasonTitle}>
        <ExampleCase api={copy.deleteApi} name={copy.deleteName} span="third">
          <DeletePhotoButton />
        </ExampleCase>

        <ExampleCase api={copy.lockedApi} name={copy.lockedName} span="third">
          <LockedButton />
        </ExampleCase>

        <ExampleCase api={copy.cartApi} name={copy.cartName} span="third">
          <CartButtons />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.unreadNote} title={copy.unreadTitle}>
        <ExampleCase api={copy.countApi} name={copy.countName} span="quarter">
          <CountButton
            count={3}
            entrance="none"
            icon={<Icon name="mail" />}
            label={copy.inboxLabel}
            size="icon"
            variant="outline"
          />
        </ExampleCase>

        <ExampleCase
          api={copy.longCountApi}
          name={copy.longCountName}
          span="quarter"
        >
          <CountButton
            count={128}
            entrance="none"
            icon={<Icon name="bell" />}
            label={copy.alertsLabel}
            size="icon"
            variant="secondary"
          />
        </ExampleCase>

        <ExampleCase api={copy.dotApi} name={copy.dotName} span="quarter">
          <CountButton
            entrance="none"
            hasDot={true}
            icon={<Icon name="bell" />}
            label={copy.alertsLabel}
            size="icon"
            variant="ghost"
          />
        </ExampleCase>

        <ExampleCase
          api={copy.iconLabelApi}
          name={copy.iconLabelName}
          span="quarter"
        >
          <Button
            entrance="none"
            icon={
              <Icon
                color="primaryForeground"
                height={16}
                name="edit"
                width={16}
              />
            }
            label={copy.newMessageLabel}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  pair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
})

const LOOK_EXAMPLES: readonly LookExample[] = [
  {
    id: 'primary',
    name: en.buttonPrimary,
    label: en.buttonPrimary,
    api: en.buttonApiPrimary,
    variant: 'primary',
    isDisabled: false,
  },
  {
    id: 'destructive',
    name: en.buttonDestructive,
    label: en.buttonDestructive,
    api: en.buttonApiDestructive,
    variant: 'destructive',
    isDisabled: false,
  },
  {
    id: 'outline',
    name: en.buttonOutline,
    label: en.buttonOutline,
    api: en.buttonApiOutline,
    variant: 'outline',
    isDisabled: false,
  },
  {
    id: 'secondary',
    name: en.buttonSecondary,
    label: en.buttonSecondary,
    api: en.buttonApiSecondary,
    variant: 'secondary',
    isDisabled: false,
  },
  {
    id: 'ghost',
    name: en.buttonGhost,
    label: en.buttonGhost,
    api: en.buttonApiGhost,
    variant: 'ghost',
    isDisabled: false,
  },
  {
    id: 'link',
    name: en.buttonLinkLook,
    label: en.buttonLinkLook,
    api: en.buttonApiLink,
    variant: 'link',
    isDisabled: false,
  },
  {
    id: 'disabled',
    name: en.buttonDisabled,
    label: en.buttonDisabled,
    api: en.buttonApiDisabled,
    variant: 'primary',
    isDisabled: true,
  },
]

const SIZE_EXAMPLES: readonly SizeExample[] = [
  {
    id: 'extraSmall',
    name: en.buttonExtraSmall,
    wordLabel: en.buttonExtraSmall,
    wordSize: 'xs',
    iconSize: 'icon-xs',
    api: en.buttonApiExtraSmallPair,
  },
  {
    id: 'small',
    name: en.buttonSmall,
    wordLabel: en.buttonSmall,
    wordSize: 'sm',
    iconSize: 'icon-sm',
    api: en.buttonApiSmallPair,
  },
  {
    id: 'medium',
    name: en.buttonMedium,
    wordLabel: en.buttonMedium,
    wordSize: 'md',
    iconSize: 'icon',
    api: en.buttonApiMediumPair,
  },
  {
    id: 'large',
    name: en.buttonLarge,
    wordLabel: en.buttonLarge,
    wordSize: 'lg',
    iconSize: 'icon-lg',
    api: en.buttonApiLargePair,
  },
]

const MIX_EXAMPLES: readonly MixExample[] = [
  {
    id: 'destructiveLarge',
    name: en.buttonDestructiveLarge,
    label: en.buttonDestructive,
    api: en.buttonApiDestructiveLarge,
    variant: 'destructive',
    size: 'lg',
  },
  {
    id: 'outlineSmall',
    name: en.buttonOutlineSmall,
    label: en.buttonOutline,
    api: en.buttonApiOutlineSmall,
    variant: 'outline',
    size: 'sm',
  },
  {
    id: 'ghostIcon',
    name: en.buttonGhostIcon,
    label: en.buttonIconMark,
    api: en.buttonApiGhostIcon,
    variant: 'ghost',
    size: 'icon',
  },
  {
    id: 'linkExtraSmall',
    name: en.buttonLinkExtraSmall,
    label: en.buttonLinkLook,
    api: en.buttonApiLinkExtraSmall,
    variant: 'link',
    size: 'xs',
  },
]
