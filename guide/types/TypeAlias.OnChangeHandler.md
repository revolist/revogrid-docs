[RevoGrid Documentation v4.33.0](README.md) / OnChangeHandler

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

[src/utils/store.types.ts:21](https://github.com/revolist/revogrid/blob/bf055a3947a1b7ead15e7fa70a6e6d89876b173a/src/utils/store.types.ts#L21)
