import { saveAssistantTexts } from './assistant-texts.ts'
import { saveLinkPictures } from './link-pictures.ts'
import { openBuiltSite } from './open-built-site.ts'

const site = await openBuiltSite()

await saveAssistantTexts(site)
await saveLinkPictures(site)
await site.close()
