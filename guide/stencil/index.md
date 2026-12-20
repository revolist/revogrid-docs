---
title: Stencil Data Grid
description: Learn how to use Stencil Data Grid to build fast, scalable data applications with support for virtual rows and columns.
head:
  - - meta
    - name: keywords
      content: RevoGrid, data grid, stencil table, stencil integration, virtual grid, virtual rows, virtual columns, reactive data grid, stencil grid example, grid performance, large data sets, customizable grid
---




<div style="text-align: center">


# Stencil Data Grid

<img src="/stenciljs.svg" alt="StencilJs logo" width="100" height="300" style="margin: 20px auto;" />

This page covers the key concepts of RevoGrid - a high-performance, customizable StencilJS Table and StencilJS Data Grid for managing large datasets.


</div>


<!--@include: ../../guide/demos/stencil/stencil.sample.md-->


## What is StencilJS?

Stencil aims to eliminate the need for writing components with a specific framework’s API. It achieves this by leveraging standardized web platform APIs compatible with all modern browsers. By using the browser’s low-level component model, which underpins all frameworks, Stencil components can function both within a framework and independently.

Integrating web components directly into existing applications can be challenging due to the varying levels of support frameworks have for vanilla web components. 

For more information about getting started with StencilJS, visit the [official StencilJS documentation](https://stenciljs.com/docs/getting-started).


<!--@include: ./_install.md-->

<!--@include: ../parts/_agent-skills.md-->

> Use revogrid and this Stencil guide to bind typed rows and columns. Keep the existing loader and verify the grid renders when the component mounts.

## Usage

In an existing Stencil app, create a component that loads RevoGrid before rendering it:


<<< @/demo/stencil/stencil.sample.tsx

### Why use the loader this way?

Call `defineCustomElements()` from `componentWillLoad()` via a dynamic import, and reference `ColumnRegular` with an inline type import. This uses the prebuilt RevoGrid Web Components instead of having the consuming Stencil compiler bundle the RevoGrid source collection again.

Render `<my-component>` in your app. You should see two rows. Double-click `John`, type a new name, and press Enter to commit the edit.
