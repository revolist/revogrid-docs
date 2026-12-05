[RevoGrid Documentation v4.32.5](README.md) / [Components](Namespace.Components.md) / RevogrClipboard

# Interface: RevogrClipboard

This Clipboard provides functionality for handling clipboard events in a web application.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `doCopy` | (`e`: `DataTransfer`, `data`?: `any`[][]) => `Promise`\<`void`\> | - | [src/components.d.ts:384](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L384) |
| `getCopyData?` | () => `undefined` \| `false` \| `any`[][] | - | [src/components.d.ts:385](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L385) |
| `readonly` | `boolean` | If readonly mode - disabled Paste event | [src/components.d.ts:389](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/components.d.ts#L389) |
