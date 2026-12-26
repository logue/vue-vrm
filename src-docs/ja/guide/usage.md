---
description: vue-vrmの基本的な使い方です。キャンバスのサイズ、背景とグリッド、読み込み状態とエラー、スクリーンショットを説明します。
---

# 使い方

## キャンバスのサイズ

キャンバスは縦横比を保ちます。高さは幅から決まります。

| Prop           | 既定値  | 効果                                                            |
| -------------- | ------- | --------------------------------------------------------------- |
| `width`        | `480`   | キャンバスの幅（ピクセル）、または`100%`のようなCSSの長さです。 |
| `max-width`    | —       | 幅の上限（ピクセル）です。                                      |
| `aspect-ratio` | `3 / 4` | 幅÷高さです。既定値は縦長のキャンバスになります。               |

```vue
<template>
  <VrmCanvas :model-data="modelData" :width="640" :max-width="640" :aspect-ratio="16 / 9" />
</template>
```

キャンバスを親要素の幅に合わせるには、`width`に`100%`のようなCSSの長さを指定します。高さはCSSの`aspect-ratio`で追従し、要素のサイズが変わるたびにレンダラーがリサイズされ、`resize`イベントが発生します。数値や`"480"`のような数字だけの文字列は、これまでどおりピクセルとして扱います。

```vue
<template>
  <VrmCanvas :model-data="modelData" width="100%" :max-width="640" />
</template>
```

描画バッファーは要素の実際の大きさに合わせて変わるので、CSSで縮めても画像はぼやけません。デバイスピクセル比は2までに抑えています。

## 背景とグリッド

| Prop             | 既定値  | 効果                                                                  |
| ---------------- | ------- | --------------------------------------------------------------------- |
| `bg-transparent` | `false` | 背景を透明にして、ページが透けて見えるようにします。                  |
| `bg-image`       | —       | 背景画像のURLです。`bg-transparent`を指定しているときは無視されます。 |
| `show-grid`      | `false` | 床にグリッドを表示します。                                            |

```vue
<template>
  <VrmCanvas :model-data="modelData" bg-transparent show-grid />
</template>
```

## サムネイル {#thumbnail}

VRMファイルにサムネイルが含まれている場合は、アバターの準備ができるまで表示されます。この動作は`show-thumbnail`で変更できます。vue-vrm 0.5.0以降で使えます。

| 値        | 効果                                                   |
| --------- | ------------------------------------------------------ |
| `loading` | モデルの読み込み中にサムネイルを表示します（既定値）。 |
| `always`  | アバターの代わりにサムネイルを表示します。             |
| `never`   | サムネイルを表示しません。                             |

たとえば、画面が非アクティブな間は、アバターを描画する代わりにサムネイルを表示できます。画面がアクティブかどうかはvue-vrmでは判定しないので、アプリ側の状態を渡してください。

```vue
<template>
  <VrmCanvas :model-data="modelData" :show-thumbnail="active ? 'loading' : 'always'" />
</template>
```

`always`でサムネイルを表示している間は、アバターの更新も描画も行いません。そのため、アニメーションは一時停止し、`render`も呼ばれません。モデルは読み込まれたままなので、値を戻すとすぐにアバターが表示されます。サムネイルのないモデルでは、常にアバターを表示します。

アバターの描画が始まる前のサムネイルを無効にするには、`show-thumbnail="never"`を指定します。無効にしたうえで、画面が非アクティブな間だけサムネイルを表示するには、`never`と`always`を切り替えます。

```vue
<template>
  <VrmCanvas :model-data="modelData" :show-thumbnail="active ? 'never' : 'always'" />
</template>
```

Web Componentの外側から画像のスタイルを変えるには、`::part(thumbnail)`を使います。

## 読み込み状態とエラー

イベントを使って、読み込み中の表示やエラーの通知を行います。

```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import { VrmCanvas } from 'vue-vrm';

  const modelData = ref<ArrayBuffer>();
  const loading = ref(false);
  const message = ref<string>();

  function onError(error: Error): void {
    loading.value = false;
    message.value = error.message;
  }
</script>

<template>
  <p v-if="loading">Loading…</p>
  <p v-if="message" role="alert">{{ message }}</p>
  <VrmCanvas
    :model-data="modelData"
    @model:loading="loading = true"
    @model:loaded="loading = false"
    @model:error="onError"
    @animation:error="onError"
    @error="onError"
  />
</template>
```

`model:error`は、バッファーが正しいVRM 1.0ファイルでないときに発生します。VRM 0.xのモデルは、その旨のメッセージ付きで拒否されます。`error`はそれ以外の失敗で、背景画像を読み込めなかったときや、ブラウザーがWebGLに対応していないときに発生します。

## スクリーンショット

`captureScreenshot()`は現在のフレームを描画し、データURLとして返します。

```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import { VrmCanvas, type VrmCanvasExposed } from 'vue-vrm';

  const canvas = ref<VrmCanvasExposed>();

  function download(): void {
    const link = document.createElement('a');
    link.href = canvas.value?.captureScreenshot('image/png') ?? '';
    link.download = 'avatar.png';
    link.click();
  }
</script>

<template>
  <VrmCanvas ref="canvas" :model-data="modelData" />
  <button type="button" @click="download">Save image</button>
</template>
```

:::tip
`captureScreenshot()`と`bg-transparent`を組み合わせると、背景が透明な画像を作れます。
:::

## ポストプロセス

three.jsの`ShaderPass`を`shader-pass`に渡します。シーンを描画した後に、`EffectComposer`で適用されます。

```vue
<script setup lang="ts">
  import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
  import { SepiaShader } from 'three/addons/shaders/SepiaShader.js';
  import { VrmCanvas } from 'vue-vrm';

  const sepia = new ShaderPass(SepiaShader);
</script>

<template>
  <VrmCanvas :model-data="modelData" :shader-pass="sepia" />
</template>
```
