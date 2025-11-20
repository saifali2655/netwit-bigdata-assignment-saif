module.exports = function normalizeRecord(record, sourceFile) {
  // record may have nested structure depending on file type - keep it safe
  const r = record || {};
  const toStr = (v) => (v === null || v === undefined ? null : String(v));

  const rec = {
    record_id: r.record_id || r.id || `${sourceFile}_${Math.random().toString(36).slice(2)}`,
    source_file: sourceFile,
    ingestion_date: new Date(),
    event_timestamp: r.event_timestamp ? new Date(r.event_timestamp) : (r.timestamp ? new Date(r.timestamp) : null),
    user_id: r.user_id || r.userId || r.uid || null,
    amount: r.amount ? Number(r.amount) : (r.value ? Number(r.value) : null),
    currency: r.currency || r.curr || null,
    attributes: r.attributes || r.meta || r,
    normalized_field_x: r.normalized_field_x || r.name || r.title || null,
    _raw: r
  };
  return rec;
};