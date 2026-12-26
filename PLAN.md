# Vue VRM

未実装の計画と、実装時に守る設計方針だけを記載する。実装済みの仕様は `src/` と `src-docs/` を参照。

## 1. 設計方針

- **VRM バージョン**: VRM 1.0（`VRMC_vrm`）のみを対象とする。0.x は対象外。
- **ArrayBuffer 渡し**: ライセンス問題・VRoid Hub からの取得ユースケースを考慮し、VRM / VRMA ファイルは ArrayBuffer で受け渡す。背景画像は URL で受け渡す（ライセンス制約が緩いため）。
- **型定義**: 公開 API には Three.js / `@pixiv/three-vrm` の型をそのまま使用し、独自ラップしない。
- **three のバージョン**: `>=0.187.0`（r187 以上）とする。three-vrm-core の `peerDependencies.three` より狭いのは、r187 以降の API（`Timer` など）を使っているため。

## 2. 未実装の項目

- **`maxHeight` prop**: キャンバスの最大高さ（px）。現在の高さは幅と `aspectRatio` から決まる。
- **複数 `ShaderPass` の配列対応**（将来構想）: `shaderPasses: ShaderPass[]`。現在は `shaderPass` の 1 つのみ。

## 3. 次回の実装計画: リムライト (Rim Light)

ステータス: 未着手

既存の `ambientLight` / `directionalLight` と同じ操作感で、MToon のリムライトを調整できるようにする。Three.js のライトを追加するのではなく、読み込んだモデルの `MToonMaterial` のリム関連プロパティを上書きする。

### A. 公開 API

```ts
/** src/types/VrmCanvasOptions.ts。省略したフィールドはモデルの値のまま。 */
export type RimLightOptions = LightOptions & {
  /** シーンのライトの影響度（0〜1）。0 で常に一定の明るさ、1 でライトの色と強度に従う。 */
  lightingMix?: number;
  /** リムの鋭さ（0 以上）。大きいほど輪郭だけに細く出る。 */
  fresnelPower?: number;
  /** リムの広がり（0〜1）。大きいほど内側まで光る。 */
  lift?: number;
};
```

| 種別   | 名前                       | 内容                                                                     |
| ------ | -------------------------- | ------------------------------------------------------------------------ |
| Prop   | `rimLight`                 | `RimLightOptions`。デフォルトは `undefined`（モデルの値を変更しない）    |
| Event  | `light:rim-change`         | `RimLightOptions \| undefined`。`rimLight` が変わった時（解除時も含む）  |
| Expose | `getSceneState().rimLight` | 適用中の設定のコピー（`color` は `#rrggbb`）。未指定時はフィールドなし   |
| 型     | `RimLightOptions`          | `src/index.ts` と `src/wc.ts` から export。状態の型は `VrmRimLightState` |

他のライトと違い、デフォルト値は持たせない。リムの値はモデルの作者がマテリアルごとに設定しており、デフォルト値を適用すると既存利用者の見た目が変わるため。

### B. MToonMaterial との対応

| `rimLight`           | `MToonMaterial`                   | 適用方法                                                |
| -------------------- | --------------------------------- | ------------------------------------------------------- |
| `color`, `intensity` | `parametricRimColorFactor`        | `.set(color).multiplyScalar(intensity)`。強度は色に乗算 |
| `lightingMix`        | `rimLightingMixFactor`            | そのまま代入                                            |
| `fresnelPower`       | `parametricRimFresnelPowerFactor` | そのまま代入                                            |
| `lift`               | `parametricRimLiftFactor`         | そのまま代入                                            |

- `rimMultiplyTexture`（リムのマスク）と `matcapTexture` / `matcapFactor` は変更しない。
- いずれも uniform なので `needsUpdate`（シェーダーの再コンパイル）は不要。

### C. 実装方針

- `src/composables/useVrmRimLight.ts` を新設する。対象がシーンではなくモデルのマテリアルなので、`useVrmScene` には入れず `useVrmCanvas` で組み合わせる。
- 対象は `vrm.materials` のうち `isMToonMaterial` が真のもの。アウトライン用マテリアルも含まれる。MToon 以外のマテリアルは対象外。
- **モデル読み込み時**: 最初の描画より前に、マテリアルごとの元の値（4 プロパティ）を保存する。
- **変更時**: `rimLight` を deep watch し、`light:rim-change` を emit する。`undefined` に戻した時や一部のフィールドを省いた時は、保存した値に戻す。
- **毎フレーム**: `rimLight` の指定中は、`modelApi.update()` の後、描画の前に適用する。`rimColor` をバインドした表情があるモデルでは、`vrm.update()` が毎フレーム `parametricRimColorFactor` を初期値に戻すため、変更時に 1 回代入するだけでは消えてしまう。
- **モデル破棄時**: 保存した値を破棄する。モデルを差し替えた場合は、新しいモデルにも現在の `rimLight` を適用する。

### D. 仕様上の注意

- `position` は持たせない。MToon のリムは視線と法線の角度だけで決まり、平行光源の位置を変えても出る方向は変わらない。逆光のように片側だけを光らせる表現は対象外。
- 対応範囲は MToon の標準プロパティで実現できるものに限る。シェーダーの拡張が必要な表現はホスト側（ライブラリの利用者）の責務とし、ライブラリでは `getVrm()`、`shaderPass`、`render` などの既存の手段を提供するにとどめる。
- `lightingMix` は matcap の明るさにも影響する（シェーダー内で両者に同じ係数が掛かる）。
- `lightingMix: 1` では、環境光と平行光源を両方消すとリムも消える。
- `rimLight` の指定中は、表情によるリム色の変化（`rimColor`）は無効になる。
- アウトラインの `outlineLightingMixFactor` が 0 より大きいモデルでは、リムがアウトラインの色にも影響する。元の MToon の挙動に合わせるが、実装時に見た目を確認する。

### E. 作業手順

PR は 2 つに分ける。

1. **ライブラリ**
   - [ ] 型、prop、event、`getSceneState()` を追加
   - [ ] `useVrmRimLight` を実装し、`useVrmCanvas` に組み込む
   - [ ] `src/__tests__/useVrmRimLight.spec.ts` を追加
2. **デモとドキュメント**
   - [ ] `LightPanel.vue` に「Rim light」を追加。上書きの有効・無効トグル（初期値はオフ）、Color、Intensity（0〜5）、Lighting mix（0〜1）、Fresnel power（0〜20）、Lift（0〜1）。有効にした時の初期値は `{ color: '#ffffff', intensity: 0.5, lightingMix: 1, fresnelPower: 5, lift: 0 }`
   - [ ] `Reset lights` でトグルもオフに戻し、Light state に適用中の値を表示
   - [ ] `src-docs/` の `guide/camera-and-lighting.md`、`api/props.md`、`api/events.md`、`api/instance.md` を en / ja / zh で更新（`TRANSLATION.md` に従う）

### F. テストと完了条件

- `rimLight` が未指定なら、マテリアルの値が一切変わらない。
- `intensity` が色に乗算され、省略したフィールドはマテリアルごとの元の値を保つ。
- `undefined` に戻すと、すべてのマテリアルが元の値に戻る。
- モデルを差し替えても、新しいモデルに適用される。
- `rimColor` をバインドした表情があっても、指定した色が保たれる。
- MToon 以外のマテリアルが混在していてもエラーにならない。
- `getSceneState()` の戻り値が JSON の往復で変わらない。
- `pnpm run test`、`pnpm run lint`、`pnpm run build`、`pnpm run build:demo`、`pnpm run build:docs` が通り、デモの `AvatarSample_A.vrm` で見た目を確認できる。
