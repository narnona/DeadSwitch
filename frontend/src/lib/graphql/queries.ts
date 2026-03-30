import { gql } from 'urql'

// ─────────────────────────────────────────
// 复用片段：Entry 完整字段（含 vault.id + vault.owner）
// ─────────────────────────────────────────
const ENTRY_FIELDS = gql`
  fragment EntryFields on Entry {
    id
    entryId
    beneficiary
    token
    amount
    deadline
    note
    status
    lastRenewed
    createdAt
    claimedAt
    claimTxHash
    vault {
      id
      owner
    }
  }
`

// Query 1：查询单个金库及其所有条目（金库详情页）
export const VAULT_QUERY = gql`
  ${ENTRY_FIELDS}
  query VaultQuery($id: Bytes!) {
    vault(id: $id) {
      id
      owner
      createdAt
      createdTxHash
      entries(orderBy: createdAt, orderDirection: asc) {
        ...EntryFields
      }
    }
  }
`

// Query 2：查询受益人关联的所有条目（金库大厅受益人列表）
export const BENEFICIARY_ENTRIES_QUERY = gql`
  ${ENTRY_FIELDS}
  query BeneficiaryEntriesQuery($beneficiary: Bytes!) {
    entries(
      where: { beneficiary: $beneficiary }
      orderBy: deadline
      orderDirection: asc
    ) {
      ...EntryFields
    }
  }
`

// Query 3：查询金库操作日志，支持分页（金库详情页底部）
export const ACTIVITY_LOGS_QUERY = gql`
  query ActivityLogsQuery($vault: String!, $first: Int!, $skip: Int!) {
    activityLogs(
      where: { vault: $vault }
      orderBy: timestamp
      orderDirection: desc
      first: $first
      skip: $skip
    ) {
      id
      eventType
      entryId
      actor
      timestamp
      txHash
      vault { id }
    }
  }
`

// Query 4：通过 owner 地址查找其金库（金库大厅「我的金库」卡片）
export const VAULT_BY_OWNER_QUERY = gql`
  ${ENTRY_FIELDS}
  query VaultByOwnerQuery($owner: Bytes!) {
    vaults(where: { owner: $owner }, first: 1) {
      id
      owner
      createdAt
      createdTxHash
      entries {
        ...EntryFields
      }
    }
  }
`

// Query 5：搜索专用 — 按金库地址查（只取 id + owner，不拉条目）
export const VAULT_SEARCH_BY_ID_QUERY = gql`
  query VaultSearchByIdQuery($id: Bytes!) {
    vault(id: $id) {
      id
      owner
    }
  }
`

// Query 6：搜索专用 — 按 owner 地址查（只取 id + owner，不拉条目）
export const VAULT_SEARCH_BY_OWNER_QUERY = gql`
  query VaultSearchByOwnerQuery($owner: Bytes!) {
    vaults(where: { owner: $owner }, first: 1) {
      id
      owner
    }
  }
`