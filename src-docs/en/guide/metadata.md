---
description: Read the metadata of a VRM model with vue-vrm, and understand what each field and value means for VRM 1.0 and VRM 0.x.
---

# Model Metadata

A VRM file carries metadata: basic information such as the name and authors, and the conditions under which the model may be used. vue-vrm returns it as plain values from `getMeta()`.

:::warning Descriptions here are summaries
This page only gives a short meaning for each value. vue-vrm does not enforce the conditions either. Before using a model, read the license document it refers to and the official documents.
:::

See [Official documents](#official-documents) for the full definitions.

## Reading the metadata {#reading}

Call `getMeta()` after `model:loaded`. It is available in vue-vrm 0.5.0 or later. The type also covers VRM 0.x, which has different fields, so check `metaVersion` (`'1'` or `'0'`) first.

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

:::info Omitted fields
Fields that the file omits are `undefined`; vue-vrm does not fill in defaults. For VRM 1.0, treat an omitted permission as the default value in the table below, which is the most restrictive one.
:::

## VRM 1.0 {#vrm1}

VRM 1.0 models are covered by the [VRM Public License 1.0](https://vrm.dev/en/licenses/1.0/). The fields below are the settings that the license refers to. Each permission links to its definition in the specification.

### Basic information {#vrm1-basic}

| Field                  | Meaning                                                                          |
| ---------------------- | -------------------------------------------------------------------------------- |
| `name`                 | Name of the model.                                                               |
| `version`              | Version of the model.                                                            |
| `authors`              | Authors of the model. The first entry is usually the main author.                |
| `copyrightInformation` | Copyright holder of the model. This may differ from `authors`.                   |
| `contactInformation`   | How to contact the author, such as a website or a social account.                |
| `references`           | Original works or references of the model.                                       |
| `thirdPartyLicenses`   | Licenses of third-party materials used in the model.                             |
| `thumbnail`            | Thumbnail as a PNG data URL. `undefined` when it is not available.               |
| `licenseUrl`           | URL of the license document. In VRM 1.0 this is `https://vrm.dev/licenses/1.0/`. |
| `otherLicenseUrl`      | URL of additional license conditions, if any.                                    |

The thumbnail can also be [shown in place of the avatar](./usage#thumbnail).

### Usage permissions {#vrm1-permissions}

| Field                                                                                                                                                            | Meaning                                                                       | Default             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------- |
| [`avatarPermission`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaavatarpermission)                             | Who may perform as an avatar with the model.                                  | `onlyAuthor`        |
| [`commercialUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metacommercialusage)                               | Whether commercial use is allowed.                                            | `personalNonProfit` |
| [`creditNotation`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metacreditnotation)                                 | Whether credit must be shown.                                                 | `required`          |
| [`modification`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metamodification)                                     | Whether the model may be modified.                                            | `prohibited`        |
| [`allowRedistribution`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowredistribution)                       | Whether the model may be redistributed.                                       | `false`             |
| [`allowExcessivelyViolentUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowexcessivelyviolentusage)     | Whether use in excessively violent content is allowed.                        | `false`             |
| [`allowExcessivelySexualUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowexcessivelysexualusage)       | Whether use in excessively sexual content is allowed.                         | `false`             |
| [`allowPoliticalOrReligiousUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowpoliticalorreligioususage) | Whether use in political or religious content is allowed.                     | `false`             |
| [`allowAntisocialOrHateUsage`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md#metaallowantisocialorhateusage)         | Whether use in content with anti-social activities or hate speech is allowed. | `false`             |

### Values {#vrm1-values}

| Field              | Value                             | Meaning                                                                 |
| ------------------ | --------------------------------- | ----------------------------------------------------------------------- |
| `avatarPermission` | `onlyAuthor`                      | Only the author.                                                        |
| `avatarPermission` | `onlySeparatelyLicensedPerson`    | Only people licensed separately, for example buyers of a paid model.    |
| `avatarPermission` | `everyone`                        | Anyone.                                                                 |
| `commercialUsage`  | `personalNonProfit`               | Individuals, for non-profit purposes only.                              |
| `commercialUsage`  | `personalProfit`                  | Individuals, for profit or not.                                         |
| `commercialUsage`  | `corporation`                     | Corporations as well as individuals.                                    |
| `creditNotation`   | `required`                        | Credit must be shown.                                                   |
| `creditNotation`   | `unnecessary`                     | Credit is not required.                                                 |
| `modification`     | `prohibited`                      | Modification is not allowed.                                            |
| `modification`     | `allowModification`               | Modification is allowed, but not redistribution of the modified model.  |
| `modification`     | `allowModificationRedistribution` | Both modification and redistribution of the modified model are allowed. |

## VRM 0.x {#vrm0}

vue-vrm only loads VRM 1.0 models and rejects VRM 0.x files, so `getMeta()` returns VRM 1.0 metadata. This section is a reference for checking the conditions of older models, for example before converting them.

VRM 0.x describes the permission to act with the avatar and the license for redistribution and modification separately. See [License settings in VRM](https://vrm.dev/en/vrm/meta/license/) on the official site. `Ussage` in the field names is the spelling used in the specification.

### Basic information {#vrm0-basic}

| Field                | Meaning                                                            |
| -------------------- | ------------------------------------------------------------------ |
| `title`              | Name of the model.                                                 |
| `version`            | Version of the model.                                              |
| `author`             | Author of the model.                                               |
| `contactInformation` | How to contact the author.                                         |
| `reference`          | Original work or reference of the model.                           |
| `thumbnail`          | Thumbnail as a PNG data URL. `undefined` when it is not available. |

### Usage permissions {#vrm0-permissions}

| Field                                                                                                           | Meaning                                                                       |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [`allowedUserName`](https://vrm.dev/en/vrm/meta/license/#a-person-who-can-perform-with-this-avatar)             | Who may perform with the avatar.                                              |
| [`violentUssageName`](https://vrm.dev/en/vrm/meta/license/#permission-to-perform-violent-acts-with-this-avatar) | Whether violent acts may be performed with the avatar: `Allow` or `Disallow`. |
| [`sexualUssageName`](https://vrm.dev/en/vrm/meta/license/#permission-to-perform-sexual-acts-with-this-avatar)   | Whether sexual acts may be performed with the avatar: `Allow` or `Disallow`.  |
| [`commercialUssageName`](https://vrm.dev/en/vrm/meta/license/#for-commercial-use)                               | Whether commercial use is allowed: `Allow` or `Disallow`.                     |
| [`otherPermissionUrl`](https://vrm.dev/en/vrm/meta/license/#other-license-url)                                  | URL of conditions other than the permissions above.                           |
| [`licenseName`](https://vrm.dev/en/vrm/meta/license/#license-type)                                              | License for redistribution and modification.                                  |
| [`otherLicenseUrl`](https://vrm.dev/en/vrm/meta/license/#other-license-url-1)                                   | URL of the license document when `licenseName` is `Other`.                    |

The specification defines no default values for VRM 0.x. If a permission is `undefined`, check with the author.

### Values {#vrm0-values}

| Field             | Value                       | Meaning                                                                                             |
| ----------------- | --------------------------- | --------------------------------------------------------------------------------------------------- |
| `allowedUserName` | `OnlyAuthor`                | Only the author.                                                                                    |
| `allowedUserName` | `ExplicitlyLicensedPerson`  | Only people who are explicitly licensed.                                                            |
| `allowedUserName` | `Everyone`                  | Anyone.                                                                                             |
| `licenseName`     | `Redistribution_Prohibited` | Redistribution is prohibited.                                                                       |
| `licenseName`     | `CC0`                       | Copyright is waived.                                                                                |
| `licenseName`     | `CC_BY`                     | Credit is required.                                                                                 |
| `licenseName`     | `CC_BY_NC`                  | Credit is required, and commercial use is not allowed.                                              |
| `licenseName`     | `CC_BY_SA`                  | Credit is required, and modified versions must use the same license.                                |
| `licenseName`     | `CC_BY_NC_SA`               | Credit is required, commercial use is not allowed, and modified versions must use the same license. |
| `licenseName`     | `CC_BY_ND`                  | Credit is required, and modified versions must not be shared.                                       |
| `licenseName`     | `CC_BY_NC_ND`               | Credit is required, commercial use is not allowed, and modified versions must not be shared.        |
| `licenseName`     | `Other`                     | Another license. See `otherLicenseUrl`.                                                             |

`CC0` and `CC_*` are [Creative Commons](https://creativecommons.org/share-your-work/cclicenses/) licenses.

## Checking a permission in code {#checking}

The type requires handling both versions. Apply the default when a VRM 1.0 field is omitted:

```ts
import type { VrmMeta } from 'vue-vrm';

function allowsPersonalCommercialUse(meta: VrmMeta): boolean {
  if (meta.metaVersion === '0') return meta.commercialUssageName === 'Allow';
  const usage = meta.commercialUsage ?? 'personalNonProfit';
  return usage === 'personalProfit' || usage === 'corporation';
}
```

## Official documents {#official-documents}

- [VRM Public License 1.0](https://vrm.dev/en/licenses/1.0/) — the license document for VRM 1.0 models.
- [`VRMC_vrm.meta`](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md) — the VRM 1.0 specification of each field.
- [License settings in VRM](https://vrm.dev/en/vrm/meta/license/) — the permissions of VRM 0.x.
- [VRM 0.x specification](https://github.com/vrm-c/vrm-specification/blob/master/specification/0.0/README.md) — the VRM 0.x fields and values.
