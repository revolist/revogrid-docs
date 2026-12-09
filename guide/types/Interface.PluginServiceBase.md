[RevoGrid Documentation v4.33.0](README.md) / PluginServiceBase

# Interface: PluginServiceBase

## Methods

### add()

```ts
add(plugin: PluginBaseComponent): void
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `plugin` | [`PluginBaseComponent`](Interface.PluginBaseComponent.md) |

#### Returns

`void`

#### Defined in

[src/types/plugin.types.ts:11](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L11)

***

### get()

```ts
get(): PluginBaseComponent[]
```

#### Returns

[`PluginBaseComponent`](Interface.PluginBaseComponent.md)[]

#### Defined in

[src/types/plugin.types.ts:10](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L10)

***

### getByClass()

#### getByClass(pluginClass)

```ts
getByClass<T>(pluginClass: (...args: any[]) => T): undefined | T
```

##### Type Parameters

| Type Parameter |
| ------ |
| `T` *extends* [`PluginBaseComponent`](Interface.PluginBaseComponent.md) |

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `pluginClass` | (...`args`: `any`[]) => `T` |

##### Returns

`undefined` \| `T`

##### Defined in

[src/types/plugin.types.ts:13](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L13)

#### getByClass(definition)

```ts
getByClass(definition: FunctionalPlugin<any>): undefined | PluginBaseComponent
```

Get the instance created for a `definePlugin` definition.

##### Parameters

| Parameter | Type |
| ------ | ------ |
| `definition` | [`FunctionalPlugin`](Interface.FunctionalPlugin.md)\<`any`\> |

##### Returns

`undefined` \| [`PluginBaseComponent`](Interface.PluginBaseComponent.md)

##### Defined in

[src/types/plugin.types.ts:17](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L17)

***

### getByName()

```ts
getByName(name: string): undefined | PluginBaseComponent
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `name` | `string` |

#### Returns

`undefined` \| [`PluginBaseComponent`](Interface.PluginBaseComponent.md)

#### Defined in

[src/types/plugin.types.ts:20](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L20)

***

### getPlugin()

```ts
getPlugin<API>(definition: FunctionalPlugin<API>): undefined | API
```

Get the API returned by a `definePlugin` setup, if the plugin is active.

#### Type Parameters

| Type Parameter |
| ------ |
| `API` *extends* `object` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `definition` | [`FunctionalPlugin`](Interface.FunctionalPlugin.md)\<`API`\> |

#### Returns

`undefined` \| `API`

#### Defined in

[src/types/plugin.types.ts:22](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L22)

***

### remove()

```ts
remove(plugin: PluginBaseComponent): void
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `plugin` | [`PluginBaseComponent`](Interface.PluginBaseComponent.md) |

#### Returns

`void`

#### Defined in

[src/types/plugin.types.ts:12](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L12)
