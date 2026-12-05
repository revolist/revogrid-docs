[RevoGrid Documentation v4.32.5](README.md) / Subscription

# Interface: Subscription\<StoreType\>

## Type Parameters

| Type Parameter |
| ------ |
| `StoreType` |

## Methods

### dispose()?

```ts
optional dispose(): void
```

#### Returns

`void`

#### Defined in

[src/utils/store.types.ts:26](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/utils/store.types.ts#L26)

***

### get()?

```ts
optional get<KeyFromStoreType>(key: KeyFromStoreType): void
```

#### Type Parameters

| Type Parameter |
| ------ |
| `KeyFromStoreType` *extends* `string` \| `number` \| `symbol` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `KeyFromStoreType` |

#### Returns

`void`

#### Defined in

[src/utils/store.types.ts:27](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/utils/store.types.ts#L27)

***

### reset()?

```ts
optional reset(): void
```

#### Returns

`void`

#### Defined in

[src/utils/store.types.ts:33](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/utils/store.types.ts#L33)

***

### set()?

```ts
optional set<KeyFromStoreType>(
   key: KeyFromStoreType, 
   newValue: StoreType[KeyFromStoreType], 
   oldValue: StoreType[KeyFromStoreType]): void
```

#### Type Parameters

| Type Parameter |
| ------ |
| `KeyFromStoreType` *extends* `string` \| `number` \| `symbol` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `KeyFromStoreType` |
| `newValue` | `StoreType`\[`KeyFromStoreType`\] |
| `oldValue` | `StoreType`\[`KeyFromStoreType`\] |

#### Returns

`void`

#### Defined in

[src/utils/store.types.ts:28](https://github.com/revolist/revogrid/blob/b7ca1aa5eefc0ce088e8b1f02aa575df92496059/src/utils/store.types.ts#L28)
