import { newMockEvent } from "matchstick-as"
import { ethereum, BigInt, Address } from "@graphprotocol/graph-ts"
import {
  FeesUpdated,
  FeesWithdrawn,
  OwnershipTransferred,
  VaultCreated
} from "../generated/VaultFactory/VaultFactory"

export function createFeesUpdatedEvent(
  creationFee: BigInt,
  feeStartIndex: BigInt,
  entryFee: BigInt
): FeesUpdated {
  let feesUpdatedEvent = changetype<FeesUpdated>(newMockEvent())

  feesUpdatedEvent.parameters = new Array()

  feesUpdatedEvent.parameters.push(
    new ethereum.EventParam(
      "creationFee",
      ethereum.Value.fromUnsignedBigInt(creationFee)
    )
  )
  feesUpdatedEvent.parameters.push(
    new ethereum.EventParam(
      "feeStartIndex",
      ethereum.Value.fromUnsignedBigInt(feeStartIndex)
    )
  )
  feesUpdatedEvent.parameters.push(
    new ethereum.EventParam(
      "entryFee",
      ethereum.Value.fromUnsignedBigInt(entryFee)
    )
  )

  return feesUpdatedEvent
}

export function createFeesWithdrawnEvent(
  recipient: Address,
  amount: BigInt
): FeesWithdrawn {
  let feesWithdrawnEvent = changetype<FeesWithdrawn>(newMockEvent())

  feesWithdrawnEvent.parameters = new Array()

  feesWithdrawnEvent.parameters.push(
    new ethereum.EventParam("recipient", ethereum.Value.fromAddress(recipient))
  )
  feesWithdrawnEvent.parameters.push(
    new ethereum.EventParam("amount", ethereum.Value.fromUnsignedBigInt(amount))
  )

  return feesWithdrawnEvent
}

export function createOwnershipTransferredEvent(
  previousOwner: Address,
  newOwner: Address
): OwnershipTransferred {
  let ownershipTransferredEvent =
    changetype<OwnershipTransferred>(newMockEvent())

  ownershipTransferredEvent.parameters = new Array()

  ownershipTransferredEvent.parameters.push(
    new ethereum.EventParam(
      "previousOwner",
      ethereum.Value.fromAddress(previousOwner)
    )
  )
  ownershipTransferredEvent.parameters.push(
    new ethereum.EventParam("newOwner", ethereum.Value.fromAddress(newOwner))
  )

  return ownershipTransferredEvent
}

export function createVaultCreatedEvent(
  owner: Address,
  vault: Address
): VaultCreated {
  let vaultCreatedEvent = changetype<VaultCreated>(newMockEvent())

  vaultCreatedEvent.parameters = new Array()

  vaultCreatedEvent.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner))
  )
  vaultCreatedEvent.parameters.push(
    new ethereum.EventParam("vault", ethereum.Value.fromAddress(vault))
  )

  return vaultCreatedEvent
}
