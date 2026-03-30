# 区块链数字资产继承 DApp

**版本：v1.3** ｜ **最后更新：2026-03-12**

---

## 1. 产品概述

### 1.1 背景与问题

区块链资产（加密货币、NFT 等）存储于用户的私钥控制地址中，当持有者意外离世或丧失行为能力时，若无提前安排，资产将永久锁死在链上，无法像传统遗产通过法律程序转移给继承人。这是 Web3 领域一个真实且亟待解决的痛点。

### 1.2 产品定位

DeadSwitch 是一个基于智能合约的去中心化数字资产继承协议，允许资产持有者（Owner）提前设定继承规则，在特定时间条件成熟后，指定受益人（Beneficiary）可自助领取对应资产，全程无需信任第三方。

### 1.3 核心价值主张

- **去中心化**：规则由智能合约强制执行，无中间方
- **自主可控**：Owner 可随时更新、延期、取消继承安排
- **透明可查**：继承规则上链可验证，受益人可提前确认
- **安全无损**：未领取前资产始终在 Owner 控制下

---

## 2. 目标用户

| 用户类型 | 描述 | 核心需求 |
| --- | --- | --- |
| 资产持有者（Owner） | 持有加密资产、关注财产传承的 Web3 用户 | 为亲人设置继承，防止资产丢失 |
| 继承受益人（Beneficiary） | 被指定的继承地址所有者，可能不熟悉 Web3 | 简单查看并领取到期资产 |
| 审计 / 查询者 | 律师、亲人或公众，需要验证金库存在 | 通过地址搜索确认金库信息 |

---

## 3. 业务流程

### 3.1 游客

1. 访问首页 & Launch APP **→** 进入金库大厅
2. 搜索金库 / Owner 地址
3. 进入金库详情页
4. 只读模式查看继承条目和金库日志

### 3.2 金库 Owner

1. 访问首页 & Launch APP → 进入金库大厅
2. 以 Owner 身份进入金库，判断是否已有金库：
   - **否**：连接钱包 → 创建金库 → 自动进入金库详情页
   - **是**：
     - 连接钱包 → 点击身为 Owner 的金库 → 进入金库详情页
     - 搜索金库 / Owner 地址 → 进入金库详情页 → 连接为金库 Owner 的钱包
3. 添加继承条目 → 填写受益人 / 资产 / 时限
4. 当条目未被领取 → 可以续期 / 增减金额 / 撤销条目

### 3.3 受益人

1. 访问首页 & Launch APP → 进入金库大厅
2. 以受益人的身份进入金库，选择：
   - 连接钱包 → 点击身为受益人的金库 → 进入金库详情页
   - 搜索金库 / Owner 地址 → 进入金库详情页 → 连接为金库某一受益人的钱包
3. 查看身为受益人的条目
4. 判断条目期限是否已过：
   - **否**：资产还不可领取，继续等待
   - **是**：可点击进行领取资产

---

## 4. 页面与功能需求

### 4.1 导航栏（全局）

固定在页面顶部，所有页面共用。

| 元素 | 描述 |
| --- | --- |
| Logo | "⚡ DeadSwitch"，点击跳转首页 |
| 导航链接 | 首页 / 金库大厅 / Docs |
| Docs 按钮 | ghost 样式，跳转文档页 |
| Launch APP 按钮 | 点击进入金库大厅页面 |

---

### 4.2 首页 Landing

**目标**：传达产品价值主张，引导用户进入应用或了解文档。

#### Hero 区域

- 背景：工程纸网格 + 四角 Bracket 装饰 + 中心径向渐变光晕
- Eyebrow：脉冲绿点 + "On-Chain Inheritance Protocol · Ethereum"
- 主标题：「资产传承，*不依赖* 任何第三方」（斜体部分金色）
- 副描述：一句话解释机制（截止时间 + 续期 + 自动传承）
- CTA 按钮组：
  - 主按钮：**Launch App →**（跳转金库大厅）
  - 副按钮：查看文档

#### How It Works 区域

两栏布局：左侧步骤列表 + 右侧金库示例预览卡片。

四步流程：

1. **创建专属金库** — 连接钱包，一键部署
2. **添加继承条目** — 指定受益人地址、资产、截止时间
3. **到期前续期** — Owner 随时延长截止时间
4. **自动传承** — 截止时间到达，受益人自助领取

示例预览卡片展示 4 条条目，覆盖所有状态（远期 / 临近 / 即将到期 / 可领取）。

