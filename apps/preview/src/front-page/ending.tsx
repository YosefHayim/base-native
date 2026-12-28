import { useRouter } from 'expo-router'
import { Button } from 'touchmade/button'

import { CopyCommand } from '@/home/copy-command'

import words from './words.json'

const { ending } = words

// The edge comes back once more, and the kit's real button stands on it.
export function Ending() {
  const router = useRouter()

  function openGuide() {
    router.push('/getting-started')
  }

  return (
    <section id="rows-ending">
      <div id="rows-ending-words">
        <h2>{ending.title}</h2>
        <CopyCommand command={ending.command} />
      </div>
      <div id="rows-ending-button">
        <Button entrance="none" label={ending.label} onPress={openGuide} />
      </div>
    </section>
  )
}
