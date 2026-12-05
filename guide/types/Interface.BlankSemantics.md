[RevoGrid Documentation v4.32.5](README.md) / BlankSemantics

# Interface: BlankSemantics

Configures which source values are treated as blank by blank operators.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `emptyArray?` | `boolean` | - | [src/plugins/filter/filter.types.ts:79](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L79) |
| `emptyString?` | `boolean` | - | [src/plugins/filter/filter.types.ts:77](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L77) |
| `isBlank?` | (`value`: `any`, `context`: [`FilterEvaluationContext`](Interface.FilterEvaluationContext.md)\<[`DataType`](TypeAlias.DataType.md), [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>\>, `fallbackResult`: `boolean`) => `boolean` | Final application override, evaluated after the configured fallback. | [src/plugins/filter/filter.types.ts:82](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L82) |
| `missingProperty?` | `boolean` | - | [src/plugins/filter/filter.types.ts:80](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L80) |
| `null?` | `boolean` | - | [src/plugins/filter/filter.types.ts:75](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L75) |
| `undefined?` | `boolean` | - | [src/plugins/filter/filter.types.ts:76](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L76) |
| `whitespaceOnlyString?` | `boolean` | - | [src/plugins/filter/filter.types.ts:78](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L78) |
