[RevoGrid Documentation v4.32.5](README.md) / PluginProviders

# Type Alias: PluginProviders

```ts
type PluginProviders: {
  column: ColumnDataProvider;
  data: DataProvider;
  dimension: DimensionProvider;
  plugins: PluginServiceBase;
  selection: SelectionStoreConnector;
  viewport: ViewportProvider;
};
```

Services that are provided by the various plugins for use by the grid. Each plugin
is responsible for providing a specific service, and the `PluginProviders` type collects all the services provided
by the plugins.

## Type declaration

| Name | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `column` | `ColumnDataProvider` | The column service provides access to the grid's column data. | [src/types/plugin.types.ts:39](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/types/plugin.types.ts#L39) |
| `data` | `DataProvider` | The data service provides access to the grid data. | [src/types/plugin.types.ts:27](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/types/plugin.types.ts#L27) |
| `dimension` | `DimensionProvider` | The dimension service provides access to the grid's dimensions and settings. | [src/types/plugin.types.ts:31](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/types/plugin.types.ts#L31) |
| `plugins` | [`PluginServiceBase`](Interface.PluginServiceBase.md) | Plugin services | [src/types/plugin.types.ts:49](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/types/plugin.types.ts#L49) |
| `selection` | `SelectionStoreConnector` | The selection service provides access to the grid's selection state. | [src/types/plugin.types.ts:35](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/types/plugin.types.ts#L35) |
| `viewport` | `ViewportProvider` | The viewport service provides access to the grid's viewport state. | [src/types/plugin.types.ts:43](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/types/plugin.types.ts#L43) |

## Defined in

[src/types/plugin.types.ts:23](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/types/plugin.types.ts#L23)
