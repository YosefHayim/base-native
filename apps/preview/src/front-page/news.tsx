import { type KeyboardEvent, useRef, useState } from 'react'
import { StyleSheet } from 'react-native'
import { hasEmailShape } from 'touchmade/email-address'
import { StatusButton } from 'touchmade/status-button'
import { TextField } from 'touchmade/text-field'

import { waitingListLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { type JoinAnswer, waitingList } from '@/pricing/waiting-list/service'

import { NEWS_ID } from './focus-on-news'
import words from './words.json'

type NewsState = 'open' | 'empty' | 'sending' | JoinAnswer

const { news } = words

// One field for the waiting list of the booking app.
export function News() {
  const [email, setEmail] = useState('')
  const [newsState, setNewsState] = useState<NewsState>('open')
  const robotTrapRef = useRef<HTMLInputElement>(null)

  function changeEmail(typedEmail: string) {
    setEmail(typedEmail)
    setNewsState('open')
  }

  async function joinList() {
    if (newsState == 'sending') {
      return
    }

    if (email.trim() == '') {
      setNewsState('empty')
      return
    }

    if (hasEmailShape(email) == false) {
      setNewsState('wrong-email')
      return
    }

    setNewsState('sending')

    const answer = await waitingList.join({
      email,
      robotTrap: robotTrapRef.current?.value ?? '',
    })

    setNewsState(answer)
  }

  // The field would lose the focus on Enter, and then nobody can correct it.
  function joinOnEnter(event: KeyboardEvent) {
    if (event.key == 'Enter' && event.target instanceof HTMLInputElement) {
      event.preventDefault()
      event.stopPropagation()
      joinList()
    }
  }

  const isRefused = newsState == 'empty' || newsState == 'wrong-email'
  const isProblem =
    isRefused ||
    newsState == 'too-many' ||
    newsState == 'full-today' ||
    newsState == 'failed'

  return (
    <section id={NEWS_ID}>
      <div>
        <h3>{news.title}</h3>
        <p>{news.line}</p>
      </div>

      <form noValidate onKeyDownCapture={joinOnEnter}>
        <div id="rows-news-field">
          <TextField
            entrance="none"
            invalid={isRefused}
            kind="email"
            label={news.field}
            placeholder={news.placeholder}
            style={styles.field}
            value={email}
            onChangeText={changeEmail}
          />
          <StatusButton
            entrance="none"
            label={news.join}
            words={{ loading: news.sending }}
            status={pickButtonStatus(newsState)}
            onPress={joinList}
          />
        </div>
        <input
          ref={robotTrapRef}
          aria-hidden
          autoComplete="off"
          id="rows-news-trap"
          name="website"
          tabIndex={-1}
          type="text"
        />
        <p aria-live="polite" data-problem={isProblem} id="rows-news-answer">
          {news.answers[newsState].replace('{email}', email.trim())}
        </p>
        <LegalLinks links={waitingListLinks} />
      </form>
    </section>
  )
}

function pickButtonStatus(newsState: NewsState) {
  if (newsState == 'sending') {
    return 'loading'
  }

  return 'idle'
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
  },
})
