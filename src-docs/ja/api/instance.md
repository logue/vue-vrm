---
description: vue-vrmコンポーネントのインスタンスから呼べるメソッドです。再生の制御、スクリーンショット、three.jsオブジェクトの取得ができます。
---

# インスタンスAPI

インスタンスにはテンプレート参照からアクセスします。型チェックには`VrmCanvasExposed`型を使います。

```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import { VrmCanvas, type VrmCanvasExposed } from 'vue-vrm';

  const canvas = ref<VrmCanvasExposed>();

  function logBones(): void {
    const humanoid = canvas.value?.getVrm()?.humanoid;
    console.log(humanoid?.getNormalizedBoneNode('head'));
  }
</script>

<template>
  <VrmCanvas ref="canvas" :model-data="modelData" />
  <button type="button" @click="logBones">Log head bone</button>
</template>
```

:::info
レンダラーはマウント後に、モデルは読み込みが終わった後に作られます。それまでは、取得系のメソッドは`undefined`を返します。
:::

## 再生

| メソッド                        | 戻り値          | 説明                                                               |
| ------------------------------- | --------------- | ------------------------------------------------------------------ |
| `playAnimation(data, weights?)` | `Promise<void>` | アニメーションを読み込んで再生します。再生中のものは置き換えます。 |
| `pauseAnimation()`              | `void`          | 現在のフレームで一時停止します。                                   |
| `resumeAnimation()`             | `void`          | 一時停止したアニメーションを再開します。                           |
| `stopAnimation()`               | `void`          | 停止して先頭に戻します。                                           |

## 表情

| メソッド                      | 戻り値               | 説明                                                                                                |
| ----------------------------- | -------------------- | --------------------------------------------------------------------------------------------------- |
| `getExpressionNames()`        | `VrmExpressionNames` | モデルに定義されたプリセットとカスタムの表情名です。モデルがないときは空です。                      |
| `setExpression(name, weight)` | `void`               | Vueのリアクティブ機構を通さずに重みを設定します。次のフレームで反映されます。リップシンク向けです。 |
| `resetExpressions()`          | `void`               | `setExpression()`で設定した値を消去します。それらの表情は`0`に戻ります。                            |

## モデルのメタ情報

| メソッド    | 戻り値                 | 説明                                                                                                                |
| ----------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `getMeta()` | `VrmMeta \| undefined` | 読み込んだモデルのメタ情報（名前、作者、ライセンスなど）をプレーンな値で返します。モデルがなければ`undefined`です。 |

フィールドはVRMのバージョンによって異なるので、先に`metaVersion`で判別してください。`'1'`のときは`name`、`authors`、`licenseUrl`、`commercialUsage`などのVRM 1.0のフィールドを持ちます。`'0'`のときは`title`、`author`、`licenseName`、`commercialUssageName`などのVRM 0.xのフィールドを持ちます。サムネイルは`thumbnail`にPNGのデータURLで入るので、そのまま`JSON.stringify`に渡せます。`model:loaded`のあとに呼び出してください。

各フィールドと値の意味は、[モデルのメタ情報](../guide/metadata)を参照してください。

## カメラと出力

| メソッド                     | 戻り値   | 説明                                                                                                                         |
| ---------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `resetCamera()`              | `void`   | モデル全体が収まる位置にカメラを戻します。                                                                                   |
| `captureScreenshot(format?)` | `string` | 現在のフレームを描画し、データURLで返します。`format`の既定値は`'image/png'`です。レンダラーの準備前に呼ぶと例外を投げます。 |

## three.jsのオブジェクト

| メソッド           | 戻り値                           | 説明                                                     |
| ------------------ | -------------------------------- | -------------------------------------------------------- |
| `getVrm()`         | `VRM \| undefined`               | 読み込んだVRMです。                                      |
| `getScene()`       | `Scene \| undefined`             | シーンです。                                             |
| `getSceneState()`  | `VrmSceneState \| undefined`     | ライトの状態をプレーンな値のスナップショットで返します。 |
| `getCamera()`      | `PerspectiveCamera \| undefined` | カメラです。                                             |
| `getCameraState()` | `VrmCameraState \| undefined`    | カメラの状態をプレーンな値のスナップショットで返します。 |
| `getRenderer()`    | `WebGLRenderer \| undefined`     | レンダラーです。                                         |
| `getMixer()`       | `AnimationMixer \| undefined`    | アニメーションを読み込んでいる間のミキサーです。         |
| `getCanvas()`      | `HTMLCanvasElement \| undefined` | `<canvas>`要素です。                                     |

:::warning
これらのメソッドが返すオブジェクトはコンポーネントが管理しています。モデルの差し替えやアンマウントのときに破棄されるので、参照を保持し続けないでください。
:::

## 状態のスナップショット

`getCameraState()`は`position`、`rotation`（ラジアン）、`quaternion`、`up`、`lookAt`、`distance`、`fov`、`near`、`far`、`aspect`を返します。`getSceneState()`は`ambientLight`（`color`、`intensity`）と`directionalLight`（`color`、`intensity`、`position`、`target`）を返します。ベクトルは`[x, y, z]`の配列なので、そのまま`JSON.stringify`に渡せます。戻り値はコピーなので、変更してもカメラやライトは動きません。変化を追う場合は、`camera:change`と`light:*`イベントから呼び出してください。

## 非推奨

| メソッド            | 代わりに使うもの |
| ------------------- | ---------------- |
| `resetCameraPose()` | `resetCamera()`  |
