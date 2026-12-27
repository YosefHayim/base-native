import { HelpScreen } from 'base-native/help-screen'
import { LegalScreen } from 'base-native/legal-screen'
import { ScreenButton } from 'base-native/screen-button'
import { ScreenFrame } from 'base-native/screen-frame'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import helpCopy from '@/copy/help-screen.json'
import copy from '@/copy/legal-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { waitLikeANetwork } from '@/docs/example-app'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { LegalScreenPreview } from './legal-screen-preview'

type LegalText = 'terms' | 'privacy'

export function LegalScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/legal-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('LegalWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TermsAndPrivacy />}
      title={copy.title}
    >
      <LegalScreenPreview />
    </ComponentPage>
  )
}

function TermsAndPrivacy() {
  const [legalText, setLegalText] = useState<LegalText>('terms')

  function chooseText(nextText: string) {
    if (nextText == 'terms' || nextText == 'privacy') {
      setLegalText(nextText)
    }
  }

  return (
    <View style={looks.choiceAndPhone}>
      <ToggleGroup
        entrance="none"
        type="single"
        value={legalText}
        variant="outline"
        onValueChange={chooseText}
      >
        <ToggleGroupItem value="terms">{copy.termsChoice}</ToggleGroupItem>
        <ToggleGroupItem value="privacy">{copy.privacyChoice}</ToggleGroupItem>
      </ToggleGroup>

      <ScreenPhone hint={copy.hint}>
        {legalText == 'terms' && <TermsToAgreeTo />}
        {legalText == 'privacy' && (
          <LegalScreen {...copy.privacy} defaultVersion="short" />
        )}
      </ScreenPhone>
    </View>
  )
}

type TermsStep = 'reading' | 'asking' | 'agreed'

function TermsToAgreeTo() {
  const [step, setStep] = useState<TermsStep>('reading')

  function readTerms() {
    setStep('reading')
  }

  async function agree() {
    await waitLikeANetwork()
    setStep('agreed')
  }

  if (step == 'asking') {
    return <HelpScreen questions={helpCopy.questions} onBack={readTerms} />
  }

  if (step == 'agreed') {
    return (
      <ScreenFrame
        footer={
          <ScreenButton
            label={copy.readAgain}
            variant="outline"
            onPress={readTerms}
          />
        }
        line={copy.agreedLine}
        title={copy.agreed}
      />
    )
  }

  return (
    <LegalScreen
      {...copy.terms}
      onAccept={agree}
      onAsk={function openHelp() {
        setStep('asking')
      }}
    />
  )
}

const looks = StyleSheet.create({
  choiceAndPhone: {
    alignItems: 'center',
    gap: 16,
  },
})
