import { StyleSheet, View } from 'react-native'
import { Button, type ButtonSize, type ButtonVariant } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/button.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import {
  CartButtons,
  DeletePhotoButton,
  LockedButton,
  SyncingButton,
  WorkingButton,
} from '@/pages/button-status-samples'
import en from '../en.json'

interface LookSample {
  id: string
  name: string
  label: string
  api: string
  variant: ButtonVariant
  isDisabled: boolean
}

interface SizeSample {
  id: string
  name: string
  wordLabel: string
  wordSize: ButtonSize
  iconSize: ButtonSize
  api: string
}

interface MixSample {
  id: string
  name: string
  label: string
  api: string
  variant: ButtonVariant
  size: ButtonSize
}

function ignorePress() {}

function showLook(sample: LookSample) {
  return (
    <SampleCase
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span="third"
    >
      <Button
        entrance="none"
        disabled={sample.isDisabled}
        label={sample.label}
        variant={sample.variant}
        onPress={ignorePress}
      />
    </SampleCase>
  )
}

function showSize(sample: SizeSample) {
  return (
    <SampleCase
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span="quarter"
    >
      <View style={looks.pair}>
        <Button
          entrance="none"
          label={sample.wordLabel}
          size={sample.wordSize}
          onPress={ignorePress}
        />

        <Button
          entrance="none"
          label={en.buttonIconMark}
          size={sample.iconSize}
          onPress={ignorePress}
        />
      </View>
    </SampleCase>
  )
}

function showMix(sample: MixSample) {
  return (
    <SampleCase
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span="quarter"
    >
      <Button
        entrance="none"
        label={sample.label}
        size={sample.size}
        variant={sample.variant}
        onPress={ignorePress}
      />
    </SampleCase>
  )
}

export function ButtonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={en.buttonLooksNote} title={en.buttonLooks}>
        {LOOK_SAMPLES.map(showLook)}
      </SampleGroup>

      <SampleGroup note={en.buttonSizesNote} title={en.buttonSizes}>
        {SIZE_SAMPLES.map(showSize)}
      </SampleGroup>

      <SampleGroup
        note={en.buttonCombinationsNote}
        title={en.buttonCombinations}
      >
        {MIX_SAMPLES.map(showMix)}
      </SampleGroup>

      <SampleGroup note={copy.statusNote} title={copy.statusTitle}>
        <SampleCase api={copy.payApi} name={copy.payName} span="third">
          <WorkingButton
            endLabel={copy.payDone}
            ending="done"
            label={copy.payLabel}
            loadingLabel={copy.payLoading}
            variant="primary"
          />
        </SampleCase>

        <SampleCase api={copy.sendApi} name={copy.sendName} span="third">
          <WorkingButton
            endLabel={copy.sendFailed}
            ending="failed"
            label={copy.sendLabel}
            loadingLabel={copy.sendLoading}
            variant="outline"
          />
        </SampleCase>

        <SampleCase api={copy.syncApi} name={copy.syncName} span="third">
          <SyncingButton />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.reasonNote} title={copy.reasonTitle}>
        <SampleCase api={copy.deleteApi} name={copy.deleteName} span="third">
          <DeletePhotoButton />
        </SampleCase>

        <SampleCase api={copy.lockedApi} name={copy.lockedName} span="third">
          <LockedButton />
        </SampleCase>

        <SampleCase api={copy.cartApi} name={copy.cartName} span="third">
          <CartButtons />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.unreadNote} title={copy.unreadTitle}>
        <SampleCase api={copy.countApi} name={copy.countName} span="quarter">
          <Button
            count={3}
            entrance="none"
            icon={<Icon name="mail" />}
            label={copy.inboxLabel}
            size="icon"
            variant="outline"
          />
        </SampleCase>

        <SampleCase
          api={copy.longCountApi}
          name={copy.longCountName}
          span="quarter"
        >
          <Button
            count={128}
            entrance="none"
            icon={<Icon name="bell" />}
            label={copy.alertsLabel}
            size="icon"
            variant="secondary"
          />
        </SampleCase>

        <SampleCase api={copy.dotApi} name={copy.dotName} span="quarter">
          <Button
            entrance="none"
            hasDot={true}
            icon={<Icon name="bell" />}
            label={copy.alertsLabel}
            size="icon"
            variant="ghost"
          />
        </SampleCase>

        <SampleCase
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  pair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
})

const LOOK_SAMPLES: readonly LookSample[] = [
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

const SIZE_SAMPLES: readonly SizeSample[] = [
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

const MIX_SAMPLES: readonly MixSample[] = [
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
