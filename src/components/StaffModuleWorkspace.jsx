import React, { useMemo, useState } from 'react';
import { MODULES } from '../aiClassifier';

export default function StaffModuleWorkspace({
  sessionUser,
  tickets,
  loading,
  reportDrafts,
  onReportDraftChange,
  onRefresh,
  onLogout,
  onOpenTicket,
  onSaveReport,
}) {
  const moduleName = sessionUser?.assigned_module || 'General';
  const subModules = useMemo(() => MODULES[moduleName] || [], [moduleName]);

  const [subFilter, setSubFilter] = useState('ALL');
  const [onlyUnopened, setOnlyUnopened] = useState(false);

  const totalCount = tickets.length;
  const newAlertCount = tickets.filter((t) => !t.opened_by_staff).length;
  const reportedCount = tickets.filter((t) => Boolean(t.staff_report)).length;
  const resolvedByAdminCount = tickets.filter((t) => t.status === 'Resolved').length;

  const filteredTickets = tickets.filter((t) => {
    if (subFilter !== 'ALL' && t.sub_issue !== subFilter) return false;
    if (onlyUnopened && t.opened_by_staff) return false;
    return true;
  });

  return (
    <div style={{ background: '#f8fafc', padding: 20, borderRadius: 12, border: '1px solid #cbd5e1' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          paddingBottom: 14,
          borderBottom: '1px solid #e2e8f0',
          marginBottom: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#1d4ed8' }}>
            Dedicated Module Staff Page
          </div>
          <h2 style={{ margin: '4px 0 2px' }}>{moduleName} Desk</h2>
          <small style={{ color: '#475569' }}>
            {sessionUser.name} ({sessionUser.email})
            {sessionUser.assigned_submodule ? ` • Sub-module: ${sessionUser.assigned_submodule}` : ' • All Sub-modules in Department'}
          </small>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={onRefresh} disabled={loading}>
            Refresh Alerts
          </button>
          <button type="button" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Notification / Summary Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 10,
          marginBottom: 16,
        }}
      >
        <div style={{ background: '#fff', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>New Alerts (Unopened)</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#b91c1c' }}>{newAlertCount}</div>
        </div>
        <div style={{ background: '#fff', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>Total {moduleName} Tickets</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{totalCount}</div>
        </div>
        <div style={{ background: '#fff', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>Reports Sent to Admin</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#1d4ed8' }}>{reportedCount}</div>
        </div>
        <div style={{ background: '#fff', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>Resolved by Admin</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#15803d' }}>{resolvedByAdminCount}</div>
        </div>
      </div>

      {/* Sub-module filter & alert toggle */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
        <label style={{ fontSize: 14, fontWeight: 600 }}>
          Sub-Issue Filter:{' '}
          <select value={subFilter} onChange={(e) => setSubFilter(e.target.value)}>
            <option value="ALL">All {moduleName} Sub-Issues</option>
            {subModules.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </label>

        <label style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
          <input
            type="checkbox"
            checked={onlyUnopened}
            onChange={(e) => setOnlyUnopened(e.target.checked)}
          />
          Show only new/unopened alerts
        </label>
      </div>

      {filteredTickets.length === 0 && (
        <div style={{ background: '#fff', padding: 18, borderRadius: 8, border: '1px solid #e2e8f0' }}>
          No student complaints match this filter in <strong>{moduleName}</strong>.
        </div>
      )}

      {filteredTickets.map((t) => (
        <div
          key={t.id}
          style={{
            border: t.opened_by_staff ? '1px solid #cbd5e1' : '2px solid #f59e0b',
            borderRadius: 10,
            padding: 16,
            marginBottom: 12,
            background: '#fff',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong>#{t.id} — {t.subject}</strong>
              {!t.opened_by_staff && (
                <span
                  style={{
                    marginLeft: 8,
                    background: '#fef3c7',
                    color: '#92400e',
                    padding: '2px 8px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  NEW ALERT
                </span>
              )}
            </div>
            <span>
              Admin Status: <strong>{t.status}</strong>
            </span>
          </div>

          <div style={{ marginTop: 6, fontSize: 14, color: '#334155' }}>
            Student: <strong>{t.student_name}</strong> ({t.roll_no}) • Sub-Issue: <strong>{t.sub_issue}</strong>
          </div>
          <p style={{ margin: '10px 0' }}>{t.description}</p>

          <div style={{ fontSize: 13, color: '#475569', marginBottom: 10 }}>
            Opened by Staff: {t.opened_by_staff ? 'Yes' : 'No'} • Informed Admin: {t.informed_admin ? 'Yes' : 'No'}
            {t.solved_by ? ` • Handled by: ${t.solved_by}` : ''}
          </div>

          {t.admin_note && (
            <div style={{ background: '#eff6ff', padding: 10, borderRadius: 6, marginBottom: 10, fontSize: 13 }}>
              <strong>Admin Note:</strong> {t.admin_note}
            </div>
          )}

          <div style={{ display: 'grid', gap: 8 }}>
            <button type="button" onClick={() => onOpenTicket(t)} disabled={loading}>
              {t.opened_by_staff ? 'Re-confirm Opened & Notify Admin' : 'Mark Opened & Notify Admin'}
            </button>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                style={{ flex: 1, minWidth: 220 }}
                placeholder={`Write ${moduleName} ground resolution / action taken...`}
                value={reportDrafts[t.id] ?? ''}
                onChange={(e) => onReportDraftChange(t.id, e.target.value)}
              />
              <button type="button" onClick={() => onSaveReport(t)} disabled={loading}>
                Send Resolution Report to Admin
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
