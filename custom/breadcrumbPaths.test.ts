import assert from "node:assert/strict"
import test from "node:test"
import { getLocalizedBreadcrumbs } from "./breadcrumbPaths"

const files = [
  { slug: "es/index", frontmatter: { title: "Nicolás Calvache" } },
  { slug: "es/tech/index", frontmatter: { title: "Tecnología" } },
  { slug: "es/tech/android-server", frontmatter: { title: "Servidor Android" } },
  { slug: "en/index", frontmatter: { title: "Nicolás Calvache" } },
]

test("folder indexes appear once and are marked as the current page", () => {
  assert.deepEqual(getLocalizedBreadcrumbs("es/tech/index", files, "es-ES"), [
    { displayName: "Inicio", path: "../../" },
    { displayName: "Español", path: "../../es/" },
    { displayName: "Tecnología", path: "" },
  ])
})

test("an article links to its parent folder index", () => {
  assert.deepEqual(getLocalizedBreadcrumbs("es/tech/android-server", files, "es-ES"), [
    { displayName: "Inicio", path: "../../" },
    { displayName: "Español", path: "../../es/" },
    { displayName: "Tecnología", path: "../../es/tech/" },
    { displayName: "Servidor Android", path: "" },
  ])
})

test("home pages appear once and use localized breadcrumb names", () => {
  assert.deepEqual(getLocalizedBreadcrumbs("index", files, "es-ES"), [
    { displayName: "Inicio", path: "" },
  ])
  assert.deepEqual(getLocalizedBreadcrumbs("es/index", files, "es-ES"), [
    { displayName: "Inicio", path: "../" },
    { displayName: "Español", path: "" },
  ])
  assert.deepEqual(getLocalizedBreadcrumbs("en/index", files, "es-ES"), [
    { displayName: "Home", path: "../" },
    { displayName: "English", path: "" },
  ])
})

test("hiding the current folder page leaves only its ancestors", () => {
  assert.deepEqual(getLocalizedBreadcrumbs("es/tech/index", files, "es-ES", undefined, false), [
    { displayName: "Inicio", path: "../../" },
    { displayName: "Español", path: "../../es/" },
  ])
})
