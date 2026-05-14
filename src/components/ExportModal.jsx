import { useState } from 'react';
import Modal from './Modal.jsx';
import { Icon } from '../lib/icons.jsx';
import { exportSectionCSV } from '../lib/exportCsv.js';

const GRANULARITIES = ['monthly', 'quarterly', 'yearly'];

export default function ExportModal({ open, onClose, transactions }) {
  const [granularity, setGranularity] = useState('monthly');

  function doExport() {
    exportSectionCSV(transactions, granularity);
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose}>
      <div className="modal-head">
        <div className="card-title-icon"><Icon name="download" size={16} /></div>
        <h2 className="modal-title">Export CSV</h2>
        <button className="icon-btn" onClick={onClose} style={{ marginLeft: 'auto', width: 32, height: 32 }}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <div style={{ display: 'grid', gap: 16 }}>
        <div>
          <label className="field-label">Granularity</label>
          <div className="type-toggle">
            {GRANULARITIES.map((p) => (
              <button key={p} className={granularity === p ? 'active' : ''} onClick={() => setGranularity(p)}>
                {p[0].toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div style={{ padding: 12, background: 'var(--hover-bg)', borderRadius: 10, fontSize: 12, color: 'var(--text-secondary)' }}>
          The CSV bundles three sections: <strong>INCOME</strong>, <strong>EXPENSE</strong> and a <strong>SUMMARY</strong> grouped by {granularity}. Open in Excel/Sheets — each section reads as its own table.
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={doExport}>
            <Icon name="download" size={14} strokeWidth={2.4} /> Download CSV
          </button>
        </div>
      </div>
    </Modal>
  );
}
