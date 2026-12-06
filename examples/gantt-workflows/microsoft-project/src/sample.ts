export const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
<Project xmlns="http://schemas.microsoft.com/project/2003">
  <Title>Machine rollout</Title>
  <Tasks>
    <Task><UID>1</UID><Name>Machine rollout</Name><Summary>1</Summary><OutlineLevel>1</OutlineLevel>
      <Start>2026-07-13T09:00:00</Start><Finish>2026-07-16T17:00:00</Finish><Duration>PT24H0M0S</Duration><PercentComplete>25</PercentComplete></Task>
    <Task><UID>2</UID><Name>Commission machine</Name><OutlineLevel>2</OutlineLevel>
      <Start>2026-07-13T09:00:00</Start><Finish>2026-07-14T17:00:00</Finish><Duration>PT16H0M0S</Duration><DurationFormat>7</DurationFormat><PercentComplete>50</PercentComplete>
      <Notes>Confirm safety checks before handover.</Notes></Task>
    <Task><UID>3</UID><Name>Write handover notes</Name><OutlineLevel>2</OutlineLevel>
      <Start>2026-07-15T09:00:00</Start><Finish>2026-07-15T17:00:00</Finish><Duration>PT8H0M0S</Duration><DurationFormat>7</DurationFormat><PercentComplete>0</PercentComplete>
      <PredecessorLink><PredecessorUID>2</PredecessorUID><Type>1</Type></PredecessorLink>
      <Baseline><Number>0</Number><Start>2026-07-15T09:00:00</Start><Finish>2026-07-15T17:00:00</Finish><Duration>PT8H0M0S</Duration></Baseline></Task>
    <Task><UID>4</UID><Name>Ready</Name><Milestone>1</Milestone><OutlineLevel>2</OutlineLevel>
      <Start>2026-07-16T09:00:00</Start><Finish>2026-07-16T09:00:00</Finish><Duration>PT0H0M0S</Duration><PercentComplete>0</PercentComplete>
      <PredecessorLink><PredecessorUID>3</PredecessorUID><Type>1</Type></PredecessorLink></Task>
  </Tasks>
</Project>`;
