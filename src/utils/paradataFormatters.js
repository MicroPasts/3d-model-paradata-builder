export const TEXTURE_STATUS_OPTIONS = [
    'MEASURED',
    'ESTIMATED',
    'PATCHED',
    'SYNTHETIC',
    'NOT CREATED',
];

export const DEFAULT_RECORD = {
    recordId: '',
    title: '',
    objectMetadata: [{ label: '', value: '' }],
    processingSummary: {
        fields: [{ label: '', value: '' }],
        ratings: [{ label: '', value: '' }],
    },
    textureMaps: [
        { name: 'Albedo', statuses: [], notes: '' },
        { name: 'Normal', statuses: [], notes: '' },
        { name: 'AO', statuses: [], notes: '' },
        { name: 'Roughness', statuses: [], notes: '' },
        { name: 'Metallic', statuses: [], notes: '' },
    ],
    assessment: [{ label: '', value: '' }],
    labNotes: '',
    captureTolerances: [{ label: '', value: '' }],
    acquisitionChunks: [
        { chunk: '', exposure: '', opticsAndFocus: '', rotationalSteps: '', images: '' },
    ],
    derivedAssets: {
        software: '',
        assets: [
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
};

export function normalizeDraft(initialValue) {
    if (!initialValue || typeof initialValue !== 'object') {
        return structuredClone(DEFAULT_RECORD);
    }
    const base = structuredClone(DEFAULT_RECORD);
    return {
        ...base,
        ...initialValue,
        objectMetadata: initialValue.objectMetadata?.length
            ? structuredClone(initialValue.objectMetadata)
            : base.objectMetadata,
        processingSummary: {
            fields: initialValue.processingSummary?.fields?.length
                ? structuredClone(initialValue.processingSummary.fields)
                : base.processingSummary.fields,
            ratings: initialValue.processingSummary?.ratings?.length
                ? structuredClone(initialValue.processingSummary.ratings)
                : base.processingSummary.ratings,
        },
        textureMaps: initialValue.textureMaps?.length
            ? structuredClone(initialValue.textureMaps)
            : base.textureMaps,
        assessment: initialValue.assessment?.length
            ? structuredClone(initialValue.assessment)
            : base.assessment,
        captureTolerances: initialValue.captureTolerances?.length
            ? structuredClone(initialValue.captureTolerances)
            : base.captureTolerances,
        acquisitionChunks: initialValue.acquisitionChunks?.length
            ? structuredClone(initialValue.acquisitionChunks)
            : base.acquisitionChunks,
        derivedAssets: {
            software: initialValue.derivedAssets?.software ?? '',
            assets: initialValue.derivedAssets?.assets?.length
                ? structuredClone(initialValue.derivedAssets.assets)
                : base.derivedAssets.assets,
        },
    };
}

export function buildCleanParadataRecord(draft) {
    const cleanFields = (list) =>
        (list || [])
            .map((item) => ({
                label: String(item.label ?? '').trim(),
                value:
                    typeof item.value === 'string' ? item.value.trim() : item.value,
            }))
            .filter((item) => item.label !== '' && String(item.value ?? '').trim() !== '');

    const cleanTextures = (draft.textureMaps || [])
        .map((tex) => ({
            name: String(tex.name ?? '').trim(),
            statuses: Array.isArray(tex.statuses) ? [...tex.statuses] : [],
            ...(String(tex.notes ?? '').trim()
                ? { notes: String(tex.notes).trim() }
                : {}),
        }))
        .filter((tex) => tex.name !== '' && (tex.statuses.length > 0 || tex.notes));

    const cleanChunks = (draft.acquisitionChunks || [])
        .map((row) => ({
            chunk: String(row.chunk ?? '').trim(),
            ...(String(row.exposure ?? '').trim()
                ? { exposure: String(row.exposure).trim() }
                : {}),
            ...(String(row.opticsAndFocus ?? '').trim()
                ? { opticsAndFocus: String(row.opticsAndFocus).trim() }
                : {}),
            ...(String(row.rotationalSteps ?? '').trim()
                ? { rotationalSteps: String(row.rotationalSteps).trim() }
                : {}),
            ...(String(row.images ?? '').trim() !== ''
                ? { images: row.images }
                : {}),
        }))
        .filter((row) => row.chunk !== '');

    const cleanAssets = (draft.derivedAssets?.assets || [])
        .map((a) => {
            const out = {};
            if (String(a.asset ?? '').trim()) out.asset = String(a.asset).trim();
            if (String(a.mesh ?? '').trim()) out.mesh = String(a.mesh).trim();
            if (String(a.alignment ?? '').trim()) out.alignment = String(a.alignment).trim();
            if (String(a.tiePoints ?? '').trim() !== '') out.tiePoints = a.tiePoints;
            if (String(a.vertices ?? '').trim() !== '') out.vertices = a.vertices;
            if (String(a.faces ?? '').trim() !== '') out.faces = a.faces;
            if (String(a.filename ?? '').trim()) out.filename = String(a.filename).trim();
            if (String(a.format ?? '').trim()) out.format = String(a.format).trim();
            if (String(a.size ?? '').trim()) out.size = String(a.size).trim();
            return out;
        })
        .filter((a) => Object.keys(a).length > 0);

    const record = {};
    if (String(draft.recordId ?? '').trim()) record.recordId = String(draft.recordId).trim();
    if (String(draft.title ?? '').trim()) record.title = String(draft.title).trim();

    const objMeta = cleanFields(draft.objectMetadata);
    if (objMeta.length) record.objectMetadata = objMeta;

    const procFields = cleanFields(draft.processingSummary?.fields);
    const procRatings = cleanFields(draft.processingSummary?.ratings);
    if (procFields.length || procRatings.length) {
        record.processingSummary = {
            ...(procFields.length ? { fields: procFields } : {}),
            ...(procRatings.length ? { ratings: procRatings } : {}),
        };
    }

    if (cleanTextures.length) record.textureMaps = cleanTextures;

    const assessment = cleanFields(draft.assessment);
    if (assessment.length) record.assessment = assessment;

    if (String(draft.labNotes ?? '').trim()) {
        record.labNotes = String(draft.labNotes).trim();
    }

    const tolerances = cleanFields(draft.captureTolerances);
    if (tolerances.length) record.captureTolerances = tolerances;

    if (cleanChunks.length) record.acquisitionChunks = cleanChunks;

    const software = String(draft.derivedAssets?.software ?? '').trim();
    if (software || cleanAssets.length) {
        record.derivedAssets = {
            ...(software ? { software } : {}),
            ...(cleanAssets.length ? { assets: cleanAssets } : {}),
        };
    }

    return record;
}

function escapeCsvCell(val) {
    const str = val === null || val === undefined ? '' : String(val);
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    if (/[",\n\r]/.test(safe)) {
        return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
}

export function paradataToCsv(record) {
    const rows = [['section', 'subsection', 'key', 'value', 'notes']];
    const recId = record.recordId || record.title || 'record';

    if (record.recordId) rows.push(['header', '', 'recordId', record.recordId, '']);
    if (record.title) rows.push(['header', '', 'title', record.title, '']);

    for (const f of record.objectMetadata || []) {
        rows.push(['objectMetadata', '', f.label, f.value, '']);
    }

    for (const f of record.processingSummary?.fields || []) {
        rows.push(['processingSummary', 'fields', f.label, f.value, '']);
    }
    for (const r of record.processingSummary?.ratings || []) {
        rows.push(['processingSummary', 'ratings', r.label, r.value, '']);
    }

    for (const tex of record.textureMaps || []) {
        rows.push([
            'textureMaps',
            tex.name,
            'statuses',
            (tex.statuses || []).join(' | '),
            tex.notes || '',
        ]);
    }

    for (const f of record.assessment || []) {
        rows.push(['assessment', '', f.label, f.value, '']);
    }

    if (record.labNotes) {
        rows.push(['labNotes', '', 'notes', record.labNotes, '']);
    }

    for (const f of record.captureTolerances || []) {
        rows.push(['captureTolerances', '', f.label, f.value, '']);
    }

    (record.acquisitionChunks || []).forEach((chunk, idx) => {
        const summary = [
            chunk.exposure && `exposure=${chunk.exposure}`,
            chunk.opticsAndFocus && `optics=${chunk.opticsAndFocus}`,
            chunk.rotationalSteps && `steps=${chunk.rotationalSteps}`,
            chunk.images !== undefined && chunk.images !== '' && `images=${chunk.images}`,
        ]
            .filter(Boolean)
            .join('; ');
        rows.push(['acquisitionChunks', `chunk_${idx + 1}`, chunk.chunk, summary, '']);
    });

    if (record.derivedAssets?.software) {
        rows.push(['derivedAssets', '', 'software', record.derivedAssets.software, '']);
    }
    (record.derivedAssets?.assets || []).forEach((a, idx) => {
        const label = a.filename || a.asset || `asset_${idx + 1}`;
        const summary = [
            a.asset && `asset=${a.asset}`,
            a.mesh && `mesh=${a.mesh}`,
            a.alignment && `alignment=${a.alignment}`,
            a.tiePoints !== undefined && `tiePoints=${a.tiePoints}`,
            a.vertices !== undefined && `vertices=${a.vertices}`,
            a.faces !== undefined && `faces=${a.faces}`,
            a.format && `format=${a.format}`,
            a.size && `size=${a.size}`,
        ]
            .filter(Boolean)
            .join('; ');
        rows.push(['derivedAssets', label, a.filename || label, summary, `recordId=${recId}`]);
    });

    return rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
}