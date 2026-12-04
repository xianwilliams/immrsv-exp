import { test } from "node:test";
import assert from "node:assert/strict";
import { analyticsEnabled, publicPagePath, reportingUrl } from "../lib/analytics.ts";

test("analytics is limited to the review site and eventual production domain", () => {
  const id = "G-RBQ9XQEMKZ";
  for (const host of ["immrsv-exp.vercel.app", "immrsv-exp.com", "www.immrsv-exp.com"])
    assert.equal(analyticsEnabled(id, host), true);
  for (const host of ["localhost", "127.0.0.1", "immrsv-some-preview.vercel.app", "immrsv-exp.com.example.org"])
    assert.equal(analyticsEnabled(id, host), false);
  assert.equal(analyticsEnabled("", "immrsv-exp.vercel.app"), false);
});

test("only public pages can produce a page view", () => {
  for (const path of ["/", "/work/pandora-las-vegas", "/work/test/"])
    assert.equal(publicPagePath(path), true);
  for (const path of ["/studio", "/studio/structure", "/api/inquiry", "/work/test@example.com", "/work/test?email=private"])
    assert.equal(publicPagePath(path), false);
});

test("reporting URLs strip private query/hash values and external referring paths", () => {
  assert.equal(reportingUrl("https://www.immrsv-exp.com/work/pandora?email=private@example.com#message"), "https://www.immrsv-exp.com/work/pandora");
  assert.equal(reportingUrl("https://example.com/private/person?token=secret#hidden", true), "https://example.com");
  assert.equal(reportingUrl("mailto:private@example.com"), "");
  assert.equal(reportingUrl("not a URL"), "");
});
