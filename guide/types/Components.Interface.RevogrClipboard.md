[RevoGrid Documentation v4.34.0](README.md) / [Components](Namespace.Components.md) / RevogrClipboard

# Interface: RevogrClipboard

This Clipboard provides functionality for handling clipboard events in a web application.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `doCopy` | (`e`: `DataTransfer`, `data`?: `any`[][]) => `Promise`\<`void`\> | - | [src/components.d.ts:388](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L388) |
| `getCopyData?` | () => `undefined` \| `false` \| `any`[][] | - | [src/components.d.ts:389](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L389) |
| `readonly` | `boolean` | If readonly mode - disabled Paste event | [src/components.d.ts:393](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/components.d.ts#L393) |
