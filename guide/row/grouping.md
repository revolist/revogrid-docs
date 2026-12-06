---
title: Row Grouping in Data Grid
description: Group RevoGrid rows by one or more data properties. Configure grouping in TypeScript, control group expansion and render group rows in the grid.
head:
  - - meta
    - name: keywords
      content: RevoGrid, row grouping, data grid grouping, JavaScript table grouping, TypeScript grid grouping
---

# Row Grouping in Data Grid

<DemoWidgetFrame
  demo="grouping-rows"
  framework="ts"
  title="RevoGrid Row Grouping"
/>


## Grouping Configuration

The grouping option takes an object with the props property, which specifies the columns to group by. In the example above, rows are grouped by the projectName property.


```typescript

<!--@include: ../../demo/js/js.grouping.ts-->

```


<!--@include: ../../guide/demos/vue/vue.row-grouping.md-->


### Example Grouping Output

With the provided configuration:
- Rows with projectName: 'yes' are grouped together.
- Rows with projectName: 'no' are grouped separately.

## Dynamic Updates

Grouping can be updated dynamically by modifying the grouping property of the grid. For example:
```typescript
grid.grouping = { props: ['newGroupingProperty'] };
```

For more details, check the [GroupingOptions interface](../types/TypeAlias.GroupingOptions).

## Related guides

- [Advanced Configuration](/guide/advanced-configuration)
- [Programmatic Grid Control](/guide/programmatic-control)
- [Understanding Viewports](/guide/viewports)

<!--@include: ./_grouping.pro.md-->
