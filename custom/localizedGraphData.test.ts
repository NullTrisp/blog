import assert from "node:assert/strict"
import test from "node:test"
import type { ContentDetails } from "../quartz/plugins/emitters/contentIndex"
import type { FilePath, FullSlug } from "../quartz/util/path"
import { getLocalizedGraphData } from "./localizedGraphData"

const pages = ["index", "es/index", "es/cocina/index", "es/cocina/arepas-de-queso", "en/index"]
const index = Object.fromEntries(
  pages.map((slug) => [
    slug,
    {
      slug: slug as FullSlug,
      filePath: `${slug}.md` as FilePath,
      title: slug,
      links: [],
      tags: [],
      content: "",
    } satisfies ContentDetails,
  ]),
)

test("the Spanish graph includes the shared root, Spanish home, and cooking pages", () => {
  const { data } = getLocalizedGraphData(index, "index" as FullSlug, "es-ES")
  assert.deepEqual([...data.keys()], ["/", "es/", "es/cocina/", "es/cocina/arepas-de-queso"])
})

test("the English home keeps the shared root and chooses English from its URL", () => {
  const { data, tagPrefix } = getLocalizedGraphData(index, "en/index" as FullSlug, "es-ES")
  assert.deepEqual([...data.keys()], ["/", "en/"])
  assert.equal(tagPrefix, "en/tags/")
})
