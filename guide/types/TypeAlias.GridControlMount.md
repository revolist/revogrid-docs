[RevoGrid Documentation v4.33.0](README.md) / GridControlMount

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

[src/utils/grid-controls-scope.ts:180](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/utils/grid-controls-scope.ts#L180)
