[RevoGrid Documentation v4.32.5](README.md) / OnChangeHandler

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

[src/utils/store.types.ts:21](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/utils/store.types.ts#L21)
