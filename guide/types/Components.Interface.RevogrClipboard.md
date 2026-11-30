[RevoGrid Documentation v4.32.2](README.md) / [Components](Namespace.Components.md) / RevogrClipboard

# Interface: RevogrClipboard

This Clipboard provides functionality for handling clipboard events in a web application.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `doCopy` | (`e`: `DataTransfer`, `data`?: `any`[][]) => `Promise`\<`void`\> | - | [src/components.d.ts:383](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L383) |
| `getCopyData?` | () => `undefined` \| `false` \| `any`[][] | - | [src/components.d.ts:384](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L384) |
| `readonly` | `boolean` | If readonly mode - disabled Paste event | [src/components.d.ts:388](https://github.com/revolist/revogrid/blob/9d56cc92256a12ff4b8a480077d3b9651c2de4cb/src/components.d.ts#L388) |
