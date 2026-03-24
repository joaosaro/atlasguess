import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { SocialMetadataInput } from './metadata'

function upsertMeta(
  selector: string,
  attributeName: 'name' | 'property',
  attributeValue: string,
  content: string,
) {
  if (typeof document === 'undefined') {
    return
  }

  let element = document.head.querySelector(selector)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attributeName, attributeValue)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

export function useLocalizedPageMetadata(input: SocialMetadataInput) {
  const { t, i18n } = useTranslation()

  useEffect(() => {
    if (typeof document === 'undefined') {
      return
    }

    const title = t(input.title)
    const description = t(input.description)
    document.title = title

    upsertMeta('meta[name="description"]', 'name', 'description', description)
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title)
    upsertMeta(
      'meta[property="og:description"]',
      'property',
      'og:description',
      description,
    )
    upsertMeta(
      'meta[property="twitter:title"]',
      'property',
      'twitter:title',
      title,
    )
    upsertMeta(
      'meta[property="twitter:description"]',
      'property',
      'twitter:description',
      description,
    )
  }, [i18n.language, input.description, input.title, t])
}
