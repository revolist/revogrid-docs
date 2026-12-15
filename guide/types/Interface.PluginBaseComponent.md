[RevoGrid Documentation v4.34.0](README.md) / PluginBaseComponent

# Interface: PluginBaseComponent

Interface for plugin components

## Properties

| Property | Modifier | Type | Description | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| `name?` | `readonly` | `string` | Stable, optional identifier. Names must be unique ignoring case. | [src/types/plugin.ts:6](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/plugin.ts#L6) |

## Methods

### destroy()?

```ts
optional destroy(): void
```

Cleans up plugin's resources

#### Returns

`void`

#### Defined in

[src/types/plugin.ts:10](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/types/plugin.ts#L10)
