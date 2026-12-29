import { saveAssistantTexts } from './assistant-texts.mjs'
import { finishPages } from './finish-pages.mjs'
import { saveLinkPictures } from './link-pictures.mjs'
import { openBuiltSite } from './open-built-site.mjs'
import { shortenScriptLists } from './shorten-script-lists.mjs'

await shortenScriptLists()

const site = await openBuiltSite()

await saveAssistantTexts(site)
await saveLinkPictures(site)
await site.close()
await finishPages()
