[RevoGrid Documentation v4.33.0](README.md) / PluginContext

# Interface: PluginContext

Context passed to a function plugin's setup.
Every function is bound to the plugin instance, so it can be destructured.

## Properties

| Property | Modifier | Type | Description | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `addEventListener` | `public` | \<`K`\>(`eventName`: `K`, `callback`: (`this`: [`BasePlugin`](README.md#baseplugin), `e`: `CustomEvent`\<`HTMLRevoGridElementEventMap`\[`K`\]\>) => `void`) => `void` | Subscribe to a grid event. Removed automatically on destroy. | [src/plugins/define.plugin.ts:25](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L25) |
| `emit` | `public` | \<`T`\>(`eventName`: `string`, `detail`?: `T`) => `CustomEvent`\<`T`\> | Dispatch a cancelable event from the grid element. | [src/plugins/define.plugin.ts:29](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L29) |
| `providers` | `readonly` | [`PluginProviders`](TypeAlias.PluginProviders.md) | Grid services, same as `BasePlugin.providers`. | [src/plugins/define.plugin.ts:21](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L21) |
| `removeEventListener` | `public` | (`eventName`: `string`) => `void` | Remove every listener this plugin added for an event. | [src/plugins/define.plugin.ts:27](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L27) |
| `revogrid` | `readonly` | `HTMLRevoGridElement` | Grid element the plugin is attached to. | [src/plugins/define.plugin.ts:19](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L19) |
| `watch` | `public` | \<`T`\>(`prop`: `string`, `callback`: (`arg`: `T`) => `boolean` \| `void`, `immediate`: `Partial`\<[`WatchConfig`](TypeAlias.WatchConfig.md)\>) => `void` | Subscribe to a grid property change. Removed automatically on destroy. | [src/plugins/define.plugin.ts:23](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L23) |

## Methods

### onDestroy()

```ts
onDestroy(cb: () => void): void
```

Runs when the plugin is removed or the grid is destroyed, in reverse registration order.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `cb` | () => `void` |

#### Returns

`void`

#### Defined in

[src/plugins/define.plugin.ts:31](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L31)
