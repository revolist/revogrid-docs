[RevoGrid Documentation v4.34.0](README.md) / CellProps

# Type Alias: CellProps

```ts
type CellProps: JSXBase.HTMLAttributes<HTMLDivElement> & {
[attr: string]: 
  | string
  | number
  | object
  | boolean
  | undefined;   className: JSXBase.HTMLAttributes<HTMLDivElement>["class"];
};
```

Additional properties applied to the cell.
Contains properties for custom cell rendering.

## Type declaration

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `className`? | `JSXBase.HTMLAttributes`\<`HTMLDivElement`\>\[`"class"`\] | [src/types/interfaces.ts:305](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L305) |

## Defined in

[src/types/interfaces.ts:304](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/interfaces.ts#L304)
