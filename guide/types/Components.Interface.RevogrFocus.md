[RevoGrid Documentation v4.32.2](README.md) / [Components](Namespace.Components.md) / RevogrFocus

# Interface: RevogrFocus

Focus component. Shows focus layer around the cell that is currently in focus.

## Example

```ts
focus-rgCol-rgRow
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `colData` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<[`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>, [`DimensionCols`](TypeAlias.DimensionCols.md)\>\> | Column source | [src/components.d.ts:557](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L557) |
| `colType` | [`DimensionCols`](TypeAlias.DimensionCols.md) | Column type | [src/components.d.ts:561](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L561) |
| `dataStore` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<[`DataType`](TypeAlias.DataType.md), [`DimensionRows`](TypeAlias.DimensionRows.md)\>\> | Data rows source | [src/components.d.ts:565](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L565) |
| `dimensionCol` | [`Observable`](TypeAlias.Observable.md)\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md)\> | Dimension settings X | [src/components.d.ts:569](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L569) |
| `dimensionRow` | [`Observable`](TypeAlias.Observable.md)\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md)\> | Dimension settings Y | [src/components.d.ts:573](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L573) |
| `focusTemplate` | `null` \| [`FocusTemplateFunc`](TypeAlias.FocusTemplateFunc.md) | Focus template custom function. Can be used to render custom focus layer. **Default** `null` | [src/components.d.ts:578](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L578) |
| `rowType` | [`DimensionRows`](TypeAlias.DimensionRows.md) | Row type | [src/components.d.ts:582](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L582) |
| `selectionStore` | [`Observable`](TypeAlias.Observable.md)\<[`SelectionStoreState`](TypeAlias.SelectionStoreState.md)\> | Selection, range, focus for selection | [src/components.d.ts:586](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L586) |