#### 核心特性区域

6 张特性卡片（3×2 网格）：

1. 🔐 完全去中心化
2. 🎛️ 持有者全权掌控
3. 🔍 链上透明可查
4. 🪙 多资产支持（ETH、ERC-20）
5. ⏱️ 灵活的截止时间（30 天 / 7 天双重提醒）
6. 🛡️ 经审计合约

#### 底部 CTA 区域

卡片式 CTA，顶部金色渐变线。

#### Footer

Logo + 文档 / 审计报告 / GitHub / Twitter 链接 + 版本号

---

### 4.3 金库大厅 Vault Hall

**目标**：作为应用入口，支持搜索任意金库，以及连接钱包后查看与自己相关的金库。

#### 搜索栏（所有状态均可见）

- 搜索框：支持金库合约地址或 Owner 钱包地址
- 搜索交互细节：
  1. **初始态**：搜索框左侧显示 Search Icon
  2. **触发态**：检测到输入内容或点击搜索后，Search Icon 切换为 Loading Spinner
  3. **响应态**：接口调用成功后，加载状态消失，下方以动态展开动效唤起 Result Dropdown

当输入格式不符合地址规范或查询不到，以顶部弹出的方式进行提示。

#### 游客状态（未连接钱包）

显示占位提示卡片：图标 + 标题 + 描述 + 「连接钱包」按钮。

#### 已连接钱包

**我的金库**（固定展示一个，因为一地址对应一金库）：

- 金库地址（缩略显示）
- Owner 徽章
- 统计数据：托管资产 / 条目数 / 即将到期数 / 可领取数
- 「进入金库 →」按钮

**未创建金库时**（替换"我的金库"卡片）：

- 空状态占位
- 「+ 创建金库」按钮，点击触发链上部署交易，需附带创建费用（由合约配置）
- 创建完成后，自动进入新金库的详情页

**我是受益人的金库**（列表）：

- 每行显示：金库地址（缩略显示）+ 受益人徽章 + 可领取数量提示 + Owner 地址 + 条目数
- 点击跳转对应金库详情
- 数据来源：通过 The Graph 索引 `EntryAdded` 事件，按受益人地址聚合；前端按条目状态过滤

---

### 4.4 金库详情 Vault Detail

**目标**：展示金库所有信息，并根据连接钱包的角色提供差异化操作。

#### 面包屑 + 顶部导航

`← 金库大厅`

#### 金库头部

- 金库地址（缩略显示）+ 角色徽章（Owner / 受益人 / Guest）
- Owner 地址、创建时间（来自 `VaultCreated` 事件）
- 在 Etherscan 查看 ↗

#### 统计条（4 个指标）

| 指标 | 说明 |
| --- | --- |
| 托管资产 | 所有 Active 条目的资产总价值（金色） |
| 条目总数 | `entryCount` 合约变量，含终态条目 |
| 即将到期 | 前端基于 Active 条目 deadline 派生，距截止 ≤ 30 天 |
| 可领取 | 前端基于 Active 条目 deadline 派生，`block.timestamp >= deadline` |

#### 条目数据加载策略

所有条目数据均通过 The Graph 查询，不直接调用合约 view 函数。

- **首次加载**：通过 The Graph 查询该金库下所有条目（含全部状态），一次性返回完整列表并渲染
- **note 字段**：来自 `EntryAdded` 事件，由 The Graph 索引后随条目数据一并返回
- **Claimed 条目详情**：领取时间与交易哈希来自 `AssetClaimed` 事件
- **受益人过滤**：前端在已加载数据中按 `beneficiary` 字段过滤，无需额外查询
- **写操作后刷新**：链上交易确认后，重新查询 The Graph 以同步最新状态

#### Owner 视图 — 手风琴列表

每个条目一个手风琴行，同时只能展开一个。

**折叠态**显示：
- 状态点（颜色编码）
- 受益人地址（缩略显示）+ 状态徽章
- 资产金额 + 距截止剩余天数

**展开态**显示（6 个字段）：
- 受益人地址（全）/ 资产金额 / 截止时间 / 上次续期时间 / 备注（来自 The Graph `EntryAdded.note`）

**展开态操作按钮**（4 个，仅 Active 状态条目显示）：

