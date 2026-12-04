/* eslint-disable no-fallthrough */
import type { uint64 } from '@algorandfoundation/algorand-typescript'
import { assert, BaseContract } from '@algorandfoundation/algorand-typescript'

/**
 * Each clause appends its own digit to a trace (`t = t * 10 + digit`), so the returned value
 * records which clauses executed and in what order. `default` always appends 9.
 *
 * JS semantics being checked:
 *   - case expressions are tested in source order, `default` is only entered when nothing matches
 *   - once a clause is entered, execution falls through to the next clause *in source order*
 *     until a `break`/`return` or the end of the switch body
 *   - the clause written last in source never falls through into `default`
 */

function defaultLast(x: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    case 1:
      t = t * 10 + 1
    case 2:
      t = t * 10 + 2
    default:
      t = t * 10 + 9
  }
  return t
}

function noDefault(x: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    case 1:
      t = t * 10 + 1
    case 2:
      t = t * 10 + 2
  }
  return t
}

function onlyDefault(x: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    default:
      t = t * 10 + 9
  }
  return t
}

function defaultFirstWithBreaks(x: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    default:
      t = t * 10 + 9
      break
    case 1:
      t = t * 10 + 1
      break
    case 2:
      t = t * 10 + 2
  }
  return t
}

function defaultFirstFallthrough(x: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    default:
      t = t * 10 + 9
    case 1:
      t = t * 10 + 1
    case 2:
      t = t * 10 + 2
  }
  return t
}

function defaultMiddleWithBreaks(x: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    case 1:
      t = t * 10 + 1
      break
    default:
      t = t * 10 + 9
      break
    case 2:
      t = t * 10 + 2
  }
  return t
}

function defaultMiddleFallthrough(x: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    case 1:
      t = t * 10 + 1
    default:
      t = t * 10 + 9
    case 2:
      t = t * 10 + 2
  }
  return t
}

function defaultSharedWithEmptyCases(x: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    case 1:
      t = t * 10 + 1
      break
    case 2:
    default:
    case 3:
      t = t * 10 + 3
  }
  return t
}

function defaultFirstTrailingReturn(x: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    default:
      t = t * 10 + 9
    case 1:
      t = t * 10 + 1
      return t
  }
}

function defaultFirstTrailingConditionalReturn(x: uint64, y: uint64): uint64 {
  let t: uint64 = 0
  switch (x) {
    default:
      t = t * 10 + 9
      break
    case 1:
      t = t * 10 + 1
      if (y === 0) {
        return t
      } else {
        return t * 10 + 8
      }
  }
  return t
}

class SwitchDefaultPosition extends BaseContract {
  approvalProgram(): boolean {
    assert(defaultLast(1) === 129)
    assert(defaultLast(2) === 29)
    assert(defaultLast(3) === 9)

    assert(noDefault(1) === 12)
    assert(noDefault(2) === 2)
    assert(noDefault(3) === 0)

    assert(onlyDefault(1) === 9)

    assert(defaultFirstWithBreaks(1) === 1)
    assert(defaultFirstWithBreaks(2) === 2, 'last case must not fall into a preceding default')
    assert(defaultFirstWithBreaks(3) === 9)

    assert(defaultFirstFallthrough(1) === 12)
    assert(defaultFirstFallthrough(2) === 2, 'last case must not fall into a preceding default')
    assert(defaultFirstFallthrough(3) === 912)

    assert(defaultMiddleWithBreaks(1) === 1)
    assert(defaultMiddleWithBreaks(2) === 2, 'last case must not fall into a preceding default')
    assert(defaultMiddleWithBreaks(3) === 9)

    assert(defaultMiddleFallthrough(1) === 192)
    assert(defaultMiddleFallthrough(2) === 2, 'last case must not fall into a preceding default')
    assert(defaultMiddleFallthrough(3) === 92)

    assert(defaultSharedWithEmptyCases(1) === 1)
    assert(defaultSharedWithEmptyCases(2) === 3)
    assert(defaultSharedWithEmptyCases(3) === 3, 'last case must not fall into a preceding default')
    assert(defaultSharedWithEmptyCases(4) === 3)

    assert(defaultFirstTrailingReturn(1) === 1)
    assert(defaultFirstTrailingReturn(2) === 91)

    assert(defaultFirstTrailingConditionalReturn(1, 0) === 1)
    assert(defaultFirstTrailingConditionalReturn(1, 1) === 18)
    assert(defaultFirstTrailingConditionalReturn(2, 0) === 9)
    return true
  }
}
