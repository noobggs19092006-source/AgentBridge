#!/bin/bash
set -eu
cd "$(dirname "$0")"
sed '/^use wasm_bindgen/d; /^#\[wasm_bindgen\]/d; /^#\[cfg(test)\]/,$d' core/src/lib.rs > core/browser.rs
cat >> core/browser.rs <<'RS'
static mut BUFFER:[u8;2048]=[0;2048];
#[unsafe(no_mangle)] pub extern "C" fn buffer()->*mut u8 { (&raw mut BUFFER).cast() }
#[unsafe(no_mangle)] pub extern "C" fn score(a:usize,b:usize)->f64 {
 if a>1024 || b>1024 {return -1.0}
 let bytes=unsafe{std::slice::from_raw_parts(buffer(),a+b)};
 match (std::str::from_utf8(&bytes[..a]),std::str::from_utf8(&bytes[a..])){
 (Ok(x),Ok(y))=>similarity(x,y),_=>-1.0}
}
RS
rustc --edition 2024 --target wasm32-unknown-unknown --crate-type cdylib -C opt-level=s -C lto -C panic=abort -C strip=symbols core/browser.rs -o site/core.wasm
