import { useMemo, useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import {
  GanttPlugin,
  createDefaultTaskTableColumn,
  type ProjectSnapshot,
} from '@revolist/gantt';
import {
  exportMicrosoftProjectXml,
  importMicrosoftProjectFile,
  importMicrosoftProjectXml,
  type GanttMspExportResult,
  type GanttMspImportResult,
} from '@revolist/revogrid-gantt-msp';
import { currentSchedule } from './currentSchedule';
import { sampleXml } from './sample';

const plugins = [GanttPlugin];
const columns = ['name', 'startDate', 'endDate', 'percentDone'].map((prop) =>
  createDefaultTaskTableColumn(
    prop as 'name' | 'startDate' | 'endDate' | 'percentDone',
  ),
);
const importOptions = {
  projectId: 'machine-rollout',
  timeZone: 'UTC',
  currency: 'EUR',
  updatedAt: '2026-07-01T00:00:00.000Z',
};

function ImportedGrid({
  project,
  gridRef,
}: {
  project: ProjectSnapshot;
  gridRef: React.RefObject<HTMLRevoGridElement | null>;
}) {
  const source = useMemo(
    () =>
      project.tasks.map((task) => ({
        ...task,
        percentDone: task.progressPercent,
      })),
    [project],
  );
  const gantt = useMemo(
    () => ({
      ...project,
      zoomPreset: 'day-week' as const,
      scheduling: { excludeHolidaysFromDuration: true },
    }),
    [project],
  );
  const props = {
    gantt,
    ganttDependencies: project.dependencies,
    ganttCalendars: project.calendars,
    ganttResources: project.resources,
    ganttAssignments: project.assignments,
    ganttBaselines: project.baselines,
  };
  return (
    <RevoGrid
      hideAttribution
      ref={gridRef}
      style={{ height: 380 }}
      plugins={plugins}
      columns={columns}
      source={source}
      {...props}
    />
  );
}

export function ImportProject() {
  const gridRef = useRef<HTMLRevoGridElement>(null);
  const request = useRef(0);
  const [preview, setPreview] = useState<GanttMspImportResult | null>(null);
  const [active, setActive] = useState<ProjectSnapshot | null>(null);
  const [generation, setGeneration] = useState(0);
  const [exported, setExported] = useState<GanttMspExportResult | null>(null);
  const [message, setMessage] = useState(
    'Choose a file or preview the sample.',
  );
  const [busy, setBusy] = useState(false);

  async function prepare(file?: File) {
    const requestId = ++request.current;
    setBusy(true);
    setPreview(null);
    try {
      const result = file
        ? await importMicrosoftProjectFile(file, importOptions)
        : importMicrosoftProjectXml(sampleXml, importOptions);
      if (requestId !== request.current) return;
      setPreview(result);
      setMessage(
        `Preview: ${result.project.tasks.length} tasks, ${result.project.dependencies.length} dependencies, ${result.project.calendars.length} calendar. Review conversion limits before applying.`,
      );
    } catch (error) {
      if (requestId !== request.current) return;
      setMessage(error instanceof Error ? error.message : 'Import failed.');
    } finally {
      if (requestId === request.current) setBusy(false);
    }
  }

  function apply() {
    if (!preview) return;
    setActive(preview.project);
    setGeneration((value) => value + 1);
    setPreview(null);
    setExported(null);
    setMessage(
      'Imported. Edit a task name, date, or progress, then prepare XML.',
    );
  }

  async function prepareExport() {
    try {
      if (!gridRef.current) throw new Error('Apply an imported project first.');
      const project = await currentSchedule(gridRef.current);
      setExported(exportMicrosoftProjectXml(project));
      setMessage('XML prepared. Review export warnings before downloading.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Export failed.');
    }
  }

  function download() {
    if (!exported) return;
    const url = URL.createObjectURL(
      new Blob([exported.xml], { type: 'application/xml' }),
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'machine-rollout.xml';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <main>
      <h1>Review a Microsoft Project import</h1>
      <p>
        Conversion runs in your browser. This example does not upload or persist
        the file.
      </p>
      <div className="controls">
        <button disabled={busy} onClick={() => prepare()}>
          Preview sample XML
        </button>
        <label>
          Choose XML or MPP{' '}
          <input
            type="file"
            accept=".xml,.mpp"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void prepare(file);
              event.target.value = '';
            }}
          />
        </label>
      </div>
      <p role="status">{message}</p>
      {preview && (
        <section aria-label="Import review">
          <h2>Conversion warnings</h2>
          <ul>
            {preview.warnings.map((warning, index) => (
              <li key={index}>
                <code>{warning.code}</code>: {warning.message}
              </li>
            ))}
          </ul>
          <p>
            Neither format preserves Microsoft Project calendars, resources, or
            assignments in this adapter. Native MPP also defaults progress and
            lag to zero. A warning list is not a complete field-by-field
            compatibility report.
          </p>
          <div className="controls">
            <button onClick={apply}>Apply imported project</button>
            <button
              onClick={() => {
                setPreview(null);
                setMessage('Import canceled.');
              }}
            >
              Cancel import
            </button>
          </div>
        </section>
      )}
      {active && (
        <>
          <ImportedGrid key={generation} gridRef={gridRef} project={active} />
          <button onClick={prepareExport}>Prepare XML export</button>
        </>
      )}
      {exported && (
        <section aria-label="Export review">
          <h2>Export warnings</h2>
          {exported.warnings.length === 0 ? (
            <p>No warnings were returned for this export.</p>
          ) : (
            <ul>
              {exported.warnings.map((warning, index) => (
                <li key={index}>
                  {warning.code}: {warning.message}
                </li>
              ))}
            </ul>
          )}
          <p>
            Downloads are XML; native MPP export is not supported. This prepared
            file is a snapshot: prepare it again after further edits.
          </p>
          <button onClick={download}>Download prepared XML</button>
        </section>
      )}
    </main>
  );
}
