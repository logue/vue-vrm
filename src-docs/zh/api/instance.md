---
description: vue-vrm 组件实例暴露的方法，用于播放控制、截图和访问 three.js 对象。
---

# 实例 API

通过模板引用访问实例。类型检查请使用 `VrmCanvasExposed` 类型。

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
渲染器在挂载后创建，模型在加载完成后创建。在此之前，获取类方法会返回 `undefined`。
:::

## 播放

| 方法                            | 返回值          | 说明                           |
| ------------------------------- | --------------- | ------------------------------ |
| `playAnimation(data, weights?)` | `Promise<void>` | 加载并播放动画，替换当前动画。 |
| `pauseAnimation()`              | `void`          | 在当前帧暂停。                 |
| `resumeAnimation()`             | `void`          | 继续播放已暂停的动画。         |
| `stopAnimation()`               | `void`          | 停止并回到开头。               |

## 表情

| 方法                          | 返回值               | 说明                                                          |
| ----------------------------- | -------------------- | ------------------------------------------------------------- |
| `getExpressionNames()`        | `VrmExpressionNames` | 模型定义的预设和自定义表情名称。未加载模型时为空。            |
| `setExpression(name, weight)` | `void`               | 不经过 Vue 响应式系统设置权重，在下一帧应用。适用于口型同步。 |
| `resetExpressions()`          | `void`               | 清除通过 `setExpression()` 设置的值，这些表情恢复为 `0`。     |

## 模型元信息

| 方法        | 返回值                 | 说明                                                                           |
| ----------- | ---------------------- | ------------------------------------------------------------------------------ |
| `getMeta()` | `VrmMeta \| undefined` | 以纯值返回已加载模型的元信息（名称、作者、许可等）。没有模型时为 `undefined`。 |

字段因 VRM 版本而异，因此请先根据 `metaVersion` 进行区分。为 `'1'` 时，包含 `name`、`authors`、`licenseUrl`、`commercialUsage` 等 VRM 1.0 字段。为 `'0'` 时，包含 `title`、`author`、`licenseName`、`commercialUssageName` 等 VRM 0.x 字段。缩略图以 PNG 数据 URL 的形式放在 `thumbnail` 中，因此可以直接传给 `JSON.stringify`。请在 `model:loaded` 之后调用。

各字段和取值的含义请参阅[模型元信息](../guide/metadata)。

## 相机和输出

| 方法                         | 返回值   | 说明                                                                                   |
| ---------------------------- | -------- | -------------------------------------------------------------------------------------- |
| `resetCamera()`              | `void`   | 把相机恢复到能完整显示模型的位置。                                                     |
| `captureScreenshot(format?)` | `string` | 渲染当前帧并返回 data URL。`format` 默认为 `'image/png'`。渲染器就绪前调用会抛出异常。 |

## three.js 对象

| 方法               | 返回值                           | 说明                       |
| ------------------ | -------------------------------- | -------------------------- |
| `getVrm()`         | `VRM \| undefined`               | 已加载的 VRM。             |
| `getScene()`       | `Scene \| undefined`             | 场景。                     |
| `getSceneState()`  | `VrmSceneState \| undefined`     | 以纯值快照返回灯光状态。   |
| `getCamera()`      | `PerspectiveCamera \| undefined` | 相机。                     |
| `getCameraState()` | `VrmCameraState \| undefined`    | 以纯值快照返回相机状态。   |
| `getRenderer()`    | `WebGLRenderer \| undefined`     | 渲染器。                   |
| `getMixer()`       | `AnimationMixer \| undefined`    | 加载动画期间的动画混合器。 |
| `getCanvas()`      | `HTMLCanvasElement \| undefined` | `<canvas>` 元素。          |

:::warning
这些方法返回的对象由组件管理。更换模型或组件卸载时它们会被释放，因此请不要长期持有其引用。
:::

## 状态快照

`getCameraState()` 返回 `position`、`rotation`（弧度）、`quaternion`、`up`、`lookAt`、`distance`、`fov`、`near`、`far` 和 `aspect`。`getSceneState()` 返回 `ambientLight`（`color`、`intensity`）和 `directionalLight`（`color`、`intensity`、`position`、`target`）。向量为 `[x, y, z]` 数组，因此可以直接传给 `JSON.stringify`。返回值是副本，修改它们不会移动相机或灯光。如需跟踪变化，请在 `camera:change` 和 `light:*` 事件中调用。

## 已弃用

| 方法                | 替代方法        |
| ------------------- | --------------- |
| `resetCameraPose()` | `resetCamera()` |
