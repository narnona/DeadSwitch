import { Bytes, BigInt, Address, ethereum } from "@graphprotocol/graph-ts"
import {
  EntryAdded,
  EntryRenewed,
  AmountIncreased,
  AmountDecreased,
  EntryCancelled,
  AssetClaimed,
} from "../generated/templates/Vault/Vault"
import { Entry, ActivityLog } from "../generated/schema"

// Entry.id = vaultAddress(20字节).concatI32(entryId)
function makeEntryId(vaultAddress: Address, entryId: BigInt): Bytes {
  return vaultAddress.concatI32(entryId.toI32())
}

// ActivityLog.id = txHash(32字节).concatI32(logIndex)
function makeLogId(txHash: Bytes, logIndex: BigInt): Bytes {
  return txHash.concatI32(logIndex.toI32())
}

// 统一创建操作日志
function saveLog(
  event: ethereum.Event,
  eventType: string,
  relatedEntryId: BigInt | null
): void {
  let log = new ActivityLog(makeLogId(event.transaction.hash, event.logIndex))
  log.vault = event.address               // Vault.id 是 Bytes!，直接赋合约地址
  log.eventType = eventType               // 对应 EventType 枚举值
  log.entryId = relatedEntryId
  log.actor = event.transaction.from
  log.timestamp = event.block.timestamp
  log.txHash = event.transaction.hash
  log.save()
}

export function handleEntryAdded(event: EntryAdded): void {
  let entry = new Entry(makeEntryId(event.address, event.params.entryId))
  entry.vault = event.address             // Vault.id 是 Bytes!，直接赋合约地址
  entry.entryId = event.params.entryId
  entry.beneficiary = event.params.beneficiary
  entry.token = event.params.token
  entry.amount = event.params.amount
  entry.deadline = event.params.deadline
  entry.note = event.params.note
  entry.status = "Active"                 // 对应枚举 EntryStatus.Active
  entry.lastRenewed = event.block.timestamp
  entry.createdAt = event.block.timestamp
  entry.save()

  saveLog(event, "EntryAdded", event.params.entryId)
}

export function handleEntryRenewed(event: EntryRenewed): void {
  let entry = Entry.load(makeEntryId(event.address, event.params.entryId))
  if (entry == null) return

  entry.deadline = event.params.newDeadline
  entry.lastRenewed = event.block.timestamp
  entry.save()

  saveLog(event, "EntryRenewed", event.params.entryId)
}

export function handleAmountIncreased(event: AmountIncreased): void {
  let entry = Entry.load(makeEntryId(event.address, event.params.entryId))
  if (entry == null) return

  entry.amount = event.params.newTotal    // 直接用 newTotal，不做加法，防止事件乱序
  entry.save()

  saveLog(event, "AmountIncreased", event.params.entryId)
}

export function handleAmountDecreased(event: AmountDecreased): void {
  let entry = Entry.load(makeEntryId(event.address, event.params.entryId))
  if (entry == null) return

  entry.amount = event.params.newTotal
  entry.save()

  saveLog(event, "AmountDecreased", event.params.entryId)
}

export function handleEntryCancelled(event: EntryCancelled): void {
  let entry = Entry.load(makeEntryId(event.address, event.params.entryId))
  if (entry == null) return

  entry.status = "Cancelled"              // 对应枚举 EntryStatus.Cancelled
  entry.save()

  saveLog(event, "EntryCancelled", event.params.entryId)
}

export function handleAssetClaimed(event: AssetClaimed): void {
  let entry = Entry.load(makeEntryId(event.address, event.params.entryId))
  if (entry == null) return

  entry.status = "Claimed"                // 对应枚举 EntryStatus.Claimed
  entry.claimedAt = event.block.timestamp
  entry.claimTxHash = event.transaction.hash
  entry.save()

  saveLog(event, "AssetClaimed", event.params.entryId)
}