import type { ContentDetails } from "../quartz/plugins/emitters/contentIndex"
import { FullSlug, simplifySlug } from "../quartz/util/path"
import { languageFromLocale, languageFromSlug } from "./tagPaths"

export function getLocalizedGraphData(
  index: Record<string, ContentDetails>,
  slug: FullSlug,
  locale: string,
) {
  const language = languageFromSlug(slug) ?? languageFromLocale(locale) ?? "es"
  const entries = Object.entries(index)
    .filter(([key]) => key === "index" || languageFromSlug(key) === language)
    .map(([key, details]) => [simplifySlug(key as FullSlug), details] as const)

  return { data: new Map(entries), tagPrefix: language + "/tags/" }
}
