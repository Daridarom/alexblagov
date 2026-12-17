import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const indexHtml = new URL("../out/index.html", import.meta.url);

test("static build contains production metadata and current brand", async () => {
  const html = await readFile(indexHtml, "utf8");

  assert.match(html, /<html[^>]*lang=["']ru["']/i);
  assert.match(html, /Александр Благов/);
  assert.match(html, /Себя невозможно найти — себя можно только создать\./);
  assert.match(html, /name=["']robots["'][^>]*content=["']index, follow["']/i);
  assert.match(html, /rel=["']canonical["']/i);
  assert.match(html, /social-preview-20261014\.jpg/);
  assert.doesNotMatch(html, /signin-with-chatgpt/i);
  assert.doesNotMatch(html, /codex-preview/i);
});

test("organizer page ships with working anchors, program and local assets", async () => {
  const page = new URL("events/index.html", indexHtml);
  const html = await readFile(page, "utf8");
  assert.match(html, /Пригласить Александра/);
  assert.match(html, /mailto:info@alexblagov\.ru/);
  assert.match(html, /href="program\.pdf"/);
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(html.includes('id="' + target + '"'), target);
  }
  for (const [, path] of html.matchAll(/(?:src|href)="([^"#:\s]+)"/g)) {
    assert.ok((await readFile(new URL(path, page))).length > 0, path);
  }
  for (const [, key] of html.matchAll(/data-photo="([^"]+)"/g)) {
    assert.ok((await readFile(new URL("../images/alexander-" + key + ".webp", page))).length > 0, key);
  }
  assert.ok((await readFile(new URL("cover.jpg", page))).length > 0);
});
