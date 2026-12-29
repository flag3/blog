import type { AstroIntegration } from 'astro'
import type { FileObject } from '../lib/interfaces'
import { getDatabase, downloadFile } from '../lib/notion/client'

export default (): AstroIntegration => ({
  name: 'custom-icon-downloader',
  hooks: {
    'astro:build:start': async () => {
      const database = await getDatabase()

      if (!database.Icon || database.Icon.Type !== 'file') {
        return
      }

      const icon = database.Icon as FileObject

      let url!: URL
      try {
        url = new URL(icon.Url)
      } catch {
        return
      }

      return downloadFile(url)
    },
  },
})
