[RevoGrid Documentation v4.33.0](README.md) / PluginSetup

# Type Alias: PluginSetup()\<API\>

```ts
type PluginSetup<API>: (ctx: PluginContext) => API | void;
```

What the setup returns becomes the plugin's public API (reachable via lookup).

## Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| `API` *extends* `object` | \{\} |

## Parameters

| Parameter | Type |
| ------ | ------ |
| `ctx` | [`PluginContext`](Interface.PluginContext.md) |

## Returns

`API` \| `void`

## Defined in

[src/plugins/define.plugin.ts:35](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/plugins/define.plugin.ts#L35)
