import { EmailTemplate } from 'base-native/email-template'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'

import copy from '@/copy/email-template.json'

export function EmailTemplatePreview() {
  return (
    <EmailTemplate
      actionLabel={copy.openLabel}
      greeting={copy.greeting}
      kind="welcome"
      line={copy.line}
      style={looks.frame}
    />
  )
}

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
})
