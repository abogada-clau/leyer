import assert from "node:assert/strict";
import test from "node:test";
import { googleTagIds } from "../lib/public/google-tag-manager";

const ads = "AW-11492842947";
const container = "GTM-WXB9LZVP";
const loader = `<script async src="https://www.googletagmanager.com/gtag/js?id=${ads}">
</script>`;
const config = `<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${ads}');
</script>`;
const manager = `<script>(function(w,d,s,l,i){/* GTM bootstrap */})
(window,document,'script','dataLayer','${container}');</script>`;

test("reads a legacy container, a Google Ads ID, and either half of a Google tag snippet", () => {
  assert.deepEqual(googleTagIds(" gtm-wxb9lzvp "), [container]);
  for (const value of [ads, loader, config, `<!-- Google tag (gtag.js) -->\n${loader}\n${config}`]) {
    assert.deepEqual(googleTagIds(value), [ads]);
  }
});

test("supports both installations together and configures each ID once", () => {
  for (const value of [`${ads}\n${container}`, `${manager}\n${loader}\n${config}\n${container}`]) {
    assert.deepEqual(googleTagIds(value).sort(), [ads, container]);
  }
});

test("empty and unrecognized text produce no public tags", () => {
  for (const value of [null, "", "  ", "Texto libre", "<script>console.log('hola')</script>",
    '<script src="https://example.org/gtag/js?id=AW-123"></script>']) {
    assert.deepEqual(googleTagIds(value), []);
  }
});