1. **续期**（主按钮）— 弹出日期选择续期流程，调用 `renewEntry()`
2. **+ 增加金额**（ghost）— 弹出增加金额弹窗，调用 `increaseAmount()`
3. **− 减少金额**（ghost）— 弹出减少金额弹窗，调用 `decreaseAmount()`
4. **取消条目**（危险）— 弹出取消确认弹窗，调用 `cancelEntry()`

已完成条目（Claimed / Cancelled）仅展示只读详情，Claimed 条目额外显示领取时间与交易哈希（来自 `AssetClaimed` 事件）。

条目列表顶部固定显示「+ 添加条目」按钮。

#### 受益人视图 — 平铺列表

**本人条目优先置顶**，在列表中排在所有其他条目之前。本人条目内部按状态排序：Claimable → Expiring Soon → Active → Claimed。非本人条目排在后面，按截止时间升序排列。

- **不属于本人的条目**：只读展示，不可点击，不可展开，无任何操作入口。

- **属于本人的条目**（金色高亮边框）：可点击展开 / 折叠，操作按钮：
  - **Active / Expiring Soon**：置灰按钮「未解锁」，hover 提示「截止时间到达后可领取」
  - **Claimable**：绿色主按钮「**Claim 领取**」，调用 `claim()`
  - **Claimed**：无操作按钮，展示「已领取」标签 + 领取时间 + 交易哈希

#### 游客视图 — 只读平铺列表

与受益人视图布局相同，但：
- 顶部显示提示横幅：「👁 你正在以游客身份浏览，连接钱包后可查看与你相关的条目」
- 所有条目无操作按钮

#### 操作日志

金库页面底部，按时间倒序展示所有链上事件，数据来源为 The Graph 索引的合约事件。

| 字段 | 说明 |
| --- | --- |
| 事件类型徽章 | 金库创建 / 条目添加 / 续期 / 增加金额 / 减少金额 / 取消条目 / 资产领取 |
| 事件描述 | 简短说明（如：条目 #1 — 截止时间延长） |
| 发起地址 | 发起该交易的钱包地址 |
| 时间 | 交易上链时间 |
| 交易哈希 | 可点击链接跳转 Etherscan |

---

### 4.5 文档页 Docs

**目标**：向用户提供完整的协议说明、操作指南、合约信息与常见问题。

#### 页面结构

顶部 Page Hero（标题 + 描述）+ 两栏布局：左侧 Sticky TOC + 右侧内容区。

#### TOC 目录（7 个章节）

1. 我们的使命
2. 工作机制
3. 使用指南（Owner 操作 / 受益人操作）
4. 合约信息
5. 安全与风险
6. 常见问题
7. 社区与联系

#### 各章节内容要点

**什么是 DeadSwitch**
- 协议定位 + 核心机制一句话概括
- 非托管协议警告 callout

**工作机制**
- 截止时间与续期机制说明
- 三栏流程示意图（创建 & 添加 → 截止前续期 → 到期领取）
- 续期次数无限制说明
- 30 天 / 7 天双重提醒

**使用指南**（Tab 切换）
- Owner Tab：连接钱包 → 创建金库 → 添加条目 → 截止前续期（含 Gas 估算提示）
- 受益人 Tab：获取金库地址 → 确认继承安排 → 等待截止时间 → 连接钱包领取

**条目生命周期**
- 状态流转图（文本形式，见第 8 节）

**合约信息**
- VaultFactory 合约 + Vault 实现合约（地址 + 版本 + Etherscan 链接）
- 费用说明：创建金库费用 / 添加条目费用起始条目数 / 单次条目费用（由协议管理员配置）

**安全与风险**
- 审计报告卡片（Trail of Bits，0 高危 / 2 低危已修复）
- 四个风险卡片：私钥丢失 / 合约不可升级 / 截止时间误触发 / 资产价值波动

**常见问题（FAQ 手风琴，6 条）**

1. DeadSwitch 如何判断持有者是否已离世？
2. 我可以为同一个受益人设置多个条目吗？
3. 条目进入 Claimable 后 Owner 还能取消吗？
4. 金库中的资产在续期期间是否仍由我掌控？
5. DeadSwitch 收取费用吗？
6. 如果我想更换受益人地址怎么办？

---

## 5. 弹窗（Modal）需求

所有弹窗共用设计规范：

- 黑色半透明遮罩 + blur 背景
- 顶部金色（或红色）渐变线区分类型
- 点击遮罩或按 `ESC` 关闭
- 内容区 / 底部操作区分离

### 5.1 添加条目弹窗

