[RevoGrid Documentation v4.32.2](README.md) / [Components](Namespace.Components.md) / RevogrClipboard

# Interface: RevogrClipboard

This Clipboard provides functionality for handling clipboard events in a web application.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `doCopy` | (`e`: `DataTransfer`, `data`?: `any`[][]) => `Promise`\<`void`\> | - | [src/components.d.ts:380](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/components.d.ts#L380) |
| `getCopyData?` | () => `undefined` \| `false` \| `any`[][] | - | [src/components.d.ts:381](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/components.d.ts#L381) |
| `readonly` | `boolean` | If readonly mode - disabled Paste event | [src/components.d.ts:385](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/components.d.ts#L385) |
