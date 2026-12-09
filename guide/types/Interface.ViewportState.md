[RevoGrid Documentation v4.33.0](README.md) / ViewportState

# Interface: ViewportState

`ViewportState` is an object that represents the state of a viewport.

## Extends

- [`ViewportStateItems`](TypeAlias.ViewportStateItems.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `clientSize` | `number` | The client size of the viewport. Usually it's same as virtual size. Until virtualization is not disabled. | - | [src/types/interfaces.ts:617](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L617) |
| `end` | `number` | The end of the range. | `ViewportStateItems.end` | [src/types/interfaces.ts:585](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L585) |
| `items` | [`VirtualPositionItem`](Interface.VirtualPositionItem.md)[] | The items in the viewport. | `ViewportStateItems.items` | [src/types/interfaces.ts:596](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L596) |
| `realCount` | `number` | The number of real items in the viewport. | - | [src/types/interfaces.ts:606](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L606) |
| `renderOffset?` | `number` | Difference between logical coordinate and browser-safe rendered coordinate. Internal scroll virtualization offset used when content exceeds browser native scroll size limits. | - | [src/types/interfaces.ts:624](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L624) |
| `start` | `number` | The start of the range. | `ViewportStateItems.start` | [src/types/interfaces.ts:581](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L581) |
| `virtualSize` | `number` | The virtual size of the viewport. | - | [src/types/interfaces.ts:610](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L610) |
