import { VaultCreated } from "../generated/VaultFactory/VaultFactory"
import { Vault, ActivityLog } from "../generated/schema"
import { Vault as VaultTemplate } from "../generated/templates"

export function handleVaultCreated(event: VaultCreated): void {
  // Vault.id 现在是 Bytes!，直接用合约地址作为 id
  let vault = new Vault(event.params.vault)
  vault.owner = event.params.owner
  vault.createdAt = event.block.timestamp
  vault.createdTxHash = event.transaction.hash
  vault.save()

  // 动态注册新部署的 Vault 合约，开始监听它的事件
  VaultTemplate.create(event.params.vault)

  // ActivityLog.id = txHash.concatI32(logIndex)
  let log = new ActivityLog(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  log.vault = event.params.vault          // Vault.id 是 Bytes!，直接赋地址
  log.eventType = "VaultCreated"          // 对应枚举 EventType.VaultCreated
  log.entryId = null
  log.actor = event.transaction.from
  log.timestamp = event.block.timestamp
  log.txHash = event.transaction.hash
  log.save()
}