[RevoGrid Documentation v4.34.0](README.md) / ViewPortScrollEvent

# Type Alias: ViewPortScrollEvent\<D\>

```ts
type ViewPortScrollEvent<D>: {
  coordinate: number;
  delta: number;
  dimension: D;
  outside: boolean;
};
```

`ViewPortScrollEvent` is an object that contains information about a scroll
event in the viewport.

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `D` | [`DimensionType`](TypeAlias.DimensionType.md) |

## Type declaration

| Name | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `coordinate` | `number` | The coordinate of the scroll event. | [src/types/interfaces.ts:543](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L543) |
| `delta`? | `number` | The change in coordinate between scroll events. | [src/types/interfaces.ts:547](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L547) |
| `dimension` | `D` | The dimension of the viewport being scrolled. | [src/types/interfaces.ts:539](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L539) |
| `outside`? | `boolean` | Indicates whether the scroll event occurred outside the viewport. | [src/types/interfaces.ts:551](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L551) |

## Defined in

[src/types/interfaces.ts:535](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L535)
