#include <emscripten.h>

EMSCRIPTEN_KEEPALIVE
int sum(int a, int b) { return a + b; }

EMSCRIPTEN_KEEPALIVE
int sub(int a, int b) { return a - b; }

EMSCRIPTEN_KEEPALIVE
int mul(int a, int b) { return a * b; }


// (module
//     (memory 1)
//     (export "memory" (memory 0))
  
//     (export "sum" (func $sum))
//     (export "sub" (func $sub))
//     (export "mul" (func $mul))
//     (export "div" (func $div))
  
//     (func $sum (param $a i32) (param $b i32) (result i32)
//       local.get $a
//       local.get $b
//       i32.add
//     )
  
//     (func $sub (param $a i32) (param $b i32) (result i32)
//       local.get $a
//       local.get $b
//       i32.sub
//     )
  
//     (func $mul (param $a i32) (param $b i32) (result i32)
//       local.get $a
//       local.get $b
//       i32.mul
//     )
  
//     (func $div (param $a i32) (param $b i32) (result i32)
//       local.get $a
//       local.get $b
//       i32.div_u
//     )
//   )