# N-day V8 practice

My personal ai assisted n-day practice on V8 sandbox escape & code exec chain customized to my mac build 

## Chromium build : Google Chrome 159.0.8154.113 & V8 15.9.128.73 on macOS arm64

## Chain summary

1. Trigger the known Base64 race (bug 573909921) to get the initial out-of-sandbox overwrite of BackingStore/ArrayBuffer metadata.
2. Use the known Turbofan escape-analysis bug (594647462) and external-string/SlicedString bug (585479751) for in-cage arbitrary read/write and address leaks.
3. Patch Function 103's `BytecodeArray` (bytecode at `T + 0x6F034`) to overwrite C's interpreter-frame return address and control native registers.
4. Redirect execution to the multi-argument gadget at file offset `0xb9ba954` (runtime `0x1301fa954` in the successful run, Chrome base `0x124840000`).
5. Call `pthread_jit_write_with_callback_np(G1, C0)` (runtime `0x18d30ec60`) to enter a MAP_JIT write window.
6. Use the first dispatcher call (`0x126431a20`) and the stack epilogue gadget (`0x1248446bc`) to return control to G1 with `x0=Q` while JIT is writable.
7. Call `memcpy` (`0x1923afd60`) to place the shellcode/dispatch block at JIT page `0x146000000`.
8. Re-enter from the JIT block data and call the dispatcher a second time. Its target is the toggle gadget (`0x12486cd94`), which loads `x30 = 0x146000060` and branches to `pthread_jit_write_protect_np` (`0x18d30eab8`).
9. `pthread_jit_write_protect_np(1)` makes the MAP_JIT page executable and returns to `x30` (the shellcode).
10. The shellcode executes `adr x1, #0xa0; mov x0, #2; mov x2, #21; mov x16, #4; svc #0x80` to write the marker to stderr, then exits via the Darwin `exit` syscall.

## On successful run context
- Page renderer: PID 24557 (matched to the page by Chrome Framework `__TEXT` base `0x124840000`, which equals the page's `DYN_TRUSTED chrome=0x124840000`)
- Chrome Framework base: `0x124840000`
- Shared-cache library bases in that renderer:
  - libsystem_kernel: `0x18d2c8000`
  - libsystem_pthread: `0x18d307000`
  - libsystem_c: `0x18d326000`
  - libsystem_platform: `0x1923ac000`
- Dynamic trusted leak: `trusted=0x12d00000000`, `T=0x12d04411004`, `main=0x64b00000000`
- Hit details: `keptIndex=122389`, `abIndex=244779`, `abRaw=68695992`, `targetMatch=true`
- Marker: `V8_SHELLCODE_OK_9f3c`
