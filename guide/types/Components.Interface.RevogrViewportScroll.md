[RevoGrid Documentation v4.32.5](README.md) / [Components](Namespace.Components.md) / RevogrViewportScroll

# Interface: RevogrViewportScroll

Viewport scroll component for RevoGrid

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `accessible` | `boolean` | Enable keyboard access to overflowing vertical viewports. **Default** `false` | [src/components.d.ts:839](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L839) |
| `applyScroll` | (`type`: [`DimensionType`](TypeAlias.DimensionType.md), `e`: `UIEvent`) => `Promise`\<`void`\> | Extra layer for scroll event monitoring, where MouseWheel event is not passing We need to trigger scroll event in case there is no mousewheel event | [src/components.d.ts:843](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L843) |
| `changeScroll` | (`e`: [`ViewPortScrollEvent`](TypeAlias.ViewPortScrollEvent.md), `silent`?: `boolean`) => `Promise`\<`undefined` \| [`ViewPortScrollEvent`](TypeAlias.ViewPortScrollEvent.md)\> | update on delta in case we don't know existing position or external change | [src/components.d.ts:848](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L848) |
| `colType` | [`DimensionCols`](TypeAlias.DimensionCols.md) \| `"rowHeaders"` | - | [src/components.d.ts:849](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L849) |
| `contentHeight` | `number` | Height of inner content **Default** `0` | [src/components.d.ts:854](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L854) |
| `contentWidth` | `number` | Width of inner content **Default** `0` | [src/components.d.ts:859](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L859) |
| `noHorizontalScrollTransfer` | `boolean` | **Default** `false` | [src/components.d.ts:863](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L863) |
| `rowHeader` | `boolean` | Enable row header | [src/components.d.ts:867](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L867) |
| `setScroll` | (`e`: [`ViewPortScrollEvent`](TypeAlias.ViewPortScrollEvent.md)) => `Promise`\<`void`\> | - | [src/components.d.ts:868](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L868) |
