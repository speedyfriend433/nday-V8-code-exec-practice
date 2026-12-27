# 585479751 — ExternalStringResource::cached_data_ null check

**Status: known upstream V8 bug; public fix; NOT a 0-day.**

- Fix commit: `32d30e4716d32075bc9c989d6abbcd63b1ecae98`
- Date: 2026-12-11
- Author: Jakob Linke
- Subject: `[sandbox][strings] SBXCHECK ExternalStringResource::cached_data_`
- Bug line: `Fixed: 585479751`
- Review: https://chromium-review.googlesource.com/c/v8/v8/+/8950457
- Regression test added: `test/mjsunit/sandbox/regress-585479751.js`
- Main source change: `src/api/api.cc`

## Root cause / fix summary

`ExternalString::UpdateDataCacheImpl` only calls `resource->UpdateDataCache()` for uncached strings, so `cached_data_` stays null on resources of cached external strings. If in-sandbox corruption changes a cached external string's map to an uncached type, `GetChars()` returns that null in release builds; combined with large corrupted `SlicedString` offsets (>4 GiB), reads escape the 4 GiB null guard region. The fix upgrades the check in `CheckCachedDataInvariants()` from `DCHECK` to `SBXCHECK_NE`.

## Role in the chain

This is the external-string/SlicedString issue used for the **low-address absolute leak** primitive in this audit (external string map corruption plus nested SlicedStrings).

## Chrome-tag availability (local V8 repo)

- `15.9.128.73`: **NOT present**
- `15.9.128.74`: **NOT present**
- `16.0.141.32`: **NOT present**
- V8 `origin/main` (`f9ea745002c`): **present**
- Local detached `HEAD` (`ce3e45bca5d`): **NOT present** (before the Dec 11 fix)
- V8 16.1 tags: **present starting at `16.1.142`** (see `../00_PROVENANCE/v8_fix_tag_contains.txt`)

## Provenance

The commit is authored by the V8 team, carries a public review URL, and has a regression test. It is not a vulnerability discovered by this research workflow.
