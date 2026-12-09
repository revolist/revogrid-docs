[RevoGrid Documentation v4.33.0](README.md) / PluginBaseComponent

# Interface: PluginBaseComponent

Interface for plugin components

## Properties

| Property | Modifier | Type | Description | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `name?` | `readonly` | `string` | Stable, optional identifier. Names must be unique ignoring case. | [src/types/plugin.ts:6](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.ts#L6) |

## Methods

### destroy()?

```ts
optional destroy(): void
```

Cleans up plugin's resources

#### Returns

`void`

#### Defined in

[src/types/plugin.ts:10](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.ts#L10)
