import { BigUint } from '@algorandfoundation/algorand-typescript'

function testErrors(b: string) {
  // @expect-error biguint overflow or underflow: -1
  BigUint(-1)
  // @expect-error biguint overflow or underflow: -1
  BigUint(-1n)
  // @expect-error biguint overflow or underflow...
  BigUint(2n ** 32768n)
  // @expect-error Only compile time constant string values are supported
  BigUint(b)
}
