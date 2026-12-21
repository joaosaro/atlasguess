export interface SocialMetadataInput {
  title: string
  description: string
  path?: string
  imagePath?: string
}

function normalizeBaseUrl(value: string | undefined): string | null {
  const trimmed = value?.trim()

  if (!trimmed) {
    return null
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed.replace(/\/+$/, '')
  }

  return `https://${trimmed.replace(/\/+$/, '')}`
}

function buildAbsoluteUrl(path: string, baseUrl: string | null): string {
  if (!path.startsWith('/')) {
    return path
  }

  if (!baseUrl) {
    return path
  }

  return `${baseUrl}${path}`
}

export function buildSocialMetadata(input: SocialMetadataInput) {
  const baseUrl = normalizeBaseUrl(import.meta.env.VITE_PUBLIC_APP_URL)
  const resolvedPath = input.path ?? '/'
  const resolvedImagePath = input.imagePath ?? '/atlasguess-social.png'
  const canonicalUrl = buildAbsoluteUrl(resolvedPath, baseUrl)
  const imageUrl = buildAbsoluteUrl(resolvedImagePath, baseUrl)

  return [
    { title: input.title },
    { name: 'description', content: input.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'AtlasGuess' },
    { property: 'og:title', content: input.title },
    { property: 'og:description', content: input.description },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:image', content: imageUrl },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    {
      property: 'og:image:alt',
      content: 'AtlasGuess daily geography game preview',
    },
    { property: 'twitter:card', content: 'summary_large_image' },
    { property: 'twitter:title', content: input.title },
    { property: 'twitter:description', content: input.description },
    { property: 'twitter:image', content: imageUrl },
  ]
}

export function buildCanonicalLink(path = '/') {
  const baseUrl = normalizeBaseUrl(import.meta.env.VITE_PUBLIC_APP_URL)
  const href = buildAbsoluteUrl(path, baseUrl)

  return { rel: 'canonical', href }
}
