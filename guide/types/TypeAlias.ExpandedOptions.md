[RevoGrid Documentation v4.34.0](README.md) / ExpandedOptions

# Type Alias: ExpandedOptions

```ts
type ExpandedOptions: {
  emptyGroupValue: any;
  expandedAll: boolean;
  groupCellTemplate: GroupCellTemplateFunc;
  groupLabelTemplate: GroupLabelTemplateFunc;
  prevExpanded: Record<string, boolean>;
  getGroupValue: any;
};
```

## Type declaration

| Name | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `emptyGroupValue`? | `any` | Replacement group value for `null` and `undefined` keys. Used by the default group value resolver. **Default** `''` | [src/plugins/groupingRow/grouping.row.types.ts:163](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.types.ts#L163) |
| `expandedAll`? | `boolean` | Is expanded by default | [src/plugins/groupingRow/grouping.row.types.ts:152](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.types.ts#L152) |
| `groupCellTemplate`? | [`GroupCellTemplateFunc`](TypeAlias.GroupCellTemplateFunc.md) | Custom template for virtualized cells in synthetic group rows. | [src/plugins/groupingRow/grouping.row.types.ts:171](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.types.ts#L171) |
| `groupLabelTemplate`? | [`GroupLabelTemplateFunc`](TypeAlias.GroupLabelTemplateFunc.md) | Custom group label template | [src/plugins/groupingRow/grouping.row.types.ts:167](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.types.ts#L167) |
| `prevExpanded`? | `Record`\<`string`, `boolean`\> | Currently expanded items. to set expanded: '{ 'a': true, 'a,b': true, 'a,b,c': true }' | [src/plugins/groupingRow/grouping.row.types.ts:147](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.types.ts#L147) |
| `getGroupValue()`? | `any` | Custom group label value parser | [src/plugins/groupingRow/grouping.row.types.ts:157](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.types.ts#L157) |

## Defined in

[src/plugins/groupingRow/grouping.row.types.ts:143](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.types.ts#L143)
