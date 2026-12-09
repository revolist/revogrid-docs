[RevoGrid Documentation v4.33.0](README.md) / ColumnGroup

# Interface: ColumnGroup

Configuration for header inner template properties

## Extends

- [`Group`](Interface.Group.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `children` | ([`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\> \| [`ColumnGrouping`](Interface.ColumnGrouping.md)\<`any`\>)[] | - | [`Group`](Interface.Group.md).`children` | [src/store/dataSource/data.store.ts:26](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/store/dataSource/data.store.ts#L26) |
| `columnProperties?` | [`ColPropertiesFunc`](TypeAlias.ColPropertiesFunc.md) | Header Cell properties Custom function/component to render header properties | [`Group`](Interface.Group.md).`columnProperties` | [src/types/interfaces.ts:136](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L136) |
| `columnTemplate?` | [`ColumnTemplateFunc`](TypeAlias.ColumnTemplateFunc.md) | Header inner template Function/component to render custom header content | [`Group`](Interface.Group.md).`columnTemplate` | [src/types/interfaces.ts:131](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/interfaces.ts#L131) |
| `indexes` | `number`[] | - | [`Group`](Interface.Group.md).`indexes` | [src/store/dataSource/data.store.ts:28](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/store/dataSource/data.store.ts#L28) |
| `level` | `number` | - | - | [src/utils/column.utils.ts:18](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/utils/column.utils.ts#L18) |
| `name` | `string` | - | [`Group`](Interface.Group.md).`name` | [src/store/dataSource/data.store.ts:25](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/store/dataSource/data.store.ts#L25) |
