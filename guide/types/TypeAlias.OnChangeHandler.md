[RevoGrid Documentation v4.34.0](README.md) / OnChangeHandler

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

[src/utils/store.types.ts:21](https://github.com/revolist/revogrid/blob/1427102feadd253b381d2c0b036bf340084c004e/src/utils/store.types.ts#L21)
