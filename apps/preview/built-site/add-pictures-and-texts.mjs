import { saveAssistantTexts } from './assistant-texts.mjs'
import { finishPages } from './finish-pages.mjs'
import { saveLinkPictures } from './link-pictures.mjs'
import { openBuiltSite } from './open-built-site.mjs'

const site = await openBuiltSite()

await saveAssistantTexts(site)
await saveLinkPictures(site)
await site.close()
await finishPages()
