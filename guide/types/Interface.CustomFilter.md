[RevoGrid Documentation v4.32.5](README.md) / CustomFilter

# Interface: CustomFilter\<T1, T2\>

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T1` | [`LogicFunctionParam`](TypeAlias.LogicFunctionParam.md) |
| `T2` | [`LogicFunctionExtraParam`](TypeAlias.LogicFunctionExtraParam.md) |

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `columnFilterType` | `string` | Property defined in column { filter: string/number/abstract/enum...etc } | [src/plugins/filter/filter.types.ts:104](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L104) |
| `func` | [`LogicFunction`](Interface.LogicFunction.md)\<`T1`, `T2`\> | Function to apply the filter | [src/plugins/filter/filter.types.ts:112](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L112) |
| `name` | `string` | Filter name | [src/plugins/filter/filter.types.ts:108](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/plugins/filter/filter.types.ts#L108) |