**触发**：金库详情页「+ 添加条目」按钮（仅 Owner 可见）

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| 受益人地址 | 文本输入 | ✅ | 以太坊地址，0x 开头，不可为零地址 |
| 资产类型 | 组合选择 | ✅ | 下拉预设常用代币（ETH / USDC / USDT）；也可切换为「自定义」模式，手动输入 ERC-20 合约地址，前端校验地址格式后展示代币符号供确认 |
| 金额 | 数字输入 | ✅ | 须 > 0，最小精度依资产类型 |
| 截止时间 | 日期选择 | ✅ | 须严格大于当前时间 |
| 备注 | 文本输入 | ❌ | 可选；仅写入链上事件，不存储在合约状态中 |

底部：Gas 估算条（含条目费用，若当前条目编号达到收费阈值则提示额外费用）+ 取消按钮 + **确认 → 签名**主按钮

### 5.2 续期弹窗

**触发**：条目展开态「续期」按钮（仅 Active 状态条目）

- 展示当前截止时间（只读）
- 日期选择器：选择新截止时间，前端校验须严格大于当前截止时间
- Gas 估算条
- 取消 + **确认续期 → 签名**主按钮

### 5.3 增加 / 减少金额弹窗

**触发**：条目展开态「+ 增加金额」或「− 减少金额」按钮

- 展示当前金额（只读）
- 输入变动数量；减少时前端校验不可将金额减至 0
- Gas 估算条
- 取消 + 确认 → 签名

### 5.4 取消条目确认弹窗

**触发**：条目展开态「取消条目」按钮

- 红色顶部线 + 红色标题
- 危险警告 callout（操作不可撤销，资产将退回钱包）
- 展示受益人地址 + 退回金额（绿色）
- 返回按钮 + **确认取消**危险按钮

---

## 6. 通知机制

| 触发条件 | 提醒类型 | 说明 |
| --- | --- | --- |
| 距条目截止时间 ≤ 30 天 | 系统提醒 | 站内橙色提示 |
| 距条目截止时间 ≤ 7 天 | 系统提醒（加强） | 站内橙色提示 |
| 链上交易状态变化 | Toast 通知 | 见下方规范 |

### Toast 通知规范

所有链上操作采用三段式 Toast 流程：

1. **发送中**（琥珀黄 / pending）：「交易发送中… · 等待钱包确认」
2. **确认中**（琥珀黄 / pending）：「链上确认中… · Tx: 0xabc1…」（~0.9s 后）
3. **成功**（绿色 / ok）：「交易成功 · [具体结果描述]」（~2s 后）

Toast 显示位置：右下角堆叠，3 秒后自动消失，带淡出动画。

---

## 7. 技术架构概览

### 7.1 智能合约层

> 智能合约不可升级，使用 Solidity 0.8.20 + Foundry 开发，依赖 OpenZeppelin Contracts。

#### 合约架构

| 合约 | 职责 |
| --- | --- |
| `VaultFactory` | 部署 Vault 实例；维护 `owner → vault` 映射；管理全局费用参数；继承 OZ `Ownable`，所有权可转移 |
| `Vault` | 存储继承条目；处理资产托管与到期逻辑；继承 OZ `ReentrancyGuard` |

#### VaultFactory 关键设计

- 每个地址只能创建一个金库，通过`createVault()`来创建
- 三个全局费用参数（由合约 owner 可随时调整）：
  - `creationFee`：创建金库收取的 ETH
  - `feeStartIndex`：从第几条目起收取 entryFee（1-based，0 表示永不收费）
  - `entryFee`：每次添加条目的固定费用
- 累计费用通过 `withdrawFees()` 提取到指定地址

#### Vault 关键设计

- `owner`（vault 持有者）与 `factory` 均为 `immutable`，部署后不可变
- Vault owner 权限不可转移
- 使用 OZ `SafeERC20` 兼容 USDT 等非标准 ERC-20 代币
- Active 条目索引：`_activeEntryIds[]` + `_activeIndex` mapping，支持 O(1) swap-and-pop 移除
- `note` 字段仅写入 `EntryAdded` 事件，不存入合约状态，节省 Gas
- `lastRenewed` 在条目创建时初始化为 `block.timestamp`，每次续期时更新
- `receive()` 拒绝直接转账，防止余额与条目记录不一致

#### 链上状态 vs 前端派生状态

