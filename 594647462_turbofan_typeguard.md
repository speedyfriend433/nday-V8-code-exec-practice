# 594647462 — Turbofan TypeGuard for unescaped virtual objects

**Status: known upstream V8 bug; public fix; NOT a 0-day.**

- Fix commit: `d2cfebc8c7a068691a89206bc0b9fbf0a939538e`
- Date: 2026-12-10/11
- Author: Darius Mercadier
- Subject: `[turbofan] Replace TypeGuard for unescaped virtual objects`
- Bug line: `Fixed: 594647462`
- Review: https://chromium-review.googlesource.com/c/v8/v8/+/8935328
- Regression test added: `test/mjsunit/compiler/regress-594647462.js`
- Main source changes: `src/compiler/escape-analysis-reducer.cc`, `src/compiler/escape-analysis.cc`

## Root cause / fix summary

TypeGuard forwarded its input's VirtualObject without setting a replacement. If it was stored in a virtual object's field and its input changed VirtualObject association, VariableTracker saw the same node and skipped revisiting downstream loads. The fix replaces a TypeGuard with its input only while it is an unescaped VirtualObject (escaping it for unreachable Type::None), so an escaping/changed input drops the replacement and triggers revisitation.

## Role in the chain

This is the Turbofan escape-analysis bug used in this audit for the **EA-style in-cage arbitrary read/write** primitive that supports memory manipulation after the initial corruption.

## Chrome-tag availability (local V8 repo)

- `15.9.128.73`: **NOT present**
- `15.9.128.74`: **NOT present**
- `16.0.141.32`: **NOT present**
- V8 `origin/main` (`f9ea745002c`): **present**
- Local detached `HEAD` (`ce3e45bca5d`, Dec 8): **NOT present** (before the Dec 10 fix)
- V8 16.1 tags: **present starting at `16.1.145`** (see `../00_PROVENANCE/v8_fix_tag_contains.txt`)

## Provenance

The commit is authored by the V8 team, carries a public review URL, and has a regression test. It is not a vulnerability discovered by this research workflow.
