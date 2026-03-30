import {
  assert,
  describe,
  test,
  clearStore,
  beforeAll,
  afterAll
} from "matchstick-as/assembly/index"
import { BigInt, Address } from "@graphprotocol/graph-ts"
import { FeesUpdated } from "../generated/schema"
import { FeesUpdated as FeesUpdatedEvent } from "../generated/VaultFactory/VaultFactory"
import { handleFeesUpdated } from "../src/vault-factory"
import { createFeesUpdatedEvent } from "./vault-factory-utils"

// Tests structure (matchstick-as >=0.5.0)
// https://thegraph.com/docs/en/subgraphs/developing/creating/unit-testing-framework/#tests-structure

describe("Describe entity assertions", () => {
  beforeAll(() => {
    let creationFee = BigInt.fromI32(234)
    let feeStartIndex = BigInt.fromI32(234)
    let entryFee = BigInt.fromI32(234)
    let newFeesUpdatedEvent = createFeesUpdatedEvent(
      creationFee,
      feeStartIndex,
      entryFee
    )
    handleFeesUpdated(newFeesUpdatedEvent)
  })

  afterAll(() => {
    clearStore()
  })

  // For more test scenarios, see:
  // https://thegraph.com/docs/en/subgraphs/developing/creating/unit-testing-framework/#write-a-unit-test

  test("FeesUpdated created and stored", () => {
    assert.entityCount("FeesUpdated", 1)

    // 0xa16081f360e3847006db660bae1c6d1b2e17ec2a is the default address used in newMockEvent() function
    assert.fieldEquals(
      "FeesUpdated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "creationFee",
      "234"
    )
    assert.fieldEquals(
      "FeesUpdated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "feeStartIndex",
      "234"
    )
    assert.fieldEquals(
      "FeesUpdated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "entryFee",
      "234"
    )

    // More assert options:
    // https://thegraph.com/docs/en/subgraphs/developing/creating/unit-testing-framework/#asserts
  })
})
