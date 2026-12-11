import type { bytes, uint64 } from '@algorandfoundation/algorand-typescript'
import { assert, BaseContract, Bytes, Uint64 } from '@algorandfoundation/algorand-typescript'

function id(x: uint64): uint64 {
  return x
}

/**
 * A non-boolean `||` / `&&` that is used as a *value* inside a condition keeps
 * its own value rather than being cast to boolean.
 */
function valueInsideCondition(a: uint64, b: uint64): void {
  // a = 0, b = 5 => (a || b) === 5
  let hits: uint64 = 0
  if (id(a || b) === 5) hits += 1
  if ((a || b) + 1 === 6) hits += 1
  if ((a || b) === Uint64(5)) hits += 1
  if (Uint64(a || b) >= 5) hits += 1
  if ((b && a) === 0) hits += 1
  assert(hits === 5, 'logical value inside condition')
}

/**
 * Logical expression usage outside a condition keeps the resulting value.
 */
function valuesOutsideCondition(a: uint64, b: uint64): void {
  // a = 0, b = 5
  const or = a || b
  const and = b && a
  assert(or === 5)
  assert(and === 0)
  assert((b || a) === 5)
  assert((a && b) === 0)
}

/**
 * When the result is only consumed for its truthiness, operands may have mixed types.
 */
function mixedTypesInBooleanContext(a: uint64, c: string, d: bytes): void {
  // a = 0, c = '', d = 'x'
  let hits: uint64 = 0
  if (a || (c && d)) hits += 100
  if (!(a && d)) hits += 1
  if (c || d) hits += 1
  hits += (a && d) || d ? 1 : 100
  assert(d && (c || d), 'assert with mixed operand types')
  assert(hits === 3)
}

/**
 * `uint64 && boolean` is typed as `boolean` by TypeScript.
 *
 * NOTE: This may not be 100% correct. The uint64-branded 0 is dropped by tsc
 */
function nestedInBooleanTypedLogical(a: uint64, b: uint64, flag: boolean): boolean {
  if ((a || b) && flag) {
    return true
  }
  return false
}

function accessControl(callerRole: string, adminRole: string): boolean {
  if ((callerRole || 'guest') !== (adminRole || 'admin')) {
    return false
  }
  return true
}

function minimumPayment(deposit: uint64, minDeposit: uint64, price: uint64, minPrice: uint64): boolean {
  if ((deposit || minDeposit) < (price || minPrice)) {
    return false
  }
  return true
}

function whileCondition(a: uint64, b: uint64): uint64 {
  let i: uint64 = 0
  while ((a || b) > i) {
    i += 1
  }
  return i
}

class LogicalExpressionsInConditions extends BaseContract {
  approvalProgram(): boolean {
    valueInsideCondition(0, 5)
    valuesOutsideCondition(0, 5)
    mixedTypesInBooleanContext(0, '', Bytes('x'))

    assert(nestedInBooleanTypedLogical(0, 5, true))
    assert(!nestedInBooleanTypedLogical(0, 0, true))
    assert(!nestedInBooleanTypedLogical(0, 5, false))
    assert(!nestedInBooleanTypedLogical(5, 0, false), '(a || b) && flag groups as and(or(a, b), flag)')

    assert(whileCondition(0, 3) === 3)
    assert(whileCondition(2, 3) === 2)

    assert(!accessControl('', ''), 'empty roles must not match')
    assert(!accessControl('guest', 'root'), 'guest is not root')
    assert(accessControl('root', 'root'), 'root is root')

    assert(!minimumPayment(0, 1, 0, 10), 'min deposit is below min price')
    assert(!minimumPayment(5, 1, 10, 1), 'deposit is below price')
    assert(minimumPayment(10, 1, 10, 1), 'deposit covers price')
    return true
  }
}
