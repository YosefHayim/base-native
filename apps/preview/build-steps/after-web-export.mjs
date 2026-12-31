import { addRedirectsAndSearchTags } from './add-redirects-and-search-tags.mjs'
import { shortenScriptLists } from './shorten-script-lists.mjs'

await shortenScriptLists()
await addRedirectsAndSearchTags()
