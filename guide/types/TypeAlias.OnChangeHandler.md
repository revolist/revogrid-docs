[RevoGrid Documentation v4.32.2](README.md) / OnChangeHandler

# Type Alias: OnChangeHandler()\<StoreType\>

```ts
type OnChangeHandler<StoreType>: <Key>(propName: Key, cb: (newValue: StoreType[Key]) => void) => () => void;
```

## Type Parameters

| Type Parameter |
| ------ |
| `StoreType` |

## Type Parameters

| Type Parameter |
| ------ |
| `Key` *extends* keyof `StoreType` |

## Parameters

| Parameter | Type |
| ------ | ------ |
| `propName` | `Key` |
| `cb` | (`newValue`: `StoreType`\[`Key`\]) => `void` |

## Returns

`Function`

### Returns

`void`

## Defined in

[src/utils/store.types.ts:21](https://github.com/revolist/revogrid/blob/27ab3d1661e9860c8a47d5ea4f55de1bb6fb7209/src/utils/store.types.ts#L21)
