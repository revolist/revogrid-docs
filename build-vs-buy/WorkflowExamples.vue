<template>
  <div class="workflow-examples">
    <figure class="workflow-card" aria-labelledby="invoice-example">
      <figcaption class="workflow-caption">
        <h3 id="invoice-example">Look up an invoice</h3>
        <p>
          Simple table example. Look up a record and open it to make changes.
        </p>
      </figcaption>
      <table class="workflow-table" aria-labelledby="invoice-example">
        <thead>
          <tr>
            <th scope="col">Invoice</th>
            <th scope="col">Status</th>
            <th scope="col" class="amount">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">INV-1048</th>
            <td><span class="status paid">Paid</span></td>
            <td class="amount">$240.00</td>
          </tr>
          <tr>
            <th scope="row">INV-1049</th>
            <td><span class="status">Open</span></td>
            <td class="amount">$96.00</td>
          </tr>
          <tr>
            <th scope="row">INV-1050</th>
            <td><span class="status">Open</span></td>
            <td class="amount">$125.50</td>
          </tr>
        </tbody>
      </table>
      <div class="workflow-note">Showing 3 of 24 invoices</div>
    </figure>

    <figure class="workflow-card" aria-labelledby="price-example">
      <figcaption class="workflow-caption">
        <h3 id="price-example">Update prices in bulk</h3>
        <p>
          Grid example. Paste into pending rows and review the rejected value.
        </p>
      </figcaption>
      <table class="workflow-table price-grid" aria-labelledby="price-example">
        <thead>
          <tr>
            <th scope="col" class="pinned">SKU <small>Pinned</small></th>
            <th scope="col" class="amount">Current</th>
            <th scope="col" class="amount">New price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" class="pinned">BK-031</th>
            <td class="amount">$19.00</td>
            <td class="amount pasted range-start">$21.00</td>
          </tr>
          <tr>
            <th scope="row" class="pinned">BK-042</th>
            <td class="amount">$32.00</td>
            <td class="amount pasted invalid">TBD</td>
          </tr>
          <tr>
            <th scope="row" class="pinned">BK-057</th>
            <td class="amount">$45.00</td>
            <td class="amount pasted range-end">$48.50</td>
          </tr>
        </tbody>
      </table>
      <div class="workflow-note invalid">BK-042 needs a numeric price.</div>
    </figure>
  </div>
</template>

<style scoped>
.workflow-examples {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr));
  gap: 1rem;
  margin: 1.75rem 0 2.5rem;
}

.workflow-card {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg);
}

.workflow-caption {
  min-height: 6rem;
  padding: 1rem;
  background: var(--vp-c-bg-soft);
}

.workflow-caption h3 {
  margin: 0;
  font-size: 1rem;
  line-height: 1.4;
}

.workflow-caption p,
.workflow-note {
  margin: 0.25rem 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.82rem;
  line-height: 1.4;
}

.workflow-card .workflow-table {
  display: table;
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  font-size: 0.82rem;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
}

.workflow-table tr,
.workflow-table tr:nth-child(2n) {
  border: 0;
  background: transparent;
}

.workflow-table :is(th, td) {
  padding: 0.65rem 0.75rem;
  border: 0;
  border-bottom: 1px solid var(--vp-c-divider);
  text-align: left;
}

.workflow-table thead th {
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 0.75rem;
}

.workflow-table tbody th {
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.workflow-table .amount {
  text-align: right;
  white-space: nowrap;
}

.workflow-table .pinned {
  border-right: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.pinned small {
  margin-left: 0.1rem;
  color: var(--vp-c-text-2);
  font-size: 0.625rem;
  font-weight: 400;
}

.status {
  display: inline-block;
  padding: 0.125rem 0.5rem;
  border-radius: 99px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
  font-size: 0.75rem;
}

.paid,
.workflow-table .pasted {
  background: var(--vp-c-green-soft);
}

.workflow-table .pasted {
  border-right: 1px solid var(--vp-c-green-1);
  border-left: 1px solid var(--vp-c-green-1);
}

.price-grid thead th:last-child {
  border-bottom-color: var(--vp-c-green-1);
}

.workflow-table .range-start {
  border-top: 1px solid var(--vp-c-green-1);
}

.workflow-table .range-end {
  position: relative;
  border-bottom: 1px solid var(--vp-c-green-1);
}

.workflow-table .range-end::after {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 10px;
  height: 10px;
  background: var(--vp-c-green-1);
  border: 1px solid var(--vp-c-bg);
  content: '';
}

.workflow-table .invalid {
  background: var(--vp-c-danger-soft);
  color: var(--vp-c-danger-1);
}

.workflow-note {
  min-height: 2.75rem;
  margin: 0;
  padding: 0.75rem;
}

.workflow-note.invalid {
  color: var(--vp-c-danger-1);
}
</style>