| 状态 | 存储位置 | 说明 |
| --- | --- | --- |
| Active / Claimed / Cancelled | 链上 `EntryStatus` | 合约直接存储 |
| Expiring Soon | 前端派生 | Active 且 `deadline - now ≤ 30 天` |
| Claimable | 前端派生 | Active 且 `block.timestamp ≥ deadline` |

#### 合约对外接口（Vault）

| 函数 | 调用方 | 说明 |
| --- | --- | --- |
| `addEntry()` | Owner | 添加条目并托管资产 |
| `renewEntry()` | Owner | 延长截止时间 |
| `increaseAmount()` | Owner | 增加托管金额 |
| `decreaseAmount()` | Owner | 减少托管金额（不可至 0） |
| `cancelEntry()` | Owner | 取消条目，资产退回 |
| `claim()` | Beneficiary | 到期后领取资产 |
| `getEntry(id)` | 任意 | 查询单条条目 |
| `getActiveEntryIds()` | 任意 | 获取所有 Active 条目 ID |
| `getActiveEntries()` | 任意 | 获取所有 Active 条目完整数据 |
| `getEntriesByIds(ids[])` | 任意 | 按 ID 批量查询条目，越界 revert |

#### 链上事件（供 The Graph 索引）

| 事件 | 触发时机 | 关键字段 |
| --- | --- | --- |
| `VaultCreated` | 金库部署 | `owner`, `vault` |
| `EntryAdded` | 添加条目 | `entryId`, `beneficiary`, `token`, `amount`, `deadline`, `note` |
| `EntryRenewed` | 续期 | `entryId`, `newDeadline` |
| `AmountIncreased` | 增加金额 | `entryId`, `addedAmount`, `newTotal` |
| `AmountDecreased` | 减少金额 | `entryId`, `reducedAmount`, `newTotal` |
| `EntryCancelled` | 取消条目 | `entryId` |
| `AssetClaimed` | 资产领取 | `entryId`, `beneficiary`, `amount` |
| `FeesUpdated` | 费用参数变更 | `creationFee`, `feeStartIndex`, `entryFee` |

### 7.2 前端数据获取策略

前端以 The Graph 为主要数据源，仅写操作（发送交易）通过 wagmi + viem 调用合约。

| 数据类型 | 来源 | 说明 |
| --- | --- | --- |
| 条目列表（全状态） | The Graph | 查询指定金库的所有 `EntryAdded` 事件及其后续状态变更，一次性获取完整条目列表 |
| note 字段 | The Graph | 索引 `EntryAdded.note` 事件字段 |
| Claimed 条目详情 | The Graph | 索引 `AssetClaimed` 事件，获取领取时间与交易哈希 |
| 操作日志 | The Graph | 索引金库所有事件，按时间倒序展示 |
| 受益人关联金库 | The Graph | 按 `beneficiary` 地址聚合 `EntryAdded` 事件 |
| 金库创建时间 | The Graph | 索引 `VaultCreated` 事件 |
| Expiring Soon / Claimable | 前端派生 | 在 The Graph 返回的 `deadline` 基础上，前端与当前时间比较计算 |
| 写操作（addEntry 等） | wagmi + viem | 直接发送链上交易，确认后触发 The Graph 数据刷新 |

### 7.3 技术栈

| 技术 | 说明 |
| --- | --- |
| **框架** | React + TypeScript + Vite |
| **样式** | Tailwind CSS |
| **Web3 连接** | wagmi + viem + RainbowKit |
| **智能合约** | Solidity 0.8.20 + Foundry + OpenZeppelin Contracts |
| **钱包支持** | RainbowKit（MetaMask、WalletConnect、Coinbase Wallet 全覆盖） |
| **索引服务** | The Graph |
| **通知** | Push Protocol（原 EPNS） |

### 7.4 The Graph 索引层

#### 数据模型

| 实体 | 说明 | 可变性 |
| --- | --- | --- |
| `Vault` | 金库基本信息，含 owner 地址与创建时间 | 不可变 |
| `Entry` | 继承条目，含金额、截止时间、状态等 | 可变（随链上操作更新） |
| `ActivityLog` | 操作日志，记录所有链上事件 | 不可变 |

#### 前端查询接口

| 接口 | 用途 | 筛选参数 |
| --- | --- | --- |
| `vault(id)` | 查询单个金库及其所有条目 | 金库合约地址 |
| `entries(where: { beneficiary })` | 查询受益人关联的所有条目及归属金库 | 受益人钱包地址 |
| `activityLogs(where: { vault })` | 查询金库操作日志，支持分页 | 金库合约地址 |

