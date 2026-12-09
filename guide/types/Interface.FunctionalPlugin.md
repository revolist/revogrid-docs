[RevoGrid Documentation v4.33.0](README.md) / FunctionalPlugin

# Interface: FunctionalPlugin\<API\>

Plugin definition created by `definePlugin`.
Its identity is the plugin's identity, like a class is for class plugins.

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `API` *extends* `object` | \{\} |

## Properties

| Property | Modifier | Type | Defined in |
| ------ | ------ | ------ | ------ |
| `[PLUGIN_SETUP]` | `readonly` | [`PluginSetup`](TypeAlias.PluginSetup.md)\<`API`\> | [src/plugins/define.plugin.ts:44](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L44) |
| `pluginName?` | `readonly` | `string` | [src/plugins/define.plugin.ts:45](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L45) |
