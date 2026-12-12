import { buildSync } from "esbuild"
import { dirname, resolve } from "node:path"
import { readFileSync } from "node:fs"

function replaceRequired(source: string, search: string, replacement: string): string {
  if (!source.includes(search)) {
    throw new Error("Could not adapt Quartz Graph: an expected source block has changed")
  }

  return source.replace(search, replacement)
}

/**
 * Adapt Quartz's graph at build time without changing its core source.
 * The replacements deliberately fail if an upstream Quartz update changes
 * one of the relevant blocks, instead of silently losing language filtering.
 */
export function localizeGraphSource(rawSource: string): string {
  let source = rawSource.replaceAll("\r\n", "\n")

  source = replaceRequired(
    source,
    `  const data: Map<SimpleSlug, ContentDetails> = new Map(
    Object.entries<ContentDetails>(await fetchData).map(([k, v]) => [
      simplifySlug(k as FullSlug),
      v,
    ]),
  )`,
    `  const { data, tagPrefix } = getLocalizedGraphData(
    await fetchData,
    fullSlug,
    document.documentElement.lang,
  )`,
  )

  source = replaceRequired(
    source,
    `.map((tag) => simplifySlug(("tags/" + tag) as FullSlug))`,
    `.map((tag) => simplifySlug((tagPrefix + tag) as FullSlug))`,
  )

  source = replaceRequired(
    source,
    `    const text = url.startsWith("tags/") ? "#" + url.substring(5) : (data.get(url)?.title ?? url)`,
    `    const text = url.startsWith(tagPrefix)
      ? "#" + url.substring(tagPrefix.length)
      : (data.get(url)?.title ?? url)`,
  )

  source = replaceRequired(source, `d.id.startsWith("tags/")`, `d.id.startsWith(tagPrefix)`)

  source = replaceRequired(
    source,
    `const isTagNode = nodeId.startsWith("tags/")`,
    `const isTagNode = nodeId.startsWith(tagPrefix)`,
  )

  // Prefer WebGL to avoid a blank canvas on some WebGPU setups.
  source = replaceRequired(source, `    preference: "webgpu",\n`, "")

  // The local sidebar uses the same color as Quartz's default graph links.
  source = replaceRequired(
    source,
    `l.color = l.active ? computedStyleMap["--gray"] : computedStyleMap["--lightgray"]`,
    `l.color = l.active ? computedStyleMap["--tertiary"] : computedStyleMap["--gray"]`,
  )
  source = replaceRequired(
    source,
    `color: computedStyleMap["--lightgray"],`,
    `color: computedStyleMap["--gray"],`,
  )

  return `import { getLocalizedGraphData } from "../../../custom/localizedGraphData"\n${source}`
}

export function buildLocalizedGraphScript(): string {
  const sourcePath = resolve("quartz/components/scripts/graph.inline.ts")
  const source = localizeGraphSource(readFileSync(sourcePath, "utf8"))
  const result = buildSync({
    stdin: {
      contents: source,
      loader: "ts",
      resolveDir: dirname(sourcePath),
      sourcefile: sourcePath,
    },
    write: false,
    bundle: true,
    minify: true,
    platform: "browser",
    format: "esm",
  })

  return result.outputFiles[0].text
}