```yaml
# 条目链上存储状态（Expiring Soon / Claimable 为前端派生，不在此处定义）
enum EntryStatus {
  Active
  Claimed
  Cancelled
}

# 操作日志事件类型
enum EventType {
  VaultCreated
  EntryAdded
  EntryRenewed
  AmountIncreased
  AmountDecreased
  EntryCancelled
  AssetClaimed
}

type Vault @entity(immutable: true) {
  id: Bytes!                     # vault 合约地址
  owner: Bytes!
  createdAt: BigInt!
  createdTxHash: Bytes!
  entries: [Entry!]! @derivedFrom(field: "vault")
  activityLogs: [ActivityLog!]! @derivedFrom(field: "vault")
}

type Entry @entity(immutable: false) {
  id: Bytes!                     # vaultAddress.concatI32(entryId)
  vault: Vault!
  entryId: BigInt!
  beneficiary: Bytes!
  token: Bytes!                  # ETH 用 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE
  amount: BigInt!
  deadline: BigInt!
  note: String
  status: EntryStatus!
  lastRenewed: BigInt!
  createdAt: BigInt!
  claimedAt: BigInt
  claimTxHash: Bytes
}

type ActivityLog @entity(immutable: true) {
  id: Bytes!                     # txHash.concatI32(logIndex)
  vault: Vault!
  eventType: EventType!
  entryId: BigInt
  actor: Bytes!
  timestamp: BigInt!
  txHash: Bytes!
}
```

> 日志分页使用 `first` + `skip` 参数；`Expiring Soon` / `Claimable` 状态由前端基于返回的 `deadline` 字段派生，不由 Subgraph 存储。

#### Endpoint

```
VITE_SUBGRAPH_URL=https://api.studio.thegraph.com/query/<ID>/deadswitch-subgraph/v0.0.1
```

---

## 8. 其它

### 8.1 条目状态机

```
Active
  │
  ├─── [Owner 续期] ──────────────────→ Active（截止时间延长，lastRenewed 更新）
  │
  ├─── [距截止 ≤ 30 天，前端派生] ────→ Expiring Soon（视觉状态，链上仍为 Active）
  │         │
  │         ├─── [Owner 续期] ────────→ Active
  │         │
  │         └─── [截止时间到达，前端派生] → Claimable（视觉状态，链上仍为 Active）
  │                   │
  │                   ├─── [受益人 Claim] ──→ Claimed（终态，链上写入）
  │                   │
  │                   └─── [Owner 取消] ────→ Cancelled（终态，链上写入）
  │
  └─── [Owner 取消（任意时间，Claimed 前）] → Cancelled（终态，链上写入）
```

### 8.2 状态说明

| 状态 | 徽章颜色 | 链上存储 | 含义 |
| --- | --- | --- | --- |
| Active | 绿色 | ✅ | 锁定中，距截止 > 30 天 |
| Expiring Soon | 琥珀黄 | ❌ 前端派生 | 距截止 ≤ 30 天，需关注 |
| Claimable | 金色 | ❌ 前端派生 | 截止时间已到达，受益人可领取 |
| Claimed | 灰色 | ✅ | 已完成领取，终态 |
| Cancelled | 红色 | ✅ | 已被 Owner 取消，终态 |

### 8.3 费用机制说明

DeadSwitch 协议包含两类可选费用，均由 VaultFactory 合约 owner 统一配置：

| 费用类型 | 参数名 | 默认触发条件 |
| --- | --- | --- |
| 创建金库费用 | `creationFee` | 调用 `createVault()` 时一次性收取 |
| 添加条目费用 | `entryFee` | 从第 `feeStartIndex` 条目起，每次 `addEntry()` 收取 |

- 所有费用以原生 ETH 计价，超出部分退回调用方
- 累计费用存入 VaultFactory 合约，由 owner 调用 `withdrawFees()` 提取
- 前端在添加条目弹窗的 Gas 估算条中展示当前适用费用

### 8.4 安全设计要点

- **重入防护**：所有涉及资产转移的函数使用 OZ `ReentrancyGuard`
- **安全转账**：ERC-20 转账使用 OZ `SafeERC20`，兼容 USDT 等非标准实现
- **Checks-Effects-Interactions**：状态变更先于外部调用执行
- **合约不可升级**：无 Proxy 模式，部署字节码不可变
- **Vault Owner 不可转移**：`immutable` 变量，杜绝权限篡改
