[RevoGrid Documentation v4.32.1](README.md) / GridControlMount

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

[src/utils/grid-controls-scope.ts:185](https://github.com/revolist/revogrid/blob/f41314793ef5e0ecb05c1a761e5898309c282610/src/utils/grid-controls-scope.ts#L185)
