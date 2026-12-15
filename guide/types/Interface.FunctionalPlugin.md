[RevoGrid Documentation v4.34.0](README.md) / FunctionalPlugin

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
| `[PLUGIN_SETUP]` | `readonly` | [`PluginSetup`](TypeAlias.PluginSetup.md)\<`API`\> | [src/plugins/define.plugin.ts:44](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/define.plugin.ts#L44) |
| `pluginName?` | `readonly` | `string` | [src/plugins/define.plugin.ts:45](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/plugins/define.plugin.ts#L45) |
