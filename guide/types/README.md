# RevoGrid Documentation v4.34.0

## AutoAddRowsPlugin

Automatically adds new rows when pasted data is larger than current rows
 newRows - is triggered when new rows are added. Data of new rows can be filled with default values. If the event is prevented, no rows will be added

### Extends

- [`BasePlugin`](README.md#baseplugin)

### Constructors

#### new AutoAddRowsPlugin()

```ts
new AutoAddRowsPlugin(revogrid: HTMLRevoGridElement, providers: PluginProviders): AutoAddRowsPlugin
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `revogrid` | `HTMLRevoGridElement` |
| `providers` | [`PluginProviders`](TypeAlias.PluginProviders.md) |

##### Returns

[`AutoAddRowsPlugin`](README.md#autoaddrowsplugin)

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`constructor`](README.md#constructors-1)

##### Defined in

[src/plugins/add-rows-on-paste.plugin.ts:9](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/add-rows-on-paste.plugin.ts#L9)

### Properties

| Property | Modifier | Type | Default value | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| `h` | `readonly` | *typeof* [`h`](README.md#h) | `h` | [`BasePlugin`](README.md#baseplugin).`h` | [src/plugins/base.plugin.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L13) |
| `providers` | `public` | [`PluginProviders`](TypeAlias.PluginProviders.md) | `undefined` | [`BasePlugin`](README.md#baseplugin).`providers` | [src/plugins/base.plugin.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L26) |
| `revogrid` | `public` | `HTMLRevoGridElement` | `undefined` | [`BasePlugin`](README.md#baseplugin).`revogrid` | [src/plugins/base.plugin.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L25) |
| `subscriptions` | `readonly` | `Record`\<`string`, (...`args`: `any`[]) => `void`\> | `{}` | [`BasePlugin`](README.md#baseplugin).`subscriptions` | [src/plugins/base.plugin.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L14) |

### Methods

#### addEventListener()

```ts
addEventListener<K>(eventName: K, callback: (this: BasePlugin, e: CustomEvent<HTMLRevoGridElementEventMap[K]>) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `K` *extends* keyof `HTMLRevoGridElementEventMap` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `K` | event name to subscribe to in revo-grid component (e.g. 'beforeheaderclick') |
| `callback` | (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void` | callback function for event |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`addEventListener`](README.md#addeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L33)

***

#### clearSubscriptions()

```ts
clearSubscriptions(): void
```

Clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`clearSubscriptions`](README.md#clearsubscriptions-1)

##### Defined in

[src/plugins/base.plugin.ts:105](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L105)

***

#### destroy()

```ts
destroy(): void
```

Destroy plugin and clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`destroy`](README.md#destroy-1)

##### Defined in

[src/plugins/base.plugin.ts:114](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L114)

***

#### emit()

```ts
emit<T>(eventName: string, detail?: T): CustomEvent<T>
```

Emit event from revo-grid component
Event can be cancelled by calling event.preventDefault() in callback

##### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `eventName` | `string` |
| `detail`? | `T` |

##### Returns

`CustomEvent`\<`T`\>

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`emit`](README.md#emit-1)

##### Defined in

[src/plugins/base.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L96)

***

#### handleBeforePasteApply()

```ts
handleBeforePasteApply(event: CustomEvent<{
  event: ClipboardEvent;
  parsed: string[][];
  raw: string;
 }>): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `event` | `CustomEvent`\<\{ `event`: `ClipboardEvent`; `parsed`: `string`[][]; `raw`: `string`; \}\> |

##### Returns

`void`

##### Defined in

[src/plugins/add-rows-on-paste.plugin.ts:16](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/add-rows-on-paste.plugin.ts#L16)

***

#### removeEventListener()

```ts
removeEventListener(eventName: string): void
```

Remove event listener

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `string` |  |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`removeEventListener`](README.md#removeeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L78)

***

#### watch()

```ts
watch<T>(
   prop: string, 
   callback: (arg: T) => boolean | void, 
   immediate: Partial<WatchConfig>): void
```

Subscribe to property change in revo-grid component
You can return false in callback to prevent default value set

Several plugins can watch the same property: every callback runs, in
registration order, and the value is not set if any of them returns false.
Watchers are removed when the plugin is destroyed.

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `unknown` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `prop` | `string` | property name |
| `callback` | (`arg`: `T`) => `boolean` \| `void` | callback function |
| `immediate` | `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\> | trigger callback immediately with current value |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`watch`](README.md#watch-1)

##### Defined in

[src/plugins/base.plugin.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L60)

***

## AutoSizeColumnPlugin

Base layer for plugins
Provide minimal starting core for plugins to work
Extend this class to create plugin

### Extends

- [`BasePlugin`](README.md#baseplugin)

### Constructors

#### new AutoSizeColumnPlugin()

```ts
new AutoSizeColumnPlugin(
   revogrid: HTMLRevoGridElement, 
   providers: PluginProviders, 
   config?: AutoSizeColumnConfig): AutoSizeColumnPlugin
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `revogrid` | `HTMLRevoGridElement` |
| `providers` | [`PluginProviders`](TypeAlias.PluginProviders.md) |
| `config`? | [`AutoSizeColumnConfig`](TypeAlias.AutoSizeColumnConfig.md) |

##### Returns

[`AutoSizeColumnPlugin`](README.md#autosizecolumnplugin)

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`constructor`](README.md#constructors-1)

##### Defined in

[src/plugins/column.auto-size.plugin.ts:76](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L76)

### Properties

| Property | Modifier | Type | Default value | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| `autoSizeColumns` | `public` | `null` \| `Partial`\<`AutoSizeColumns`\> | `null` | - | - | [src/plugins/column.auto-size.plugin.ts:65](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L65) |
| `config?` | `public` | [`AutoSizeColumnConfig`](TypeAlias.AutoSizeColumnConfig.md) | `undefined` | - | - | [src/plugins/column.auto-size.plugin.ts:79](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L79) |
| `dataReject` | `public` | `null` \| `Reject` | `null` | - | - | [src/plugins/column.auto-size.plugin.ts:74](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L74) |
| `dataResolve` | `public` | `null` \| `Resolve` | `null` | for edge case when no columns defined before data | - | [src/plugins/column.auto-size.plugin.ts:73](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L73) |
| `h` | `readonly` | *typeof* [`h`](README.md#h) | `h` | - | [`BasePlugin`](README.md#baseplugin).`h` | [src/plugins/base.plugin.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L13) |
| `letterBlockSize` | `readonly` | `number` | `undefined` | - | - | [src/plugins/column.auto-size.plugin.ts:67](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L67) |
| `precsizeCalculationArea` | `readonly` | `HTMLElement` | `undefined` | for config option when preciseSize enabled | - | [src/plugins/column.auto-size.plugin.ts:70](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L70) |
| `providers` | `public` | [`PluginProviders`](TypeAlias.PluginProviders.md) | `undefined` | - | [`BasePlugin`](README.md#baseplugin).`providers` | [src/plugins/column.auto-size.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L78) |
| `revogrid` | `public` | `HTMLRevoGridElement` | `undefined` | - | [`BasePlugin`](README.md#baseplugin).`revogrid` | [src/plugins/base.plugin.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L25) |
| `subscriptions` | `readonly` | `Record`\<`string`, (...`args`: `any`[]) => `void`\> | `{}` | - | [`BasePlugin`](README.md#baseplugin).`subscriptions` | [src/plugins/base.plugin.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L14) |

### Methods

#### addEventListener()

```ts
addEventListener<K>(eventName: K, callback: (this: BasePlugin, e: CustomEvent<HTMLRevoGridElementEventMap[K]>) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `K` *extends* keyof `HTMLRevoGridElementEventMap` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `K` | event name to subscribe to in revo-grid component (e.g. 'beforeheaderclick') |
| `callback` | (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void` | callback function for event |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`addEventListener`](README.md#addeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L33)

***

#### afteredit()

```ts
afteredit(e: EditEvent): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `e` | `EditEvent` |

##### Returns

`void`

##### Defined in

[src/plugins/column.auto-size.plugin.ts:195](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L195)

***

#### afterEditAll()

```ts
afterEditAll(e: EditEvent): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `e` | `EditEvent` |

##### Returns

`void`

##### Defined in

[src/plugins/column.auto-size.plugin.ts:227](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L227)

***

#### clearPromise()

```ts
clearPromise(): void
```

##### Returns

`void`

##### Defined in

[src/plugins/column.auto-size.plugin.ts:298](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L298)

***

#### clearSubscriptions()

```ts
clearSubscriptions(): void
```

Clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`clearSubscriptions`](README.md#clearsubscriptions-1)

##### Defined in

[src/plugins/base.plugin.ts:105](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L105)

***

#### columnSet()

```ts
columnSet(columns: Record<DimensionCols, ColumnRegular<ColumnProp, DataType<any, ColumnProp>>[]>): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `columns` | `Record`\<[`DimensionCols`](TypeAlias.DimensionCols.md), [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>[]\> |

##### Returns

`void`

##### Defined in

[src/plugins/column.auto-size.plugin.ts:271](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L271)

***

#### destroy()

```ts
destroy(): void
```

Destroy plugin and clear all subscriptions

##### Returns

`void`

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`destroy`](README.md#destroy-1)

##### Defined in

[src/plugins/column.auto-size.plugin.ts:327](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L327)

***

#### emit()

```ts
emit<T>(eventName: string, detail?: T): CustomEvent<T>
```

Emit event from revo-grid component
Event can be cancelled by calling event.preventDefault() in callback

##### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `eventName` | `string` |
| `detail`? | `T` |

##### Returns

`CustomEvent`\<`T`\>

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`emit`](README.md#emit-1)

##### Defined in

[src/plugins/base.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L96)

***

#### getColumnSize()

```ts
getColumnSize(index: number, type: DimensionCols): number
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `index` | `number` |
| `type` | [`DimensionCols`](TypeAlias.DimensionCols.md) |

##### Returns

`number`

##### Defined in

[src/plugins/column.auto-size.plugin.ts:249](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L249)

***

#### getLength()

```ts
getLength(len?: any): number
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `len`? | `any` |

##### Returns

`number`

##### Defined in

[src/plugins/column.auto-size.plugin.ts:176](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L176)

***

#### initiatePresizeElement()

```ts
initiatePresizeElement(): HTMLElement
```

##### Returns

`HTMLElement`

##### Defined in

[src/plugins/column.auto-size.plugin.ts:307](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L307)

***

#### isRangeEdit()

```ts
isRangeEdit(e: EditEvent): e is BeforeRangeSaveDataDetails
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `e` | `EditEvent` |

##### Returns

`e is BeforeRangeSaveDataDetails`

##### Defined in

[src/plugins/column.auto-size.plugin.ts:303](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L303)

***

#### removeEventListener()

```ts
removeEventListener(eventName: string): void
```

Remove event listener

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `string` |  |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`removeEventListener`](README.md#removeeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L78)

***

#### setSource()

```ts
setSource(source: DataType[]): Promise<void>
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `source` | [`DataType`](TypeAlias.DataType.md)[] |

##### Returns

`Promise`\<`void`\>

##### Defined in

[src/plugins/column.auto-size.plugin.ts:141](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.auto-size.plugin.ts#L141)

***

#### watch()

```ts
watch<T>(
   prop: string, 
   callback: (arg: T) => boolean | void, 
   immediate: Partial<WatchConfig>): void
```

Subscribe to property change in revo-grid component
You can return false in callback to prevent default value set

Several plugins can watch the same property: every callback runs, in
registration order, and the value is not set if any of them returns false.
Watchers are removed when the plugin is destroyed.

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `unknown` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `prop` | `string` | property name |
| `callback` | (`arg`: `T`) => `boolean` \| `void` | callback function |
| `immediate` | `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\> | trigger callback immediately with current value |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`watch`](README.md#watch-1)

##### Defined in

[src/plugins/base.plugin.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L60)

***

## BasePlugin

Base layer for plugins
Provide minimal starting core for plugins to work
Extend this class to create plugin

### Extended by

- [`AutoSizeColumnPlugin`](README.md#autosizecolumnplugin)
- [`StretchColumn`](README.md#stretchcolumn)
- [`ExportFilePlugin`](README.md#exportfileplugin)
- [`GroupingRowPlugin`](README.md#groupingrowplugin)
- [`ColumnMovePlugin`](README.md#columnmoveplugin)
- [`RowResizePlugin`](README.md#rowresizeplugin)
- [`SortingPlugin`](README.md#sortingplugin)
- [`AutoAddRowsPlugin`](README.md#autoaddrowsplugin)

### Implements

- [`PluginBaseComponent`](Interface.PluginBaseComponent.md)

### Constructors

#### new BasePlugin()

```ts
new BasePlugin(revogrid: HTMLRevoGridElement, providers: PluginProviders): BasePlugin
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `revogrid` | `HTMLRevoGridElement` |
| `providers` | [`PluginProviders`](TypeAlias.PluginProviders.md) |

##### Returns

[`BasePlugin`](README.md#baseplugin)

##### Defined in

[src/plugins/base.plugin.ts:24](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L24)

### Properties

| Property | Modifier | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `h` | `readonly` | *typeof* [`h`](README.md#h) | `h` | [src/plugins/base.plugin.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L13) |
| `providers` | `public` | [`PluginProviders`](TypeAlias.PluginProviders.md) | `undefined` | [src/plugins/base.plugin.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L26) |
| `revogrid` | `public` | `HTMLRevoGridElement` | `undefined` | [src/plugins/base.plugin.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L25) |
| `subscriptions` | `readonly` | `Record`\<`string`, (...`args`: `any`[]) => `void`\> | `{}` | [src/plugins/base.plugin.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L14) |

### Methods

#### addEventListener()

```ts
addEventListener<K>(eventName: K, callback: (this: BasePlugin, e: CustomEvent<HTMLRevoGridElementEventMap[K]>) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `K` *extends* keyof `HTMLRevoGridElementEventMap` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `K` | event name to subscribe to in revo-grid component (e.g. 'beforeheaderclick') |
| `callback` | (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void` | callback function for event |

##### Returns

`void`

##### Defined in

[src/plugins/base.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L33)

***

#### clearSubscriptions()

```ts
clearSubscriptions(): void
```

Clear all subscriptions

##### Returns

`void`

##### Defined in

[src/plugins/base.plugin.ts:105](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L105)

***

#### destroy()

```ts
destroy(): void
```

Destroy plugin and clear all subscriptions

##### Returns

`void`

##### Implementation of

[`PluginBaseComponent`](Interface.PluginBaseComponent.md).[`destroy`](Interface.PluginBaseComponent.md#destroy)

##### Defined in

[src/plugins/base.plugin.ts:114](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L114)

***

#### emit()

```ts
emit<T>(eventName: string, detail?: T): CustomEvent<T>
```

Emit event from revo-grid component
Event can be cancelled by calling event.preventDefault() in callback

##### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `eventName` | `string` |
| `detail`? | `T` |

##### Returns

`CustomEvent`\<`T`\>

##### Defined in

[src/plugins/base.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L96)

***

#### removeEventListener()

```ts
removeEventListener(eventName: string): void
```

Remove event listener

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `string` |  |

##### Returns

`void`

##### Defined in

[src/plugins/base.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L78)

***

#### watch()

```ts
watch<T>(
   prop: string, 
   callback: (arg: T) => boolean | void, 
   immediate: Partial<WatchConfig>): void
```

Subscribe to property change in revo-grid component
You can return false in callback to prevent default value set

Several plugins can watch the same property: every callback runs, in
registration order, and the value is not set if any of them returns false.
Watchers are removed when the plugin is destroyed.

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `unknown` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `prop` | `string` | property name |
| `callback` | (`arg`: `T`) => `boolean` \| `void` | callback function |
| `immediate` | `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\> | trigger callback immediately with current value |

##### Returns

`void`

##### Defined in

[src/plugins/base.plugin.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L60)

***

## ColumnMovePlugin

Base layer for plugins
Provide minimal starting core for plugins to work
Extend this class to create plugin

### Extends

- [`BasePlugin`](README.md#baseplugin)

### Constructors

#### new ColumnMovePlugin()

```ts
new ColumnMovePlugin(revogrid: HTMLRevoGridElement, providers: PluginProviders): ColumnMovePlugin
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `revogrid` | `HTMLRevoGridElement` |
| `providers` | [`PluginProviders`](TypeAlias.PluginProviders.md) |

##### Returns

[`ColumnMovePlugin`](README.md#columnmoveplugin)

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`constructor`](README.md#constructors-1)

##### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:99](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L99)

### Properties

| Property | Modifier | Type | Default value | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| `h` | `readonly` | *typeof* [`h`](README.md#h) | `h` | [`BasePlugin`](README.md#baseplugin).`h` | [src/plugins/base.plugin.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L13) |
| `localSubscriptions` | `readonly` | `LocalSubscriptions` | `{}` | - | [src/plugins/moveColumn/column.drag.plugin.ts:97](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L97) |
| `orderUi` | `readonly` | `ColumnOrderHandler` | `undefined` | - | [src/plugins/moveColumn/column.drag.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L96) |
| `providers` | `public` | [`PluginProviders`](TypeAlias.PluginProviders.md) | `undefined` | [`BasePlugin`](README.md#baseplugin).`providers` | [src/plugins/base.plugin.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L26) |
| `revogrid` | `public` | `HTMLRevoGridElement` | `undefined` | [`BasePlugin`](README.md#baseplugin).`revogrid` | [src/plugins/base.plugin.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L25) |
| `subscriptions` | `readonly` | `Record`\<`string`, (...`args`: `any`[]) => `void`\> | `{}` | [`BasePlugin`](README.md#baseplugin).`subscriptions` | [src/plugins/base.plugin.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L14) |

### Methods

#### addEventListener()

```ts
addEventListener<K>(eventName: K, callback: (this: BasePlugin, e: CustomEvent<HTMLRevoGridElementEventMap[K]>) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `K` *extends* keyof `HTMLRevoGridElementEventMap` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `K` | event name to subscribe to in revo-grid component (e.g. 'beforeheaderclick') |
| `callback` | (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void` | callback function for event |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`addEventListener`](README.md#addeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L33)

***

#### clearOrder()

```ts
clearOrder(): void
```

##### Returns

`void`

##### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:306](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L306)

***

#### clearSubscriptions()

```ts
clearSubscriptions(): void
```

Clearing subscription

##### Returns

`void`

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`clearSubscriptions`](README.md#clearsubscriptions-1)

##### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:316](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L316)

***

#### destroy()

```ts
destroy(): void
```

Destroy plugin and clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`destroy`](README.md#destroy-1)

##### Defined in

[src/plugins/base.plugin.ts:114](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L114)

***

#### doMove()

```ts
doMove(e: MouseEvent): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `e` | `MouseEvent` |

##### Returns

`void`

##### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:186](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L186)

***

#### dragStart()

```ts
dragStart(__namedParameters: DragStartEventDetails): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`DragStartEventDetails`](TypeAlias.DragStartEventDetails.md) |

##### Returns

`void`

##### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:128](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L128)

***

#### emit()

```ts
emit<T>(eventName: string, detail?: T): CustomEvent<T>
```

Emit event from revo-grid component
Event can be cancelled by calling event.preventDefault() in callback

##### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `eventName` | `string` |
| `detail`? | `T` |

##### Returns

`CustomEvent`\<`T`\>

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`emit`](README.md#emit-1)

##### Defined in

[src/plugins/base.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L96)

***

#### move()

```ts
move(e: MouseEvent): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `e` | `MouseEvent` |

##### Returns

`void`

##### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:224](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L224)

***

#### onMouseOut()

```ts
onMouseOut(_: MouseEvent): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `_` | `MouseEvent` |

##### Returns

`void`

##### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:235](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L235)

***

#### onMouseUp()

```ts
onMouseUp(e: MouseEvent): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `e` | `MouseEvent` |

##### Returns

`void`

##### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:238](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L238)

***

#### removeEventListener()

```ts
removeEventListener(eventName: string): void
```

Remove event listener

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `string` |  |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`removeEventListener`](README.md#removeeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L78)

***

#### watch()

```ts
watch<T>(
   prop: string, 
   callback: (arg: T) => boolean | void, 
   immediate: Partial<WatchConfig>): void
```

Subscribe to property change in revo-grid component
You can return false in callback to prevent default value set

Several plugins can watch the same property: every callback runs, in
registration order, and the value is not set if any of them returns false.
Watchers are removed when the plugin is destroyed.

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `unknown` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `prop` | `string` | property name |
| `callback` | (`arg`: `T`) => `boolean` \| `void` | callback function |
| `immediate` | `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\> | trigger callback immediately with current value |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`watch`](README.md#watch-1)

##### Defined in

[src/plugins/base.plugin.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L60)

***

## DataStore\<T, ST\>

Data store
Manage the state of a data source and provide methods for updating, adding, and refreshing the data.

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`GDataType`](TypeAlias.GDataType.md) |
| `ST` *extends* [`GDimension`](TypeAlias.GDimension.md) |

### Constructors

#### new DataStore()

```ts
new DataStore<T, ST>(type: ST, storeData?: DSourceState<T, ST>): DataStore<T, ST>
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `type` | `ST` |
| `storeData`? | [`DSourceState`](TypeAlias.DSourceState.md)\<`T`, `ST`\> |

##### Returns

[`DataStore`](README.md#datastoret-st)\<`T`, `ST`\>

##### Defined in

[src/store/dataSource/data.store.ts:57](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L57)

### Accessors

#### store

##### Get Signature

```ts
get store(): Observable<DSourceState<T, ST>>
```

###### Returns

[`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`T`, `ST`\>\>

##### Defined in

[src/store/dataSource/data.store.ts:54](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L54)

### Methods

#### addTrimmed()

```ts
addTrimmed(some: Partial<Trimmed>): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `some` | `Partial`\<[`Trimmed`](TypeAlias.Trimmed.md)\> |

##### Returns

`void`

##### Defined in

[src/store/dataSource/data.store.ts:174](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L174)

***

#### onProxyOrderChange()

```ts
onProxyOrderChange(callback: (order: number[], change: ProxyOrderChange) => void): () => void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `callback` | (`order`: `number`[], `change`: `ProxyOrderChange`) => `void` |

##### Returns

`Function`

###### Returns

`void`

##### Defined in

[src/store/dataSource/data.store.ts:75](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L75)

***

#### refresh()

```ts
refresh(): void
```

##### Returns

`void`

##### Defined in

[src/store/dataSource/data.store.ts:215](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L215)

***

#### setData()

```ts
setData(input: Partial<DSourceState<T, ST>>): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | `Partial`\<[`DSourceState`](TypeAlias.DSourceState.md)\<`T`, `ST`\>\> |

##### Returns

`void`

##### Defined in

[src/store/dataSource/data.store.ts:205](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L205)

***

#### setItemsPending()

```ts
setItemsPending(pending: boolean): void
```

Keeps visible items empty while an asynchronous source operation is pending.
Releasing the state restores the current proxy order with all trims applied.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `pending` | `boolean` |

##### Returns

`void`

##### Defined in

[src/store/dataSource/data.store.ts:184](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L184)

***

#### setSourceData()

```ts
setSourceData(items: Record<number, any>, mutate: boolean): void
```

##### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `items` | `Record`\<`number`, `any`\> | `undefined` |
| `mutate` | `boolean` | `true` |

##### Returns

`void`

##### Defined in

[src/store/dataSource/data.store.ts:200](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L200)

***

#### updateData()

```ts
updateData(
   source: T[], 
   grouping?: {
  cellRenderer: GroupCellTemplateFunc;
  customRenderer: GroupLabelTemplateFunc;
  depth: number;
  groups: Groups;
 }, 
   silent?: boolean, 
   preserveTrimmed?: boolean): void
```

full data source update

##### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `source` | `T`[] | `undefined` | data column/rgRow source |
| `grouping`? | `object` | `undefined` | grouping information if present |
| `grouping.cellRenderer`? | [`GroupCellTemplateFunc`](TypeAlias.GroupCellTemplateFunc.md) | `undefined` | - |
| `grouping.customRenderer`? | [`GroupLabelTemplateFunc`](TypeAlias.GroupLabelTemplateFunc.md) | `undefined` | - |
| `grouping.depth`? | `number` | `undefined` | - |
| `grouping.groups`? | [`Groups`](TypeAlias.Groups.md) | `undefined` | - |
| `silent`? | `boolean` | `false` | if true, store will be updated without resetting trimmed state |
| `preserveTrimmed`? | `boolean` | `false` | if true, current trimmed indexes will be re-applied to the new source, use with caution because physical indexes may change across full data refreshes |

##### Returns

`void`

##### Defined in

[src/store/dataSource/data.store.ts:122](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L122)

***

## DimensionStore

### Constructors

#### new DimensionStore()

```ts
new DimensionStore(type: MultiDimensionType): DimensionStore
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `type` | [`MultiDimensionType`](TypeAlias.MultiDimensionType.md) |

##### Returns

[`DimensionStore`](README.md#dimensionstore)

##### Defined in

[src/store/dimension/dimension.store.ts:73](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L73)

### Properties

| Property | Modifier | Type | Defined in |
| ------ | ------ | ------ | ------ |
| `store` | `readonly` | [`Observable`](TypeAlias.Observable.md)\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md)\> | [src/store/dimension/dimension.store.ts:64](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L64) |
| `type` | `readonly` | [`MultiDimensionType`](TypeAlias.MultiDimensionType.md) | [src/store/dimension/dimension.store.ts:73](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L73) |

### Methods

#### applyRowDefinitions()

```ts
applyRowDefinitions(definitions: ViewSettingSizeProp, previousDefinitions: ViewSettingSizeProp): void
```

Apply source-indexed row definitions in the full row order before trimming.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `definitions` | [`ViewSettingSizeProp`](TypeAlias.ViewSettingSizeProp.md) |
| `previousDefinitions` | [`ViewSettingSizeProp`](TypeAlias.ViewSettingSizeProp.md) |

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:180](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L180)

***

#### commitRowOrder()

```ts
commitRowOrder(order: number[], change: "reorder" | "projection" | "reindex"): void
```

Reconcile heights with the committed proxy order, regardless of active trims.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `order` | `number`[] |
| `change` | `"reorder"` \| `"projection"` \| `"reindex"` |

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:257](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L257)

***

#### dispose()

```ts
dispose(): void
```

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:116](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L116)

***

#### drop()

```ts
drop(): void
```

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:126](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L126)

***

#### getCurrentState()

```ts
getCurrentState(): DimensionSettingsState
```

##### Returns

[`DimensionSettingsState`](Interface.DimensionSettingsState.md)

##### Defined in

[src/store/dimension/dimension.store.ts:101](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L101)

***

#### previewRowOrder()

```ts
previewRowOrder(
   order: number[], 
   previousOrder: readonly number[], 
   visibleOrder: readonly number[]): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `order` | `number`[] |
| `previousOrder` | readonly `number`[] |
| `visibleOrder` | readonly `number`[] |

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:279](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L279)

***

#### resetRowOrder()

```ts
resetRowOrder(
   order: readonly number[], 
   trimmed: null | TrimmedEntity, 
   definitions: readonly RowDefinition[]): void
```

Source replacement restores physical index order, including hidden sizes.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `order` | readonly `number`[] |
| `trimmed` | `null` \| [`TrimmedEntity`](TypeAlias.TrimmedEntity.md) |
| `definitions` | readonly [`RowDefinition`](TypeAlias.RowDefinition.md)[] |

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:223](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L223)

***

#### setDimensionSize()

```ts
setDimensionSize(sizes: ViewSettingSizeProp): void
```

Set custom dimension sizes and overwrite old
Generates new indexes based on sizes

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `sizes` | [`ViewSettingSizeProp`](TypeAlias.ViewSettingSizeProp.md) | sizes to set |

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:172](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L172)

***

#### setStore()

```ts
setStore<T>(data: Partial<T>): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `Record`\<`string`, `any`\> |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `Partial`\<`T`\> |

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:121](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L121)

***

#### setTrimmed()

```ts
setTrimmed(trimmed: Trimmed): void
```

Apply trim layers keyed by physical index.
Merging every layer is only needed to project custom sizes, so without
sizes the merge waits until sizes appear or `trimmed` is read.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `trimmed` | [`Trimmed`](TypeAlias.Trimmed.md) |

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:139](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L139)

***

#### updateSizesPositionByIndexes()

```ts
updateSizesPositionByIndexes(order: readonly number[], previousOrder: readonly number[]): void
```

##### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `order` | readonly `number`[] | `undefined` |
| `previousOrder` | readonly `number`[] | `[]` |

##### Returns

`void`

##### Defined in

[src/store/dimension/dimension.store.ts:297](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.store.ts#L297)

***

## ExportCsv

### Implements

- [`Formatter`](Interface.Formatter.md)

### Constructors

#### new ExportCsv()

```ts
new ExportCsv(options: Partial<CSVFormat>): ExportCsv
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `options` | `Partial`\<[`CSVFormat`](Interface.CSVFormat.md)\> |

##### Returns

[`ExportCsv`](README.md#exportcsv)

##### Defined in

[src/plugins/export/csv.ts:43](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/export/csv.ts#L43)

### Properties

| Property | Modifier | Type | Defined in |
| ------ | ------ | ------ | ------ |
| `options` | `readonly` | `Readonly`\<[`CSVFormat`](Interface.CSVFormat.md)\> | [src/plugins/export/csv.ts:42](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/export/csv.ts#L42) |

### Methods

#### doExport()

```ts
doExport(__namedParameters: DataInput): string
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`DataInput`](TypeAlias.DataInput.md) |

##### Returns

`string`

##### Implementation of

[`Formatter`](Interface.Formatter.md).[`doExport`](Interface.Formatter.md#doexport)

##### Defined in

[src/plugins/export/csv.ts:47](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/export/csv.ts#L47)

***

## ExportFilePlugin

Base layer for plugins
Provide minimal starting core for plugins to work
Extend this class to create plugin

### Extends

- [`BasePlugin`](README.md#baseplugin)

### Constructors

#### new ExportFilePlugin()

```ts
new ExportFilePlugin(revogrid: HTMLRevoGridElement, providers: PluginProviders): ExportFilePlugin
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `revogrid` | `HTMLRevoGridElement` |
| `providers` | [`PluginProviders`](TypeAlias.PluginProviders.md) |

##### Returns

[`ExportFilePlugin`](README.md#exportfileplugin)

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`constructor`](README.md#constructors-1)

##### Defined in

[src/plugins/base.plugin.ts:24](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L24)

### Properties

| Property | Modifier | Type | Default value | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| `h` | `readonly` | *typeof* [`h`](README.md#h) | `h` | [`BasePlugin`](README.md#baseplugin).`h` | [src/plugins/base.plugin.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L13) |
| `providers` | `public` | [`PluginProviders`](TypeAlias.PluginProviders.md) | `undefined` | [`BasePlugin`](README.md#baseplugin).`providers` | [src/plugins/base.plugin.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L26) |
| `revogrid` | `public` | `HTMLRevoGridElement` | `undefined` | [`BasePlugin`](README.md#baseplugin).`revogrid` | [src/plugins/base.plugin.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L25) |
| `subscriptions` | `readonly` | `Record`\<`string`, (...`args`: `any`[]) => `void`\> | `{}` | [`BasePlugin`](README.md#baseplugin).`subscriptions` | [src/plugins/base.plugin.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L14) |

### Methods

#### addEventListener()

```ts
addEventListener<K>(eventName: K, callback: (this: BasePlugin, e: CustomEvent<HTMLRevoGridElementEventMap[K]>) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `K` *extends* keyof `HTMLRevoGridElementEventMap` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `K` | event name to subscribe to in revo-grid component (e.g. 'beforeheaderclick') |
| `callback` | (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void` | callback function for event |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`addEventListener`](README.md#addeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L33)

***

#### clearSubscriptions()

```ts
clearSubscriptions(): void
```

Clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`clearSubscriptions`](README.md#clearsubscriptions-1)

##### Defined in

[src/plugins/base.plugin.ts:105](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L105)

***

#### destroy()

```ts
destroy(): void
```

Destroy plugin and clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`destroy`](README.md#destroy-1)

##### Defined in

[src/plugins/base.plugin.ts:114](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L114)

***

#### emit()

```ts
emit<T>(eventName: string, detail?: T): CustomEvent<T>
```

Emit event from revo-grid component
Event can be cancelled by calling event.preventDefault() in callback

##### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `eventName` | `string` |
| `detail`? | `T` |

##### Returns

`CustomEvent`\<`T`\>

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`emit`](README.md#emit-1)

##### Defined in

[src/plugins/base.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L96)

***

#### exportBlob()

```ts
exportBlob(options: Partial<CSVFormat>, t: ExportTypes): Promise<null | Blob>
```

Exports Blob

##### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `options` | `Partial`\<[`CSVFormat`](Interface.CSVFormat.md)\> | `{}` |
| `t` | `ExportTypes` | `ExportTypes.csv` |

##### Returns

`Promise`\<`null` \| `Blob`\>

##### Defined in

[src/plugins/export/export.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/export/export.plugin.ts#L33)

***

#### exportFile()

```ts
exportFile(options: Partial<CSVFormat>, t: ExportTypes): Promise<void>
```

Export file

##### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `options` | `Partial`\<[`CSVFormat`](Interface.CSVFormat.md)\> | `{}` |
| `t` | `ExportTypes` | `ExportTypes.csv` |

##### Returns

`Promise`\<`void`\>

##### Defined in

[src/plugins/export/export.plugin.ts:41](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/export/export.plugin.ts#L41)

***

#### exportString()

```ts
exportString(options: Partial<CSVFormat>, t: ExportTypes): Promise<null | string>
```

Exports string

##### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `options` | `Partial`\<[`CSVFormat`](Interface.CSVFormat.md)\> | `{}` |
| `t` | `ExportTypes` | `ExportTypes.csv` |

##### Returns

`Promise`\<`null` \| `string`\>

##### Defined in

[src/plugins/export/export.plugin.ts:21](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/export/export.plugin.ts#L21)

***

#### getBlob()

```ts
getBlob(formatter: Formatter): Promise<null | Blob>
```

Blob object

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `formatter` | [`Formatter`](Interface.Formatter.md) |

##### Returns

`Promise`\<`null` \| `Blob`\>

##### Defined in

[src/plugins/export/export.plugin.ts:73](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/export/export.plugin.ts#L73)

***

#### removeEventListener()

```ts
removeEventListener(eventName: string): void
```

Remove event listener

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `string` |  |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`removeEventListener`](README.md#removeeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L78)

***

#### watch()

```ts
watch<T>(
   prop: string, 
   callback: (arg: T) => boolean | void, 
   immediate: Partial<WatchConfig>): void
```

Subscribe to property change in revo-grid component
You can return false in callback to prevent default value set

Several plugins can watch the same property: every callback runs, in
registration order, and the value is not set if any of them returns false.
Watchers are removed when the plugin is destroyed.

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `unknown` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `prop` | `string` | property name |
| `callback` | (`arg`: `T`) => `boolean` \| `void` | callback function |
| `immediate` | `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\> | trigger callback immediately with current value |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`watch`](README.md#watch-1)

##### Defined in

[src/plugins/base.plugin.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L60)

***

## GroupingRowPlugin

Base layer for plugins
Provide minimal starting core for plugins to work
Extend this class to create plugin

### Extends

- [`BasePlugin`](README.md#baseplugin)

### Constructors

#### new GroupingRowPlugin()

```ts
new GroupingRowPlugin(revogrid: HTMLRevoGridElement, providers: PluginProviders): GroupingRowPlugin
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `revogrid` | `HTMLRevoGridElement` |
| `providers` | [`PluginProviders`](TypeAlias.PluginProviders.md) |

##### Returns

[`GroupingRowPlugin`](README.md#groupingrowplugin)

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`constructor`](README.md#constructors-1)

##### Defined in

[src/plugins/groupingRow/grouping.row.plugin.ts:65](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.plugin.ts#L65)

### Properties

| Property | Modifier | Type | Default value | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| `h` | `readonly` | *typeof* [`h`](README.md#h) | `h` | [`BasePlugin`](README.md#baseplugin).`h` | [src/plugins/base.plugin.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L13) |
| `providers` | `public` | [`PluginProviders`](TypeAlias.PluginProviders.md) | `undefined` | [`BasePlugin`](README.md#baseplugin).`providers` | [src/plugins/base.plugin.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L26) |
| `revogrid` | `public` | `HTMLRevoGridElement` | `undefined` | [`BasePlugin`](README.md#baseplugin).`revogrid` | [src/plugins/base.plugin.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L25) |
| `subscriptions` | `readonly` | `Record`\<`string`, (...`args`: `any`[]) => `void`\> | `{}` | [`BasePlugin`](README.md#baseplugin).`subscriptions` | [src/plugins/base.plugin.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L14) |

### Methods

#### addEventListener()

```ts
addEventListener<K>(eventName: K, callback: (this: BasePlugin, e: CustomEvent<HTMLRevoGridElementEventMap[K]>) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `K` *extends* keyof `HTMLRevoGridElementEventMap` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `K` | event name to subscribe to in revo-grid component (e.g. 'beforeheaderclick') |
| `callback` | (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void` | callback function for event |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`addEventListener`](README.md#addeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L33)

***

#### clearGrouping()

```ts
clearGrouping(): void
```

##### Returns

`void`

##### Defined in

[src/plugins/groupingRow/grouping.row.plugin.ts:384](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.plugin.ts#L384)

***

#### clearSubscriptions()

```ts
clearSubscriptions(): void
```

Clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`clearSubscriptions`](README.md#clearsubscriptions-1)

##### Defined in

[src/plugins/base.plugin.ts:105](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L105)

***

#### destroy()

```ts
destroy(): void
```

Destroy plugin and clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`destroy`](README.md#destroy-1)

##### Defined in

[src/plugins/base.plugin.ts:114](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L114)

***

#### emit()

```ts
emit<T>(eventName: string, detail?: T): CustomEvent<T>
```

Emit event from revo-grid component
Event can be cancelled by calling event.preventDefault() in callback

##### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `eventName` | `string` |
| `detail`? | `T` |

##### Returns

`CustomEvent`\<`T`\>

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`emit`](README.md#emit-1)

##### Defined in

[src/plugins/base.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L96)

***

#### getStore()

```ts
getStore(type: DimensionRows): Observable<DSourceState<DataType, DimensionRows>>
```

##### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `type` | [`DimensionRows`](TypeAlias.DimensionRows.md) | `GROUPING_ROW_TYPE` |

##### Returns

[`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<[`DataType`](TypeAlias.DataType.md), [`DimensionRows`](TypeAlias.DimensionRows.md)\>\>

##### Defined in

[src/plugins/groupingRow/grouping.row.plugin.ts:59](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.plugin.ts#L59)

***

#### removeEventListener()

```ts
removeEventListener(eventName: string): void
```

Remove event listener

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `string` |  |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`removeEventListener`](README.md#removeeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L78)

***

#### setAllGroupsExpanded()

```ts
setAllGroupsExpanded(expanded: boolean): void
```

Expand or collapse every group without regrouping the source.
Preserves sorting, non-grouping trims, physical row indexes and row sizes.
Also sets the default expansion policy for subsequent source updates.
Find this plugin through `await grid.getPlugins()`.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `expanded` | `boolean` |

##### Returns

`void`

##### Defined in

[src/plugins/groupingRow/grouping.row.plugin.ts:110](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.plugin.ts#L110)

***

#### setGrouping()

```ts
setGrouping(options: GroupingOptions): void
```

External call to apply grouping. Called by revogrid when prop changed.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `options` | [`GroupingOptions`](TypeAlias.GroupingOptions.md) |

##### Returns

`void`

##### Defined in

[src/plugins/groupingRow/grouping.row.plugin.ts:315](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.plugin.ts#L315)

***

#### watch()

```ts
watch<T>(
   prop: string, 
   callback: (arg: T) => boolean | void, 
   immediate: Partial<WatchConfig>): void
```

Subscribe to property change in revo-grid component
You can return false in callback to prevent default value set

Several plugins can watch the same property: every callback runs, in
registration order, and the value is not set if any of them returns false.
Watchers are removed when the plugin is destroyed.

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `unknown` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `prop` | `string` | property name |
| `callback` | (`arg`: `T`) => `boolean` \| `void` | callback function |
| `immediate` | `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\> | trigger callback immediately with current value |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`watch`](README.md#watch-1)

##### Defined in

[src/plugins/base.plugin.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L60)

***

## ImeTextEditor

Keeps a native input focused on selection so IME composition can start with
the first keystroke. Use as the editor on a column or a column type.

### Extends

- [`TextEditor`](README.md#texteditor)

### Constructors

#### new ImeTextEditor()

```ts
new ImeTextEditor(data: ColumnDataSchemaModel<DataType<any, ColumnProp>, ColumnRegular<ColumnProp, DataType<any, ColumnProp>>, ColumnProp>, saveCallback?: SaveCallback): ImeTextEditor
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`ColumnDataSchemaModel`](Interface.ColumnDataSchemaModel.md)\<[`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>, [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>, [`ColumnProp`](TypeAlias.ColumnProp.md)\> |
| `saveCallback`? | `SaveCallback` |

##### Returns

[`ImeTextEditor`](README.md#imetexteditor)

##### Inherited from

[`TextEditor`](README.md#texteditor).[`constructor`](README.md#constructors-12)

##### Defined in

[src/components/editors/text-editor.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L26)

### Properties

| Property | Modifier | Type | Default value | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| `data` | `public` | [`ColumnDataSchemaModel`](Interface.ColumnDataSchemaModel.md)\<[`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>, [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>, [`ColumnProp`](TypeAlias.ColumnProp.md)\> | `undefined` | [`TextEditor`](README.md#texteditor).`data` | [src/components/editors/text-editor.ts:27](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L27) |
| `editCell?` | `public` | [`EditCell`](TypeAlias.EditCell.md) | `undefined` | [`TextEditor`](README.md#texteditor).`editCell` | [src/components/editors/text-editor.ts:24](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L24) |
| `editInput` | `public` | `null` \| `HTMLInputElement` | `null` | [`TextEditor`](README.md#texteditor).`editInput` | [src/components/editors/text-editor.ts:21](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L21) |
| `element` | `public` | `null` \| `Element` | `null` | [`TextEditor`](README.md#texteditor).`element` | [src/components/editors/text-editor.ts:23](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L23) |
| `prepareOnFocus` | `readonly` | `true` | `true` | - | [src/components/editors/ime-text-editor.ts:11](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/ime-text-editor.ts#L11) |

### Methods

#### appendPendingInput()

```ts
appendPendingInput(value: string): boolean
```

Consume printable input that reached the grid while the editor mounted.
Return true when the editor handled the value.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

##### Returns

`boolean`

##### Inherited from

[`TextEditor`](README.md#texteditor).[`appendPendingInput`](README.md#appendpendinginput-1)

##### Defined in

[src/components/editors/text-editor.ts:41](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L41)

***

#### beforeAutoSave()

```ts
beforeAutoSave(): boolean
```

##### Returns

`boolean`

##### Defined in

[src/components/editors/ime-text-editor.ts:119](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/ime-text-editor.ts#L119)

***

#### beforeDisconnect()

```ts
beforeDisconnect(): void
```

IMPORTANT: Prevent scroll glitches when editor is closed and focus is on current input element.

##### Returns

`void`

##### Overrides

[`TextEditor`](README.md#texteditor).[`beforeDisconnect`](README.md#beforedisconnect-1)

##### Defined in

[src/components/editors/ime-text-editor.ts:108](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/ime-text-editor.ts#L108)

***

#### componentDidRender()

```ts
componentDidRender(): Promise<void>
```

Callback triggered on cell editor render

##### Returns

`Promise`\<`void`\>

##### Overrides

[`TextEditor`](README.md#texteditor).[`componentDidRender`](README.md#componentdidrender-1)

##### Defined in

[src/components/editors/ime-text-editor.ts:50](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/ime-text-editor.ts#L50)

***

#### disconnectedCallback()

```ts
disconnectedCallback(): void
```

##### Returns

`void`

##### Defined in

[src/components/editors/ime-text-editor.ts:114](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/ime-text-editor.ts#L114)

***

#### getValue()

```ts
getValue(): undefined | string
```

Get value from input

##### Returns

`undefined` \| `string`

##### Inherited from

[`TextEditor`](README.md#texteditor).[`getValue`](README.md#getvalue-1)

##### Defined in

[src/components/editors/text-editor.ts:77](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L77)

***

#### onKeyDown()

```ts
onKeyDown(event: KeyboardEvent): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `event` | `KeyboardEvent` |

##### Returns

`void`

##### Overrides

[`TextEditor`](README.md#texteditor).[`onKeyDown`](README.md#onkeydown-1)

##### Defined in

[src/components/editors/ime-text-editor.ts:90](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/ime-text-editor.ts#L90)

***

#### prepareForEdit()

```ts
prepareForEdit(requestEdit?: () => boolean): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `requestEdit`? | () => `boolean` |

##### Returns

`void`

##### Defined in

[src/components/editors/ime-text-editor.ts:19](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/ime-text-editor.ts#L19)

***

#### render()

```ts
render(createElement: typeof h): VNode
```

Render method for Editor plugin.
Renders input element with passed data from cell.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `createElement` | *typeof* [`h`](README.md#h) |

##### Returns

[`VNode`](Interface.VNode.md)

- input element.

##### Overrides

[`TextEditor`](README.md#texteditor).[`render`](README.md#render-1)

##### Defined in

[src/components/editors/ime-text-editor.ts:123](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/ime-text-editor.ts#L123)

***

## RowResizePlugin

Base layer for plugins
Provide minimal starting core for plugins to work
Extend this class to create plugin

### Extends

- [`BasePlugin`](README.md#baseplugin)

### Constructors

#### new RowResizePlugin()

```ts
new RowResizePlugin(
   revogrid: HTMLRevoGridElement, 
   providers: PluginProviders, 
   config: RowResizeConfig): RowResizePlugin
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `revogrid` | `HTMLRevoGridElement` |
| `providers` | [`PluginProviders`](TypeAlias.PluginProviders.md) |
| `config` | [`RowResizeConfig`](TypeAlias.RowResizeConfig.md) |

##### Returns

[`RowResizePlugin`](README.md#rowresizeplugin)

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`constructor`](README.md#constructors-1)

##### Defined in

[src/plugins/row-resize/row-resize.plugin.tsx:62](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.plugin.tsx#L62)

### Properties

| Property | Modifier | Type | Default value | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| `h` | `readonly` | *typeof* [`h`](README.md#h) | `h` | [`BasePlugin`](README.md#baseplugin).`h` | [src/plugins/base.plugin.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L13) |
| `providers` | `public` | [`PluginProviders`](TypeAlias.PluginProviders.md) | `undefined` | [`BasePlugin`](README.md#baseplugin).`providers` | [src/plugins/base.plugin.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L26) |
| `revogrid` | `public` | `HTMLRevoGridElement` | `undefined` | [`BasePlugin`](README.md#baseplugin).`revogrid` | [src/plugins/base.plugin.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L25) |
| `subscriptions` | `readonly` | `Record`\<`string`, (...`args`: `any`[]) => `void`\> | `{}` | [`BasePlugin`](README.md#baseplugin).`subscriptions` | [src/plugins/base.plugin.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L14) |

### Methods

#### addEventListener()

```ts
addEventListener<K>(eventName: K, callback: (this: BasePlugin, e: CustomEvent<HTMLRevoGridElementEventMap[K]>) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `K` *extends* keyof `HTMLRevoGridElementEventMap` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `K` | event name to subscribe to in revo-grid component (e.g. 'beforeheaderclick') |
| `callback` | (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void` | callback function for event |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`addEventListener`](README.md#addeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L33)

***

#### clearSubscriptions()

```ts
clearSubscriptions(): void
```

Clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`clearSubscriptions`](README.md#clearsubscriptions-1)

##### Defined in

[src/plugins/base.plugin.ts:105](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L105)

***

#### destroy()

```ts
destroy(): void
```

Destroy plugin and clear all subscriptions

##### Returns

`void`

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`destroy`](README.md#destroy-1)

##### Defined in

[src/plugins/row-resize/row-resize.plugin.tsx:488](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.plugin.tsx#L488)

***

#### emit()

```ts
emit<T>(eventName: string, detail?: T): CustomEvent<T>
```

Emit event from revo-grid component
Event can be cancelled by calling event.preventDefault() in callback

##### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `eventName` | `string` |
| `detail`? | `T` |

##### Returns

`CustomEvent`\<`T`\>

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`emit`](README.md#emit-1)

##### Defined in

[src/plugins/base.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L96)

***

#### removeEventListener()

```ts
removeEventListener(eventName: string): void
```

Remove event listener

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `string` |  |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`removeEventListener`](README.md#removeeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L78)

***

#### syncGridConfig()

```ts
syncGridConfig(refresh: boolean): void
```

##### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `refresh` | `boolean` | `true` |

##### Returns

`void`

##### Defined in

[src/plugins/row-resize/row-resize.plugin.tsx:108](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.plugin.tsx#L108)

***

#### watch()

```ts
watch<T>(
   prop: string, 
   callback: (arg: T) => boolean | void, 
   immediate: Partial<WatchConfig>): void
```

Subscribe to property change in revo-grid component
You can return false in callback to prevent default value set

Several plugins can watch the same property: every callback runs, in
registration order, and the value is not set if any of them returns false.
Watchers are removed when the plugin is destroyed.

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `unknown` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `prop` | `string` | property name |
| `callback` | (`arg`: `T`) => `boolean` \| `void` | callback function |
| `immediate` | `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\> | trigger callback immediately with current value |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`watch`](README.md#watch-1)

##### Defined in

[src/plugins/base.plugin.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L60)

***

## SelectionStore

### Constructors

#### new SelectionStore()

```ts
new SelectionStore(): SelectionStore
```

##### Returns

[`SelectionStore`](README.md#selectionstore)

##### Defined in

[src/store/selection/selection.store.ts:31](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L31)

### Properties

| Property | Modifier | Type | Defined in |
| ------ | ------ | ------ | ------ |
| `store` | `readonly` | [`Observable`](TypeAlias.Observable.md)\<[`SelectionStoreState`](TypeAlias.SelectionStoreState.md)\> | [src/store/selection/selection.store.ts:29](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L29) |

### Methods

#### clearFocus()

```ts
clearFocus(): void
```

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:47](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L47)

***

#### clearTemp()

```ts
clearTemp(): void
```

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:81](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L81)

***

#### dispose()

```ts
dispose(): void
```

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:109](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L109)

***

#### onChange()

```ts
onChange<Key>(propName: Key, cb: (newValue: SelectionStoreState[Key]) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `Key` *extends* keyof [`SelectionStoreState`](TypeAlias.SelectionStoreState.md) |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `propName` | `Key` |
| `cb` | (`newValue`: [`SelectionStoreState`](TypeAlias.SelectionStoreState.md)\[`Key`\]) => `void` |

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:40](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L40)

***

#### setEdit()

```ts
setEdit(val?: string | boolean): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `val`? | `string` \| `boolean` |

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:98](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L98)

***

#### setFocus()

```ts
setFocus(focus: Cell, end?: Cell): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `focus` | [`Cell`](Interface.Cell.md) |
| `end`? | [`Cell`](Interface.Cell.md) |

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:56](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L56)

***

#### setLastCell()

```ts
setLastCell(lastCell: Cell): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `lastCell` | [`Cell`](Interface.Cell.md) |

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:94](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L94)

***

#### setNextFocus()

```ts
setNextFocus(focus: Cell): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `focus` | [`Cell`](Interface.Cell.md) |

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:69](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L69)

***

#### setRange()

```ts
setRange(start: Cell, end: Cell): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `start` | [`Cell`](Interface.Cell.md) |
| `end` | [`Cell`](Interface.Cell.md) |

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:89](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L89)

***

#### setRangeArea()

```ts
setRangeArea(range: null | RangeArea): void
```

Can be applied from selection change or from simple keyboard change clicks

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `range` | `null` \| [`RangeArea`](TypeAlias.RangeArea.md) |

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:86](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L86)

***

#### setTempArea()

```ts
setTempArea(range: null | Nullable<TempRange>): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `range` | `null` \| [`Nullable`](TypeAlias.Nullable.md)\<[`TempRange`](TypeAlias.TempRange.md)\> |

##### Returns

`void`

##### Defined in

[src/store/selection/selection.store.ts:73](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.store.ts#L73)

***

## SortingPlugin

Lifecycle
1.  `beforesorting` - Triggered when sorting just starts. Nothing has happened yet. This can be triggered from a column or from the source. If the type is from rows, the column will be undefined.
2.  `beforesourcesortingapply` - Triggered before the sorting data is applied to the data source. You can prevent this event, and the data will not be sorted.
3.  `beforesortingapply` - Triggered before the sorting data is applied to the data source. You can prevent this event, and the data will not be sorted. This event is only called from a column sorting click.
4.  `aftersortingapply` - Triggered after sorting has been applied and completed. The event detail includes the final sorting state and sorting column metadata when available.

Note: If you prevent an event, it will not proceed to the subsequent steps.

### Extends

- [`BasePlugin`](README.md#baseplugin)

### Constructors

#### new SortingPlugin()

```ts
new SortingPlugin(
   revogrid: HTMLRevoGridElement, 
   providers: PluginProviders, 
   config?: SortingConfig): SortingPlugin
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `revogrid` | `HTMLRevoGridElement` |
| `providers` | [`PluginProviders`](TypeAlias.PluginProviders.md) |
| `config`? | [`SortingConfig`](TypeAlias.SortingConfig.md) |

##### Returns

[`SortingPlugin`](README.md#sortingplugin)

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`constructor`](README.md#constructors-1)

##### Defined in

[src/plugins/sorting/sorting.plugin.ts:116](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L116)

### Properties

| Property | Modifier | Type | Default value | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ | ------ |
| `h` | `readonly` | *typeof* [`h`](README.md#h) | `h` | - | [`BasePlugin`](README.md#baseplugin).`h` | [src/plugins/base.plugin.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L13) |
| `postponeSort` | `public` | `DebouncedFunc`\<(`order`?: [`SortingOrder`](TypeAlias.SortingOrder.md), `comparison`?: [`SortingOrderFunction`](TypeAlias.SortingOrderFunction.md), `sortingColumns`?: [`SortingColumnMap`](TypeAlias.SortingColumnMap.md), `sortingOrder`?: [`SortingColumnOrder`](TypeAlias.SortingColumnOrder.md), `ignoreViewportUpdate`?: `boolean`) => `void`\> | `undefined` | Debounced sorting entry point. Sorting can be requested by column changes, source changes, and header clicks in quick succession, so the actual sort is delayed and coalesced. | - | [src/plugins/sorting/sorting.plugin.ts:98](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L98) |
| `providers` | `public` | [`PluginProviders`](TypeAlias.PluginProviders.md) | `undefined` | - | [`BasePlugin`](README.md#baseplugin).`providers` | [src/plugins/base.plugin.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L26) |
| `revogrid` | `public` | `HTMLRevoGridElement` | `undefined` | - | [`BasePlugin`](README.md#baseplugin).`revogrid` | [src/plugins/sorting/sorting.plugin.ts:117](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L117) |
| `sorting?` | `public` | [`SortingOrder`](TypeAlias.SortingOrder.md) | `undefined` | Current sorting order per column property. | - | [src/plugins/sorting/sorting.plugin.ts:62](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L62) |
| `sortingFunc?` | `public` | [`SortingOrderFunction`](TypeAlias.SortingOrderFunction.md) | `undefined` | Comparator functions indexed by column property. Multiple columns can be sorted at the same time. | - | [src/plugins/sorting/sorting.plugin.ts:69](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L69) |
| `sortingPromise` | `public` | `null` \| () => `void` | `null` | Delayed sorting promise registered in the grid render job queue. | - | [src/plugins/sorting/sorting.plugin.ts:90](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L90) |
| `subscriptions` | `readonly` | `Record`\<`string`, (...`args`: `any`[]) => `void`\> | `{}` | - | [`BasePlugin`](README.md#baseplugin).`subscriptions` | [src/plugins/base.plugin.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L14) |

### Methods

#### addEventListener()

```ts
addEventListener<K>(eventName: K, callback: (this: BasePlugin, e: CustomEvent<HTMLRevoGridElementEventMap[K]>) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `K` *extends* keyof `HTMLRevoGridElementEventMap` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `K` | event name to subscribe to in revo-grid component (e.g. 'beforeheaderclick') |
| `callback` | (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void` | callback function for event |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`addEventListener`](README.md#addeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L33)

***

#### clearSubscriptions()

```ts
clearSubscriptions(): void
```

Clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`clearSubscriptions`](README.md#clearsubscriptions-1)

##### Defined in

[src/plugins/base.plugin.ts:105](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L105)

***

#### destroy()

```ts
destroy(): void
```

Destroy plugin and clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`destroy`](README.md#destroy-1)

##### Defined in

[src/plugins/base.plugin.ts:114](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L114)

***

#### emit()

```ts
emit<T>(eventName: string, detail?: T): CustomEvent<T>
```

Emit event from revo-grid component
Event can be cancelled by calling event.preventDefault() in callback

##### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `eventName` | `string` |
| `detail`? | `T` |

##### Returns

`CustomEvent`\<`T`\>

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`emit`](README.md#emit-1)

##### Defined in

[src/plugins/base.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L96)

***

#### headerclick()

```ts
headerclick(column: ColumnRegular<ColumnProp, DataType<any, ColumnProp>>, additive: boolean): void
```

Applies sorting requested by a sortable header click.

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `column` | [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\> | Column that initiated sorting. |
| `additive` | `boolean` | If true, add/remove this column from the current multi-sort state. |

##### Returns

`void`

##### Defined in

[src/plugins/sorting/sorting.plugin.ts:426](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L426)

***

#### reapplySorting()

```ts
reapplySorting(): void
```

Schedules the current active sort again after another plugin rebuilds row
proxy indexes while keeping the physical source unchanged.

##### Returns

`void`

##### Defined in

[src/plugins/sorting/sorting.plugin.ts:408](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L408)

***

#### removeEventListener()

```ts
removeEventListener(eventName: string): void
```

Remove event listener

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `string` |  |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`removeEventListener`](README.md#removeeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L78)

***

#### runSorting()

##### runSorting(order, comparison, ignoreViewportUpdate)

```ts
runSorting(
   order?: SortingOrder, 
   comparison?: SortingOrderFunction, 
   ignoreViewportUpdate?: boolean): void
```

Runs a scheduled sort and resolves the render-blocking sorting promise.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `order`? | [`SortingOrder`](TypeAlias.SortingOrder.md) | Active sorting order by column property. |
| `comparison`? | [`SortingOrderFunction`](TypeAlias.SortingOrderFunction.md) | Comparator functions by column property. |
| `ignoreViewportUpdate`? | `boolean` | Skips dimension position recalculation when true. |

###### Returns

`void`

###### Defined in

[src/plugins/sorting/sorting.plugin.ts:504](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L504)

##### runSorting(order, comparison, sortingColumns, sortingOrder, ignoreViewportUpdate)

```ts
runSorting(
   order?: SortingOrder, 
   comparison?: SortingOrderFunction, 
   sortingColumns?: SortingColumnMap, 
   sortingOrder?: SortingColumnOrder, 
   ignoreViewportUpdate?: boolean): void
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `order`? | [`SortingOrder`](TypeAlias.SortingOrder.md) |
| `comparison`? | [`SortingOrderFunction`](TypeAlias.SortingOrderFunction.md) |
| `sortingColumns`? | [`SortingColumnMap`](TypeAlias.SortingColumnMap.md) |
| `sortingOrder`? | [`SortingColumnOrder`](TypeAlias.SortingColumnOrder.md) |
| `ignoreViewportUpdate`? | `boolean` |

###### Returns

`void`

###### Defined in

[src/plugins/sorting/sorting.plugin.ts:509](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L509)

***

#### sort()

##### sort(sorting, sortingFunc, types, ignoreViewportUpdate)

```ts
sort(
   sorting?: SortingOrder, 
   sortingFunc?: SortingOrderFunction, 
   types?: DimensionRows[], 
   ignoreViewportUpdate?: boolean): void
```

Sorts row proxy indexes by sorting functions.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `sorting`? | [`SortingOrder`](TypeAlias.SortingOrder.md) | per column sorting |
| `sortingFunc`? | [`SortingOrderFunction`](TypeAlias.SortingOrderFunction.md) | Comparator functions by column property. |
| `types`? | [`DimensionRows`](TypeAlias.DimensionRows.md)[] | Row stores to sort. |
| `ignoreViewportUpdate`? | `boolean` | Skips dimension position recalculation when true. |

###### Returns

`void`

###### Requires

proxyItems applied to row store

###### Requires

source applied to row store

###### Defined in

[src/plugins/sorting/sorting.plugin.ts:561](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L561)

##### sort(sorting, sortingFunc, sortingColumns, sortingOrder, types, ignoreViewportUpdate)

```ts
sort(
   sorting?: SortingOrder, 
   sortingFunc?: SortingOrderFunction, 
   sortingColumns?: SortingColumnMap, 
   sortingOrder?: SortingColumnOrder, 
   types?: DimensionRows[], 
   ignoreViewportUpdate?: boolean): void
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `sorting`? | [`SortingOrder`](TypeAlias.SortingOrder.md) |
| `sortingFunc`? | [`SortingOrderFunction`](TypeAlias.SortingOrderFunction.md) |
| `sortingColumns`? | [`SortingColumnMap`](TypeAlias.SortingColumnMap.md) |
| `sortingOrder`? | [`SortingColumnOrder`](TypeAlias.SortingColumnOrder.md) |
| `types`? | [`DimensionRows`](TypeAlias.DimensionRows.md)[] |
| `ignoreViewportUpdate`? | `boolean` |

###### Returns

`void`

###### Defined in

[src/plugins/sorting/sorting.plugin.ts:567](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L567)

***

#### startSorting()

##### startSorting(order, sortingFunc, ignoreViewportUpdate)

```ts
startSorting(
   order?: SortingOrder, 
   sortingFunc?: SortingOrderFunction, 
   ignoreViewportUpdate?: boolean): void
```

Schedules sorting before the next render.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `order`? | [`SortingOrder`](TypeAlias.SortingOrder.md) | Active sorting order by column property. |
| `sortingFunc`? | [`SortingOrderFunction`](TypeAlias.SortingOrderFunction.md) | Comparator functions by column property. |
| `ignoreViewportUpdate`? | `boolean` | Skips dimension position recalculation when true. |

###### Returns

`void`

###### Defined in

[src/plugins/sorting/sorting.plugin.ts:358](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L358)

##### startSorting(order, sortingFunc, sortingColumns, sortingOrder, ignoreViewportUpdate)

```ts
startSorting(
   order?: SortingOrder, 
   sortingFunc?: SortingOrderFunction, 
   sortingColumns?: SortingColumnMap, 
   sortingOrder?: SortingColumnOrder, 
   ignoreViewportUpdate?: boolean): void
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `order`? | [`SortingOrder`](TypeAlias.SortingOrder.md) |
| `sortingFunc`? | [`SortingOrderFunction`](TypeAlias.SortingOrderFunction.md) |
| `sortingColumns`? | [`SortingColumnMap`](TypeAlias.SortingColumnMap.md) |
| `sortingOrder`? | [`SortingColumnOrder`](TypeAlias.SortingColumnOrder.md) |
| `ignoreViewportUpdate`? | `boolean` |

###### Returns

`void`

###### Defined in

[src/plugins/sorting/sorting.plugin.ts:363](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.plugin.ts#L363)

***

#### watch()

```ts
watch<T>(
   prop: string, 
   callback: (arg: T) => boolean | void, 
   immediate: Partial<WatchConfig>): void
```

Subscribe to property change in revo-grid component
You can return false in callback to prevent default value set

Several plugins can watch the same property: every callback runs, in
registration order, and the value is not set if any of them returns false.
Watchers are removed when the plugin is destroyed.

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `unknown` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `prop` | `string` | property name |
| `callback` | (`arg`: `T`) => `boolean` \| `void` | callback function |
| `immediate` | `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\> | trigger callback immediately with current value |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`watch`](README.md#watch-1)

##### Defined in

[src/plugins/base.plugin.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L60)

***

## StretchColumn

Base layer for plugins
Provide minimal starting core for plugins to work
Extend this class to create plugin

### Extends

- [`BasePlugin`](README.md#baseplugin)

### Constructors

#### new StretchColumn()

```ts
new StretchColumn(revogrid: HTMLRevoGridElement, providers: PluginProviders): StretchColumn
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `revogrid` | `HTMLRevoGridElement` |
| `providers` | [`PluginProviders`](TypeAlias.PluginProviders.md) |

##### Returns

[`StretchColumn`](README.md#stretchcolumn)

##### Overrides

[`BasePlugin`](README.md#baseplugin).[`constructor`](README.md#constructors-1)

##### Defined in

[src/plugins/column.stretch.plugin.ts:32](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.stretch.plugin.ts#L32)

### Properties

| Property | Modifier | Type | Default value | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| `h` | `readonly` | *typeof* [`h`](README.md#h) | `h` | [`BasePlugin`](README.md#baseplugin).`h` | [src/plugins/base.plugin.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L13) |
| `providers` | `public` | [`PluginProviders`](TypeAlias.PluginProviders.md) | `undefined` | [`BasePlugin`](README.md#baseplugin).`providers` | [src/plugins/column.stretch.plugin.ts:34](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.stretch.plugin.ts#L34) |
| `revogrid` | `public` | `HTMLRevoGridElement` | `undefined` | [`BasePlugin`](README.md#baseplugin).`revogrid` | [src/plugins/base.plugin.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L25) |
| `subscriptions` | `readonly` | `Record`\<`string`, (...`args`: `any`[]) => `void`\> | `{}` | [`BasePlugin`](README.md#baseplugin).`subscriptions` | [src/plugins/base.plugin.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L14) |

### Methods

#### addEventListener()

```ts
addEventListener<K>(eventName: K, callback: (this: BasePlugin, e: CustomEvent<HTMLRevoGridElementEventMap[K]>) => void): void
```

##### Type Parameters

| Type Parameter |
| ------ |
| `K` *extends* keyof `HTMLRevoGridElementEventMap` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `K` | event name to subscribe to in revo-grid component (e.g. 'beforeheaderclick') |
| `callback` | (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void` | callback function for event |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`addEventListener`](README.md#addeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L33)

***

#### applyStretch()

```ts
applyStretch(columns: Record<DimensionCols, ColumnRegular<ColumnProp, DataType<any, ColumnProp>>[]>): void
```

Apply stretch changes

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `columns` | `Record`\<[`DimensionCols`](TypeAlias.DimensionCols.md), [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>[]\> |

##### Returns

`void`

##### Defined in

[src/plugins/column.stretch.plugin.ts:92](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.stretch.plugin.ts#L92)

***

#### clearSubscriptions()

```ts
clearSubscriptions(): void
```

Clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`clearSubscriptions`](README.md#clearsubscriptions-1)

##### Defined in

[src/plugins/base.plugin.ts:105](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L105)

***

#### destroy()

```ts
destroy(): void
```

Destroy plugin and clear all subscriptions

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`destroy`](README.md#destroy-1)

##### Defined in

[src/plugins/base.plugin.ts:114](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L114)

***

#### emit()

```ts
emit<T>(eventName: string, detail?: T): CustomEvent<T>
```

Emit event from revo-grid component
Event can be cancelled by calling event.preventDefault() in callback

##### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `T` | `any` |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `eventName` | `string` |
| `detail`? | `T` |

##### Returns

`CustomEvent`\<`T`\>

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`emit`](README.md#emit-1)

##### Defined in

[src/plugins/base.plugin.ts:96](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L96)

***

#### removeEventListener()

```ts
removeEventListener(eventName: string): void
```

Remove event listener

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `eventName` | `string` |  |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`removeEventListener`](README.md#removeeventlistener-1)

##### Defined in

[src/plugins/base.plugin.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L78)

***

#### watch()

```ts
watch<T>(
   prop: string, 
   callback: (arg: T) => boolean | void, 
   immediate: Partial<WatchConfig>): void
```

Subscribe to property change in revo-grid component
You can return false in callback to prevent default value set

Several plugins can watch the same property: every callback runs, in
registration order, and the value is not set if any of them returns false.
Watchers are removed when the plugin is destroyed.

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `unknown` |

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `prop` | `string` | property name |
| `callback` | (`arg`: `T`) => `boolean` \| `void` | callback function |
| `immediate` | `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\> | trigger callback immediately with current value |

##### Returns

`void`

##### Inherited from

[`BasePlugin`](README.md#baseplugin).[`watch`](README.md#watch-1)

##### Defined in

[src/plugins/base.plugin.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/base.plugin.ts#L60)

***

## TextEditor

Editor interface

### Extended by

- [`ImeTextEditor`](README.md#imetexteditor)

### Implements

- [`EditorBase`](Interface.EditorBase.md)

### Constructors

#### new TextEditor()

```ts
new TextEditor(data: ColumnDataSchemaModel<DataType<any, ColumnProp>, ColumnRegular<ColumnProp, DataType<any, ColumnProp>>, ColumnProp>, saveCallback?: SaveCallback): TextEditor
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`ColumnDataSchemaModel`](Interface.ColumnDataSchemaModel.md)\<[`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>, [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>, [`ColumnProp`](TypeAlias.ColumnProp.md)\> |
| `saveCallback`? | `SaveCallback` |

##### Returns

[`TextEditor`](README.md#texteditor)

##### Defined in

[src/components/editors/text-editor.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L26)

### Properties

| Property | Modifier | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `data` | `public` | [`ColumnDataSchemaModel`](Interface.ColumnDataSchemaModel.md)\<[`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>, [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>, [`ColumnProp`](TypeAlias.ColumnProp.md)\> | `undefined` | [src/components/editors/text-editor.ts:27](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L27) |
| `editCell?` | `public` | [`EditCell`](TypeAlias.EditCell.md) | `undefined` | [src/components/editors/text-editor.ts:24](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L24) |
| `editInput` | `public` | `null` \| `HTMLInputElement` | `null` | [src/components/editors/text-editor.ts:21](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L21) |
| `element` | `public` | `null` \| `Element` | `null` | [src/components/editors/text-editor.ts:23](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L23) |

### Methods

#### appendPendingInput()

```ts
appendPendingInput(value: string): boolean
```

Consume printable input that reached the grid while the editor mounted.
Return true when the editor handled the value.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

##### Returns

`boolean`

##### Implementation of

[`EditorBase`](Interface.EditorBase.md).[`appendPendingInput`](Interface.EditorBase.md#appendpendinginput)

##### Defined in

[src/components/editors/text-editor.ts:41](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L41)

***

#### beforeDisconnect()

```ts
beforeDisconnect(): void
```

IMPORTANT: Prevent scroll glitches when editor is closed and focus is on current input element.

##### Returns

`void`

##### Implementation of

[`EditorBase`](Interface.EditorBase.md).[`beforeDisconnect`](Interface.EditorBase.md#beforedisconnect)

##### Defined in

[src/components/editors/text-editor.ts:70](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L70)

***

#### componentDidRender()

```ts
componentDidRender(): Promise<void>
```

Callback triggered on cell editor render

##### Returns

`Promise`\<`void`\>

##### Implementation of

[`EditorBase`](Interface.EditorBase.md).[`componentDidRender`](Interface.EditorBase.md#componentdidrender)

##### Defined in

[src/components/editors/text-editor.ts:34](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L34)

***

#### getValue()

```ts
getValue(): undefined | string
```

Get value from input

##### Returns

`undefined` \| `string`

##### Implementation of

[`EditorBase`](Interface.EditorBase.md).[`getValue`](Interface.EditorBase.md#getvalue)

##### Defined in

[src/components/editors/text-editor.ts:77](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L77)

***

#### onKeyDown()

```ts
onKeyDown(e: KeyboardEvent): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `e` | `KeyboardEvent` |

##### Returns

`void`

##### Defined in

[src/components/editors/text-editor.ts:50](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L50)

***

#### render()

```ts
render(h: typeof h, _additionalData: any): VNode | VNode[]
```

Render method for Editor plugin.
Renders input element with passed data from cell.

##### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `h` | *typeof* [`h`](README.md#h) | h function from stencil render. |
| `_additionalData` | `any` | additional data from plugin. |

##### Returns

[`VNode`](Interface.VNode.md) \| [`VNode`](Interface.VNode.md)[]

- input element.

##### Implementation of

[`EditorBase`](Interface.EditorBase.md).[`render`](Interface.EditorBase.md#render)

##### Defined in

[src/components/editors/text-editor.ts:88](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/text-editor.ts#L88)

***

## TreegridOwnership

Associate the treegrid with mounted headers and rowgroups in the visual panes.

### Constructors

#### new TreegridOwnership()

```ts
new TreegridOwnership(): TreegridOwnership
```

##### Returns

[`TreegridOwnership`](README.md#treegridownership)

### Properties

| Property | Modifier | Type | Defined in |
| ------ | ------ | ------ | ------ |
| `nodes` | `readonly` | () => [`VNode`](Interface.VNode.md)[] | [src/plugins/wcag/treegrid-ownership.ts:88](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/wcag/treegrid-ownership.ts#L88) |

### Accessors

#### rowGroupIds

##### Get Signature

```ts
get rowGroupIds(): undefined | string
```

###### Returns

`undefined` \| `string`

##### Defined in

[src/plugins/wcag/treegrid-ownership.ts:50](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/wcag/treegrid-ownership.ts#L50)

### Methods

#### destroy()

```ts
destroy(): void
```

##### Returns

`void`

##### Defined in

[src/plugins/wcag/treegrid-ownership.ts:141](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/wcag/treegrid-ownership.ts#L141)

***

#### paneProps()

```ts
paneProps(type: DimensionCols): {
  onAfterheaderrender: (event: Event) => void;
  ref: (header?: HTMLRevogrHeaderElement) => void;
}
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `type` | [`DimensionCols`](TypeAlias.DimensionCols.md) |

##### Returns

```ts
{
  onAfterheaderrender: (event: Event) => void;
  ref: (header?: HTMLRevogrHeaderElement) => void;
}
```

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `onAfterheaderrender` | (`event`: `Event`) => `void` | [src/plugins/wcag/treegrid-ownership.ts:74](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/wcag/treegrid-ownership.ts#L74) |
| `ref` | (`header`?: `HTMLRevogrHeaderElement`) => `void` | [src/plugins/wcag/treegrid-ownership.ts:80](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/wcag/treegrid-ownership.ts#L80) |

##### Defined in

[src/plugins/wcag/treegrid-ownership.ts:72](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/wcag/treegrid-ownership.ts#L72)

***

#### rowGroupProps()

```ts
rowGroupProps(
   pane: Pane, 
   row: DimensionRows, 
   hasRows: boolean): {
  ref: (element?: HTMLRevogrDataElement) => void;
  role: undefined | string;
}
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `pane` | `Pane` |
| `row` | [`DimensionRows`](TypeAlias.DimensionRows.md) |
| `hasRows` | `boolean` |

##### Returns

```ts
{
  ref: (element?: HTMLRevogrDataElement) => void;
  role: undefined | string;
}
```

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `ref` | (`element`?: `HTMLRevogrDataElement`) => `void` | [src/plugins/wcag/treegrid-ownership.ts:63](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/wcag/treegrid-ownership.ts#L63) |
| `role` | `undefined` \| `string` | [src/plugins/wcag/treegrid-ownership.ts:62](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/wcag/treegrid-ownership.ts#L62) |

##### Defined in

[src/plugins/wcag/treegrid-ownership.ts:59](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/wcag/treegrid-ownership.ts#L59)

***

## ViewportStore

Viewport store class

### Constructors

#### new ViewportStore()

```ts
new ViewportStore(type: MultiDimensionType): ViewportStore
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `type` | [`MultiDimensionType`](TypeAlias.MultiDimensionType.md) |

##### Returns

[`ViewportStore`](README.md#viewportstore)

##### Defined in

[src/store/vp/viewport.store.ts:65](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.store.ts#L65)

### Properties

| Property | Modifier | Type | Defined in |
| ------ | ------ | ------ | ------ |
| `store` | `readonly` | [`Observable`](TypeAlias.Observable.md)\<[`ViewportState`](Interface.ViewportState.md)\> | [src/store/vp/viewport.store.ts:54](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.store.ts#L54) |
| `type` | `readonly` | [`MultiDimensionType`](TypeAlias.MultiDimensionType.md) | [src/store/vp/viewport.store.ts:65](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.store.ts#L65) |

### Accessors

#### lastCoordinate

##### Get Signature

```ts
get lastCoordinate(): number
```

###### Returns

`number`

##### Set Signature

```ts
set lastCoordinate(value: number): void
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `number` |

###### Returns

`void`

##### Defined in

[src/store/vp/viewport.store.ts:59](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.store.ts#L59)

### Methods

#### getItems()

```ts
getItems(): ItemsToUpdate
```

##### Returns

[`ItemsToUpdate`](TypeAlias.ItemsToUpdate.md)

##### Defined in

[src/store/vp/viewport.store.ts:197](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.store.ts#L197)

***

#### setOriginalSizes()

```ts
setOriginalSizes(size: number): void
```

Set sizes for existing items

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `size` | `number` |

##### Returns

`void`

##### Defined in

[src/store/vp/viewport.store.ts:179](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.store.ts#L179)

***

#### setViewport()

```ts
setViewport(data: Partial<ViewportState>): void
```

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `Partial`\<[`ViewportState`](Interface.ViewportState.md)\> |

##### Returns

`void`

##### Defined in

[src/store/vp/viewport.store.ts:205](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.store.ts#L205)

***

#### setViewPortCoordinate()

```ts
setViewPortCoordinate(
   position: number, 
   dimension: DimensionDataViewport, 
   force: boolean): void
```

Render viewport based on coordinate
It's the main method for draw
Use force if you want to re-render viewport

##### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `position` | `number` | `undefined` |
| `dimension` | [`DimensionDataViewport`](TypeAlias.DimensionDataViewport.md) | `undefined` |
| `force` | `boolean` | `false` |

##### Returns

`void`

##### Defined in

[src/store/vp/viewport.store.ts:74](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.store.ts#L74)

***

## AFTER\_ROW\_RESIZE\_EVENT

```ts
const AFTER_ROW_RESIZE_EVENT: "afterrowresize" = 'afterrowresize';
```

### Defined in

[src/plugins/row-resize/row-resize.plugin.tsx:32](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.plugin.tsx#L32)

***

## AND\_OR\_BUTTON

```ts
const AND_OR_BUTTON: "and-or-button" = 'and-or-button';
```

### Defined in

[src/plugins/filter/filter.button.tsx:8](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L8)

***

## auroraTheme

```ts
const auroraTheme: {
  colorScheme: 'dark';
  defaultRowSize: 34;
  name: 'aurora';
  tokens: Partial<Record<
     | "primary"
     | "primaryTransparent"
     | "background"
     | "foreground"
     | "divider"
     | "shadow"
     | "text"
     | "border"
     | "headerBg"
     | "headerColor"
     | "headerBorder"
     | "headerFocusedBg"
     | "headerHoverBg"
     | "cellBorder"
     | "cellVerticalBorder"
     | "focusedBg"
     | "rowHover"
     | "rowHeadersBg"
     | "rowHeadersColor"
     | "cellDisabledBg"
     | "filterPanelBg"
     | "filterPanelBorder"
     | "filterPanelShadow"
     | "filterPanelInputBg"
     | "filterPanelDivider"
     | "filterPanelSelectBorder"
     | "filterPanelSelectBorderHover"
     | "filterPanelReorderAccent"
     | "filterPanelReorderColor"
     | "filterPanelText"
     | "filterPanelMutedText"
     | "filterPanelFocusRing"
     | "filterPanelIcon"
     | "filterPanelIconActive"
     | "filterPanelSelectArrow"
     | "filterPanelSelectArrowDisabled"
     | "fontFamily"
     | "fontSize"
     | "headerHeight"
     | "headerFontSize"
     | "headerFontWeight"
     | "headerTextTransform"
     | "headerTextAlign"
     | "cellTextAlign"
     | "headerPadding"
     | "cellPadding"
     | "selectionBorder"
     | "selectionBg"
     | "autofillHandleBg"
     | "autofillHandleBorder"
     | "rangeHandleBg"
     | "temporaryRangeBorder"
     | "temporarySelectionBorder"
     | "headerResizeHover"
     | "buttonText"
     | "buttonBg"
     | "buttonSuccessBg"
     | "buttonDangerBg"
     | "buttonOutlineBorder"
     | "buttonOutlineText", string>>;
};
```

Compact graphite and evergreen preset with luminous emerald states.

### Type declaration

| Name | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ |
| `colorScheme` | `"dark"` | 'dark' | [src/themeManager/presets/aurora.ts:77](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/aurora.ts#L77) |
| `defaultRowSize` | `number` | 34 | [src/themeManager/presets/aurora.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/aurora.ts#L78) |
| `name` | `string` | 'aurora' | [src/themeManager/presets/aurora.ts:76](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/aurora.ts#L76) |
| `tokens` | `Partial`\<`Record`\< \| `"primary"` \| `"primaryTransparent"` \| `"background"` \| `"foreground"` \| `"divider"` \| `"shadow"` \| `"text"` \| `"border"` \| `"headerBg"` \| `"headerColor"` \| `"headerBorder"` \| `"headerFocusedBg"` \| `"headerHoverBg"` \| `"cellBorder"` \| `"cellVerticalBorder"` \| `"focusedBg"` \| `"rowHover"` \| `"rowHeadersBg"` \| `"rowHeadersColor"` \| `"cellDisabledBg"` \| `"filterPanelBg"` \| `"filterPanelBorder"` \| `"filterPanelShadow"` \| `"filterPanelInputBg"` \| `"filterPanelDivider"` \| `"filterPanelSelectBorder"` \| `"filterPanelSelectBorderHover"` \| `"filterPanelReorderAccent"` \| `"filterPanelReorderColor"` \| `"filterPanelText"` \| `"filterPanelMutedText"` \| `"filterPanelFocusRing"` \| `"filterPanelIcon"` \| `"filterPanelIconActive"` \| `"filterPanelSelectArrow"` \| `"filterPanelSelectArrowDisabled"` \| `"fontFamily"` \| `"fontSize"` \| `"headerHeight"` \| `"headerFontSize"` \| `"headerFontWeight"` \| `"headerTextTransform"` \| `"headerTextAlign"` \| `"cellTextAlign"` \| `"headerPadding"` \| `"cellPadding"` \| `"selectionBorder"` \| `"selectionBg"` \| `"autofillHandleBg"` \| `"autofillHandleBorder"` \| `"rangeHandleBg"` \| `"temporaryRangeBorder"` \| `"temporarySelectionBorder"` \| `"headerResizeHover"` \| `"buttonText"` \| `"buttonBg"` \| `"buttonSuccessBg"` \| `"buttonDangerBg"` \| `"buttonOutlineBorder"` \| `"buttonOutlineText"`, `string`\>\> | - | [src/themeManager/presets/aurora.ts:79](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/aurora.ts#L79) |

### Defined in

[src/themeManager/presets/aurora.ts:75](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/aurora.ts#L75)

***

## BEFORE\_COLUMN\_DRAG\_END\_EVENT

```ts
const BEFORE_COLUMN_DRAG_END_EVENT: "beforecolumndragend" = 'beforecolumndragend';
```

### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L26)

***

## BEFORE\_GROUPING\_APPLY\_EVENT

```ts
const BEFORE_GROUPING_APPLY_EVENT: "beforegroupingapply";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L14)

***

## BEFORE\_ROW\_RESIZE\_EVENT

```ts
const BEFORE_ROW_RESIZE_EVENT: "beforerowresize" = 'beforerowresize';
```

### Defined in

[src/plugins/row-resize/row-resize.plugin.tsx:30](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.plugin.tsx#L30)

***

## CELL\_CLASS

```ts
const CELL_CLASS: "rgCell" = 'rgCell';
```

### Defined in

[src/utils/consts.ts:8](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L8)

***

## CELL\_HANDLER\_CLASS

```ts
const CELL_HANDLER_CLASS: "autofill-handle" = 'autofill-handle';
```

### Defined in

[src/utils/consts.ts:23](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L23)

***

## COLUMN\_DRAG\_END\_EVENT

```ts
const COLUMN_DRAG_END_EVENT: "columndragend" = 'columndragend';
```

### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L25)

***

## COLUMN\_DRAG\_MOVE\_EVENT

```ts
const COLUMN_DRAG_MOVE_EVENT: "columndragmousemove" = 'columndragmousemove';
```

### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:24](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L24)

***

## COLUMN\_DRAG\_START\_EVENT

```ts
const COLUMN_DRAG_START_EVENT: "columndragstart" = 'columndragstart';
```

### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:29](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L29)

***

## columnTypes

```ts
const columnTypes: DimensionCols[];
```

### Defined in

[src/store/index.ts:9](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/index.ts#L9)

***

## DATA\_COL

```ts
const DATA_COL: "data-rgCol" = 'data-rgCol';
```

### Defined in

[src/utils/consts.ts:4](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L4)

***

## DATA\_ROW

```ts
const DATA_ROW: "data-rgRow" = 'data-rgRow';
```

### Defined in

[src/utils/consts.ts:5](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L5)

***

## DEFAULT\_BLANK\_SEMANTICS

```ts
const DEFAULT_BLANK_SEMANTICS: Readonly<BlankSemantics>;
```

### Defined in

[src/plugins/filter/filter.blank.ts:3](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.blank.ts#L3)

***

## DEFAULT\_MIN\_ROW\_HEIGHT

```ts
const DEFAULT_MIN_ROW_HEIGHT: 20 = 20;
```

### Defined in

[src/plugins/row-resize/row-resize.utils.ts:12](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.utils.ts#L12)

***

## DISABLED\_CLASS

```ts
const DISABLED_CLASS: "disabled" = 'disabled';
```

### Defined in

[src/utils/consts.ts:7](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L7)

***

## DRAG\_ICON\_CLASS

```ts
const DRAG_ICON_CLASS: "revo-drag-icon" = 'revo-drag-icon';
```

### Defined in

[src/utils/consts.ts:15](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L15)

***

## DRAGG\_TEXT

```ts
const DRAGG_TEXT: "Draggable item" = 'Draggable item';
```

### Defined in

[src/utils/consts.ts:27](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L27)

***

## DRAGGABLE\_CLASS

```ts
const DRAGGABLE_CLASS: "revo-draggable" = 'revo-draggable';
```

### Defined in

[src/utils/consts.ts:16](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L16)

***

## EDIT\_INPUT\_WR

```ts
const EDIT_INPUT_WR: "edit-input-wrapper" = 'edit-input-wrapper';
```

### Defined in

[src/utils/consts.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L25)

***

## FILTE\_PANEL

```ts
const FILTE_PANEL: "revogr-filter-panel" = 'revogr-filter-panel';
```

### Defined in

[src/plugins/filter/filter.plugin.tsx:44](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.plugin.tsx#L44)

***

## FILTER\_BUTTON\_ACTIVE

```ts
const FILTER_BUTTON_ACTIVE: "active" = 'active';
```

### Defined in

[src/plugins/filter/filter.button.tsx:5](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L5)

***

## FILTER\_BUTTON\_CLASS

```ts
const FILTER_BUTTON_CLASS: "rv-filter" = 'rv-filter';
```

### Defined in

[src/plugins/filter/filter.button.tsx:4](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L4)

***

## FILTER\_CONFIG\_CHANGED\_EVENT

```ts
const FILTER_CONFIG_CHANGED_EVENT: "filterconfigchanged" = 'filterconfigchanged';
```

### Defined in

[src/plugins/filter/filter.plugin.tsx:43](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.plugin.tsx#L43)

***

## FILTER\_PROP

```ts
const FILTER_PROP: "hasFilter" = 'hasFilter';
```

### Defined in

[src/plugins/filter/filter.button.tsx:7](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L7)

***

## FILTER\_TRIMMED\_TYPE

```ts
const FILTER_TRIMMED_TYPE: "filter" = 'filter';
```

### Defined in

[src/plugins/filter/filter.plugin.tsx:42](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.plugin.tsx#L42)

***

## filterCoreFunctionsIndexedByType

```ts
const filterCoreFunctionsIndexedByType: Record<FilterType, LogicFunction>;
```

### Defined in

[src/plugins/filter/filter.indexed.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L13)

***

## filterNames

```ts
const filterNames: {
  begins: 'Begins with';
  contains: 'Contains';
  empty: 'Is blank';
  eq: 'Equal';
  eqN: '=';
  gt: '>';
  gte: '>=';
  lt: '<';
  lte: '<=';
  neqN: '!=';
  none: 'None';
  notContains: 'Does not contain';
  notEmpty: 'Is not blank';
  notEq: 'Not equal';
};
```

### Type declaration

| Name | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ |
| `begins` | `string` | 'Begins with' | [src/plugins/filter/filter.indexed.ts:56](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L56) |
| `contains` | `string` | 'Contains' | [src/plugins/filter/filter.indexed.ts:57](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L57) |
| `empty` | `string` | 'Is blank' | [src/plugins/filter/filter.indexed.ts:51](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L51) |
| `eq` | `string` | 'Equal' | [src/plugins/filter/filter.indexed.ts:54](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L54) |
| `eqN` | `string` | '=' | [src/plugins/filter/filter.indexed.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L60) |
| `gt` | `string` | '\>' | [src/plugins/filter/filter.indexed.ts:62](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L62) |
| `gte` | `string` | '\>=' | [src/plugins/filter/filter.indexed.ts:63](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L63) |
| `lt` | `string` | '\<' | [src/plugins/filter/filter.indexed.ts:64](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L64) |
| `lte` | `string` | '\<=' | [src/plugins/filter/filter.indexed.ts:65](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L65) |
| `neqN` | `string` | '!=' | [src/plugins/filter/filter.indexed.ts:61](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L61) |
| `none` | `string` | 'None' | [src/plugins/filter/filter.indexed.ts:50](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L50) |
| `notContains` | `string` | 'Does not contain' | [src/plugins/filter/filter.indexed.ts:58](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L58) |
| `notEmpty` | `string` | 'Is not blank' | [src/plugins/filter/filter.indexed.ts:52](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L52) |
| `notEq` | `string` | 'Not equal' | [src/plugins/filter/filter.indexed.ts:55](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L55) |

### Defined in

[src/plugins/filter/filter.indexed.ts:49](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L49)

***

## filterTypes

```ts
const filterTypes: Record<string, FilterType[]>;
```

### Defined in

[src/plugins/filter/filter.indexed.ts:34](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.indexed.ts#L34)

***

## FOCUS\_CLASS

```ts
const FOCUS_CLASS: "focused-cell" = 'focused-cell';
```

### Defined in

[src/utils/consts.ts:18](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L18)

***

## GRID\_INTERNALS

```ts
const GRID_INTERNALS: "__rvgr" = '__rvgr';
```

### Defined in

[src/utils/consts.ts:28](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L28)

***

## GROUP\_COLUMN\_PROP

```ts
const GROUP_COLUMN_PROP: "__rvgr-prop";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:10](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L10)

***

## GROUP\_DEPTH

```ts
const GROUP_DEPTH: "__rvgr-depth";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:4](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L4)

***

## GROUP\_EXPAND\_BTN

```ts
const GROUP_EXPAND_BTN: "group-expand";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:12](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L12)

***

## GROUP\_EXPAND\_EVENT

```ts
const GROUP_EXPAND_EVENT: "groupexpandclick";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L13)

***

## GROUP\_EXPANDED

```ts
const GROUP_EXPANDED: "__rvgr-expanded";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:9](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L9)

***

## GROUP\_ORIGINAL\_INDEX

```ts
const GROUP_ORIGINAL_INDEX: "__rvgr-original-index";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:11](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L11)

***

## GROUPING\_ROW\_TYPE

```ts
const GROUPING_ROW_TYPE: DimensionRows = 'rgRow';
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:15](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L15)

***

## HEADER\_ACTUAL\_ROW\_CLASS

```ts
const HEADER_ACTUAL_ROW_CLASS: "actual-rgRow" = 'actual-rgRow';
```

### Defined in

[src/utils/consts.ts:13](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L13)

***

## HEADER\_CLASS

```ts
const HEADER_CLASS: "rgHeaderCell" = 'rgHeaderCell';
```

### Defined in

[src/utils/consts.ts:10](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L10)

***

## HEADER\_ROW\_CLASS

```ts
const HEADER_ROW_CLASS: "header-rgRow" = 'header-rgRow';
```

### Defined in

[src/utils/consts.ts:12](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L12)

***

## HEADER\_SORTABLE\_CLASS

```ts
const HEADER_SORTABLE_CLASS: "sortable" = 'sortable';
```

### Defined in

[src/utils/consts.ts:11](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L11)

***

## highContrastDarkTheme

```ts
const highContrastDarkTheme: {
  colorScheme: 'dark';
  defaultRowSize: 40;
  name: 'highContrastDark';
  tokens: Partial<Record<
     | "primary"
     | "primaryTransparent"
     | "background"
     | "foreground"
     | "divider"
     | "shadow"
     | "text"
     | "border"
     | "headerBg"
     | "headerColor"
     | "headerBorder"
     | "headerFocusedBg"
     | "headerHoverBg"
     | "cellBorder"
     | "cellVerticalBorder"
     | "focusedBg"
     | "rowHover"
     | "rowHeadersBg"
     | "rowHeadersColor"
     | "cellDisabledBg"
     | "filterPanelBg"
     | "filterPanelBorder"
     | "filterPanelShadow"
     | "filterPanelInputBg"
     | "filterPanelDivider"
     | "filterPanelSelectBorder"
     | "filterPanelSelectBorderHover"
     | "filterPanelReorderAccent"
     | "filterPanelReorderColor"
     | "filterPanelText"
     | "filterPanelMutedText"
     | "filterPanelFocusRing"
     | "filterPanelIcon"
     | "filterPanelIconActive"
     | "filterPanelSelectArrow"
     | "filterPanelSelectArrowDisabled"
     | "fontFamily"
     | "fontSize"
     | "headerHeight"
     | "headerFontSize"
     | "headerFontWeight"
     | "headerTextTransform"
     | "headerTextAlign"
     | "cellTextAlign"
     | "headerPadding"
     | "cellPadding"
     | "selectionBorder"
     | "selectionBg"
     | "autofillHandleBg"
     | "autofillHandleBorder"
     | "rangeHandleBg"
     | "temporaryRangeBorder"
     | "temporarySelectionBorder"
     | "headerResizeHover"
     | "buttonText"
     | "buttonBg"
     | "buttonSuccessBg"
     | "buttonDangerBg"
     | "buttonOutlineBorder"
     | "buttonOutlineText", string>>;
};
```

High-contrast dark preset with luminous yellow and cyan interaction states.

### Type declaration

| Name | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ |
| `colorScheme` | `"dark"` | 'dark' | [src/themeManager/presets/high-contrast-dark.ts:77](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast-dark.ts#L77) |
| `defaultRowSize` | `number` | 40 | [src/themeManager/presets/high-contrast-dark.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast-dark.ts#L78) |
| `name` | `string` | 'highContrastDark' | [src/themeManager/presets/high-contrast-dark.ts:76](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast-dark.ts#L76) |
| `tokens` | `Partial`\<`Record`\< \| `"primary"` \| `"primaryTransparent"` \| `"background"` \| `"foreground"` \| `"divider"` \| `"shadow"` \| `"text"` \| `"border"` \| `"headerBg"` \| `"headerColor"` \| `"headerBorder"` \| `"headerFocusedBg"` \| `"headerHoverBg"` \| `"cellBorder"` \| `"cellVerticalBorder"` \| `"focusedBg"` \| `"rowHover"` \| `"rowHeadersBg"` \| `"rowHeadersColor"` \| `"cellDisabledBg"` \| `"filterPanelBg"` \| `"filterPanelBorder"` \| `"filterPanelShadow"` \| `"filterPanelInputBg"` \| `"filterPanelDivider"` \| `"filterPanelSelectBorder"` \| `"filterPanelSelectBorderHover"` \| `"filterPanelReorderAccent"` \| `"filterPanelReorderColor"` \| `"filterPanelText"` \| `"filterPanelMutedText"` \| `"filterPanelFocusRing"` \| `"filterPanelIcon"` \| `"filterPanelIconActive"` \| `"filterPanelSelectArrow"` \| `"filterPanelSelectArrowDisabled"` \| `"fontFamily"` \| `"fontSize"` \| `"headerHeight"` \| `"headerFontSize"` \| `"headerFontWeight"` \| `"headerTextTransform"` \| `"headerTextAlign"` \| `"cellTextAlign"` \| `"headerPadding"` \| `"cellPadding"` \| `"selectionBorder"` \| `"selectionBg"` \| `"autofillHandleBg"` \| `"autofillHandleBorder"` \| `"rangeHandleBg"` \| `"temporaryRangeBorder"` \| `"temporarySelectionBorder"` \| `"headerResizeHover"` \| `"buttonText"` \| `"buttonBg"` \| `"buttonSuccessBg"` \| `"buttonDangerBg"` \| `"buttonOutlineBorder"` \| `"buttonOutlineText"`, `string`\>\> | - | [src/themeManager/presets/high-contrast-dark.ts:79](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast-dark.ts#L79) |

### Defined in

[src/themeManager/presets/high-contrast-dark.ts:75](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast-dark.ts#L75)

***

## highContrastTheme

```ts
const highContrastTheme: {
  colorScheme: 'light';
  defaultRowSize: 40;
  name: 'highContrast';
  tokens: Partial<Record<
     | "primary"
     | "primaryTransparent"
     | "background"
     | "foreground"
     | "divider"
     | "shadow"
     | "text"
     | "border"
     | "headerBg"
     | "headerColor"
     | "headerBorder"
     | "headerFocusedBg"
     | "headerHoverBg"
     | "cellBorder"
     | "cellVerticalBorder"
     | "focusedBg"
     | "rowHover"
     | "rowHeadersBg"
     | "rowHeadersColor"
     | "cellDisabledBg"
     | "filterPanelBg"
     | "filterPanelBorder"
     | "filterPanelShadow"
     | "filterPanelInputBg"
     | "filterPanelDivider"
     | "filterPanelSelectBorder"
     | "filterPanelSelectBorderHover"
     | "filterPanelReorderAccent"
     | "filterPanelReorderColor"
     | "filterPanelText"
     | "filterPanelMutedText"
     | "filterPanelFocusRing"
     | "filterPanelIcon"
     | "filterPanelIconActive"
     | "filterPanelSelectArrow"
     | "filterPanelSelectArrowDisabled"
     | "fontFamily"
     | "fontSize"
     | "headerHeight"
     | "headerFontSize"
     | "headerFontWeight"
     | "headerTextTransform"
     | "headerTextAlign"
     | "cellTextAlign"
     | "headerPadding"
     | "cellPadding"
     | "selectionBorder"
     | "selectionBg"
     | "autofillHandleBg"
     | "autofillHandleBorder"
     | "rangeHandleBg"
     | "temporaryRangeBorder"
     | "temporarySelectionBorder"
     | "headerResizeHover"
     | "buttonText"
     | "buttonBg"
     | "buttonSuccessBg"
     | "buttonDangerBg"
     | "buttonOutlineBorder"
     | "buttonOutlineText", string>>;
};
```

High-contrast light preset with dark structure and vivid blue focus states.

### Type declaration

| Name | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ |
| `colorScheme` | `"light"` | 'light' | [src/themeManager/presets/high-contrast.ts:77](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast.ts#L77) |
| `defaultRowSize` | `number` | 40 | [src/themeManager/presets/high-contrast.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast.ts#L78) |
| `name` | `string` | 'highContrast' | [src/themeManager/presets/high-contrast.ts:76](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast.ts#L76) |
| `tokens` | `Partial`\<`Record`\< \| `"primary"` \| `"primaryTransparent"` \| `"background"` \| `"foreground"` \| `"divider"` \| `"shadow"` \| `"text"` \| `"border"` \| `"headerBg"` \| `"headerColor"` \| `"headerBorder"` \| `"headerFocusedBg"` \| `"headerHoverBg"` \| `"cellBorder"` \| `"cellVerticalBorder"` \| `"focusedBg"` \| `"rowHover"` \| `"rowHeadersBg"` \| `"rowHeadersColor"` \| `"cellDisabledBg"` \| `"filterPanelBg"` \| `"filterPanelBorder"` \| `"filterPanelShadow"` \| `"filterPanelInputBg"` \| `"filterPanelDivider"` \| `"filterPanelSelectBorder"` \| `"filterPanelSelectBorderHover"` \| `"filterPanelReorderAccent"` \| `"filterPanelReorderColor"` \| `"filterPanelText"` \| `"filterPanelMutedText"` \| `"filterPanelFocusRing"` \| `"filterPanelIcon"` \| `"filterPanelIconActive"` \| `"filterPanelSelectArrow"` \| `"filterPanelSelectArrowDisabled"` \| `"fontFamily"` \| `"fontSize"` \| `"headerHeight"` \| `"headerFontSize"` \| `"headerFontWeight"` \| `"headerTextTransform"` \| `"headerTextAlign"` \| `"cellTextAlign"` \| `"headerPadding"` \| `"cellPadding"` \| `"selectionBorder"` \| `"selectionBg"` \| `"autofillHandleBg"` \| `"autofillHandleBorder"` \| `"rangeHandleBg"` \| `"temporaryRangeBorder"` \| `"temporarySelectionBorder"` \| `"headerResizeHover"` \| `"buttonText"` \| `"buttonBg"` \| `"buttonSuccessBg"` \| `"buttonDangerBg"` \| `"buttonOutlineBorder"` \| `"buttonOutlineText"`, `string`\>\> | - | [src/themeManager/presets/high-contrast.ts:79](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast.ts#L79) |

### Defined in

[src/themeManager/presets/high-contrast.ts:75](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/high-contrast.ts#L75)

***

## highContrastThemeDefinitions

```ts
const highContrastThemeDefinitions: ({
  colorScheme: 'light';
  defaultRowSize: 40;
  name: 'highContrast';
  tokens: Partial<Record<
     | "primary"
     | "primaryTransparent"
     | "background"
     | "foreground"
     | "divider"
     | "shadow"
     | "text"
     | "border"
     | "headerBg"
     | "headerColor"
     | "headerBorder"
     | "headerFocusedBg"
     | "headerHoverBg"
     | "cellBorder"
     | "cellVerticalBorder"
     | "focusedBg"
     | "rowHover"
     | "rowHeadersBg"
     | "rowHeadersColor"
     | "cellDisabledBg"
     | "filterPanelBg"
     | "filterPanelBorder"
     | "filterPanelShadow"
     | "filterPanelInputBg"
     | "filterPanelDivider"
     | "filterPanelSelectBorder"
     | "filterPanelSelectBorderHover"
     | "filterPanelReorderAccent"
     | "filterPanelReorderColor"
     | "filterPanelText"
     | "filterPanelMutedText"
     | "filterPanelFocusRing"
     | "filterPanelIcon"
     | "filterPanelIconActive"
     | "filterPanelSelectArrow"
     | "filterPanelSelectArrowDisabled"
     | "fontFamily"
     | "fontSize"
     | "headerHeight"
     | "headerFontSize"
     | "headerFontWeight"
     | "headerTextTransform"
     | "headerTextAlign"
     | "cellTextAlign"
     | "headerPadding"
     | "cellPadding"
     | "selectionBorder"
     | "selectionBg"
     | "autofillHandleBg"
     | "autofillHandleBorder"
     | "rangeHandleBg"
     | "temporaryRangeBorder"
     | "temporarySelectionBorder"
     | "headerResizeHover"
     | "buttonText"
     | "buttonBg"
     | "buttonSuccessBg"
     | "buttonDangerBg"
     | "buttonOutlineBorder"
     | "buttonOutlineText", string>>;
 } | {
  colorScheme: 'dark';
  defaultRowSize: 40;
  name: 'highContrastDark';
  tokens: Partial<Record<
     | "primary"
     | "primaryTransparent"
     | "background"
     | "foreground"
     | "divider"
     | "shadow"
     | "text"
     | "border"
     | "headerBg"
     | "headerColor"
     | "headerBorder"
     | "headerFocusedBg"
     | "headerHoverBg"
     | "cellBorder"
     | "cellVerticalBorder"
     | "focusedBg"
     | "rowHover"
     | "rowHeadersBg"
     | "rowHeadersColor"
     | "cellDisabledBg"
     | "filterPanelBg"
     | "filterPanelBorder"
     | "filterPanelShadow"
     | "filterPanelInputBg"
     | "filterPanelDivider"
     | "filterPanelSelectBorder"
     | "filterPanelSelectBorderHover"
     | "filterPanelReorderAccent"
     | "filterPanelReorderColor"
     | "filterPanelText"
     | "filterPanelMutedText"
     | "filterPanelFocusRing"
     | "filterPanelIcon"
     | "filterPanelIconActive"
     | "filterPanelSelectArrow"
     | "filterPanelSelectArrowDisabled"
     | "fontFamily"
     | "fontSize"
     | "headerHeight"
     | "headerFontSize"
     | "headerFontWeight"
     | "headerTextTransform"
     | "headerTextAlign"
     | "cellTextAlign"
     | "headerPadding"
     | "cellPadding"
     | "selectionBorder"
     | "selectionBg"
     | "autofillHandleBg"
     | "autofillHandleBorder"
     | "rangeHandleBg"
     | "temporaryRangeBorder"
     | "temporarySelectionBorder"
     | "headerResizeHover"
     | "buttonText"
     | "buttonBg"
     | "buttonSuccessBg"
     | "buttonDangerBg"
     | "buttonOutlineBorder"
     | "buttonOutlineText", string>>;
 })[];
```

Accessible light and dark high-contrast choices.

### Defined in

[src/themeManager/presets/index.ts:14](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/index.ts#L14)

***

## midnightTheme

```ts
const midnightTheme: {
  colorScheme: 'dark';
  defaultRowSize: 40;
  name: 'midnight';
  tokens: Partial<Record<
     | "primary"
     | "primaryTransparent"
     | "background"
     | "foreground"
     | "divider"
     | "shadow"
     | "text"
     | "border"
     | "headerBg"
     | "headerColor"
     | "headerBorder"
     | "headerFocusedBg"
     | "headerHoverBg"
     | "cellBorder"
     | "cellVerticalBorder"
     | "focusedBg"
     | "rowHover"
     | "rowHeadersBg"
     | "rowHeadersColor"
     | "cellDisabledBg"
     | "filterPanelBg"
     | "filterPanelBorder"
     | "filterPanelShadow"
     | "filterPanelInputBg"
     | "filterPanelDivider"
     | "filterPanelSelectBorder"
     | "filterPanelSelectBorderHover"
     | "filterPanelReorderAccent"
     | "filterPanelReorderColor"
     | "filterPanelText"
     | "filterPanelMutedText"
     | "filterPanelFocusRing"
     | "filterPanelIcon"
     | "filterPanelIconActive"
     | "filterPanelSelectArrow"
     | "filterPanelSelectArrowDisabled"
     | "fontFamily"
     | "fontSize"
     | "headerHeight"
     | "headerFontSize"
     | "headerFontWeight"
     | "headerTextTransform"
     | "headerTextAlign"
     | "cellTextAlign"
     | "headerPadding"
     | "cellPadding"
     | "selectionBorder"
     | "selectionBg"
     | "autofillHandleBg"
     | "autofillHandleBorder"
     | "rangeHandleBg"
     | "temporaryRangeBorder"
     | "temporarySelectionBorder"
     | "headerResizeHover"
     | "buttonText"
     | "buttonBg"
     | "buttonSuccessBg"
     | "buttonDangerBg"
     | "buttonOutlineBorder"
     | "buttonOutlineText", string>>;
};
```

Deep navy preset with cyan selection and violet action accents.

### Type declaration

| Name | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ |
| `colorScheme` | `"dark"` | 'dark' | [src/themeManager/presets/midnight.ts:77](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/midnight.ts#L77) |
| `defaultRowSize` | `number` | 40 | [src/themeManager/presets/midnight.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/midnight.ts#L78) |
| `name` | `string` | 'midnight' | [src/themeManager/presets/midnight.ts:76](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/midnight.ts#L76) |
| `tokens` | `Partial`\<`Record`\< \| `"primary"` \| `"primaryTransparent"` \| `"background"` \| `"foreground"` \| `"divider"` \| `"shadow"` \| `"text"` \| `"border"` \| `"headerBg"` \| `"headerColor"` \| `"headerBorder"` \| `"headerFocusedBg"` \| `"headerHoverBg"` \| `"cellBorder"` \| `"cellVerticalBorder"` \| `"focusedBg"` \| `"rowHover"` \| `"rowHeadersBg"` \| `"rowHeadersColor"` \| `"cellDisabledBg"` \| `"filterPanelBg"` \| `"filterPanelBorder"` \| `"filterPanelShadow"` \| `"filterPanelInputBg"` \| `"filterPanelDivider"` \| `"filterPanelSelectBorder"` \| `"filterPanelSelectBorderHover"` \| `"filterPanelReorderAccent"` \| `"filterPanelReorderColor"` \| `"filterPanelText"` \| `"filterPanelMutedText"` \| `"filterPanelFocusRing"` \| `"filterPanelIcon"` \| `"filterPanelIconActive"` \| `"filterPanelSelectArrow"` \| `"filterPanelSelectArrowDisabled"` \| `"fontFamily"` \| `"fontSize"` \| `"headerHeight"` \| `"headerFontSize"` \| `"headerFontWeight"` \| `"headerTextTransform"` \| `"headerTextAlign"` \| `"cellTextAlign"` \| `"headerPadding"` \| `"cellPadding"` \| `"selectionBorder"` \| `"selectionBg"` \| `"autofillHandleBg"` \| `"autofillHandleBorder"` \| `"rangeHandleBg"` \| `"temporaryRangeBorder"` \| `"temporarySelectionBorder"` \| `"headerResizeHover"` \| `"buttonText"` \| `"buttonBg"` \| `"buttonSuccessBg"` \| `"buttonDangerBg"` \| `"buttonOutlineBorder"` \| `"buttonOutlineText"`, `string`\>\> | - | [src/themeManager/presets/midnight.ts:79](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/midnight.ts#L79) |

### Defined in

[src/themeManager/presets/midnight.ts:75](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/midnight.ts#L75)

***

## MIN\_COL\_SIZE

```ts
const MIN_COL_SIZE: 30 = 30;
```

### Defined in

[src/utils/consts.ts:1](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L1)

***

## MOBILE\_CLASS

```ts
const MOBILE_CLASS: "mobile-handler" = 'mobile-handler';
```

### Defined in

[src/utils/consts.ts:20](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L20)

***

## modernThemeDefinitions

```ts
const modernThemeDefinitions: ({
  colorScheme: 'light';
  defaultRowSize: 38;
  name: 'ocean';
  tokens: Partial<Record<
     | "primary"
     | "primaryTransparent"
     | "background"
     | "foreground"
     | "divider"
     | "shadow"
     | "text"
     | "border"
     | "headerBg"
     | "headerColor"
     | "headerBorder"
     | "headerFocusedBg"
     | "headerHoverBg"
     | "cellBorder"
     | "cellVerticalBorder"
     | "focusedBg"
     | "rowHover"
     | "rowHeadersBg"
     | "rowHeadersColor"
     | "cellDisabledBg"
     | "filterPanelBg"
     | "filterPanelBorder"
     | "filterPanelShadow"
     | "filterPanelInputBg"
     | "filterPanelDivider"
     | "filterPanelSelectBorder"
     | "filterPanelSelectBorderHover"
     | "filterPanelReorderAccent"
     | "filterPanelReorderColor"
     | "filterPanelText"
     | "filterPanelMutedText"
     | "filterPanelFocusRing"
     | "filterPanelIcon"
     | "filterPanelIconActive"
     | "filterPanelSelectArrow"
     | "filterPanelSelectArrowDisabled"
     | "fontFamily"
     | "fontSize"
     | "headerHeight"
     | "headerFontSize"
     | "headerFontWeight"
     | "headerTextTransform"
     | "headerTextAlign"
     | "cellTextAlign"
     | "headerPadding"
     | "cellPadding"
     | "selectionBorder"
     | "selectionBg"
     | "autofillHandleBg"
     | "autofillHandleBorder"
     | "rangeHandleBg"
     | "temporaryRangeBorder"
     | "temporarySelectionBorder"
     | "headerResizeHover"
     | "buttonText"
     | "buttonBg"
     | "buttonSuccessBg"
     | "buttonDangerBg"
     | "buttonOutlineBorder"
     | "buttonOutlineText", string>>;
 } | {
  colorScheme: 'dark';
  defaultRowSize: 40;
  name: 'midnight';
  tokens: Partial<Record<
     | "primary"
     | "primaryTransparent"
     | "background"
     | "foreground"
     | "divider"
     | "shadow"
     | "text"
     | "border"
     | "headerBg"
     | "headerColor"
     | "headerBorder"
     | "headerFocusedBg"
     | "headerHoverBg"
     | "cellBorder"
     | "cellVerticalBorder"
     | "focusedBg"
     | "rowHover"
     | "rowHeadersBg"
     | "rowHeadersColor"
     | "cellDisabledBg"
     | "filterPanelBg"
     | "filterPanelBorder"
     | "filterPanelShadow"
     | "filterPanelInputBg"
     | "filterPanelDivider"
     | "filterPanelSelectBorder"
     | "filterPanelSelectBorderHover"
     | "filterPanelReorderAccent"
     | "filterPanelReorderColor"
     | "filterPanelText"
     | "filterPanelMutedText"
     | "filterPanelFocusRing"
     | "filterPanelIcon"
     | "filterPanelIconActive"
     | "filterPanelSelectArrow"
     | "filterPanelSelectArrowDisabled"
     | "fontFamily"
     | "fontSize"
     | "headerHeight"
     | "headerFontSize"
     | "headerFontWeight"
     | "headerTextTransform"
     | "headerTextAlign"
     | "cellTextAlign"
     | "headerPadding"
     | "cellPadding"
     | "selectionBorder"
     | "selectionBg"
     | "autofillHandleBg"
     | "autofillHandleBorder"
     | "rangeHandleBg"
     | "temporaryRangeBorder"
     | "temporarySelectionBorder"
     | "headerResizeHover"
     | "buttonText"
     | "buttonBg"
     | "buttonSuccessBg"
     | "buttonDangerBg"
     | "buttonOutlineBorder"
     | "buttonOutlineText", string>>;
 })[];
```

Ready-to-register modern presets. Presets remain opt-in and per grid.

### Defined in

[src/themeManager/presets/index.ts:20](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/index.ts#L20)

***

## oceanTheme

```ts
const oceanTheme: {
  colorScheme: 'light';
  defaultRowSize: 38;
  name: 'ocean';
  tokens: Partial<Record<
     | "primary"
     | "primaryTransparent"
     | "background"
     | "foreground"
     | "divider"
     | "shadow"
     | "text"
     | "border"
     | "headerBg"
     | "headerColor"
     | "headerBorder"
     | "headerFocusedBg"
     | "headerHoverBg"
     | "cellBorder"
     | "cellVerticalBorder"
     | "focusedBg"
     | "rowHover"
     | "rowHeadersBg"
     | "rowHeadersColor"
     | "cellDisabledBg"
     | "filterPanelBg"
     | "filterPanelBorder"
     | "filterPanelShadow"
     | "filterPanelInputBg"
     | "filterPanelDivider"
     | "filterPanelSelectBorder"
     | "filterPanelSelectBorderHover"
     | "filterPanelReorderAccent"
     | "filterPanelReorderColor"
     | "filterPanelText"
     | "filterPanelMutedText"
     | "filterPanelFocusRing"
     | "filterPanelIcon"
     | "filterPanelIconActive"
     | "filterPanelSelectArrow"
     | "filterPanelSelectArrowDisabled"
     | "fontFamily"
     | "fontSize"
     | "headerHeight"
     | "headerFontSize"
     | "headerFontWeight"
     | "headerTextTransform"
     | "headerTextAlign"
     | "cellTextAlign"
     | "headerPadding"
     | "cellPadding"
     | "selectionBorder"
     | "selectionBg"
     | "autofillHandleBg"
     | "autofillHandleBorder"
     | "rangeHandleBg"
     | "temporaryRangeBorder"
     | "temporarySelectionBorder"
     | "headerResizeHover"
     | "buttonText"
     | "buttonBg"
     | "buttonSuccessBg"
     | "buttonDangerBg"
     | "buttonOutlineBorder"
     | "buttonOutlineText", string>>;
};
```

Bright blue and slate preset for data-heavy daytime interfaces.

### Type declaration

| Name | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ |
| `colorScheme` | `"light"` | 'light' | [src/themeManager/presets/ocean.ts:77](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/ocean.ts#L77) |
| `defaultRowSize` | `number` | 38 | [src/themeManager/presets/ocean.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/ocean.ts#L78) |
| `name` | `string` | 'ocean' | [src/themeManager/presets/ocean.ts:76](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/ocean.ts#L76) |
| `tokens` | `Partial`\<`Record`\< \| `"primary"` \| `"primaryTransparent"` \| `"background"` \| `"foreground"` \| `"divider"` \| `"shadow"` \| `"text"` \| `"border"` \| `"headerBg"` \| `"headerColor"` \| `"headerBorder"` \| `"headerFocusedBg"` \| `"headerHoverBg"` \| `"cellBorder"` \| `"cellVerticalBorder"` \| `"focusedBg"` \| `"rowHover"` \| `"rowHeadersBg"` \| `"rowHeadersColor"` \| `"cellDisabledBg"` \| `"filterPanelBg"` \| `"filterPanelBorder"` \| `"filterPanelShadow"` \| `"filterPanelInputBg"` \| `"filterPanelDivider"` \| `"filterPanelSelectBorder"` \| `"filterPanelSelectBorderHover"` \| `"filterPanelReorderAccent"` \| `"filterPanelReorderColor"` \| `"filterPanelText"` \| `"filterPanelMutedText"` \| `"filterPanelFocusRing"` \| `"filterPanelIcon"` \| `"filterPanelIconActive"` \| `"filterPanelSelectArrow"` \| `"filterPanelSelectArrowDisabled"` \| `"fontFamily"` \| `"fontSize"` \| `"headerHeight"` \| `"headerFontSize"` \| `"headerFontWeight"` \| `"headerTextTransform"` \| `"headerTextAlign"` \| `"cellTextAlign"` \| `"headerPadding"` \| `"cellPadding"` \| `"selectionBorder"` \| `"selectionBg"` \| `"autofillHandleBg"` \| `"autofillHandleBorder"` \| `"rangeHandleBg"` \| `"temporaryRangeBorder"` \| `"temporarySelectionBorder"` \| `"headerResizeHover"` \| `"buttonText"` \| `"buttonBg"` \| `"buttonSuccessBg"` \| `"buttonDangerBg"` \| `"buttonOutlineBorder"` \| `"buttonOutlineText"`, `string`\>\> | - | [src/themeManager/presets/ocean.ts:79](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/ocean.ts#L79) |

### Defined in

[src/themeManager/presets/ocean.ts:75](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/themeManager/presets/ocean.ts#L75)

***

## PLUGIN\_SETUP

```ts
const PLUGIN_SETUP: unique symbol;
```

Marks a plugin definition created by `definePlugin`.
Registered with `Symbol.for` so definitions stay recognisable when more than
one copy of RevoGrid is bundled (for example a framework wrapper and the core package).

### Defined in

[src/plugins/define.plugin.ts:9](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/define.plugin.ts#L9)

***

## PSEUDO\_GROUP\_COLUMN

```ts
const PSEUDO_GROUP_COLUMN: "__rvgr-column";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:8](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L8)

***

## PSEUDO\_GROUP\_ITEM

```ts
const PSEUDO_GROUP_ITEM: "__rvgr-name";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:5](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L5)

***

## PSEUDO\_GROUP\_ITEM\_ID

```ts
const PSEUDO_GROUP_ITEM_ID: "__rvgr-id";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:6](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L6)

***

## PSEUDO\_GROUP\_ITEM\_VALUE

```ts
const PSEUDO_GROUP_ITEM_VALUE: "__rvgr-value";
```

### Defined in

[src/plugins/groupingRow/grouping.const.ts:7](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.const.ts#L7)

***

## REORDER\_BUTTON

```ts
const REORDER_BUTTON: "reorder-button" = 'reorder-button';
```

### Defined in

[src/plugins/filter/filter.button.tsx:10](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L10)

***

## RESIZE\_INTERVAL

```ts
const RESIZE_INTERVAL: 40 = 40;
```

### Defined in

[src/utils/consts.ts:2](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L2)

***

## REVOGRID\_EVENTS

```ts
const REVOGRID_EVENTS: Map<RevogridEvents, RevogridEvents>;
```

### Defined in

[src/types/events.ts:120](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/events.ts#L120)

***

## ROW\_FOCUSED\_CLASS

```ts
const ROW_FOCUSED_CLASS: "focused-rgRow" = 'focused-rgRow';
```

### Defined in

[src/utils/consts.ts:29](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L29)

***

## ROW\_HEADER\_TYPE

```ts
const ROW_HEADER_TYPE: "rowHeaders" = 'rowHeaders';
```

### Defined in

[src/utils/consts.ts:9](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L9)

***

## ROW\_RESIZE\_CANCEL\_EVENT

```ts
const ROW_RESIZE_CANCEL_EVENT: "rowresizecancel" = 'rowresizecancel';
```

### Defined in

[src/plugins/row-resize/row-resize.plugin.tsx:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.plugin.tsx#L33)

***

## ROW\_RESIZE\_EVENT

```ts
const ROW_RESIZE_EVENT: "rowresize" = 'rowresize';
```

### Defined in

[src/plugins/row-resize/row-resize.plugin.tsx:31](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.plugin.tsx#L31)

***

## ROW\_RESIZE\_HANDLE\_CLASS

```ts
const ROW_RESIZE_HANDLE_CLASS: "row-resize-handle" = 'row-resize-handle';
```

### Defined in

[src/plugins/row-resize/row-resize.plugin.tsx:29](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.plugin.tsx#L29)

***

## rowTypes

```ts
const rowTypes: DimensionRows[];
```

### Defined in

[src/store/index.ts:8](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/index.ts#L8)

***

## SELECTION\_BORDER\_CLASS

```ts
const SELECTION_BORDER_CLASS: "selection-border-range" = 'selection-border-range';
```

### Defined in

[src/utils/consts.ts:19](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L19)

***

## themeTokenCssVariables

```ts
const themeTokenCssVariables: {
  autofillHandleBg: '--revo-grid-autofill-handle-bg';
  autofillHandleBorder: '--revo-grid-autofill-handle-border';
  background: '--revo-grid-background';
  border: '--revo-grid-border';
  buttonBg: '--revo-grid-button-bg';
  buttonDangerBg: '--revo-grid-button-danger-bg';
  buttonOutlineBorder: '--revo-grid-button-outline-border';
  buttonOutlineText: '--revo-grid-button-outline-text';
  buttonSuccessBg: '--revo-grid-button-success-bg';
  buttonText: '--revo-grid-button-text';
  cellBorder: '--revo-grid-cell-border';
  cellDisabledBg: '--revo-grid-cell-disabled-bg';
  cellPadding: '--revo-grid-cell-padding';
  cellTextAlign: '--revo-grid-cell-text-align';
  cellVerticalBorder: '--revo-grid-cell-vertical-border';
  divider: '--revo-grid-divider';
  filterPanelBg: '--revo-grid-filter-panel-bg';
  filterPanelBorder: '--revo-grid-filter-panel-border';
  filterPanelDivider: '--revo-grid-filter-panel-divider';
  filterPanelFocusRing: '--revo-grid-filter-panel-focus-ring';
  filterPanelIcon: '--revo-grid-filter-panel-icon';
  filterPanelIconActive: '--revo-grid-filter-panel-icon-active';
  filterPanelInputBg: '--revo-grid-filter-panel-input-bg';
  filterPanelMutedText: '--revo-grid-filter-panel-muted-text';
  filterPanelReorderAccent: '--revo-grid-filter-panel-reorder-accent';
  filterPanelReorderColor: '--revo-grid-filter-panel-reorder-color';
  filterPanelSelectArrow: '--revo-grid-filter-panel-select-arrow';
  filterPanelSelectArrowDisabled: '--revo-grid-filter-panel-select-arrow-disabled';
  filterPanelSelectBorder: '--revo-grid-filter-panel-select-border';
  filterPanelSelectBorderHover: '--revo-grid-filter-panel-select-border-hover';
  filterPanelShadow: '--revo-grid-filter-panel-shadow';
  filterPanelText: '--revo-grid-filter-panel-text';
  focusedBg: '--revo-grid-focused-bg';
  fontFamily: '--revo-grid-font-family';
  fontSize: '--revo-grid-font-size';
  foreground: '--revo-grid-foreground';
  headerBg: '--revo-grid-header-bg';
  headerBorder: '--revo-grid-header-border';
  headerColor: '--revo-grid-header-color';
  headerFocusedBg: '--revo-grid-header-focused-bg';
  headerFontSize: '--revo-grid-header-font-size';
  headerFontWeight: '--revo-grid-header-font-weight';
  headerHeight: '--revo-grid-header-height';
  headerHoverBg: '--revo-grid-header-hover-bg';
  headerPadding: '--revo-grid-header-padding';
  headerResizeHover: '--revo-grid-header-resize-hover';
  headerTextAlign: '--revo-grid-header-text-align';
  headerTextTransform: '--revo-grid-header-text-transform';
  primary: '--revo-grid-primary';
  primaryTransparent: '--revo-grid-primary-transparent';
  rangeHandleBg: '--revo-grid-range-handle-bg';
  rowHeadersBg: '--revo-grid-row-headers-bg';
  rowHeadersColor: '--revo-grid-row-headers-color';
  rowHover: '--revo-grid-row-hover';
  selectionBg: '--revo-grid-selection-bg';
  selectionBorder: '--revo-grid-selection-border';
  shadow: '--revo-grid-shadow';
  temporaryRangeBorder: '--revo-grid-temporary-range-border';
  temporarySelectionBorder: '--revo-grid-temporary-selection-border';
  text: '--revo-grid-text';
};
```

Public theme tokens and their CSS custom-property counterparts.
Keep this map as the single source of truth for typed theme definitions.

### Type declaration

| Name | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ |
| `autofillHandleBg` | `"--revo-grid-autofill-handle-bg"` | '--revo-grid-autofill-handle-bg' | [src/types/theme.ts:72](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L72) |
| `autofillHandleBorder` | `"--revo-grid-autofill-handle-border"` | '--revo-grid-autofill-handle-border' | [src/types/theme.ts:73](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L73) |
| `background` | `"--revo-grid-background"` | '--revo-grid-background' | [src/types/theme.ts:25](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L25) |
| `border` | `"--revo-grid-border"` | '--revo-grid-border' | [src/types/theme.ts:30](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L30) |
| `buttonBg` | `"--revo-grid-button-bg"` | '--revo-grid-button-bg' | [src/types/theme.ts:79](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L79) |
| `buttonDangerBg` | `"--revo-grid-button-danger-bg"` | '--revo-grid-button-danger-bg' | [src/types/theme.ts:81](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L81) |
| `buttonOutlineBorder` | `"--revo-grid-button-outline-border"` | '--revo-grid-button-outline-border' | [src/types/theme.ts:82](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L82) |
| `buttonOutlineText` | `"--revo-grid-button-outline-text"` | '--revo-grid-button-outline-text' | [src/types/theme.ts:83](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L83) |
| `buttonSuccessBg` | `"--revo-grid-button-success-bg"` | '--revo-grid-button-success-bg' | [src/types/theme.ts:80](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L80) |
| `buttonText` | `"--revo-grid-button-text"` | '--revo-grid-button-text' | [src/types/theme.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L78) |
| `cellBorder` | `"--revo-grid-cell-border"` | '--revo-grid-cell-border' | [src/types/theme.ts:36](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L36) |
| `cellDisabledBg` | `"--revo-grid-cell-disabled-bg"` | '--revo-grid-cell-disabled-bg' | [src/types/theme.ts:42](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L42) |
| `cellPadding` | `"--revo-grid-cell-padding"` | '--revo-grid-cell-padding' | [src/types/theme.ts:69](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L69) |
| `cellTextAlign` | `"--revo-grid-cell-text-align"` | '--revo-grid-cell-text-align' | [src/types/theme.ts:67](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L67) |
| `cellVerticalBorder` | `"--revo-grid-cell-vertical-border"` | '--revo-grid-cell-vertical-border' | [src/types/theme.ts:37](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L37) |
| `divider` | `"--revo-grid-divider"` | '--revo-grid-divider' | [src/types/theme.ts:27](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L27) |
| `filterPanelBg` | `"--revo-grid-filter-panel-bg"` | '--revo-grid-filter-panel-bg' | [src/types/theme.ts:43](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L43) |
| `filterPanelBorder` | `"--revo-grid-filter-panel-border"` | '--revo-grid-filter-panel-border' | [src/types/theme.ts:44](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L44) |
| `filterPanelDivider` | `"--revo-grid-filter-panel-divider"` | '--revo-grid-filter-panel-divider' | [src/types/theme.ts:47](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L47) |
| `filterPanelFocusRing` | `"--revo-grid-filter-panel-focus-ring"` | '--revo-grid-filter-panel-focus-ring' | [src/types/theme.ts:54](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L54) |
| `filterPanelIcon` | `"--revo-grid-filter-panel-icon"` | '--revo-grid-filter-panel-icon' | [src/types/theme.ts:55](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L55) |
| `filterPanelIconActive` | `"--revo-grid-filter-panel-icon-active"` | '--revo-grid-filter-panel-icon-active' | [src/types/theme.ts:56](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L56) |
| `filterPanelInputBg` | `"--revo-grid-filter-panel-input-bg"` | '--revo-grid-filter-panel-input-bg' | [src/types/theme.ts:46](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L46) |
| `filterPanelMutedText` | `"--revo-grid-filter-panel-muted-text"` | '--revo-grid-filter-panel-muted-text' | [src/types/theme.ts:53](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L53) |
| `filterPanelReorderAccent` | `"--revo-grid-filter-panel-reorder-accent"` | '--revo-grid-filter-panel-reorder-accent' | [src/types/theme.ts:50](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L50) |
| `filterPanelReorderColor` | `"--revo-grid-filter-panel-reorder-color"` | '--revo-grid-filter-panel-reorder-color' | [src/types/theme.ts:51](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L51) |
| `filterPanelSelectArrow` | `"--revo-grid-filter-panel-select-arrow"` | '--revo-grid-filter-panel-select-arrow' | [src/types/theme.ts:57](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L57) |
| `filterPanelSelectArrowDisabled` | `"--revo-grid-filter-panel-select-arrow-disabled"` | '--revo-grid-filter-panel-select-arrow-disabled' | [src/types/theme.ts:58](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L58) |
| `filterPanelSelectBorder` | `"--revo-grid-filter-panel-select-border"` | '--revo-grid-filter-panel-select-border' | [src/types/theme.ts:48](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L48) |
| `filterPanelSelectBorderHover` | `"--revo-grid-filter-panel-select-border-hover"` | '--revo-grid-filter-panel-select-border-hover' | [src/types/theme.ts:49](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L49) |
| `filterPanelShadow` | `"--revo-grid-filter-panel-shadow"` | '--revo-grid-filter-panel-shadow' | [src/types/theme.ts:45](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L45) |
| `filterPanelText` | `"--revo-grid-filter-panel-text"` | '--revo-grid-filter-panel-text' | [src/types/theme.ts:52](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L52) |
| `focusedBg` | `"--revo-grid-focused-bg"` | '--revo-grid-focused-bg' | [src/types/theme.ts:38](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L38) |
| `fontFamily` | `"--revo-grid-font-family"` | '--revo-grid-font-family' | [src/types/theme.ts:60](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L60) |
| `fontSize` | `"--revo-grid-font-size"` | '--revo-grid-font-size' | [src/types/theme.ts:61](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L61) |
| `foreground` | `"--revo-grid-foreground"` | '--revo-grid-foreground' | [src/types/theme.ts:26](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L26) |
| `headerBg` | `"--revo-grid-header-bg"` | '--revo-grid-header-bg' | [src/types/theme.ts:31](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L31) |
| `headerBorder` | `"--revo-grid-header-border"` | '--revo-grid-header-border' | [src/types/theme.ts:33](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L33) |
| `headerColor` | `"--revo-grid-header-color"` | '--revo-grid-header-color' | [src/types/theme.ts:32](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L32) |
| `headerFocusedBg` | `"--revo-grid-header-focused-bg"` | '--revo-grid-header-focused-bg' | [src/types/theme.ts:34](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L34) |
| `headerFontSize` | `"--revo-grid-header-font-size"` | '--revo-grid-header-font-size' | [src/types/theme.ts:63](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L63) |
| `headerFontWeight` | `"--revo-grid-header-font-weight"` | '--revo-grid-header-font-weight' | [src/types/theme.ts:64](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L64) |
| `headerHeight` | `"--revo-grid-header-height"` | '--revo-grid-header-height' | [src/types/theme.ts:62](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L62) |
| `headerHoverBg` | `"--revo-grid-header-hover-bg"` | '--revo-grid-header-hover-bg' | [src/types/theme.ts:35](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L35) |
| `headerPadding` | `"--revo-grid-header-padding"` | '--revo-grid-header-padding' | [src/types/theme.ts:68](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L68) |
| `headerResizeHover` | `"--revo-grid-header-resize-hover"` | '--revo-grid-header-resize-hover' | [src/types/theme.ts:77](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L77) |
| `headerTextAlign` | `"--revo-grid-header-text-align"` | '--revo-grid-header-text-align' | [src/types/theme.ts:66](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L66) |
| `headerTextTransform` | `"--revo-grid-header-text-transform"` | '--revo-grid-header-text-transform' | [src/types/theme.ts:65](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L65) |
| `primary` | `"--revo-grid-primary"` | '--revo-grid-primary' | [src/types/theme.ts:23](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L23) |
| `primaryTransparent` | `"--revo-grid-primary-transparent"` | '--revo-grid-primary-transparent' | [src/types/theme.ts:24](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L24) |
| `rangeHandleBg` | `"--revo-grid-range-handle-bg"` | '--revo-grid-range-handle-bg' | [src/types/theme.ts:74](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L74) |
| `rowHeadersBg` | `"--revo-grid-row-headers-bg"` | '--revo-grid-row-headers-bg' | [src/types/theme.ts:40](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L40) |
| `rowHeadersColor` | `"--revo-grid-row-headers-color"` | '--revo-grid-row-headers-color' | [src/types/theme.ts:41](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L41) |
| `rowHover` | `"--revo-grid-row-hover"` | '--revo-grid-row-hover' | [src/types/theme.ts:39](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L39) |
| `selectionBg` | `"--revo-grid-selection-bg"` | '--revo-grid-selection-bg' | [src/types/theme.ts:71](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L71) |
| `selectionBorder` | `"--revo-grid-selection-border"` | '--revo-grid-selection-border' | [src/types/theme.ts:70](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L70) |
| `shadow` | `"--revo-grid-shadow"` | '--revo-grid-shadow' | [src/types/theme.ts:28](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L28) |
| `temporaryRangeBorder` | `"--revo-grid-temporary-range-border"` | '--revo-grid-temporary-range-border' | [src/types/theme.ts:75](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L75) |
| `temporarySelectionBorder` | `"--revo-grid-temporary-selection-border"` | '--revo-grid-temporary-selection-border' | [src/types/theme.ts:76](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L76) |
| `text` | `"--revo-grid-text"` | '--revo-grid-text' | [src/types/theme.ts:29](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L29) |

### Defined in

[src/types/theme.ts:22](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L22)

***

## TMP\_SELECTION\_BG\_CLASS

```ts
const TMP_SELECTION_BG_CLASS: "temp-bg-range" = 'temp-bg-range';
```

### Defined in

[src/utils/consts.ts:21](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/consts.ts#L21)

***

## TRASH\_BUTTON

```ts
const TRASH_BUTTON: "trash-button" = 'trash-button';
```

### Defined in

[src/plugins/filter/filter.button.tsx:9](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L9)

***

## addMissingItems()

```ts
function addMissingItems<T>(
   firstItem: PositionItem, 
   realCount: number, 
   virtualSize: number, 
   existingCollection: T, 
   dimension: Pick<DimensionSettingsState, "originItemSize" | "sizes">): VirtualPositionItem[]
```

If partial replacement
this function adds items if viewport has some space left

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`ItemsToUpdate`](TypeAlias.ItemsToUpdate.md) |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `firstItem` | [`PositionItem`](Interface.PositionItem.md) |
| `realCount` | `number` |
| `virtualSize` | `number` |
| `existingCollection` | `T` |
| `dimension` | `Pick`\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md), `"originItemSize"` \| `"sizes"`\> |

### Returns

[`VirtualPositionItem`](Interface.VirtualPositionItem.md)[]

### Defined in

[src/store/vp/viewport.helpers.ts:173](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L173)

***

## AndOrButton()

```ts
function AndOrButton(__namedParameters: AndOrButtonProps): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `AndOrButtonProps` |

### Returns

`any`

### Defined in

[src/plugins/filter/filter.button.tsx:69](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L69)

***

## applyMixins()

```ts
function applyMixins(derivedCtor: any, constructors: any[]): void
```

Type script mixins

### Parameters

| Parameter | Type |
| ------ | ------ |
| `derivedCtor` | `any` |
| `constructors` | `any`[] |

### Returns

`void`

### Defined in

[src/utils/index.ts:159](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/index.ts#L159)

***

## calculateDimensionData()

```ts
function calculateDimensionData(originItemSize: number, newSizes: ViewSettingSizeProp): {
  indexes: newIndexes;
  indexToItem: {};
  positionIndexes: number[];
  positionIndexToItem: {};
}
```

Pre-calculation
Dimension custom sizes for each cell
Keeps only changed sizes, skips origin size

### Parameters

| Parameter | Type |
| ------ | ------ |
| `originItemSize` | `number` |
| `newSizes` | [`ViewSettingSizeProp`](TypeAlias.ViewSettingSizeProp.md) |

### Returns

```ts
{
  indexes: newIndexes;
  indexToItem: {};
  positionIndexes: number[];
  positionIndexToItem: {};
}
```

| Name | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ |
| `indexes` | `number`[] | newIndexes | [src/store/dimension/dimension.helpers.ts:65](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.helpers.ts#L65) |
| `indexToItem` | \{\} | - | [src/store/dimension/dimension.helpers.ts:68](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.helpers.ts#L68) |
| `positionIndexes` | `number`[] | - | [src/store/dimension/dimension.helpers.ts:66](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.helpers.ts#L66) |
| `positionIndexToItem` | \{\} | - | [src/store/dimension/dimension.helpers.ts:67](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.helpers.ts#L67) |

### Defined in

[src/store/dimension/dimension.helpers.ts:31](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.helpers.ts#L31)

***

## calculateRowHeaderSize()

```ts
function calculateRowHeaderSize(
   itemsLength: number, 
   rowHeaderColumn?: RowHeaders, 
   minWidth?: number): number
```

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `itemsLength` | `number` | `undefined` |
| `rowHeaderColumn`? | [`RowHeaders`](Interface.RowHeaders.md) | `undefined` |
| `minWidth`? | `number` | `50` |

### Returns

`number`

### Defined in

[src/utils/row-header-utils.ts:4](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/row-header-utils.ts#L4)

***

## CellRenderer()

```ts
function CellRenderer(__namedParameters: {
  cellProps: any;
  renderProps: RenderProps;
 }): VNode
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `object` |
| `__namedParameters.cellProps` | `any` |
| `__namedParameters.renderProps` | `RenderProps` |

### Returns

[`VNode`](Interface.VNode.md)

### Defined in

[src/components/data/cell-renderer.tsx:64](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/data/cell-renderer.tsx#L64)

***

## clampRowResizeHeight()

```ts
function clampRowResizeHeight(height: number, config: ResolvedRowResizeConfig): number
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `height` | `number` |
| `config` | [`ResolvedRowResizeConfig`](TypeAlias.ResolvedRowResizeConfig.md) |

### Returns

`number`

### Defined in

[src/plugins/row-resize/row-resize.utils.ts:29](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.utils.ts#L29)

***

## clampViewportCoordinate()

```ts
function clampViewportCoordinate(
   coordinate: number, 
   dimension: Pick<DimensionSettingsState, "originItemSize" | "realSize">, 
   viewportSize: number, 
   frameOffset: number): number
```

Clamp the viewport coordinate within the valid range.
Given a scroll position, pick a safe starting point for rendering visible items.

Do not use it when you need the exact scroll position for positioning math.

It does two things:
1. If the coordinate is below 0, use 0.
2. If the coordinate is too close to the very end, pull it back a bit.

Example:

content height: 1000px
viewport height: 200px
row height: 30px
The real max scroll is:

1000 - 200 = 800
But clampViewportCoordinate may clamp to:

1000 - 200 - 30 = 770
Ask for 800 -> it returns 770.

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `coordinate` | `number` | `undefined` |
| `dimension` | `Pick`\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md), `"originItemSize"` \| `"realSize"`\> | `undefined` |
| `viewportSize` | `number` | `undefined` |
| `frameOffset` | `number` | `1` |

### Returns

`number`

### Defined in

[src/store/vp/viewport.helpers.ts:61](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L61)

***

## createRowResizePatch()

```ts
function createRowResizePatch(indexes: number[], size: number): ViewSettingSizeProp
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `indexes` | `number`[] |
| `size` | `number` |

### Returns

[`ViewSettingSizeProp`](TypeAlias.ViewSettingSizeProp.md)

### Defined in

[src/plugins/row-resize/row-resize.utils.ts:75](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.utils.ts#L75)

***

## cropCellToMax()

```ts
function cropCellToMax(cell: Cell, lastCell: Cell): Cell
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `cell` | [`Cell`](Interface.Cell.md) |
| `lastCell` | [`Cell`](Interface.Cell.md) |

### Returns

[`Cell`](Interface.Cell.md)

### Defined in

[src/store/selection/selection.helpers.ts:24](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.helpers.ts#L24)

***

## defaultCellCompare()

```ts
function defaultCellCompare(
   this: {
  column: ColumnRegular<ColumnProp, DataType<any, ColumnProp>>;
 }, 
   prop: ColumnProp, 
   a: DataType, 
   b: DataType): -1 | 0 | 1
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `this` | `object` |
| `this.column`? | [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\> |
| `prop` | [`ColumnProp`](TypeAlias.ColumnProp.md) |
| `a` | [`DataType`](TypeAlias.DataType.md) |
| `b` | [`DataType`](TypeAlias.DataType.md) |

### Returns

`-1` \| `0` \| `1`

### Defined in

[src/plugins/sorting/sorting.func.ts:308](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.func.ts#L308)

***

## definePlugin()

```ts
function definePlugin<API>(setup: PluginSetup<API>, options?: {
  name: string;
}): FunctionalPlugin<API>
```

Define a plugin as a plain function.

Call it once, at module level, and pass the result to the grid's `plugins` property.
Each call returns a new definition, so two calls are two different plugins even when
their setup code is identical.

### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `API` *extends* `object` | \{\} |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `setup` | [`PluginSetup`](TypeAlias.PluginSetup.md)\<`API`\> |
| `options`? | `object` |
| `options.name`? | `string` |

### Returns

[`FunctionalPlugin`](Interface.FunctionalPlugin.md)\<`API`\>

### Example

```ts
export const Logger = definePlugin(({ addEventListener }) => {
  addEventListener('afteredit', (e) => console.log(e.detail));
}, { name: 'logger' });

grid.plugins = [Logger];
```

### Defined in

[src/plugins/define.plugin.ts:62](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/define.plugin.ts#L62)

***

## defineTheme()

```ts
function defineTheme<T>(theme: T): T
```

Type-safe identity helper for reusable theme definitions.

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`ThemeDefinition`](Interface.ThemeDefinition.md) |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `theme` | `T` |

### Returns

`T`

### Defined in

[src/types/theme.ts:107](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/theme.ts#L107)

***

## descCellCompare()

```ts
function descCellCompare(cmp: CellCompareFunc): (prop: ColumnProp, a: DataType, b: DataType) => number
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `cmp` | [`CellCompareFunc`](TypeAlias.CellCompareFunc.md) |

### Returns

`Function`

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `prop` | [`ColumnProp`](TypeAlias.ColumnProp.md) |
| `a` | [`DataType`](TypeAlias.DataType.md) |
| `b` | [`DataType`](TypeAlias.DataType.md) |

#### Returns

`number`

### Defined in

[src/plugins/sorting/sorting.func.ts:321](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.func.ts#L321)

***

## dispatch()

```ts
function dispatch<DispatchDetail>(
   target: null | EventTarget, 
   eventName: string, 
detail?: DispatchDetail): CustomEvent<DispatchDetail>
```

Dispatches a custom event to a specified target element.

### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `DispatchDetail` | `any` |

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `target` | `null` \| `EventTarget` | The target element to dispatch the event to. |
| `eventName` | `string` | The name of the custom event. |
| `detail`? | `DispatchDetail` | Optional. The detail of the custom event. |

### Returns

`CustomEvent`\<`DispatchDetail`\>

The custom event that was dispatched.

### Defined in

[src/plugins/dispatcher.ts:9](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/dispatcher.ts#L9)

***

## dispatchByEvent()

```ts
function dispatchByEvent<DispatchDetail>(
   e: Pick<MouseEvent, "target" | "preventDefault">, 
   eventName: string, 
   detail?: DispatchDetail): CustomEvent
```

Dispatches a custom event based on an existing event object and prevents the default behavior of the original event.

### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `DispatchDetail` | `any` |

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `e` | `Pick`\<`MouseEvent`, `"target"` \| `"preventDefault"`\> | The original event object containing the target and preventDefault method. |
| `eventName` | `string` | The name of the custom event. |
| `detail`? | `DispatchDetail` | Optional. The detail of the custom event. |

### Returns

`CustomEvent`

The custom event that was dispatched.

### Defined in

[src/plugins/dispatcher.ts:36](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/dispatcher.ts#L36)

***

## doCollapse()

```ts
function doCollapse(pIndex: number, source: DataType[]): {
  trimmed: Record<number, boolean>;
}
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `pIndex` | `number` |
| `source` | [`DataType`](TypeAlias.DataType.md)[] |

### Returns

```ts
{
  trimmed: Record<number, boolean>;
}
```

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `trimmed` | `Record`\<`number`, `boolean`\> | [src/plugins/groupingRow/grouping.row.expand.service.ts:32](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.expand.service.ts#L32) |

### Defined in

[src/plugins/groupingRow/grouping.row.expand.service.ts:11](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.expand.service.ts#L11)

***

## doExpand()

```ts
function doExpand(
   vIndex: number, 
   source: DataType[], 
   rowItemsIndexes: number[]): {
  items: number[];
  trimmed: Record<number, boolean>;
}
```

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `vIndex` | `number` | virtual index, need to update item collection |
| `source` | [`DataType`](TypeAlias.DataType.md)[] | data source |
| `rowItemsIndexes` | `number`[] | rgRow indexes |

### Returns

```ts
{
  items: number[];
  trimmed: Record<number, boolean>;
}
```

| Name | Type | Defined in |
| ------ | ------ | ------ |
| `items`? | `number`[] | [src/plugins/groupingRow/grouping.row.expand.service.ts:88](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.expand.service.ts#L88) |
| `trimmed` | `Record`\<`number`, `boolean`\> | [src/plugins/groupingRow/grouping.row.expand.service.ts:87](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.expand.service.ts#L87) |

### Defined in

[src/plugins/groupingRow/grouping.row.expand.service.ts:42](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.expand.service.ts#L42)

***

## expandEvent()

```ts
function expandEvent(
   e: MouseEvent, 
   model: DataType, 
   virtualIndex: number): void
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `e` | `MouseEvent` |
| `model` | [`DataType`](TypeAlias.DataType.md) |
| `virtualIndex` | `number` |

### Returns

`void`

### Defined in

[src/plugins/groupingRow/grouping.row.renderer.tsx:20](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.renderer.tsx#L20)

***

## expandSvgIconVNode()

```ts
function expandSvgIconVNode(expanded: boolean): any
```

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `expanded` | `boolean` | `false` |

### Returns

`any`

### Defined in

[src/plugins/groupingRow/grouping.row.renderer.tsx:185](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.renderer.tsx#L185)

***

## FilterButton()

```ts
function FilterButton(__namedParameters: Props): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `Props` |

### Returns

`any`

### Defined in

[src/plugins/filter/filter.button.tsx:16](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L16)

***

## findPositionInArray()

```ts
function findPositionInArray<T>(
   this: T[], 
   el: T, 
   compareFn: (el: T, el2: T) => number): number
```

### Type Parameters

| Type Parameter |
| ------ |
| `T` |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `this` | `T`[] |
| `el` | `T` |
| `compareFn` | (`el`: `T`, `el2`: `T`) => `number` |

### Returns

`number`

### Defined in

[src/utils/index.ts:21](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/index.ts#L21)

***

## gatherGroup()

```ts
function gatherGroup<T>(
   res: T, 
   colData: ColumnGrouping<any>, 
   collection: T, 
   existingColumnsByType?: Record<DimensionCols, ColumnRegular<ColumnProp, DataType<any, ColumnProp>>[]>, 
   level?: number): T
```

Merge the gathered children of a column group into `res`, in place.
Adds the group's column indexes per viewport, rebases nested groups,
and merges sorting and the prop index. Returns `res`.

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`ColumnCollection`](TypeAlias.ColumnCollection.md) |

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `res` | `T` | `undefined` |
| `colData` | [`ColumnGrouping`](Interface.ColumnGrouping.md)\<`any`\> | `undefined` |
| `collection` | `T` | `undefined` |
| `existingColumnsByType`? | `Record`\<[`DimensionCols`](TypeAlias.DimensionCols.md), [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>[]\> | `undefined` |
| `level`? | `number` | `0` |

### Returns

`T`

### Defined in

[src/utils/column.utils.ts:225](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/column.utils.ts#L225)

***

## gatherGrouping()

```ts
function gatherGrouping(
   array: DataType[], 
   columnProps: ColumnProp[], 
   expanded: ExpandedOptions): {
  depth: groupingDepth;
  oldNewIndexMap: Record<number, number>;
  sourceWithGroups: DataType[];
  trimmed: Record<number, boolean>;
}
```

Gather data for grouping

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `array` | [`DataType`](TypeAlias.DataType.md)[] | flat data array |
| `columnProps` | [`ColumnProp`](TypeAlias.ColumnProp.md)[] | ids of groups |
| `expanded` | [`ExpandedOptions`](TypeAlias.ExpandedOptions.md) | potentially expanded items if present |

### Returns

```ts
{
  depth: groupingDepth;
  oldNewIndexMap: Record<number, number>;
  sourceWithGroups: DataType[];
  trimmed: Record<number, boolean>;
}
```

| Name | Type | Default value | Defined in |
| ------ | ------ | ------ | ------ |
| `depth` | `number` | groupingDepth | [src/plugins/groupingRow/grouping.service.ts:179](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L179) |
| `oldNewIndexMap` | `Record`\<`number`, `number`\> | - | [src/plugins/groupingRow/grouping.service.ts:181](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L181) |
| `sourceWithGroups` | [`DataType`](TypeAlias.DataType.md)[] | - | [src/plugins/groupingRow/grouping.service.ts:178](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L178) |
| `trimmed` | `Record`\<`number`, `boolean`\> | - | [src/plugins/groupingRow/grouping.service.ts:180](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L180) |

### Defined in

[src/plugins/groupingRow/grouping.service.ts:128](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L128)

***

## gatherTrimmedItems()

```ts
function gatherTrimmedItems(trimmedItems: Trimmed): TrimmedEntity
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `trimmedItems` | [`Trimmed`](TypeAlias.Trimmed.md) |

### Returns

[`TrimmedEntity`](TypeAlias.TrimmedEntity.md)

### Defined in

[src/store/dataSource/trimmed.plugin.ts:28](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/trimmed.plugin.ts#L28)

***

## getCellData()

```ts
function getCellData(val?: any): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `val`? | `any` |

### Returns

`any`

### Defined in

[src/utils/column.utils.ts:22](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/column.utils.ts#L22)

***

## getCellDataParsed()

```ts
function getCellDataParsed(model: DataType, column: ColumnRegular<ColumnProp, DataType<any, ColumnProp>>): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `model` | [`DataType`](TypeAlias.DataType.md) |
| `column` | [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\> |

### Returns

`any`

### Defined in

[src/utils/column.utils.ts:39](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/column.utils.ts#L39)

***

## getCellRaw()

```ts
function getCellRaw(model: DataType, column?: ColumnRegular<ColumnProp, DataType<any, ColumnProp>>): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `model` | [`DataType`](TypeAlias.DataType.md) |
| `column`? | [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\> |

### Returns

`any`

### Defined in

[src/utils/column.utils.ts:29](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/column.utils.ts#L29)

***

## getColumnByProp()

```ts
function getColumnByProp(columns: ColumnData, prop: ColumnProp): ColumnRegular | undefined
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `columns` | [`ColumnData`](TypeAlias.ColumnData.md) |
| `prop` | [`ColumnProp`](TypeAlias.ColumnProp.md) |

### Returns

[`ColumnRegular`](Interface.ColumnRegular.md) \| `undefined`

### Defined in

[src/utils/column.utils.ts:316](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/column.utils.ts#L316)

***

## getColumnDragPosition()

```ts
function getColumnDragPosition(
   targetItem: PositionItem, 
   startItem: PositionItem, 
   renderOffset: number, 
   scrollOffset: number): number
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `targetItem` | [`PositionItem`](Interface.PositionItem.md) |
| `startItem` | [`PositionItem`](Interface.PositionItem.md) |
| `renderOffset` | `number` |
| `scrollOffset` | `number` |

### Returns

`number`

### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:356](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L356)

***

## getColumns()

```ts
function getColumns(
   columns: ColumnData, 
   level: number, 
   types?: ColumnTypes, 
   resFromRoot?: Partial<ColumnCollection>): ColumnCollection
```

This function is used to create a collection of columns.

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `columns` | [`ColumnData`](TypeAlias.ColumnData.md) | `undefined` |
| `level` | `number` | `0` |
| `types`? | [`ColumnTypes`](TypeAlias.ColumnTypes.md) | `undefined` |
| `resFromRoot`? | `Partial`\<[`ColumnCollection`](TypeAlias.ColumnCollection.md)\> | `undefined` |

### Returns

[`ColumnCollection`](TypeAlias.ColumnCollection.md)

### Defined in

[src/utils/column.utils.ts:103](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/column.utils.ts#L103)

***

## getColumnSizes()

```ts
function getColumnSizes(cols: ColumnRegular<ColumnProp, DataType<any, ColumnProp>>[]): ViewSettingSizeProp
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `cols` | [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>[] |

### Returns

[`ViewSettingSizeProp`](TypeAlias.ViewSettingSizeProp.md)

### Defined in

[src/utils/column.utils.ts:81](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/column.utils.ts#L81)

***

## getColumnType()

```ts
function getColumnType(rgCol: ColumnRegular<ColumnProp, DataType<any, ColumnProp>>): DimensionCols
```

Get column type from column data

### Parameters

| Parameter | Type |
| ------ | ------ |
| `rgCol` | [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\> |

### Returns

[`DimensionCols`](TypeAlias.DimensionCols.md)

### Defined in

[src/utils/column.utils.ts:74](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/column.utils.ts#L74)

***

## getComparer()

```ts
function getComparer(column: undefined | Partial<ColumnRegular<ColumnProp, DataType<any, ColumnProp>>>, order: Order): CellCompareFunc | undefined
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `column` | `undefined` \| `Partial`\<[`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>\> |
| `order` | [`Order`](TypeAlias.Order.md) |

### Returns

[`CellCompareFunc`](TypeAlias.CellCompareFunc.md) \| `undefined`

### Defined in

[src/plugins/sorting/sorting.func.ts:338](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.func.ts#L338)

***

## getExpanded()

```ts
function getExpanded(model: DataType): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `model` | [`DataType`](TypeAlias.DataType.md) |

### Returns

`any`

### Defined in

[src/plugins/groupingRow/grouping.service.ts:69](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L69)

***

## getFirstItem()

```ts
function getFirstItem(s: ItemsToUpdate): VirtualPositionItem
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `s` | [`ItemsToUpdate`](TypeAlias.ItemsToUpdate.md) |

### Returns

[`VirtualPositionItem`](Interface.VirtualPositionItem.md)

### Defined in

[src/store/vp/viewport.helpers.ts:382](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L382)

***

## getGroupingName()

```ts
function getGroupingName(rgRow?: DataType): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `rgRow`? | [`DataType`](TypeAlias.DataType.md) |

### Returns

`any`

### Defined in

[src/plugins/groupingRow/grouping.service.ts:185](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L185)

***

## getItemByIndex()

```ts
function getItemByIndex(dimension: Pick<DimensionIndexInput, "indexes" | "originItemSize" | "indexToItem">, index: number): PositionItem
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `dimension` | `Pick`\<[`DimensionIndexInput`](TypeAlias.DimensionIndexInput.md), `"indexes"` \| `"originItemSize"` \| `"indexToItem"`\> |
| `index` | `number` |

### Returns

[`PositionItem`](Interface.PositionItem.md)

### Defined in

[src/store/dimension/dimension.helpers.ts:114](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.helpers.ts#L114)

***

## getItemByPosition()

```ts
function getItemByPosition(__namedParameters: Pick<DimensionPosition, "indexes" | "positionIndexes" | "originItemSize" | "positionIndexToItem">, pos: number): PositionItem
```

Calculate item by position

### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `Pick`\<[`DimensionPosition`](TypeAlias.DimensionPosition.md), `"indexes"` \| `"positionIndexes"` \| `"originItemSize"` \| `"positionIndexToItem"`\> |
| `pos` | `number` |

### Returns

[`PositionItem`](Interface.PositionItem.md)

### Defined in

[src/store/dimension/dimension.helpers.ts:75](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dimension/dimension.helpers.ts#L75)

***

## getItems()

```ts
function getItems(opt: {
  firstItemIndex: number;
  firstItemStart: number;
  maxCount: number;
  maxSize: number;
  origSize: number;
  sizes: ViewSettingSizeProp;
 }, currentSize: number): VirtualPositionItem[]
```

Get wiewport items parameters
caching position and calculating items count in viewport

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `opt` | `object` | `undefined` |
| `opt.firstItemIndex` | `number` | `undefined` |
| `opt.firstItemStart` | `number` | `undefined` |
| `opt.maxCount` | `number` | `undefined` |
| `opt.maxSize` | `number` | `undefined` |
| `opt.origSize` | `number` | `undefined` |
| `opt.sizes`? | [`ViewSettingSizeProp`](TypeAlias.ViewSettingSizeProp.md) | `undefined` |
| `currentSize` | `number` | `0` |

### Returns

[`VirtualPositionItem`](Interface.VirtualPositionItem.md)[]

### Defined in

[src/store/vp/viewport.helpers.ts:196](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L196)

***

## getLastItem()

```ts
function getLastItem(s: ItemsToUpdate): VirtualPositionItem
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `s` | [`ItemsToUpdate`](TypeAlias.ItemsToUpdate.md) |

### Returns

[`VirtualPositionItem`](Interface.VirtualPositionItem.md)

### Defined in

[src/store/vp/viewport.helpers.ts:386](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L386)

***

## getLeftRelative()

```ts
function getLeftRelative(
   absoluteX: number, 
   gridPos: number, 
   offset: number): number
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `absoluteX` | `number` |
| `gridPos` | `number` |
| `offset` | `number` |

### Returns

`number`

### Defined in

[src/plugins/moveColumn/column.drag.plugin.ts:348](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/moveColumn/column.drag.plugin.ts#L348)

***

## getNextOrder()

```ts
function getNextOrder(currentOrder: Order): Order
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `currentOrder` | [`Order`](TypeAlias.Order.md) |

### Returns

[`Order`](TypeAlias.Order.md)

### Defined in

[src/plugins/sorting/sorting.func.ts:327](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.func.ts#L327)

***

## getParsedGroup()

```ts
function getParsedGroup(id: string): null | any[]
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |

### Returns

`null` \| `any`[]

### Defined in

[src/plugins/groupingRow/grouping.service.ts:216](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L216)

***

## getPhysical()

```ts
function getPhysical(store: Observable<DSourceState<any, any>>, virtualIndex: number): number
```

get physical index by virtual

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`any`, `any`\>\> | store to process |
| `virtualIndex` | `number` | - |

### Returns

`number`

### Defined in

[src/store/dataSource/data.store.ts:224](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L224)

***

## getRange()

```ts
function getRange(start?: null | Cell, end?: null | Cell): RangeArea | null
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `start`? | `null` \| [`Cell`](Interface.Cell.md) |
| `end`? | `null` \| [`Cell`](Interface.Cell.md) |

### Returns

[`RangeArea`](TypeAlias.RangeArea.md) \| `null`

### Defined in

[src/store/selection/selection.helpers.ts:39](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.helpers.ts#L39)

***

## getRowResizeIndexes()

```ts
function getRowResizeIndexes(__namedParameters: {
  rowCount: number;
  rowIndex: number;
  rowType: DimensionRows;
  selectedRange: null | RangeArea;
  selectedRowType: DimensionRows;
 }): number[]
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `object` |
| `__namedParameters.rowCount` | `number` |
| `__namedParameters.rowIndex` | `number` |
| `__namedParameters.rowType` | [`DimensionRows`](TypeAlias.DimensionRows.md) |
| `__namedParameters.selectedRange`? | `null` \| [`RangeArea`](TypeAlias.RangeArea.md) |
| `__namedParameters.selectedRowType`? | [`DimensionRows`](TypeAlias.DimensionRows.md) |

### Returns

`number`[]

### Defined in

[src/plugins/row-resize/row-resize.utils.ts:42](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.utils.ts#L42)

***

## getScrollbarSize()

```ts
function getScrollbarSize(document: Document): number
```

Calculate system scrollbar size

### Parameters

| Parameter | Type |
| ------ | ------ |
| `document` | `Document` |

### Returns

`number`

### Defined in

[src/utils/index.ts:102](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/index.ts#L102)

***

## getSortingIndex()

```ts
function getSortingIndex(
   sorting: undefined | SortingOrder, 
   prop: ColumnProp, 
   sortingOrder?: SortingColumnOrder): SortingColumnRender["sortIndex"]
```

Returns one-based additive sorting rank for a column.

A single active sort does not need a visible rank, so it returns undefined.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `sorting` | `undefined` \| [`SortingOrder`](TypeAlias.SortingOrder.md) |
| `prop` | [`ColumnProp`](TypeAlias.ColumnProp.md) |
| `sortingOrder`? | [`SortingColumnOrder`](TypeAlias.SortingColumnOrder.md) |

### Returns

[`SortingColumnRender`](TypeAlias.SortingColumnRender.md)\[`"sortIndex"`\]

### Defined in

[src/plugins/sorting/sorting.func.ts:67](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.func.ts#L67)

***

## getSource()

```ts
function getSource(
   source: DataType[], 
   items: number[], 
withoutGrouping: boolean): Required<SourceGather>
```

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `source` | [`DataType`](TypeAlias.DataType.md)[] | `undefined` |
| `items` | `number`[] | `undefined` |
| `withoutGrouping` | `boolean` | `false` |

### Returns

`Required`\<`SourceGather`\>

### Defined in

[src/plugins/groupingRow/grouping.service.ts:34](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L34)

***

## getSourceItem()

```ts
function getSourceItem<T1, T2>(store: Observable<DSourceState<T1, T2>>, virtualIndex: number): T1
```

get mapped item from source

### Type Parameters

| Type Parameter |
| ------ |
| `T1` *extends* [`GDataType`](TypeAlias.GDataType.md) |
| `T2` *extends* [`GDimension`](TypeAlias.GDimension.md) |

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`T1`, `T2`\>\> | store to process |
| `virtualIndex` | `number` | virtual index to process |

### Returns

`T1`

### Defined in

[src/store/dataSource/data.store.ts:248](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L248)

***

## getSourceItemVirtualIndexByProp()

```ts
function getSourceItemVirtualIndexByProp(store: Observable<DSourceState<any, any>>, prop: ColumnProp): number
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`any`, `any`\>\> |
| `prop` | [`ColumnProp`](TypeAlias.ColumnProp.md) |

### Returns

`number`

### Defined in

[src/store/dataSource/data.store.ts:320](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L320)

***

## getSourcePhysicalIndex()

```ts
function getSourcePhysicalIndex<T1, T2>(store: Observable<DSourceState<T1, T2>>, virtualIndex: number): number
```

Get physical index from virtual index

### Type Parameters

| Type Parameter |
| ------ |
| `T1` *extends* [`GDataType`](TypeAlias.GDataType.md) |
| `T2` *extends* [`GDimension`](TypeAlias.GDimension.md) |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`T1`, `T2`\>\> |
| `virtualIndex` | `number` |

### Returns

`number`

### Defined in

[src/store/dataSource/data.store.ts:258](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L258)

***

## getUpdatedItemsByPosition()

```ts
function getUpdatedItemsByPosition<T>(
   pos: number, 
   items: T, 
   realCount: number, 
   virtualSize: number, 
   dimension: DimensionDataViewport): ItemsToUpdate
```

Update items based on new scroll position
If viewport wasn't changed fully simple recombination of positions
Otherwise rebuild viewport items

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`ItemsToUpdate`](TypeAlias.ItemsToUpdate.md) |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `pos` | `number` |
| `items` | `T` |
| `realCount` | `number` |
| `virtualSize` | `number` |
| `dimension` | [`DimensionDataViewport`](TypeAlias.DimensionDataViewport.md) |

### Returns

[`ItemsToUpdate`](TypeAlias.ItemsToUpdate.md)

### Defined in

[src/store/vp/viewport.helpers.ts:78](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L78)

***

## getViewportMaxCoordinate()

```ts
function getViewportMaxCoordinate(
   dimension: Pick<DimensionSettingsState, "originItemSize" | "realSize">, 
   viewportSize: number, 
   frameOffset: number): number
```

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `dimension` | `Pick`\<[`DimensionSettingsState`](Interface.DimensionSettingsState.md), `"originItemSize"` \| `"realSize"`\> | `undefined` |
| `viewportSize` | `number` | `undefined` |
| `frameOffset` | `number` | `1` |

### Returns

`number`

### Defined in

[src/store/vp/viewport.helpers.ts:24](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L24)

***

## getVisibleItems()

```ts
function getVisibleItems(proxyItems: number[], trimmedItems: Trimmed): number[]
```

Preserve proxy order while removing physical indexes hidden by any trim
layer.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `proxyItems` | `number`[] |
| `trimmedItems` | [`Trimmed`](TypeAlias.Trimmed.md) |

### Returns

`number`[]

### Defined in

[src/store/dataSource/trimmed.plugin.ts:62](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/trimmed.plugin.ts#L62)

***

## getVisibleSourceItem()

```ts
function getVisibleSourceItem(store: Observable<DSourceState<any, any>>): any[]
```

get all visible items

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`any`, `any`\>\> | store to process |

### Returns

`any`[]

### Defined in

[src/store/dataSource/data.store.ts:236](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L236)

***

## GroupingRowRenderer()

```ts
function GroupingRowRenderer(props: RowGroupingProps): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `props` | [`RowGroupingProps`](TypeAlias.RowGroupingProps.md) |

### Returns

`any`

### Defined in

[src/plugins/groupingRow/grouping.row.renderer.tsx:123](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.renderer.tsx#L123)

***

## h()

### h(sel)

```ts
function h(sel: any): VNode
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sel` | `any` |

#### Returns

[`VNode`](Interface.VNode.md)

#### Defined in

node\_modules/@stencil/core/internal/stencil-public-runtime.d.ts:689

### h(sel, data)

```ts
function h(sel: Node, data: null | VNodeData): VNode
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sel` | `Node` |
| `data` | `null` \| `VNodeData` |

#### Returns

[`VNode`](Interface.VNode.md)

#### Defined in

node\_modules/@stencil/core/internal/stencil-public-runtime.d.ts:690

### h(sel, data)

```ts
function h(sel: any, data: null | VNodeData): VNode
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sel` | `any` |
| `data` | `null` \| `VNodeData` |

#### Returns

[`VNode`](Interface.VNode.md)

#### Defined in

node\_modules/@stencil/core/internal/stencil-public-runtime.d.ts:691

### h(sel, text)

```ts
function h(sel: any, text: string): VNode
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sel` | `any` |
| `text` | `string` |

#### Returns

[`VNode`](Interface.VNode.md)

#### Defined in

node\_modules/@stencil/core/internal/stencil-public-runtime.d.ts:692

### h(sel, children)

```ts
function h(sel: any, children: (undefined | null | VNode)[]): VNode
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sel` | `any` |
| `children` | (`undefined` \| `null` \| [`VNode`](Interface.VNode.md))[] |

#### Returns

[`VNode`](Interface.VNode.md)

#### Defined in

node\_modules/@stencil/core/internal/stencil-public-runtime.d.ts:693

### h(sel, data, text)

```ts
function h(
   sel: any, 
   data: null | VNodeData, 
   text: string): VNode
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sel` | `any` |
| `data` | `null` \| `VNodeData` |
| `text` | `string` |

#### Returns

[`VNode`](Interface.VNode.md)

#### Defined in

node\_modules/@stencil/core/internal/stencil-public-runtime.d.ts:694

### h(sel, data, children)

```ts
function h(
   sel: any, 
   data: null | VNodeData, 
   children: (undefined | null | VNode)[]): VNode
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sel` | `any` |
| `data` | `null` \| `VNodeData` |
| `children` | (`undefined` \| `null` \| [`VNode`](Interface.VNode.md))[] |

#### Returns

[`VNode`](Interface.VNode.md)

#### Defined in

node\_modules/@stencil/core/internal/stencil-public-runtime.d.ts:695

### h(sel, data, children)

```ts
function h(
   sel: any, 
   data: null | VNodeData, 
   children: VNode): VNode
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sel` | `any` |
| `data` | `null` \| `VNodeData` |
| `children` | [`VNode`](Interface.VNode.md) |

#### Returns

[`VNode`](Interface.VNode.md)

#### Defined in

node\_modules/@stencil/core/internal/stencil-public-runtime.d.ts:696

### h(sel, data, children)

```ts
function h(
   sel: any, 
   data: null | VNodeData, ...
   children: (string | number | VNode)[]): VNode
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sel` | `any` |
| `data` | `null` \| `VNodeData` |
| ...`children` | (`string` \| `number` \| [`VNode`](Interface.VNode.md))[] |

#### Returns

[`VNode`](Interface.VNode.md)

#### Defined in

node\_modules/@stencil/core/internal/stencil-public-runtime.d.ts:697

***

## hasActiveSorting()

```ts
function hasActiveSorting(sorting?: SortingOrder): boolean
```

Checks whether a sorting map contains at least one active order.

Empty maps and properties with `undefined` order are treated as inactive.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `sorting`? | [`SortingOrder`](TypeAlias.SortingOrder.md) |

### Returns

`boolean`

### Defined in

[src/plugins/sorting/sorting.func.ts:24](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.func.ts#L24)

***

## isActiveRange()

```ts
function isActiveRange(
   pos: number, 
   realSize: number, 
   first?: PositionItem, 
   last?: PositionItem): boolean
```

Verify if position is in range of the PositionItem, start and end are included

### Parameters

| Parameter | Type |
| ------ | ------ |
| `pos` | `number` |
| `realSize` | `number` |
| `first`? | [`PositionItem`](Interface.PositionItem.md) |
| `last`? | [`PositionItem`](Interface.PositionItem.md) |

### Returns

`boolean`

### Defined in

[src/store/vp/viewport.helpers.ts:352](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L352)

***

## isActiveRangeOutsideLastItem()

```ts
function isActiveRangeOutsideLastItem(
   pos: number, 
   virtualSize: number, 
   firstItem?: PositionItem, 
   lastItem?: PositionItem): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `pos` | `number` |
| `virtualSize` | `number` |
| `firstItem`? | [`PositionItem`](Interface.PositionItem.md) |
| `lastItem`? | [`PositionItem`](Interface.PositionItem.md) |

### Returns

`boolean`

### Defined in

[src/store/vp/viewport.helpers.ts:369](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L369)

***

## isAll()

```ts
function isAll(event: KeyboardEvent): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `event` | `KeyboardEvent` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:103](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L103)

***

## isBlankValue()

```ts
function isBlankValue(value: any, context: FilterEvaluationContext<DataType, ColumnRegular<ColumnProp, DataType<any, ColumnProp>>>): boolean
```

Evaluate blankness from the unparsed source value and property presence.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `any` |
| `context` | [`FilterEvaluationContext`](Interface.FilterEvaluationContext.md)\<[`DataType`](TypeAlias.DataType.md), [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\>\> |

### Returns

`boolean`

### Defined in

[src/plugins/filter/filter.blank.ts:46](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.blank.ts#L46)

***

## isClear()

```ts
function isClear(code: string): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `code` | `string` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:61](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L61)

***

## isColGrouping()

```ts
function isColGrouping(colData: ColumnRegular<ColumnProp, DataType<any, ColumnProp>> | ColumnGrouping<any>): colData is ColumnGrouping<any>
```

Check if column is grouping column

### Parameters

| Parameter | Type |
| ------ | ------ |
| `colData` | [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\> \| [`ColumnGrouping`](Interface.ColumnGrouping.md)\<`any`\> |

### Returns

`colData is ColumnGrouping<any>`

### Defined in

[src/utils/column.utils.ts:94](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/column.utils.ts#L94)

***

## isCopy()

```ts
function isCopy(event: KeyboardEvent): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `event` | `KeyboardEvent` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:79](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L79)

***

## isCtrlKey()

```ts
function isCtrlKey(code: number, platform: string): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `code` | `number` |
| `platform` | `string` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:40](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L40)

***

## isCtrlMetaKey()

```ts
function isCtrlMetaKey(code: codes): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `code` | `codes` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:52](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L52)

***

## isCut()

```ts
function isCut(event: KeyboardEvent): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `event` | `KeyboardEvent` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:76](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L76)

***

## isEditInput()

```ts
function isEditInput(el?: HTMLElement): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `el`? | `HTMLElement` |

### Returns

`boolean`

### Defined in

[src/components/editors/edit.utils.ts:4](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/edit.utils.ts#L4)

***

## isEditorCtrConstructible()

```ts
function isEditorCtrConstructible(editor: any): editor is EditorCtrConstructible
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `editor` | `any` |

### Returns

`editor is EditorCtrConstructible`

### Defined in

[src/components/editors/edit.utils.ts:9](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components/editors/edit.utils.ts#L9)

***

## isEnterKeyValue()

```ts
function isEnterKeyValue(key: string): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:72](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L72)

***

## isFilterBtn()

```ts
function isFilterBtn(e: Element): null | true | Element
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `e` | `Element` |

### Returns

`null` \| `true` \| `Element`

### Defined in

[src/plugins/filter/filter.button.tsx:127](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L127)

***

## isGrouping()

```ts
function isGrouping(rgRow?: DataType): rgRow is GroupingItem
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `rgRow`? | [`DataType`](TypeAlias.DataType.md) |

### Returns

`rgRow is GroupingItem`

### Defined in

[src/plugins/groupingRow/grouping.service.ts:197](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L197)

***

## isGroupingColumn()

```ts
function isGroupingColumn(column?: ColumnRegular<ColumnProp, DataType<any, ColumnProp>>): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `column`? | [`ColumnRegular`](Interface.ColumnRegular.md)\<[`ColumnProp`](TypeAlias.ColumnProp.md), [`DataType`](TypeAlias.DataType.md)\<`any`, [`ColumnProp`](TypeAlias.ColumnProp.md)\>\> |

### Returns

`boolean`

### Defined in

[src/plugins/groupingRow/grouping.service.ts:201](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L201)

***

## isMetaKey()

```ts
function isMetaKey(code: number): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `code` | `number` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:4](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L4)

***

## isPaste()

```ts
function isPaste(event: KeyboardEvent): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `event` | `KeyboardEvent` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:82](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L82)

***

## isRangeSingleCell()

```ts
function isRangeSingleCell(a: RangeArea): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `a` | [`RangeArea`](TypeAlias.RangeArea.md) |

### Returns

`boolean`

### Defined in

[src/store/selection/selection.helpers.ts:53](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.helpers.ts#L53)

***

## isRowType()

```ts
function isRowType(type: any): type is DimensionRows
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `type` | `any` |

### Returns

`type is DimensionRows`

### Defined in

[src/store/index.ts:15](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/index.ts#L15)

***

## isSameGroup()

```ts
function isSameGroup(
   currentGroup: any[], 
   currentModel: DataType, 
   nextModel: DataType): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `currentGroup` | `any`[] |
| `currentModel` | [`DataType`](TypeAlias.DataType.md) |
| `nextModel` | [`DataType`](TypeAlias.DataType.md) |

### Returns

`boolean`

### Defined in

[src/plugins/groupingRow/grouping.service.ts:226](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L226)

***

## isShortcutModifier()

```ts
function isShortcutModifier(event: KeyboardEvent): boolean
```

Returns true when a keyboard event represents a shortcut modifier that
should not start cell editing from printable `event.key` input.

AltGr is intentionally excluded because many Windows/Linux layouts expose
printable AltGr characters as Ctrl+Alt key events.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `event` | `KeyboardEvent` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:117](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L117)

***

## isStretchPlugin()

```ts
function isStretchPlugin(plugin: PluginBaseComponent | StretchColumn): plugin is StretchColumn
```

Check plugin type is Stretch

### Parameters

| Parameter | Type |
| ------ | ------ |
| `plugin` | [`PluginBaseComponent`](Interface.PluginBaseComponent.md) \| [`StretchColumn`](README.md#stretchcolumn) |

### Returns

`plugin is StretchColumn`

### Defined in

[src/plugins/column.stretch.plugin.ts:142](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/column.stretch.plugin.ts#L142)

***

## isTab()

```ts
function isTab(code: string): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `code` | `string` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:65](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L65)

***

## isTabKeyValue()

```ts
function isTabKeyValue(key: string): boolean
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

### Returns

`boolean`

### Defined in

[src/utils/key.utils.ts:68](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/key.utils.ts#L68)

***

## measureEqualDepth()

```ts
function measureEqualDepth<T>(groupA: T[], groupB: T[]): number
```

### Type Parameters

| Type Parameter |
| ------ |
| `T` |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `groupA` | `T`[] |
| `groupB` | `T`[] |

### Returns

`number`

### Defined in

[src/plugins/groupingRow/grouping.service.ts:205](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.service.ts#L205)

***

## mergeRowResizeDefinitions()

```ts
function mergeRowResizeDefinitions(
   definitions: readonly RowDefinition[], 
   rowType: DimensionRows, 
   physicalIndexes: readonly number[], 
   size: number): RowDefinition[]
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `definitions` | readonly [`RowDefinition`](TypeAlias.RowDefinition.md)[] |
| `rowType` | [`DimensionRows`](TypeAlias.DimensionRows.md) |
| `physicalIndexes` | readonly `number`[] |
| `size` | `number` |

### Returns

[`RowDefinition`](TypeAlias.RowDefinition.md)[]

### Defined in

[src/plugins/row-resize/row-resize.utils.ts:85](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.utils.ts#L85)

***

## mergeSortedArray()

```ts
function mergeSortedArray<T>(
   arr1: T[], 
   arr2: T[], 
   compareFn: (el: T, el2: T) => boolean): T[]
```

Merge sorted array helper function

### Type Parameters

| Type Parameter |
| ------ |
| `T` |

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `arr1` | `T`[] | `undefined` |
| `arr2` | `T`[] | `undefined` |
| `compareFn` | (`el`: `T`, `el2`: `T`) => `boolean` | `simpleCompare` |

### Returns

`T`[]

### Defined in

[src/utils/index.ts:68](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/index.ts#L68)

***

## mountGridControl()

```ts
function mountGridControl(
   host: HTMLElement, 
   grid: HTMLRevoGridElement, 
   mount: GridControlMount): () => void
```

Mount a control and release it, including results that arrive after teardown.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `host` | `HTMLElement` |
| `grid` | `HTMLRevoGridElement` |
| `mount` | [`GridControlMount`](TypeAlias.GridControlMount.md) |

### Returns

`Function`

#### Returns

`void`

### Defined in

[src/utils/grid-controls-scope.ts:191](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/grid-controls-scope.ts#L191)

***

## nextCell()

```ts
function nextCell(cell: Cell, lastCell: Cell): Partial<Cell> | null
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `cell` | [`Cell`](Interface.Cell.md) |
| `lastCell` | [`Cell`](Interface.Cell.md) |

### Returns

`Partial`\<[`Cell`](Interface.Cell.md)\> \| `null`

### Defined in

[src/store/selection/selection.helpers.ts:3](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/selection/selection.helpers.ts#L3)

***

## observeScopedGrid()

```ts
function observeScopedGrid(host: HTMLElement, change: (grid: null | HTMLRevoGridElement) => void): () => void
```

Connect a framework scope to grid elements without depending on a framework VNode.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `host` | `HTMLElement` |
| `change` | (`grid`: `null` \| `HTMLRevoGridElement`) => `void` |

### Returns

`Function`

#### Returns

`void`

### Defined in

[src/utils/grid-controls-scope.ts:12](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/grid-controls-scope.ts#L12)

***

## proxyPlugin()

```ts
function proxyPlugin(store: Observable<State>): PluginSubscribe<State>
```

Proxy plugin for data source.

This plugin is used keep sortint in the data source, even when trimming is applied sorting has to be preserved.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<`State`\> |

### Returns

[`PluginSubscribe`](TypeAlias.PluginSubscribe.md)\<`State`\>

### Defined in

[src/store/dataSource/data.proxy.ts:16](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.proxy.ts#L16)

***

## pushSorted()

```ts
function pushSorted<T>(
   arr: T[], 
   el: T, 
   fn: (el: T, el2: T) => number): T[]
```

Sorted push

### Type Parameters

| Type Parameter |
| ------ |
| `T` |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `arr` | `T`[] |
| `el` | `T` |
| `fn` | (`el`: `T`, `el2`: `T`) => `number` |

### Returns

`T`[]

### Defined in

[src/utils/index.ts:50](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/index.ts#L50)

***

## range()

```ts
function range(size: number, startAt: number): number[]
```

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `size` | `number` | `undefined` |
| `startAt` | `number` | `0` |

### Returns

`number`[]

### Defined in

[src/utils/index.ts:11](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/index.ts#L11)

***

## recombineByOffset()

```ts
function recombineByOffset(offset: number, data: RecombineOffsetData): ItemsToUpdate | undefined
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `offset` | `number` |
| `data` | `RecombineOffsetData` |

### Returns

[`ItemsToUpdate`](TypeAlias.ItemsToUpdate.md) \| `undefined`

### Defined in

[src/store/vp/viewport.helpers.ts:239](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L239)

***

## renderGroupCells()

```ts
function renderGroupCells(props: RowGroupingProps, __namedParameters: {
  depth: number;
  expanded: boolean;
  name: string;
 }): VNodeResponse[]
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `props` | [`RowGroupingProps`](TypeAlias.RowGroupingProps.md) |
| `__namedParameters` | `object` |
| `__namedParameters.depth` | `number` |
| `__namedParameters.expanded` | `boolean` |
| `__namedParameters.name` | `string` |

### Returns

[`VNodeResponse`](TypeAlias.VNodeResponse.md)[]

### Defined in

[src/plugins/groupingRow/grouping.row.renderer.tsx:36](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/groupingRow/grouping.row.renderer.tsx#L36)

***

## ReorderButton()

```ts
function ReorderButton(__namedParameters: ReorderButtonProps): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `ReorderButtonProps` |

### Returns

`any`

### Defined in

[src/plugins/filter/filter.button.tsx:93](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L93)

***

## resolveBlankSemantics()

```ts
function resolveBlankSemantics(gridPolicy?: BlankSemantics, columnPolicy?: BlankSemantics): BlankSemantics
```

Merge a grid policy and a partial column policy over Core defaults.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `gridPolicy`? | [`BlankSemantics`](Interface.BlankSemantics.md) |
| `columnPolicy`? | [`BlankSemantics`](Interface.BlankSemantics.md) |

### Returns

[`BlankSemantics`](Interface.BlankSemantics.md)

### Defined in

[src/plugins/filter/filter.blank.ts:22](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.blank.ts#L22)

***

## resolveRowResizeConfig()

```ts
function resolveRowResizeConfig(config: RowResizeConfig): ResolvedRowResizeConfig
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `config` | [`RowResizeConfig`](TypeAlias.RowResizeConfig.md) |

### Returns

[`ResolvedRowResizeConfig`](TypeAlias.ResolvedRowResizeConfig.md)

### Defined in

[src/plugins/row-resize/row-resize.utils.ts:17](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/row-resize/row-resize.utils.ts#L17)

***

## scaleValue()

```ts
function scaleValue(
   value: number, 
   from: [number, number], 
   to: [number, number]): number
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `number` |
| `from` | [`number`, `number`] |
| `to` | [`number`, `number`] |

### Returns

`number`

### Defined in

[src/utils/index.ts:139](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/index.ts#L139)

***

## setItems()

```ts
function setItems<T>(store: Observable<DSourceState<T, any>>, items: number[]): void
```

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`GDataType`](TypeAlias.GDataType.md) |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`T`, `any`\>\> |
| `items` | `number`[] |

### Returns

`void`

### Defined in

[src/store/dataSource/data.store.ts:313](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L313)

***

## setItemSizes()

```ts
function setItemSizes(
   vpItems: VirtualPositionItem[], 
   initialIndex: number, 
   size: number, 
   lastCoordinate: number): VirtualPositionItem[]
```

Set items sizes from start index to end

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `vpItems` | [`VirtualPositionItem`](Interface.VirtualPositionItem.md)[] |  |
| `initialIndex` | `number` | - |
| `size` | `number` |  |
| `lastCoordinate` | `number` |  |

### Returns

[`VirtualPositionItem`](Interface.VirtualPositionItem.md)[]

### Defined in

[src/store/vp/viewport.helpers.ts:398](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L398)

***

## setSourceByPhysicalIndex()

```ts
function setSourceByPhysicalIndex<T>(
   store: Observable<DSourceState<T, any>>, 
   modelByIndex: Record<number, T>, 
   mutate: boolean): void
```

set item to source

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`GDataType`](TypeAlias.GDataType.md) |

### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`T`, `any`\>\> | `undefined` | store to process |
| `modelByIndex` | `Record`\<`number`, `T`\> | `undefined` | collection of rows with physical indexes to setup |
| `mutate` | `boolean` | `true` | if true, store will be mutated and whole viewport will be re-rendered |

### Returns

`void`

### Defined in

[src/store/dataSource/data.store.ts:299](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L299)

***

## setSourceByVirtualIndex()

```ts
function setSourceByVirtualIndex<T>(
   store: Observable<DSourceState<T, any>>, 
   modelByIndex: Record<number, undefined | T>, 
   mutate: boolean): void
```

Apply silently item/model/row value to data source

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`GDataType`](TypeAlias.GDataType.md) |

### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`T`, `any`\>\> | `undefined` | data source with changes |
| `modelByIndex` | `Record`\<`number`, `undefined` \| `T`\> | `undefined` | collection of rows/values with virtual indexes to setup/replace in store/data source |
| `mutate` | `boolean` | `true` | if true, store will be mutated and whole viewport will be re-rendered |

### Returns

`void`

### Defined in

[src/store/dataSource/data.store.ts:275](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/data.store.ts#L275)

***

## setStore()

```ts
function setStore<T>(store: ObservableMap<T>, data: Partial<T>): void
```

Sets the given data on the specified store.

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* `Record`\<`string`, `any`\> |

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `store` | [`ObservableMap`](Interface.ObservableMap.md)\<`T`\> | The store to set data on. |
| `data` | `Partial`\<`T`\> | The data to set on the store. |

### Returns

`void`

### Defined in

[src/utils/store.utils.ts:12](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/store.utils.ts#L12)

***

## sortIndexByItems()

```ts
function sortIndexByItems(
   indexes: number[], 
   source: DataType[], 
   sortingFunc: SortingOrderFunction, 
   sorting?: SortingOrder, 
   sortingColumns?: SortingColumnMap, 
   sortingOrder?: SortingColumnOrder): number[]
```

Sorts row indexes against a source collection.

### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `indexes` | `number`[] | Current proxy row indexes to sort. |
| `source` | [`DataType`](TypeAlias.DataType.md)[] | Full source collection addressed by the indexes. |
| `sortingFunc` | [`SortingOrderFunction`](TypeAlias.SortingOrderFunction.md) | Comparator functions by column property. |
| `sorting`? | [`SortingOrder`](TypeAlias.SortingOrder.md) | Active sorting order by column property. |
| `sortingColumns`? | [`SortingColumnMap`](TypeAlias.SortingColumnMap.md) | Column metadata by property for default-comparer optimization. |
| `sortingOrder`? | [`SortingColumnOrder`](TypeAlias.SortingColumnOrder.md) | Active sorting priority in click/config insertion order. |

### Returns

`number`[]

Sorted proxy indexes. With no sorting function keys, returns source-order indexes.

### Defined in

[src/plugins/sorting/sorting.func.ts:241](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.func.ts#L241)

***

## SortingSign()

```ts
function SortingSign(__namedParameters: Props): any
```

Renders sorting direction and optional additive sorting rank.

### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `Props` |

### Returns

`any`

### Defined in

[src/plugins/sorting/sorting.sign.tsx:12](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/sorting/sorting.sign.tsx#L12)

***

## timeout()

```ts
function timeout(delay: number): Promise<void>
```

Async timeout

### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `delay` | `number` | `0` |

### Returns

`Promise`\<`void`\>

### Defined in

[src/utils/index.ts:150](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/index.ts#L150)

***

## TrashButton()

```ts
function TrashButton(__namedParameters: TrashButtonProps): any
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `TrashButtonProps` |

### Returns

`any`

### Defined in

[src/plugins/filter/filter.button.tsx:47](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/filter/filter.button.tsx#L47)

***

## trimmedPlugin()

```ts
function trimmedPlugin<T>(store: Observable<DSourceState<T, any>>): PluginSubscribe<DSourceState<T, any>>
```

Hide items from main collection
But keep them in store

### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`GDataType`](TypeAlias.GDataType.md) |

### Parameters

| Parameter | Type |
| ------ | ------ |
| `store` | [`Observable`](TypeAlias.Observable.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`T`, `any`\>\> |

### Returns

[`PluginSubscribe`](TypeAlias.PluginSubscribe.md)\<[`DSourceState`](TypeAlias.DSourceState.md)\<`T`, `any`\>\>

### Defined in

[src/store/dataSource/trimmed.plugin.ts:11](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/dataSource/trimmed.plugin.ts#L11)

***

## updateMissingAndRange()

```ts
function updateMissingAndRange(
   items: VirtualPositionItem[], 
   missing: VirtualPositionItem[], 
   range: Range): void
```

### Parameters

| Parameter | Type |
| ------ | ------ |
| `items` | [`VirtualPositionItem`](Interface.VirtualPositionItem.md)[] |
| `missing` | [`VirtualPositionItem`](Interface.VirtualPositionItem.md)[] |
| `range` | [`Range`](TypeAlias.Range.md) |

### Returns

`void`

### Defined in

[src/store/vp/viewport.helpers.ts:153](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/store/vp/viewport.helpers.ts#L153)

## Namespaces

| Namespace | Description |
| ------ | ------ |
| [Components](Namespace.Components.md) | - |
| [h](Namespace.h.md) | The "h" namespace is used to import JSX types for elements and attributes. It is imported in order to avoid conflicting global JSX issues. |
| [JSX](Namespace.JSX.md) | - |

## Enumerations

| Enumeration | Description |
| ------ | ------ |
| [codesLetter](Enumeration.codesLetter.md) | - |
| [ColumnAutoSizeMode](Enumeration.ColumnAutoSizeMode.md) | - |
| [keyValues](Enumeration.keyValues.md) | - |

## Interfaces

| Interface | Description |
| ------ | ------ |
| [AdditionalData](Interface.AdditionalData.md) | - |
| [AfterFilterApplyEventProps](Interface.AfterFilterApplyEventProps.md) | Payload emitted after the current filters and filter trims have been applied. |
| [AllDimensionType](Interface.AllDimensionType.md) | Represents the mapping of dimension types to their corresponding dimension types. |
| [ApplyFocusEvent](Interface.ApplyFocusEvent.md) | Represents the event object that is emitted when applying focus. It includes information about the dimension type and focused cells. |
| [BeforeCellRenderEvent](Interface.BeforeCellRenderEvent.md) | Represents the event object that is emitted before cell rendering. It includes information about the dimension type, column, row, and model. |
| [BeforeFilterApplyEventProps](Interface.BeforeFilterApplyEventProps.md) | Payload emitted before Core applies filters. `collection` is a view containing only the first condition for each column; `filterItems` is the complete multi-condition model. |
| [BeforeFilterTrimmedEventProps](Interface.BeforeFilterTrimmedEventProps.md) | Payload emitted before filter trim indexes are applied to the data source. |
| [BeforeRowRenderEvent](Interface.BeforeRowRenderEvent.md) | Represents the event object that is emitted before row rendering. It includes information about the dimension type, data item, item, and node. |
| [BeforeSaveDataDetails](Interface.BeforeSaveDataDetails.md) | - |
| [BlankSemantics](Interface.BlankSemantics.md) | Configures which source values are treated as blank by blank operators. |
| [Cell](Interface.Cell.md) | Cell coordinates |
| [CellTemplate](Interface.CellTemplate.md) | Interface for custom cell renderer. |
| [CellTemplateProp](Interface.CellTemplateProp.md) | Template property for each cell, extends the column data schema model. Additionally, it provides access to the providers injected into the template. |
| [ClipboardConfig](Interface.ClipboardConfig.md) | Clipboard behavior configuration. |
| [ColumnDataSchemaModel](Interface.ColumnDataSchemaModel.md) | - |
| [ColumnFilterConfig](Interface.ColumnFilterConfig.md) | Filter configuration for a column. This is the type of the `filter` property on a column. |
| [ColumnGroup](Interface.ColumnGroup.md) | Configuration for header inner template properties |
| [ColumnGrouping](Interface.ColumnGrouping.md) | `ColumnGrouping` type is used to define a grouping in a column. |
| [ColumnProperties](Interface.ColumnProperties.md) | Configuration for header inner template properties |
| [ColumnRegular](Interface.ColumnRegular.md) | ColumnRegular interface represents regular column definition. Regular column can be any column that is not a grouping column. |
| [ColumnTemplateProp](Interface.ColumnTemplateProp.md) | Column template property. Contains extended properties for column. |
| [ColumnType](Interface.ColumnType.md) | Interface for regular column definition. Regular column can be any column that is not a grouping column. |
| [CSVFormat](Interface.CSVFormat.md) | - |
| [CustomFilter](Interface.CustomFilter.md) | - |
| [DimensionCalc](Interface.DimensionCalc.md) | Object containing information about calculated dimensions. Used for both columns and rows. |
| [DimensionSettingsState](Interface.DimensionSettingsState.md) | Represents the settings state of a dimension. It extends the calculation properties of a dimension. It also includes the real size and origin item size of the dimension. |
| [DragStartEvent](Interface.DragStartEvent.md) | Represents the event object that is emitted when the drag operation starts. |
| [EditCellStore](Interface.EditCellStore.md) | Edit cell info for store |
| [EditorBase](Interface.EditorBase.md) | Editor interface |
| [EditorCtrConstructible](Interface.EditorCtrConstructible.md) | Editor component constructible class |
| [ElementScroll](Interface.ElementScroll.md) | - |
| [ExtraNodeFuncConfig](Interface.ExtraNodeFuncConfig.md) | `ExtraNodeFuncConfig` is a configuration object for `External nodes rendered in grid in HTMLRevogrExtraElement`. |
| [FilterCaptions](Interface.FilterCaptions.md) | - |
| [FilterData](Interface.FilterData.md) | - |
| [FilterEvaluationContext](Interface.FilterEvaluationContext.md) | Source-aware context supplied while a filter predicate is evaluated. |
| [FilterItem](Interface.FilterItem.md) | - |
| [FilterLocalization](Interface.FilterLocalization.md) | - |
| [FocusAfterRenderEvent](Interface.FocusAfterRenderEvent.md) | Represents the mapping of dimension types to their corresponding dimension types. |
| [FocusRenderEvent](Interface.FocusRenderEvent.md) | Represents the event object that is emitted before focus rendering. It includes information about the dimension type and range area. |
| [Formatter](Interface.Formatter.md) | - |
| [FormatterOptions](Interface.FormatterOptions.md) | - |
| [FunctionalComponent](Interface.FunctionalComponent.md) | - |
| [FunctionalPlugin](Interface.FunctionalPlugin.md) | Plugin definition created by `definePlugin`. Its identity is the plugin's identity, like a class is for class plugins. |
| [Getter](Interface.Getter.md) | - |
| [Group](Interface.Group.md) | Configuration for header inner template properties |
| [GroupCellTemplateProp](Interface.GroupCellTemplateProp.md) | - |
| [GroupRowPros](Interface.GroupRowPros.md) | - |
| [Handlers](Interface.Handlers.md) | - |
| [HyperFunc](Interface.HyperFunc.md) | `HyperFunc` is a function that takes an HTML tag or component, and returns a JSX element. This function is used to create JSX elements in a context where JSX is not valid. |
| [LogicFunction](Interface.LogicFunction.md) | - |
| [MultiFilterItem](Interface.MultiFilterItem.md) | - |
| [ObservableMap](Interface.ObservableMap.md) | - |
| [OnHandler](Interface.OnHandler.md) | - |
| [PluginBaseComponent](Interface.PluginBaseComponent.md) | Interface for plugin components |
| [PluginContext](Interface.PluginContext.md) | Context passed to a function plugin's setup. Every function is bound to the plugin instance, so it can be destructured. |
| [PluginServiceBase](Interface.PluginServiceBase.md) | - |
| [PositionItem](Interface.PositionItem.md) | - |
| [Providers](Interface.Providers.md) | Providers for grid which are going to be injected into each cell template |
| [ProvidersColumns](Interface.ProvidersColumns.md) | Providers for columns which are going to be injected into each header renderer |
| [RangeClipboardCopyEventProps](Interface.RangeClipboardCopyEventProps.md) | Range copy. |
| [RangeClipboardPasteEvent](Interface.RangeClipboardPasteEvent.md) | Range paste. |
| [ResolvedTheme](Interface.ResolvedTheme.md) | - |
| [RevogrClipboardCustomEvent](Interface.RevogrClipboardCustomEvent.md) | - |
| [RevogrDataCustomEvent](Interface.RevogrDataCustomEvent.md) | - |
| [RevogrEditCustomEvent](Interface.RevogrEditCustomEvent.md) | - |
| [RevogrFilterPanelCustomEvent](Interface.RevogrFilterPanelCustomEvent.md) | - |
| [RevogrFocusCustomEvent](Interface.RevogrFocusCustomEvent.md) | - |
| [RevogrHeaderCustomEvent](Interface.RevogrHeaderCustomEvent.md) | - |
| [RevoGridCustomEvent](Interface.RevoGridCustomEvent.md) | - |
| [RevogrOrderEditorCustomEvent](Interface.RevogrOrderEditorCustomEvent.md) | - |
| [RevogrOverlaySelectionCustomEvent](Interface.RevogrOverlaySelectionCustomEvent.md) | - |
| [RevogrRowHeadersCustomEvent](Interface.RevogrRowHeadersCustomEvent.md) | - |
| [RevogrScrollVirtualCustomEvent](Interface.RevogrScrollVirtualCustomEvent.md) | - |
| [RevogrViewportScrollCustomEvent](Interface.RevogrViewportScrollCustomEvent.md) | - |
| [RowHeaders](Interface.RowHeaders.md) | ColumnRegular interface represents regular column definition. Regular column can be any column that is not a grouping column. |
| [Setter](Interface.Setter.md) | - |
| [ShowData](Interface.ShowData.md) | - |
| [Subscription](Interface.Subscription.md) | - |
| [ThemeDefinition](Interface.ThemeDefinition.md) | - |
| [ThemePackage](Interface.ThemePackage.md) | - |
| [ViewportState](Interface.ViewportState.md) | `ViewportState` is an object that represents the state of a viewport. |
| [VirtualPositionItem](Interface.VirtualPositionItem.md) | `VirtualPositionItem` is an object that represents a virtual position item in the viewport. |
| [VNode](Interface.VNode.md) | A virtual DOM node |
| [VnodeHtmlCustomEvent](Interface.VnodeHtmlCustomEvent.md) | - |

## Type Aliases

| Type alias | Description |
| ------ | ------ |
| [AfterEditEvent](TypeAlias.AfterEditEvent.md) | - |
| [AfterRendererEvent](TypeAlias.AfterRendererEvent.md) | Represents the event object that is emitted after rendering. It includes information about the dimension type. |
| [AfterSortingApplyEvent](TypeAlias.AfterSortingApplyEvent.md) | Sorting information emitted after sorting is applied. |
| [AutoSizeColumnConfig](TypeAlias.AutoSizeColumnConfig.md) | - |
| [BeforeColumnDragEndEventData](TypeAlias.BeforeColumnDragEndEventData.md) | - |
| [BeforeEdit](TypeAlias.BeforeEdit.md) | - |
| [BeforeRangeSaveDataDetails](TypeAlias.BeforeRangeSaveDataDetails.md) | - |
| [BeforeSourceSetEvent](TypeAlias.BeforeSourceSetEvent.md) | - |
| [BuiltInTheme](TypeAlias.BuiltInTheme.md) | - |
| [CellCompareFunc](TypeAlias.CellCompareFunc.md) | `CellCompareFunc` is a function that takes the column property to compare, the data of the first cell, and the data of the second cell. It returns a number indicating the relative order of the two cells. |
| [CellProps](TypeAlias.CellProps.md) | Additional properties applied to the cell. Contains properties for custom cell rendering. |
| [CellVNode](TypeAlias.CellVNode.md) | - |
| [ChangedRange](TypeAlias.ChangedRange.md) | - |
| [ColIndex](TypeAlias.ColIndex.md) | - |
| [ColPropertiesFunc](TypeAlias.ColPropertiesFunc.md) | - |
| [ColSource](TypeAlias.ColSource.md) | - |
| [ColumnCollection](TypeAlias.ColumnCollection.md) | Column collection definition. Used to access indexed data for columns. Can be accessed via different events. |
| [ColumnData](TypeAlias.ColumnData.md) | - |
| [ColumnDragEventData](TypeAlias.ColumnDragEventData.md) | - |
| [ColumnDragStartEventData](TypeAlias.ColumnDragStartEventData.md) | - |
| [ColumnGroupingCollection](TypeAlias.ColumnGroupingCollection.md) | - |
| [ColumnItems](TypeAlias.ColumnItems.md) | - |
| [ColumnProp](TypeAlias.ColumnProp.md) | - |
| [ColumnPropProp](TypeAlias.ColumnPropProp.md) | - |
| [ColumnSetEvent](TypeAlias.ColumnSetEvent.md) | Sorting information emitted after columns are set. |
| [ColumnTemplateFunc](TypeAlias.ColumnTemplateFunc.md) | - |
| [ColumnTypes](TypeAlias.ColumnTypes.md) | Type that represents a collection of column types. The keys are the names of the column types and the values are the corresponding column type objects. |
| [CSVFormatter](TypeAlias.CSVFormatter.md) | - |
| [DataFormat](TypeAlias.DataFormat.md) | - |
| [DataInput](TypeAlias.DataInput.md) | - |
| [DataLookup](TypeAlias.DataLookup.md) | - |
| [DataSourceState](TypeAlias.DataSourceState.md) | - |
| [DataType](TypeAlias.DataType.md) | Represents a generic row data object used internally by the grid. |
| [DateEnum](TypeAlias.DateEnum.md) | - |
| [DimensionColPin](TypeAlias.DimensionColPin.md) | - |
| [DimensionCols](TypeAlias.DimensionCols.md) | - |
| [DimensionDataViewport](TypeAlias.DimensionDataViewport.md) | - |
| [DimensionIndexInput](TypeAlias.DimensionIndexInput.md) | - |
| [DimensionPosition](TypeAlias.DimensionPosition.md) | - |
| [DimensionRowPin](TypeAlias.DimensionRowPin.md) | - |
| [DimensionRows](TypeAlias.DimensionRows.md) | - |
| [DimensionSize](TypeAlias.DimensionSize.md) | - |
| [DimensionStoreCollection](TypeAlias.DimensionStoreCollection.md) | - |
| [DimensionStores](TypeAlias.DimensionStores.md) | Represents the mapping of dimension types to their corresponding observable stores. |
| [DimensionType](TypeAlias.DimensionType.md) | - |
| [DimensionTypeCol](TypeAlias.DimensionTypeCol.md) | - |
| [DimensionTypeRow](TypeAlias.DimensionTypeRow.md) | - |
| [DisposeEventHandler](TypeAlias.DisposeEventHandler.md) | - |
| [DragStartEventDetails](TypeAlias.DragStartEventDetails.md) | - |
| [DSourceState](TypeAlias.DSourceState.md) | - |
| [EditCell](TypeAlias.EditCell.md) | Edit cell info for editor |
| [EditorCtr](TypeAlias.EditorCtr.md) | Editor component |
| [EditorCtrCallable](TypeAlias.EditorCtrCallable.md) | Editor component callable function |
| [Editors](TypeAlias.Editors.md) | Available editors in grid |
| [ElementsScroll](TypeAlias.ElementsScroll.md) | - |
| [EventData](TypeAlias.EventData.md) | - |
| [ExpandedOptions](TypeAlias.ExpandedOptions.md) | - |
| [ExportFormat](TypeAlias.ExportFormat.md) | - |
| [ExtraField](TypeAlias.ExtraField.md) | - |
| [FilterCollectionItem](TypeAlias.FilterCollectionItem.md) | - |
| [FilterType](TypeAlias.FilterType.md) | - |
| [FocusedCells](TypeAlias.FocusedCells.md) | - |
| [FocusedData](TypeAlias.FocusedData.md) | - |
| [FocusTemplateFunc](TypeAlias.FocusTemplateFunc.md) | `FocusTemplateFunc` is a function that takes an HTML tag or component, and returns a JSX element. This function is used to create JSX elements in a context where JSX is not valid. |
| [GDataType](TypeAlias.GDataType.md) | - |
| [GDimension](TypeAlias.GDimension.md) | - |
| [GetEventHandler](TypeAlias.GetEventHandler.md) | - |
| [GridControlMount](TypeAlias.GridControlMount.md) | Mount an application-owned control for a scoped grid. |
| [GridPlugin](TypeAlias.GridPlugin.md) | Plugin definition accepted by the `plugins` property: a class extending `BasePlugin`, or a definition created with `definePlugin`. |
| [GroupCellTemplateFunc](TypeAlias.GroupCellTemplateFunc.md) | - |
| [GroupingOptions](TypeAlias.GroupingOptions.md) | - |
| [GroupLabelTemplateFunc](TypeAlias.GroupLabelTemplateFunc.md) | - |
| [Groups](TypeAlias.Groups.md) | - |
| [HeaderGroupRendererProps](TypeAlias.HeaderGroupRendererProps.md) | - |
| [HeaderProperties](TypeAlias.HeaderProperties.md) | - |
| [HeaderRenderProps](TypeAlias.HeaderRenderProps.md) | - |
| [HeaderRowIndices](TypeAlias.HeaderRowIndices.md) | - |
| [InitialHeaderClick](TypeAlias.InitialHeaderClick.md) | `InitialHeaderClick` represents the information needed to handle a click event on the initial column header. |
| [ItemsToUpdate](TypeAlias.ItemsToUpdate.md) | - |
| [LogicFunctionExtraParam](TypeAlias.LogicFunctionExtraParam.md) | - |
| [LogicFunctionParam](TypeAlias.LogicFunctionParam.md) | - |
| [MultiDimensionType](TypeAlias.MultiDimensionType.md) | - |
| [Nullable](TypeAlias.Nullable.md) | - |
| [Observable](TypeAlias.Observable.md) | - |
| [OldNewRangeMapping](TypeAlias.OldNewRangeMapping.md) | - |
| [OnChangeHandler](TypeAlias.OnChangeHandler.md) | - |
| [OnExpandEvent](TypeAlias.OnExpandEvent.md) | - |
| [Order](TypeAlias.Order.md) | - |
| [PendingColumnFocusRestore](TypeAlias.PendingColumnFocusRestore.md) | Logical focus marker captured before column viewport ownership changes. Used when a selected column is pinned/unpinned so focus can be restored by column prop after the column moves between rgCol, colPinStart, or colPinEnd. |
| [PluginProviders](TypeAlias.PluginProviders.md) | Services that are provided by the various plugins for use by the grid. Each plugin is responsible for providing a specific service, and the `PluginProviders` type collects all the services provided by the plugins. |
| [PluginSetup](TypeAlias.PluginSetup.md) | What the setup returns becomes the plugin's public API (reachable via lookup). |
| [PluginSubscribe](TypeAlias.PluginSubscribe.md) | - |
| [PropertiesFunc](TypeAlias.PropertiesFunc.md) | - |
| [Range](TypeAlias.Range.md) | `Range` is an object that represents a range of values. |
| [RangeArea](TypeAlias.RangeArea.md) | - |
| [RangeAreaCss](TypeAlias.RangeAreaCss.md) | - |
| [ReadOnlyFormat](TypeAlias.ReadOnlyFormat.md) | The ReadOnlyFormat type is a boolean value or a function that takes ColumnDataSchemaModel as a parameter and returns a boolean value. |
| [ResetEventHandler](TypeAlias.ResetEventHandler.md) | - |
| [ResizeProps](TypeAlias.ResizeProps.md) | - |
| [ResolvedRowResizeConfig](TypeAlias.ResolvedRowResizeConfig.md) | - |
| [RevogridEvents](TypeAlias.RevogridEvents.md) | - |
| [RowDefinition](TypeAlias.RowDefinition.md) | `RowDefinition` is a type that represents a row definition in the viewport. |
| [RowDrag](TypeAlias.RowDrag.md) | - |
| [RowDragStartDetails](TypeAlias.RowDragStartDetails.md) | - |
| [RowGroupingProps](TypeAlias.RowGroupingProps.md) | - |
| [RowIndex](TypeAlias.RowIndex.md) | - |
| [RowResizeCancelEventDetail](TypeAlias.RowResizeCancelEventDetail.md) | - |
| [RowResizeCancelReason](TypeAlias.RowResizeCancelReason.md) | - |
| [RowResizeConfig](TypeAlias.RowResizeConfig.md) | - |
| [RowResizeEventDetail](TypeAlias.RowResizeEventDetail.md) | - |
| [SaveDataDetails](TypeAlias.SaveDataDetails.md) | - |
| [ScrollCoordinateEvent](TypeAlias.ScrollCoordinateEvent.md) | Represents the event object that is emitted when scrolling occurs. The `type` property indicates the type of dimension (row or column) being scrolled. The `coordinate` property represents the current scroll position in that dimension. |
| [SelectionStoreState](TypeAlias.SelectionStoreState.md) | Represents the state of the selection store. It contains information about the selection range, temporary range, focused cell, editing cell, last focused cell, and next cell to focus. |
| [SetEventHandler](TypeAlias.SetEventHandler.md) | - |
| [SlotType](TypeAlias.SlotType.md) | - |
| [SortingColumnMap](TypeAlias.SortingColumnMap.md) | Column metadata indexed by column property. |
| [SortingColumnOrder](TypeAlias.SortingColumnOrder.md) | Active sorting priority in click/config insertion order. |
| [SortingColumnRender](TypeAlias.SortingColumnRender.md) | Header metadata used to display additive sort priority. |
| [SortingConfig](TypeAlias.SortingConfig.md) | External sorting configuration. |
| [SortingOrder](TypeAlias.SortingOrder.md) | Current sorting order per column property. |
| [SortingOrderFunction](TypeAlias.SortingOrderFunction.md) | Comparator functions indexed by column property. |
| [StaticData](TypeAlias.StaticData.md) | - |
| [TempRange](TypeAlias.TempRange.md) | - |
| [ThemeColorScheme](TypeAlias.ThemeColorScheme.md) | - |
| [ThemeConfig](TypeAlias.ThemeConfig.md) | - |
| [ThemeTokenName](TypeAlias.ThemeTokenName.md) | - |
| [ThemeTokens](TypeAlias.ThemeTokens.md) | - |
| [Trimmed](TypeAlias.Trimmed.md) | - |
| [TrimmedEntity](TypeAlias.TrimmedEntity.md) | - |
| [ViewportColumn](TypeAlias.ViewportColumn.md) | - |
| [ViewportData](TypeAlias.ViewportData.md) | - |
| [ViewportProperties](TypeAlias.ViewportProperties.md) | - |
| [ViewportProps](TypeAlias.ViewportProps.md) | - |
| [ViewPortResizeEvent](TypeAlias.ViewPortResizeEvent.md) | `ViewPortResizeEvent` is an object that contains information about a resize event in the viewport. |
| [ViewPortScrollEvent](TypeAlias.ViewPortScrollEvent.md) | `ViewPortScrollEvent` is an object that contains information about a scroll event in the viewport. |
| [ViewportStateItems](TypeAlias.ViewportStateItems.md) | `ViewportStateItems` is an object that represents the items in a viewport along with their corresponding range. |
| [ViewportStoreCollection](TypeAlias.ViewportStoreCollection.md) | - |
| [ViewportStores](TypeAlias.ViewportStores.md) | Represents the mapping of dimension types to their corresponding observable stores for the viewport. |
| [ViewSettingSizeProp](TypeAlias.ViewSettingSizeProp.md) | `ViewSettingSizeProp` is a record that maps column or row indexes to their corresponding sizes. |
| [VNodeResponse](TypeAlias.VNodeResponse.md) | `HyperFunc` is a function that takes an HTML tag or component, and returns a JSX element. This function is used to create JSX elements in a context where JSX is not valid. |
| [WatchConfig](TypeAlias.WatchConfig.md) | - |
