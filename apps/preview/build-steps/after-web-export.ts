import { addRedirectsAndSearchTags } from './add-redirects-and-search-tags.ts'
import { leaveOutUnusedStyles } from './leave-out-unused-styles.ts'
import { shortenScriptLists } from './shorten-script-lists.ts'

await shortenScriptLists()
await leaveOutUnusedStyles()
await addRedirectsAndSearchTags()
