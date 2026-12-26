---
description: 介绍如何用 vue-vrm 读取 VRM 模型的元信息，以及 VRM 1.0 和 VRM 0.x 各字段和取值的含义。
---

# 模型元信息

VRM 文件带有元信息，包括名称、作者等基本信息，以及模型的使用条件。vue-vrm 通过 `getMeta()` 以纯值的形式返回这些信息。

:::warning 此处的说明仅为摘要
本页只简要说明各取值的含义，vue-vrm 也不会强制执行使用条件。使用模型之前，请阅读模型所引用的许可文件以及官方文档。
:::

完整定义请参阅[官方文档](#official-documents)。

## 读取元信息 {#reading}

请在 `model:loaded` 之后调用 `getMeta()`。vue-vrm 0.4.1 及更高版本可用。类型中还包含字段不同的 VRM 0.x，因此请先检查 `metaVersion`（`'1'` 或 `'0'`）。

```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import { VrmCanvas, type VrmCanvasExposed, type VrmMeta } from 'vue-vrm';

  const canvas = ref<VrmCanvasExposed>();
  const meta = ref<VrmMeta>();

  function onLoaded(): void {
    meta.value = canvas.value?.getMeta();
  }
</script>

<template>
  <VrmCanvas ref="canvas" :model-data="modelData" @model:loaded="onLoaded" />
  <p v-if="meta?.metaVersion === '1'">{{ meta.name }} / {{ meta.authors.join(', ') }}</p>
  <p v-else-if="meta">{{ meta.title }} / {{ meta.author }}</p>
</template>
```

:::info 省略的字段
文件中省略的字段为 `undefined`，vue-vrm 不会补上默认值。对于 VRM 1.0，如果省略了某个许可项，请按下表中的默认值处理，默认值是最严格的条件。
:::

## VRM 1.0 {#vrm1}

VRM 1.0 模型适用 [VRM Public License 1.0](https://vrm.dev/en/licenses/1.0/)。以下字段是该许可所引用的设置。各使用条件均链接到规范中的定义。

### 基本信息 {#vrm1-basic}

| 字段                   | 含义                                                              |
| ---------------------- | ----------------------------------------------------------------- |
| `name`                 | 模型的名称。                                                      |
| `version`              | 模型的版本。                                                      |
| `authors`              | 模型的作者。第一项通常是主要作者。                                |
| `copyrightInformation` | 模型的著作权人，可能与 `authors` 不同。                           |
| `contactInformation`   | 作者的联系方式，例如网站或社交账号。                              |
| `references`           | 模型的原作或参考来源。                                            |
| `thirdPartyLicenses`   | 模型所用第三方素材的许可。                                        |
| `thumbnail`            | PNG 数据 URL 形式的缩略图。无法获取时为 `undefined`。             |
| `licenseUrl`           | 许可文件的 URL。在 VRM 1.0 中为 `https://vrm.dev/licenses/1.0/`。 |
| `otherLicenseUrl`      | 附加许可条件的 URL（如果有）。                                    |

也可以[显示缩略图来代替头像](./usage#thumbnail)。

### 使用条件 {#vrm1-permissions}

| 字段                                                                                                                                                             | 含义                                         | 默认值              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------- |
| [`avatarPermission`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaavatarpermission)                             | 谁可以把模型作为头像来操作和扮演。           | `onlyAuthor`        |
| [`commercialUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metacommercialusage)                               | 是否允许商业使用。                           | `personalNonProfit` |
| [`creditNotation`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metacreditnotation)                                 | 是否必须署名。                               | `required`          |
| [`modification`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metamodification)                                     | 是否允许修改模型。                           | `prohibited`        |
| [`allowRedistribution`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowredistribution)                       | 是否允许再分发模型。                         | `false`             |
| [`allowExcessivelyViolentUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowexcessivelyviolentusage)     | 是否允许用于过度暴力的内容。                 | `false`             |
| [`allowExcessivelySexualUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowexcessivelysexualusage)       | 是否允许用于过度色情的内容。                 | `false`             |
| [`allowPoliticalOrReligiousUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowpoliticalorreligioususage) | 是否允许用于政治或宗教内容。                 | `false`             |
| [`allowAntisocialOrHateUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowantisocialorhateusage)         | 是否允许用于包含反社会活动或仇恨言论的内容。 | `false`             |

### 取值的含义 {#vrm1-values}

| 字段               | 取值                              | 含义                                         |
| ------------------ | --------------------------------- | -------------------------------------------- |
| `avatarPermission` | `onlyAuthor`                      | 仅限作者。                                   |
| `avatarPermission` | `onlySeparatelyLicensedPerson`    | 仅限另行获得许可的人，例如付费模型的购买者。 |
| `avatarPermission` | `everyone`                        | 任何人。                                     |
| `commercialUsage`  | `personalNonProfit`               | 仅限个人的非营利用途。                       |
| `commercialUsage`  | `personalProfit`                  | 个人使用，不限是否营利。                     |
| `commercialUsage`  | `corporation`                     | 除个人外，也允许法人使用。                   |
| `creditNotation`   | `required`                        | 必须署名。                                   |
| `creditNotation`   | `unnecessary`                     | 无需署名。                                   |
| `modification`     | `prohibited`                      | 不允许修改。                                 |
| `modification`     | `allowModification`               | 允许修改，但不允许再分发修改后的模型。       |
| `modification`     | `allowModificationRedistribution` | 允许修改，也允许再分发修改后的模型。         |

## VRM 0.x {#vrm0}

vue-vrm 只能加载 VRM 1.0 模型，会拒绝 VRM 0.x 文件，因此 `getMeta()` 返回的是 VRM 1.0 的元信息。本节供查阅旧模型的使用条件时参考，例如在转换模型之前。

VRM 0.x 把扮演头像的许可与再分发、修改的许可分开描述。请参阅官方网站的 [License settings in VRM](https://vrm.dev/en/vrm/meta/license/)。字段名中的 `Ussage` 是规范中的原始拼写。

### 基本信息 {#vrm0-basic}

| 字段                 | 含义                                                  |
| -------------------- | ----------------------------------------------------- |
| `title`              | 模型的名称。                                          |
| `version`            | 模型的版本。                                          |
| `author`             | 模型的作者。                                          |
| `contactInformation` | 作者的联系方式。                                      |
| `reference`          | 模型的原作或参考来源。                                |
| `thumbnail`          | PNG 数据 URL 形式的缩略图。无法获取时为 `undefined`。 |

### 使用条件 {#vrm0-permissions}

| 字段                                                                                                            | 含义                                                                   |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [`allowedUserName`](https://vrm.dev/en/vrm/meta/license/#a-person-who-can-perform-with-this-avatar)             | 谁可以扮演该头像。                                                     |
| [`violentUssageName`](https://vrm.dev/en/vrm/meta/license/#permission-to-perform-violent-acts-with-this-avatar) | 是否允许用该头像表演暴力内容：`Allow`（允许）或 `Disallow`（不允许）。 |
| [`sexualUssageName`](https://vrm.dev/en/vrm/meta/license/#permission-to-perform-sexual-acts-with-this-avatar)   | 是否允许用该头像表演色情内容：`Allow`（允许）或 `Disallow`（不允许）。 |
| [`commercialUssageName`](https://vrm.dev/en/vrm/meta/license/#for-commercial-use)                               | 是否允许商业使用：`Allow`（允许）或 `Disallow`（不允许）。             |
| [`otherPermissionUrl`](https://vrm.dev/en/vrm/meta/license/#other-license-url)                                  | 上述许可以外的条件的 URL。                                             |
| [`licenseName`](https://vrm.dev/en/vrm/meta/license/#license-type)                                              | 关于再分发和修改的许可。                                               |
| [`otherLicenseUrl`](https://vrm.dev/en/vrm/meta/license/#other-license-url-1)                                   | `licenseName` 为 `Other` 时，许可文件的 URL。                          |

VRM 0.x 的规范没有定义默认值。如果某个许可项为 `undefined`，请向作者确认。

### 取值的含义 {#vrm0-values}

| 字段              | 取值                        | 含义                                                         |
| ----------------- | --------------------------- | ------------------------------------------------------------ |
| `allowedUserName` | `OnlyAuthor`                | 仅限作者。                                                   |
| `allowedUserName` | `ExplicitlyLicensedPerson`  | 仅限明确获得许可的人。                                       |
| `allowedUserName` | `Everyone`                  | 任何人。                                                     |
| `licenseName`     | `Redistribution_Prohibited` | 禁止再分发。                                                 |
| `licenseName`     | `CC0`                       | 放弃著作权。                                                 |
| `licenseName`     | `CC_BY`                     | 必须署名。                                                   |
| `licenseName`     | `CC_BY_NC`                  | 必须署名，且不允许商业使用。                                 |
| `licenseName`     | `CC_BY_SA`                  | 必须署名，且修改后的版本必须使用相同的许可。                 |
| `licenseName`     | `CC_BY_NC_SA`               | 必须署名，不允许商业使用，且修改后的版本必须使用相同的许可。 |
| `licenseName`     | `CC_BY_ND`                  | 必须署名，且不得公开修改后的版本。                           |
| `licenseName`     | `CC_BY_NC_ND`               | 必须署名，不允许商业使用，且不得公开修改后的版本。           |
| `licenseName`     | `Other`                     | 其他许可。请参阅 `otherLicenseUrl`。                         |

`CC0` 和 `CC_*` 是[知识共享](https://creativecommons.org/share-your-work/cclicenses/)许可。

## 在代码中检查许可 {#checking}

由于类型的要求，需要同时处理两个版本。请在 VRM 1.0 的字段被省略时使用默认值：

```ts
import type { VrmMeta } from 'vue-vrm';

function allowsPersonalCommercialUse(meta: VrmMeta): boolean {
  if (meta.metaVersion === '0') return meta.commercialUssageName === 'Allow';
  const usage = meta.commercialUsage ?? 'personalNonProfit';
  return usage === 'personalProfit' || usage === 'corporation';
}
```

## 官方文档 {#official-documents}

- [VRM Public License 1.0](https://vrm.dev/en/licenses/1.0/) — VRM 1.0 模型适用的许可文件。
- [`VRMC_vrm.meta`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md) — VRM 1.0 各字段的规范。
- [License settings in VRM](https://vrm.dev/en/vrm/meta/license/) — VRM 0.x 许可条件的说明。
- [VRM 0.x specification](https://github.com/vrm-c/vrm-specification/blob/master/specification/0.0/README.md) — VRM 0.x 字段和取值的规范。
