[RevoGrid Documentation v4.33.0](README.md) / [JSX](Namespace.JSX.md) / RevogrRowHeaders

# Interface: RevogrRowHeaders

Row headers component
Visible on the left side of the table

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `accessible?` | `boolean` | Enable accessible row header semantics. **Default** `false` | [src/components.d.ts:2454](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2454) |
| `additionalData?` | `any` | Additional data to pass to renderer | [src/components.d.ts:2458](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2458) |
| `dataPorts?` | [`ViewportData`](TypeAlias.ViewportData.md)[] | Viewport data | [src/components.d.ts:2462](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2462) |
| `headerProp?` | `Record`\<`string`, `any`\> | Header props | [src/components.d.ts:2466](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2466) |
| `height?` | `number` | Header height to setup row headers | [src/components.d.ts:2470](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2470) |
| `jobsBeforeRender?` | `Promise`\<`any`\>[] | Prevent rendering until job is done. Can be used for initial rendering performance improvement. When several plugins require initial rendering this will prevent double initial rendering. **Default** `[]` | [src/components.d.ts:2475](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2475) |
| `onRef?` | (`event`: [`RevogrRowHeadersCustomEvent`](Interface.RevogrRowHeadersCustomEvent.md)\<[`ElementScroll`](Interface.ElementScroll.md)\>) => `void` | Register element to scroll | [src/components.d.ts:2479](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2479) |
| `onScrollview?` | (`event`: [`RevogrRowHeadersCustomEvent`](Interface.RevogrRowHeadersCustomEvent.md)\<[`ViewPortScrollEvent`](TypeAlias.ViewPortScrollEvent.md)\>) => `void` | Scroll viewport | [src/components.d.ts:2483](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2483) |
| `resize?` | `boolean` | Enable resize | [src/components.d.ts:2487](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2487) |
| `rowClass?` | `string` | Row class | [src/components.d.ts:2491](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2491) |
| `rowHeaderColumn?` | [`RowHeaders`](Interface.RowHeaders.md) | Row header column | [src/components.d.ts:2495](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2495) |
| `treegridOwnership?` | [`TreegridOwnership`](README.md#treegridownership) | Accessibility ownership of the row-header data panes. | [src/components.d.ts:2499](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/components.d.ts#L2499) |
