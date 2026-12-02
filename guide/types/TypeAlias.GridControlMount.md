[RevoGrid Documentation v4.32.2](README.md) / GridControlMount

# Type Alias: GridControlMount()

```ts
type GridControlMount: (host: HTMLElement, grid: HTMLRevoGridElement, signal: AbortSignal) => void | () => void | {
  destroy: void;
 } | Promise<void | () => void | {
  destroy: void;
}>;
```

Mount an application-owned control for a scoped grid.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `host` | `HTMLElement` |
| `grid` | `HTMLRevoGridElement` |
| `signal` | `AbortSignal` |

## Returns

`void` \| () => `void` \| \{
  `destroy`: `void`;
 \} \| `Promise`\<`void` \| () => `void` \| \{
  `destroy`: `void`;
 \}\>

## Defined in

[src/utils/grid-controls-scope.ts:180](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/utils/grid-controls-scope.ts#L180)
