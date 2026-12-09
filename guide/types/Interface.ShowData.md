[RevoGrid Documentation v4.33.0](README.md) / ShowData

# Interface: ShowData

## Extends

- [`FilterItem`](Interface.FilterItem.md).`Omit`\<[`ColumnRegular`](Interface.ColumnRegular.md), `"filter"`\>

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `anchorY?` | `number` | Top viewport coordinate of the element the filter panel is anchored to. | - | [src/plugins/filter/filter.types.ts:284](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L284) |
| `autoCorrect?` | `boolean` | Auto correct position if it is out of document bounds | - | [src/plugins/filter/filter.types.ts:288](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L288) |
| `extraBottomContent?` | (`data`: [`ShowData`](Interface.ShowData.md)) => `any` | - | - | [src/plugins/filter/filter.types.ts:296](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L296) |
| `extraContent?` | (`data`: [`ShowData`](Interface.ShowData.md)) => `any` | - | - | [src/plugins/filter/filter.types.ts:294](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L294) |
| `filterItems?` | [`MultiFilterItem`](Interface.MultiFilterItem.md) | - | - | [src/plugins/filter/filter.types.ts:290](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L290) |
| `filterTypes?` | `Record`\<`string`, `string`[]\> | - | - | [src/plugins/filter/filter.types.ts:289](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L289) |
| `hideDefaultFilters?` | `boolean` | - | - | [src/plugins/filter/filter.types.ts:292](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L292) |
| `prop?` | [`ColumnProp`](TypeAlias.ColumnProp.md) | - | [`FilterItem`](Interface.FilterItem.md).`prop` | [src/plugins/filter/filter.types.ts:191](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L191) |
| `type?` | \| `"none"` \| `"empty"` \| `"notEmpty"` \| `"eq"` \| `"notEq"` \| `"begins"` \| `"contains"` \| `"notContains"` \| `"eqN"` \| `"neqN"` \| `"gt"` \| `"gte"` \| `"lt"` \| `"lte"` | - | [`FilterItem`](Interface.FilterItem.md).`type` | [src/plugins/filter/filter.types.ts:193](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L193) |
| `value?` | `any` | - | [`FilterItem`](Interface.FilterItem.md).`value` | [src/plugins/filter/filter.types.ts:195](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L195) |
| `x` | `number` | - | - | [src/plugins/filter/filter.types.ts:279](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L279) |
| `y` | `number` | - | - | [src/plugins/filter/filter.types.ts:280](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/filter/filter.types.ts#L280) |
