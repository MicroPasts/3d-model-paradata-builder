import { useEffect, useState } from 'react';
import {
    TEXTURE_STATUS_OPTIONS,
    normalizeDraft,
    buildCleanParadataRecord,
    paradataToCsv,
} from '../utils/paradataFormatters';

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function FieldRowsEditor({
    heading,
    rows,
    onChange,
    keyPlaceholder = 'Field',
    valPlaceholder = 'Value',
}) {
    const updateRow = (idx, prop, val) => {
        onChange(rows.map((r, i) => (i === idx ? { ...r, [prop]: val } : r)));
    };
    const addRow = () => onChange([...rows, { label: '', value: '' }]);
    const removeRow = (idx) =>
        onChange(rows.length > 1 ? rows.filter((_, i) => i !== idx) : [{ label: '', value: '' }]);

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {heading}
                </span>
                <button
                    type="button"
                    onClick={addRow}
                    className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200"
                >
                    + Add row
                </button>
            </div>
            <div className="space-y-1.5">
                {rows.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_1.5fr_auto] gap-2">
                        <input
                            type="text"
                            placeholder={keyPlaceholder}
                            value={row.label}
                            onChange={(e) => updateRow(idx, 'label', e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                        />
                        <input
                            type="text"
                            placeholder={valPlaceholder}
                            value={row.value}
                            onChange={(e) => updateRow(idx, 'value', e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                        />
                        <button
                            type="button"
                            onClick={() => removeRow(idx)}
                            aria-label={`Remove ${heading} row ${idx + 1}`}
                            className="px-2 py-1.5 rounded-lg text-xs text-slate-500 hover:text-red-600 hover:bg-red-500/10 dark:text-slate-400 dark:hover:text-red-400"
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function ParadataBuilder({
    initialRecord = null,
    theme = 'dark',
    onChange = null,
    onExportJson = null,
    onExportCsv = null,
}) {
    const [draft, setDraft] = useState(() => normalizeDraft(initialRecord));
    const [copied, setCopied] = useState(false);
    const [importError, setImportError] = useState('');

    useEffect(() => {
        if (initialRecord) {
            setDraft(normalizeDraft(initialRecord));
        }
    }, [initialRecord]);

    const updateDraft = (updater) => {
        setDraft((prev) => {
            const next = typeof updater === 'function' ? updater(prev) : updater;
            if (typeof onChange === 'function') {
                onChange(buildCleanParadataRecord(next));
            }
            return next;
        });
    };

    const cleanRecord = buildCleanParadataRecord(draft);
    const jsonString = JSON.stringify(cleanRecord, null, 2);
    const baseName = (cleanRecord.recordId || cleanRecord.title || 'paradata')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-');

    const handleDownloadJson = () => {
        downloadFile(jsonString, `${baseName}.paradata.json`, 'application/json');
        onExportJson?.(cleanRecord, jsonString);
    };

    const handleDownloadCsv = () => {
        const csvString = paradataToCsv(cleanRecord);
        downloadFile(csvString, `${baseName}.paradata.csv`, 'text/csv;charset=utf-8');
        onExportCsv?.(cleanRecord, csvString);
    };

    const handleCopyJson = async () => {
        try {
            await navigator.clipboard.writeText(jsonString);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    };

    const handleLoadJsonFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImportError('');
        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            updateDraft(normalizeDraft(parsed));
        } catch {
            setImportError('Invalid JSON file. Could not parse paradata.');
        } finally {
            e.target.value = '';
        }
    };

    const toggleTextureStatus = (texIdx, status) => {
        updateDraft((prev) => ({
            ...prev,
            textureMaps: prev.textureMaps.map((t, i) => {
                if (i !== texIdx) return t;
                const current = t.statuses || [];
                const nextStatuses = current.includes(status)
                    ? current.filter((s) => s !== status)
                    : [...current, status];
                return { ...t, statuses: nextStatuses };
            }),
        }));
    };

    const inputClass =
        'px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100';

    return (
        <div
            className={`gmv-root pdb-root w-full max-w-5xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-slate-100 shadow-xl overflow-hidden ${
                theme === 'dark' ? 'dark' : ''
            }`}
        >
            {/* Header & Export Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70">
                <div>
                    <h2 className="text-xs font-mono font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-slate-300">
                        Paradata JSON / CSV Generator
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Zero-dependency editor exporting viewer-compatible paradata JSON or CSV.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700">
                        Load JSON
                        <input
                            type="file"
                            accept="application/json,.json"
                            onChange={handleLoadJsonFile}
                            className="sr-only"
                        />
                    </label>
                    <button
                        type="button"
                        onClick={handleCopyJson}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                        {copied ? 'Copied JSON' : 'Copy JSON'}
                    </button>
                    <button
                        type="button"
                        onClick={handleDownloadJson}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950"
                    >
                        Download JSON
                    </button>
                    <button
                        type="button"
                        onClick={handleDownloadCsv}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                        Download CSV
                    </button>
                </div>
            </div>

            {importError && (
                <div
                    role="alert"
                    className="px-5 py-2 text-xs bg-red-500/15 text-red-700 dark:text-red-300 border-b border-red-500/30"
                >
                    {importError}
                </div>
            )}

            <div className="p-5 space-y-6 divide-y divide-slate-200/80 dark:divide-slate-800">
                {/* Record ID & Custom Heading */}
                <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1 text-xs">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Record / Object ID
                        </span>
                        <input
                            type="text"
                            placeholder="e.g. BM-2300"
                            value={draft.recordId}
                            onChange={(e) => updateDraft((p) => ({ ...p, recordId: e.target.value }))}
                            className={inputClass}
                        />
                    </label>
                    <label className="flex flex-col gap-1 text-xs">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Custom Drawer Title (optional)
                        </span>
                        <input
                            type="text"
                            placeholder="Defaults to FULL METADATA & PARADATA RECORD — ID"
                            value={draft.title}
                            onChange={(e) => updateDraft((p) => ({ ...p, title: e.target.value }))}
                            className={inputClass}
                        />
                    </label>
                </section>

                {/* Object Metadata */}
                <section className="pt-5">
                    <FieldRowsEditor
                        heading="Object Metadata"
                        rows={draft.objectMetadata}
                        keyPlaceholder="Label (e.g. Materials)"
                        valPlaceholder="Value (e.g. Haematite, carved)"
                        onChange={(rows) => updateDraft((p) => ({ ...p, objectMetadata: rows }))}
                    />
                </section>

                {/* Photogrammetry Processing Summary & Ratings */}
                <section className="pt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FieldRowsEditor
                        heading="Processing Summary"
                        rows={draft.processingSummary.fields}
                        keyPlaceholder="Label (e.g. Software)"
                        valPlaceholder="Value (e.g. Agisoft Metashape Standard 2.2.2)"
                        onChange={(rows) =>
                            updateDraft((p) => ({
                                ...p,
                                processingSummary: { ...p.processingSummary, fields: rows },
                            }))
                        }
                    />
                    <FieldRowsEditor
                        heading="Complexity & Quality Ratings"
                        rows={draft.processingSummary.ratings}
                        keyPlaceholder="Rating (e.g. Complexity)"
                        valPlaceholder="Score (e.g. Medium)"
                        onChange={(rows) =>
                            updateDraft((p) => ({
                                ...p,
                                processingSummary: { ...p.processingSummary, ratings: rows },
                            }))
                        }
                    />
                </section>

                {/* Texture Maps Provenance */}
                <section className="pt-5 space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Texture Maps Provenance
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                updateDraft((p) => ({
                                    ...p,
                                    textureMaps: [...p.textureMaps, { name: '', statuses: [], notes: '' }],
                                }))
                            }
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700"
                        >
                            + Add map
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {draft.textureMaps.map((tex, idx) => (
                            <div
                                key={idx}
                                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2 text-xs"
                            >
                                <input
                                    type="text"
                                    placeholder="Map name (e.g. Albedo, Normal, AO)"
                                    value={tex.name}
                                    onChange={(e) =>
                                        updateDraft((p) => ({
                                            ...p,
                                            textureMaps: p.textureMaps.map((item, i) =>
                                                i === idx ? { ...item, name: e.target.value } : item
                                            ),
                                        }))
                                    }
                                    className={`${inputClass} w-full font-semibold`}
                                />
                                <div className="flex flex-wrap gap-1.5">
                                    {TEXTURE_STATUS_OPTIONS.map((st) => {
                                        const active = (tex.statuses || []).includes(st);
                                        return (
                                            <button
                                                type="button"
                                                key={st}
                                                aria-pressed={active}
                                                onClick={() => toggleTextureStatus(idx, st)}
                                                className={`px-2 py-0.5 rounded border text-[10px] font-mono ${
                                                    active
                                                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                                                        : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                                                }`}
                                            >
                                                {st}
                                            </button>
                                        );
                                    })}
                                </div>
                                <input
                                    type="text"
                                    placeholder="Provenance / patching notes (optional)"
                                    value={tex.notes || ''}
                                    onChange={(e) =>
                                        updateDraft((p) => ({
                                            ...p,
                                            textureMaps: p.textureMaps.map((item, i) =>
                                                i === idx ? { ...item, notes: e.target.value } : item
                                            ),
                                        }))
                                    }
                                    className={`${inputClass} w-full`}
                                />
                            </div>
                        ))}
                    </div>
                </section>

                {/* Assessment & Lab Notes */}
                <section className="pt-5 space-y-4">
                    <FieldRowsEditor
                        heading="Assessment"
                        rows={draft.assessment}
                        keyPlaceholder="Label (e.g. Condition)"
                        valPlaceholder="Value"
                        onChange={(rows) => updateDraft((p) => ({ ...p, assessment: rows }))}
                    />
                    <label className="flex flex-col gap-1 text-xs">
                        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Post-Processing Lab Notes
                        </span>
                        <textarea
                            rows={3}
                            placeholder="Describe alignment, meshing, occlusion patching, or post-processing notes..."
                            value={draft.labNotes}
                            onChange={(e) => updateDraft((p) => ({ ...p, labNotes: e.target.value }))}
                            className={`${inputClass} leading-relaxed`}
                        />
                    </label>
                </section>

                {/* Capture Tolerances & Equipment */}
                <section className="pt-5">
                    <FieldRowsEditor
                        heading="Capture Tolerances & Equipment"
                        rows={draft.captureTolerances}
                        keyPlaceholder="Label (e.g. Camera & Lens)"
                        valPlaceholder="Value (e.g. Canon DSLR 2000D...)"
                        onChange={(rows) => updateDraft((p) => ({ ...p, captureTolerances: rows }))}
                    />
                </section>

                {/* Acquisition Chunks */}
                <section className="pt-5 space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Acquisition, By Chunk
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                updateDraft((p) => ({
                                    ...p,
                                    acquisitionChunks: [
                                        ...p.acquisitionChunks,
                                        { chunk: '', exposure: '', opticsAndFocus: '', rotationalSteps: '', images: '' },
                                    ],
                                }))
                            }
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700"
                        >
                            + Add chunk
                        </button>
                    </div>
                    {draft.acquisitionChunks.map((row, idx) => (
                        <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                            <input
                                type="text"
                                placeholder="Chunk"
                                value={row.chunk}
                                onChange={(e) =>
                                    updateDraft((p) => ({
                                        ...p,
                                        acquisitionChunks: p.acquisitionChunks.map((r, i) =>
                                            i === idx ? { ...r, chunk: e.target.value } : r
                                        ),
                                    }))
                                }
                                className={inputClass}
                            />
                            <input
                                type="text"
                                placeholder="Exposure"
                                value={row.exposure}
                                onChange={(e) =>
                                    updateDraft((p) => ({
                                        ...p,
                                        acquisitionChunks: p.acquisitionChunks.map((r, i) =>
                                            i === idx ? { ...r, exposure: e.target.value } : r
                                        ),
                                    }))
                                }
                                className={inputClass}
                            />
                            <input
                                type="text"
                                placeholder="Optics & Focus"
                                value={row.opticsAndFocus}
                                onChange={(e) =>
                                    updateDraft((p) => ({
                                        ...p,
                                        acquisitionChunks: p.acquisitionChunks.map((r, i) =>
                                            i === idx ? { ...r, opticsAndFocus: e.target.value } : r
                                        ),
                                    }))
                                }
                                className={inputClass}
                            />
                            <input
                                type="text"
                                placeholder="Rotational Steps"
                                value={row.rotationalSteps}
                                onChange={(e) =>
                                    updateDraft((p) => ({
                                        ...p,
                                        acquisitionChunks: p.acquisitionChunks.map((r, i) =>
                                            i === idx ? { ...r, rotationalSteps: e.target.value } : r
                                        ),
                                    }))
                                }
                                className={inputClass}
                            />
                            <input
                                type="text"
                                placeholder="Images"
                                value={row.images}
                                onChange={(e) =>
                                    updateDraft((p) => ({
                                        ...p,
                                        acquisitionChunks: p.acquisitionChunks.map((r, i) =>
                                            i === idx ? { ...r, images: e.target.value } : r
                                        ),
                                    }))
                                }
                                className={inputClass}
                            />
                        </div>
                    ))}
                </section>

                {/* Processing & Derived Assets */}
                <section className="pt-5 space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Processing &amp; Derived Assets
                        </span>
                        <button
                            type="button"
                            onClick={() =>
                                updateDraft((p) => ({
                                    ...p,
                                    derivedAssets: {
                                        ...p.derivedAssets,
                                        assets: [
                                            ...p.derivedAssets.assets,
                                            {
                                                asset: '',
                                                mesh: '',
                                                alignment: '',
                                                tiePoints: '',
                                                vertices: '',
                                                faces: '',
                                                filename: '',
                                                format: '',
                                                size: '',
                                            },
                                        ],
                                    },
                                }))
                            }
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700"
                        >
                            + Add asset
                        </button>
                    </div>
                    <input
                        type="text"
                        placeholder="Processing Software (e.g. Agisoft Metashape Standard 2.2.2)"
                        value={draft.derivedAssets.software}
                        onChange={(e) =>
                            updateDraft((p) => ({
                                ...p,
                                derivedAssets: { ...p.derivedAssets, software: e.target.value },
                            }))
                        }
                        className={`${inputClass} w-full max-w-md`}
                    />
                    {draft.derivedAssets.assets.map((asset, idx) => (
                        <div key={idx} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2 text-xs">
                            {[
                                'asset',
                                'mesh',
                                'alignment',
                                'tiePoints',
                                'vertices',
                                'faces',
                                'filename',
                                'format',
                                'size',
                            ].map((col) => (
                                <input
                                    key={col}
                                    type="text"
                                    placeholder={col}
                                    value={asset[col] ?? ''}
                                    onChange={(e) =>
                                        updateDraft((p) => ({
                                            ...p,
                                            derivedAssets: {
                                                ...p.derivedAssets,
                                                assets: p.derivedAssets.assets.map((item, i) =>
                                                    i === idx ? { ...item, [col]: e.target.value } : item
                                                ),
                                            },
                                        }))
                                    }
                                    className={inputClass}
                                />
                            ))}
                        </div>
                    ))}
                </section>

                {/* Live JSON Preview */}
                <section className="pt-5">
                    <span className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                        Generated JSON Preview
                    </span>
                    <pre className="max-h-64 overflow-auto rounded-lg bg-slate-950 text-slate-100 p-3.5 text-[11px] font-mono leading-relaxed">
                        {jsonString}
                    </pre>
                </section>
            </div>
        </div>
    );
}