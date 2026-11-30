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

[src/utils/grid-controls-scope.ts:185](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/utils/grid-controls-scope.ts#L185)
