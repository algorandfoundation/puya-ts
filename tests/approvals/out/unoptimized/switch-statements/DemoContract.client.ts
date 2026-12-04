// This file is auto-generated, do not modify
/* eslint-disable */
import type { arc4 } from '@algorandfoundation/algorand-typescript'
import { Contract, abimethod, err } from '@algorandfoundation/algorand-typescript'

export abstract class DemoContract extends Contract {
  @abimethod()
  run(): void {
    err('stub only')
  }

  @abimethod()
  test_side_effects(n: arc4.Uint<64>): void {
    err('stub only')
  }

  @abimethod()
  test_non_trivial_termination_of_clause(
    n: arc4.Uint<64>,
    y: arc4.Uint<64>,
  ): arc4.Uint<64> {
    err('stub only')
  }

  @abimethod()
  test_case_evaluation_order(): void {
    err('stub only')
  }

  @abimethod()
  test_subject_evaluation(): void {
    err('stub only')
  }

  @abimethod()
  test_literal_subject(): void {
    err('stub only')
  }
}
