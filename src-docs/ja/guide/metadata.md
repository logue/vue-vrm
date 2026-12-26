---
description: vue-vrmでVRMモデルのメタ情報を取得する方法と、VRM 1.0とVRM 0.xの各フィールドと値の意味を説明します。
---

# モデルのメタ情報

VRMファイルには、名前や作者などの基本情報と、モデルの利用条件がメタ情報として入っています。vue-vrmでは、`getMeta()`でプレーンな値として取得できます。

:::warning ここでの説明は要約です
このページでは、値の意味を簡単に説明するだけです。vue-vrmが利用条件を強制することもありません。モデルを使う前に、モデルが参照しているライセンス文書と公式ドキュメントを確認してください。
:::

正式な定義は[公式ドキュメント](#official-documents)を参照してください。

## メタ情報の取得 {#reading}

`model:loaded`のあとに`getMeta()`を呼び出します。vue-vrm 0.4.1以降で使えます。型にはフィールドの異なるVRM 0.xも含まれるので、先に`metaVersion`（`'1'`または`'0'`）を確認してください。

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

:::info 省略されたフィールド
ファイルで省略されているフィールドは`undefined`になります。vue-vrmは既定値を補いません。VRM 1.0で許諾の項目が省略されている場合は、下の表の既定値として扱ってください。既定値は最も厳しい条件です。
:::

## VRM 1.0 {#vrm1}

VRM 1.0のモデルには[VRMパブリック・ライセンス文書1.0](https://vrm.dev/licenses/1.0/)が適用されます。以下のフィールドは、このライセンスが参照する設定です。利用条件の各項目は、仕様書の定義にリンクしています。

### 基本情報 {#vrm1-basic}

| フィールド             | 意味                                                                      |
| ---------------------- | ------------------------------------------------------------------------- |
| `name`                 | モデルの名前です。                                                        |
| `version`              | モデルのバージョンです。                                                  |
| `authors`              | モデルの作者です。通常は先頭が主な作者です。                              |
| `copyrightInformation` | モデルの著作権者です。`authors`と異なる場合があります。                   |
| `contactInformation`   | ウェブサイトやSNSアカウントなど、作者の連絡先です。                       |
| `references`           | モデルの原作や参照元です。                                                |
| `thirdPartyLicenses`   | モデルに使われている第三者の素材のライセンスです。                        |
| `thumbnail`            | サムネイルのPNGデータURLです。取得できないときは`undefined`です。         |
| `licenseUrl`           | ライセンス文書のURLです。VRM 1.0では`https://vrm.dev/licenses/1.0/`です。 |
| `otherLicenseUrl`      | 追加のライセンス条件があれば、そのURLです。                               |

サムネイルは、[アバターの代わりに表示する](./usage#thumbnail)こともできます。

### 利用条件 {#vrm1-permissions}

| フィールド                                                                                                                                                          | 意味                                                                     | 既定値              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------- |
| [`avatarPermission`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md#metaavatarpermission)                             | モデルをアバターとして操作し、演じることができる人です。                 | `onlyAuthor`        |
| [`commercialUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md#metacommercialusage)                               | 商用利用を許可するかどうかです。                                         | `personalNonProfit` |
| [`creditNotation`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md#metacreditnotation)                                 | クレジット表記が必要かどうかです。                                       | `required`          |
| [`modification`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md#metamodification)                                     | モデルの改変を許可するかどうかです。                                     | `prohibited`        |
| [`allowRedistribution`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md#metaallowredistribution)                       | モデルの再配布を許可するかどうかです。                                   | `false`             |
| [`allowExcessivelyViolentUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md#metaallowexcessivelyviolentusage)     | 過度な暴力表現を含むコンテンツでの利用を許可するかどうかです。           | `false`             |
| [`allowExcessivelySexualUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md#metaallowexcessivelysexualusage)       | 過度な性的表現を含むコンテンツでの利用を許可するかどうかです。           | `false`             |
| [`allowPoliticalOrReligiousUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md#metaallowpoliticalorreligioususage) | 政治的または宗教的なコンテンツでの利用を許可するかどうかです。           | `false`             |
| [`allowAntisocialOrHateUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md#metaallowantisocialorhateusage)         | 反社会的な活動や憎悪表現を含むコンテンツでの利用を許可するかどうかです。 | `false`             |

### 値の意味 {#vrm1-values}

| フィールド         | 値                                | 意味                                                             |
| ------------------ | --------------------------------- | ---------------------------------------------------------------- |
| `avatarPermission` | `onlyAuthor`                      | 作者のみです。                                                   |
| `avatarPermission` | `onlySeparatelyLicensedPerson`    | 別途許諾を受けた人のみです。有料モデルの購入者などが該当します。 |
| `avatarPermission` | `everyone`                        | 誰でも可能です。                                                 |
| `commercialUsage`  | `personalNonProfit`               | 個人の非営利目的に限り許可します。                               |
| `commercialUsage`  | `personalProfit`                  | 個人であれば、営利・非営利を問わず許可します。                   |
| `commercialUsage`  | `corporation`                     | 個人に加えて法人にも許可します。                                 |
| `creditNotation`   | `required`                        | クレジット表記が必要です。                                       |
| `creditNotation`   | `unnecessary`                     | クレジット表記は不要です。                                       |
| `modification`     | `prohibited`                      | 改変を許可しません。                                             |
| `modification`     | `allowModification`               | 改変を許可しますが、改変したモデルの再配布は許可しません。       |
| `modification`     | `allowModificationRedistribution` | 改変と、改変したモデルの再配布を許可します。                     |

## VRM 0.x {#vrm0}

vue-vrmが読み込めるのはVRM 1.0のモデルだけです。VRM 0.xのファイルは拒否されるので、`getMeta()`が返すのはVRM 1.0のメタ情報です。この節は、変換前の確認など、古いモデルの利用条件を調べるときの参考情報です。

VRM 0.xでは、アバターを演じることの許諾と、再配布・改変のライセンスが分かれています。公式サイトの[ライセンス](https://vrm.dev/vrm/meta/license/)を参照してください。フィールド名の`Ussage`は、仕様書どおりの綴りです。

### 基本情報 {#vrm0-basic}

| フィールド           | 意味                                                              |
| -------------------- | ----------------------------------------------------------------- |
| `title`              | モデルの名前です。                                                |
| `version`            | モデルのバージョンです。                                          |
| `author`             | モデルの作者です。                                                |
| `contactInformation` | 作者の連絡先です。                                                |
| `reference`          | モデルの原作や参照元です。                                        |
| `thumbnail`          | サムネイルのPNGデータURLです。取得できないときは`undefined`です。 |

### 利用条件 {#vrm0-permissions}

| フィールド                                                                                                                                                 | 意味                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [`allowedUserName`](https://vrm.dev/vrm/meta/license/#アバターに人格を与えることの許諾範囲a-person-who-can-perform-with-this-avatar)                       | アバターを演じることができる人です。                                                                  |
| [`violentUssageName`](https://vrm.dev/vrm/meta/license/#このアバターを用いて暴力表現を演じることの許可permission-to-perform-violent-acts-with-this-avatar) | アバターで暴力表現を演じることを許可するかどうかです。値は`Allow`（許可）か`Disallow`（不許可）です。 |
| [`sexualUssageName`](https://vrm.dev/vrm/meta/license/#このアバターを用いて性的表現を演じることの許可permission-to-perform-sexual-acts-with-this-avatar)   | アバターで性的表現を演じることを許可するかどうかです。値は`Allow`（許可）か`Disallow`（不許可）です。 |
| [`commercialUssageName`](https://vrm.dev/vrm/meta/license/#商用利用の許可for-commercial-use)                                                               | 商用利用を許可するかどうかです。値は`Allow`（許可）か`Disallow`（不許可）です。                       |
| [`otherPermissionUrl`](https://vrm.dev/vrm/meta/license/#その他のライセンス条件other-license-url)                                                          | 上記以外の許諾条件が書かれたURLです。                                                                 |
| [`licenseName`](https://vrm.dev/vrm/meta/license/#ライセンスタイプlicense-type)                                                                            | 再配布と改変に関するライセンスです。                                                                  |
| [`otherLicenseUrl`](https://vrm.dev/vrm/meta/license/#その他ライセンス条件other-license-url)                                                               | `licenseName`が`Other`のときの、ライセンス文書のURLです。                                             |

VRM 0.xの仕様には既定値の定義がありません。許諾の項目が`undefined`の場合は、作者に確認してください。

### 値の意味 {#vrm0-values}

| フィールド        | 値                          | 意味                                                                                   |
| ----------------- | --------------------------- | -------------------------------------------------------------------------------------- |
| `allowedUserName` | `OnlyAuthor`                | 作者のみです。                                                                         |
| `allowedUserName` | `ExplicitlyLicensedPerson`  | 明確に許可された人のみです。                                                           |
| `allowedUserName` | `Everyone`                  | 誰でも可能です。                                                                       |
| `licenseName`     | `Redistribution_Prohibited` | 再配布を禁止します。                                                                   |
| `licenseName`     | `CC0`                       | 著作権を放棄しています。                                                               |
| `licenseName`     | `CC_BY`                     | クレジット表記が必要です。                                                             |
| `licenseName`     | `CC_BY_NC`                  | クレジット表記が必要で、商用利用はできません。                                         |
| `licenseName`     | `CC_BY_SA`                  | クレジット表記が必要で、改変したものには同じライセンスを適用します。                   |
| `licenseName`     | `CC_BY_NC_SA`               | クレジット表記が必要で、商用利用はできず、改変したものには同じライセンスを適用します。 |
| `licenseName`     | `CC_BY_ND`                  | クレジット表記が必要で、改変したものは公開できません。                                 |
| `licenseName`     | `CC_BY_NC_ND`               | クレジット表記が必要で、商用利用はできず、改変したものは公開できません。               |
| `licenseName`     | `Other`                     | その他のライセンスです。`otherLicenseUrl`を参照してください。                          |

`CC0`と`CC_*`は[クリエイティブ・コモンズ](https://creativecommons.org/share-your-work/cclicenses/)のライセンスです。

## コードで許諾を確認する {#checking}

型の都合で、両方のバージョンに対応する必要があります。VRM 1.0でフィールドが省略されている場合は既定値を使います。

```ts
import type { VrmMeta } from 'vue-vrm';

function allowsPersonalCommercialUse(meta: VrmMeta): boolean {
  if (meta.metaVersion === '0') return meta.commercialUssageName === 'Allow';
  const usage = meta.commercialUsage ?? 'personalNonProfit';
  return usage === 'personalProfit' || usage === 'corporation';
}
```

## 公式ドキュメント {#official-documents}

- [VRMパブリック・ライセンス文書1.0](https://vrm.dev/licenses/1.0/) — VRM 1.0のモデルに適用されるライセンス文書です。
- [`VRMC_vrm.meta`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md) — VRM 1.0の各フィールドの仕様です。
- [ライセンス](https://vrm.dev/vrm/meta/license/) — VRM 0.xの許諾条件の説明です。
- [VRM 0.xの仕様書](https://github.com/vrm-c/vrm-specification/blob/master/specification/0.0/README.ja.md) — VRM 0.xのフィールドと値の仕様です。
