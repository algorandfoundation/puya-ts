import type { bytes, uint64 } from '@algorandfoundation/algorand-typescript'
import { assert, Bytes, Contract, GlobalState, Uint64 } from '@algorandfoundation/algorand-typescript'

export class DemoContract extends Contract {
  run() {
    assert(this.test_uint64(1) === 3)
    assert(this.test_uint64(2) === 3)
    assert(this.test_uint64(3) === 1)
    assert(this.test_uint64(4) === 3)

    assert(this.test_break(1) === 11)
    assert(this.test_break(2) === 12)
    assert(this.test_break(3) === 10)
    assert(this.test_break(4) === 14)
    assert(this.test_break(5) === 50)

    assert(this.test_bytes(Bytes('hmmm')))
    assert(this.test_bytes(Bytes.fromHex('ff')))
    assert(this.test_bytes(Bytes.fromBase64('ZHNmc2Rmc2Q=')))
    assert(this.test_bytes(Bytes.fromBase32('ONSGMZ3OMJTGOZDGMRSGM===')))
    assert(!this.test_bytes(Bytes()))
  }

  private test_uint64(x: uint64): uint64 {
    switch (x) {
      case 1:
      case 2:
      case Uint64(4):
        return 3
      default: {
        return 1
      }
    }
  }

  private test_break(x: uint64): uint64 {
    let i: uint64 = 10
    switch (x) {
      case 1:
      case 2:
      case Uint64(4):
        i += x
        break
      case 5:
        i *= x
    }
    return i
  }

  private test_bytes(x: bytes): boolean {
    switch (x) {
      case Bytes('hmmm'):
      case Bytes.fromHex('Ff'):
      case Bytes.fromBase64('ZHNmc2Rmc2Q='):
      case Bytes.fromBase32('ONSGMZ3OMJTGOZDGMRSGM==='):
        return true
    }
    return false
  }

  evalCount = GlobalState<uint64>()

  private increaseEvalAndReturn(n: uint64) {
    this.evalCount.value++
    return n
  }

  public test_side_effects(n: uint64) {
    this.evalCount.value = 0

    switch (n) {
      case this.increaseEvalAndReturn(n - 1):
        break
      case this.increaseEvalAndReturn(n):
        break
      case this.increaseEvalAndReturn(n + 1):
        break
    }

    assert(this.evalCount.value === 2, 'Only two functions should be evaluated')
  }

  public test_non_trivial_termination_of_clause(n: uint64, y: uint64): uint64 {
    switch (n) {
      case 1:
        if (y % 2 === 0) {
          return y
        } else {
          return n
        }
      default:
        return y * n
    }
  }

  evalTrace = GlobalState<uint64>()

  /**
   * Appends `id` to `evalTrace` (`trace = trace * 10 + id`) and returns it, so the trace records
   * which expressions were evaluated and in what order.
   */
  private record(id: uint64): uint64 {
    this.evalTrace.value = this.evalTrace.value * 10 + id
    return id
  }

  /**
   * Case expressions are evaluated in source order, skipping `default`, stopping at the first match.
   * `default` is only entered after every case expression was evaluated, regardless of its position.
   * Bodies append 6 (case 1), 7 (case 2), 8 (case 3) and 9 (default) to the trace.
   */
  private caseEvaluationOrder(n: uint64): uint64 {
    this.evalTrace.value = 0
    switch (n) {
      case this.record(1):
        this.evalTrace.value = this.evalTrace.value * 10 + 6
        break
      default:
        this.evalTrace.value = this.evalTrace.value * 10 + 9
        break
      case this.record(2):
        this.evalTrace.value = this.evalTrace.value * 10 + 7
        break
      case this.record(3):
        this.evalTrace.value = this.evalTrace.value * 10 + 8
        break
    }
    return this.evalTrace.value
  }

  public test_case_evaluation_order() {
    assert(this.caseEvaluationOrder(1) === 16, 'case before default matches')
    assert(this.caseEvaluationOrder(2) === 127, 'case after default matches')
    assert(this.caseEvaluationOrder(3) === 1238, 'last case matches')
    assert(this.caseEvaluationOrder(4) === 1239, 'all cases are evaluated before default')
  }

  public test_subject_evaluation() {
    // The subject is evaluated (once) even when there are no case expressions to compare it against
    this.evalTrace.value = 0
    switch (this.record(5)) {
      default:
        this.evalTrace.value = this.evalTrace.value * 10 + 9
    }
    assert(this.evalTrace.value === 59, 'subject is evaluated with only a default clause')

    // The subject is evaluated once, before any case expression
    this.evalTrace.value = 0
    switch (this.record(5)) {
      case this.record(1):
        break
      case this.record(2):
        break
      default:
        this.evalTrace.value = this.evalTrace.value * 10 + 9
    }
    assert(this.evalTrace.value === 5129, 'subject is evaluated once, before the case expressions')
  }

  public test_literal_subject() {
    let result: uint64 = 0
    switch (1) {
      case Uint64(1):
        result = 20
        break
      default:
        result = 30
    }
    assert(result === 20, 'literal subject matches case')

    switch (0) {
      default:
        result = 40
    }
    assert(result === 40, 'literal subject with only a default clause')
  }
}
