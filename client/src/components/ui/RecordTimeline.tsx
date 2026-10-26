import { Field } from "./FormModal";

export type Timeline = "Historical" | "Current" | "Planned";

export function thisYear() {
  return new Date().getFullYear();
}

export type Revision = { version?: number; at?: string; timeline?: string; note?: string };

export function RecordTimelineFields({
  year,
  timeline,
  onYear,
  onTimeline,
  locked,
  version,
  revisions,
}: {
  year: string;
  timeline: string;
  onYear: (year: string) => void;
  onTimeline: (timeline: Timeline) => void;
  locked?: boolean;
  version?: number;
  revisions?: Revision[];
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label="Timeline year">
        <input
          className="input-field"
          type="number"
          min={1990}
          max={2100}
          required
          disabled={locked}
          value={year}
          onChange={(e) => onYear(e.target.value)}
        />
        <p className="mt-1 text-xs text-brown-muted">
          {locked
            ? "The year is part of the record ID and stays fixed."
            : "Past imports, this year's work, and future plans each get their own sequence."}
        </p>
      </Field>
      <Field label="Timeline">
        <select className="input-field" value={timeline} onChange={(e) => onTimeline(e.target.value as Timeline)}>
          <option value="Historical">Historical</option>
          <option value="Current">Current</option>
          <option value="Planned">Planned</option>
        </select>
        <p className="mt-1 text-xs text-brown-muted">Historical is old data. Planned is work that has not started.</p>
      </Field>
      {locked && version ? (
        <p className="sm:col-span-2 text-xs text-brown-muted">
          This record is version {version}. The next save keeps the same ID and becomes version {version + 1}.
        </p>
      ) : null}
      {locked && revisions && revisions.length > 0 ? (
        <ul className="sm:col-span-2 space-y-1 text-xs text-brown-muted">
          {revisions
            .slice(-4)
            .reverse()
            .map((revision, index) => (
              <li key={`${revision.at || index}-${revision.version || index}`}>
                v{revision.version || index + 1}
                {revision.timeline ? ` · ${revision.timeline}` : ""}
                {revision.at ? ` · ${new Date(revision.at).toLocaleString("en-GB")}` : ""}
              </li>
            ))}
        </ul>
      ) : null}
    </div>
  );
}

export default RecordTimelineFields;

export function recordLabel(row: { id?: string; code?: string; version?: number; timeline?: string }) {
  const code = row.code && row.code.includes("-") ? row.code : row.id || "—";
  const version = row.version && row.version > 1 ? ` · v${row.version}` : "";
  const timeline = row.timeline && row.timeline !== "Current" ? ` · ${row.timeline}` : "";
  return `${code}${version}${timeline}`;
}
