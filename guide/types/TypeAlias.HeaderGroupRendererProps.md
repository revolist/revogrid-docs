[RevoGrid Documentation v4.34.0](README.md) / HeaderGroupRendererProps

# Type Alias: HeaderGroupRendererProps

```ts
type HeaderGroupRendererProps: {
  additionalData: any;
  canResize: boolean;
  end: number;
  group: Group;
  level: number;
  providers: ProvidersColumns;
  renderOffset: number;
  start: number;
  onResize: void;
} & Partial<Pick<ResizeProps, "active">>;
```

## Type declaration

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `additionalData` | `any` | [src/components/header/header-group-renderer.tsx:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L14) |
| `canResize`? | `boolean` | [src/components/header/header-group-renderer.tsx:15](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L15) |
| `end` | `number` | [src/components/header/header-group-renderer.tsx:11](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L11) |
| `group` | [`Group`](Interface.Group.md) | [src/components/header/header-group-renderer.tsx:12](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L12) |
| `level` | `number` | [src/components/header/header-group-renderer.tsx:9](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L9) |
| `providers` | [`ProvidersColumns`](Interface.ProvidersColumns.md) | [src/components/header/header-group-renderer.tsx:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L13) |
| `renderOffset`? | `number` | [src/components/header/header-group-renderer.tsx:16](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L16) |
| `start` | `number` | [src/components/header/header-group-renderer.tsx:10](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L10) |
| `onResize()`? | `void` | [src/components/header/header-group-renderer.tsx:17](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L17) |

## Defined in

[src/components/header/header-group-renderer.tsx:8](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/header/header-group-renderer.tsx#L8)
