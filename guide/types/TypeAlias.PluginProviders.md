[RevoGrid Documentation v4.33.0](README.md) / PluginProviders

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
| `column` | `ColumnDataProvider` | The column service provides access to the grid's column data. | [src/types/plugin.types.ts:48](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L48) |
| `data` | `DataProvider` | The data service provides access to the grid data. | [src/types/plugin.types.ts:36](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L36) |
| `dimension` | `DimensionProvider` | The dimension service provides access to the grid's dimensions and settings. | [src/types/plugin.types.ts:40](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L40) |
| `plugins` | [`PluginServiceBase`](Interface.PluginServiceBase.md) | Plugin services | [src/types/plugin.types.ts:58](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L58) |
| `selection` | `SelectionStoreConnector` | The selection service provides access to the grid's selection state. | [src/types/plugin.types.ts:44](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L44) |
| `viewport` | `ViewportProvider` | The viewport service provides access to the grid's viewport state. | [src/types/plugin.types.ts:52](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L52) |

## Defined in

[src/types/plugin.types.ts:32](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/types/plugin.types.ts#L32)
