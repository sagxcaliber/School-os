import React, { useState } from 'react';
import {
  BookCopy,
  Bus,
  CalendarPlus,
  Check,
  Package,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { SchoolEvent, TransportRoute } from '../../types/school';
import { formatINR, Modal, StatusLabel } from '../ui/DataPrimitives';

export const OperationsExtrasModule: React.FC<{
  initialSection?: 'transport' | 'library' | 'inventory' | 'hr' | 'events';
}> = ({ initialSection = 'transport' }) => {
  const {
    transportRoutes,
    toggleBusStatus,
    students,
    libraryBooks,
    issueLibraryBook,
    returnLibraryBook,
    inventory,
    restockInventory,
    staff,
    leaveRequests,
    reviewLeaveRequest,
    events,
    addSchoolEvent,
  } = useSchool();

  const [section, setSection] = useState<'transport' | 'library' | 'inventory' | 'hr' | 'events'>(
    initialSection
  );

  React.useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const [selectedRouteId, setSelectedRouteId] = useState(transportRoutes[0]?.id || 'RT-01');
  const [issueBookId, setIssueBookId] = useState<string | null>(null);
  const [issueStudentId, setIssueStudentId] = useState('STU-8A-01');

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('2026-12-15');
  const [evCat, setEvCat] = useState<SchoolEvent['category']>('Cultural');
  const [evAudience, setEvAudience] = useState('All Classes');

  const activeRoute = transportRoutes.find((r) => r.id === selectedRouteId) || transportRoutes[0];
  const routeStudents = students.filter((s) => s.transportRouteId === activeRoute?.id);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    addSchoolEvent({
      title: evTitle.trim(),
      date: evDate,
      category: evCat,
      audience: evAudience,
      description: 'Published via School Events Manager with parent calendar reminder.',
      reminderSet: true,
    });
    setEvTitle('');
    setEventModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Campus Operations, Transport, Library & HR
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage fleet routes, library issues & fines, stock alerts, staff HR & leave approvals, and school calendar
          </p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-fit">
          {[
            { id: 'transport', label: 'Transport' },
            { id: 'library', label: 'Library' },
            { id: 'inventory', label: 'Inventory' },
            { id: 'hr', label: 'Staff HR & Leave' },
            { id: 'events', label: 'Events' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id as typeof section)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                section === t.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TRANSPORT */}
      {section === 'transport' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-3">
            {transportRoutes.map((rt) => (
              <button
                key={rt.id}
                type="button"
                onClick={() => setSelectedRouteId(rt.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  activeRoute?.id === rt.id
                    ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-blue-700 dark:text-blue-400">
                    {rt.routeCode} · {rt.busNo}
                  </span>
                  <StatusLabel
                    tone={
                      rt.liveStatus === 'Delayed 5m'
                        ? 'warning'
                        : rt.liveStatus === 'On Route'
                        ? 'neutral'
                        : 'success'
                    }
                    text={rt.liveStatus}
                  />
                </div>
                <p className="text-sm font-semibold mt-1">{rt.routeName}</p>
                <p className="text-xs text-slate-500 mt-1">
                  Driver: {rt.driverName} ({rt.driverPhone}) · Fee: {formatINR(rt.monthlyFee)}/mo
                </p>
              </button>
            ))}
          </div>

          {activeRoute && (
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <Bus className="w-4 h-4 text-blue-600" /> {activeRoute.routeName}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Current Stop: <strong>{activeRoute.currentStop}</strong> · {activeRoute.etaNextStop}
                  </p>
                </div>
                <select
                  value={activeRoute.liveStatus}
                  onChange={(e) =>
                    toggleBusStatus(activeRoute.id, e.target.value as TransportRoute['liveStatus'])
                  }
                  className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="At School">At School</option>
                  <option value="On Route">On Route</option>
                  <option value="Delayed 5m">Delayed 5m</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2">Route Stops</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {activeRoute.stops.map((st, idx) => (
                    <span key={st} className="text-slate-700 dark:text-slate-300">
                      {idx + 1}. {st} {idx < activeRoute.stops.length - 1 ? '→' : ''}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Assigned Students ({routeStudents.length} / {activeRoute.capacity} capacity)
                </p>
                <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {routeStudents.slice(0, 15).map((s) => (
                    <div key={s.id} className="py-2 flex items-center justify-between">
                      <span>
                        <strong>{s.name}</strong> (Class {s.className})
                      </span>
                      <span className="font-mono text-slate-500">{s.parentPhone}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LIBRARY */}
      {section === 'library' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <BookCopy className="w-4 h-4 text-blue-600" /> Library Catalog, Issues & Overdue Fines
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                  <th className="py-2.5 px-2 font-medium">Book & Author</th>
                  <th className="py-2.5 px-2 font-medium">Shelf / Category</th>
                  <th className="py-2.5 px-2 font-medium text-right">Available</th>
                  <th className="py-2.5 px-2 font-medium">Active Issues & Fines</th>
                  <th className="py-2.5 px-2 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {libraryBooks.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-2">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{b.title}</p>
                      <p className="text-[11px] text-slate-500">{b.author} · ISBN {b.isbn}</p>
                    </td>
                    <td className="py-3 px-2">{b.shelf} · {b.category}</td>
                    <td className="py-3 px-2 text-right font-mono">
                      {b.availableCopies} / {b.totalCopies}
                    </td>
                    <td className="py-3 px-2 space-y-1">
                      {b.issuedTo?.length ? (
                        b.issuedTo.map((iss) => (
                          <div key={iss.studentId} className="flex items-center justify-between gap-2 text-[11px]">
                            <span>
                              {iss.studentName} ({iss.className}) · Due {iss.dueDate}
                              {iss.fineAmount > 0 && (
                                <strong className="text-red-600 ml-1.5">Fine {formatINR(iss.fineAmount)}</strong>
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() => returnLibraryBook(b.id, iss.studentId)}
                              className="text-blue-600 hover:underline cursor-pointer"
                            >
                              Return
                            </button>
                          </div>
                        ))
                      ) : (
                        <span className="text-slate-400">All copies in library</span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        type="button"
                        disabled={b.availableCopies <= 0}
                        onClick={() => setIssueBookId(b.id)}
                        className="px-2.5 py-1 rounded bg-blue-600 text-white disabled:opacity-40 cursor-pointer"
                      >
                        Issue Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INVENTORY */}
      {section === 'inventory' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Package className="w-4 h-4 text-blue-600" /> Uniforms, Books, Lab Equipment & Stock Alerts
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                  <th className="py-2.5 px-2 font-medium">SKU</th>
                  <th className="py-2.5 px-2 font-medium">Item & Supplier</th>
                  <th className="py-2.5 px-2 font-medium">Category</th>
                  <th className="py-2.5 px-2 font-medium text-right">Stock / Min</th>
                  <th className="py-2.5 px-2 font-medium">Status</th>
                  <th className="py-2.5 px-2 font-medium text-right">Restock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {inventory.map((item) => {
                  const isLow = item.stock < item.minThreshold;
                  return (
                    <tr key={item.id}>
                      <td className="py-2.5 px-2 font-mono text-slate-500">{item.sku}</td>
                      <td className="py-2.5 px-2">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-[11px] text-slate-500">{item.supplier} · {formatINR(item.unitPrice)}/unit</p>
                      </td>
                      <td className="py-2.5 px-2">{item.category}</td>
                      <td className="py-2.5 px-2 text-right font-mono">
                        {item.stock} / {item.minThreshold}
                      </td>
                      <td className="py-2.5 px-2">
                        <StatusLabel tone={isLow ? 'danger' : 'success'} text={isLow ? 'Low Stock Alert' : 'Healthy'} />
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => restockInventory(item.id, 20)}
                          className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          +20 Units
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STAFF HR & LEAVE APPROVALS */}
      {section === 'hr' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold">Pending & Recent Leave Approvals</h2>
            <div className="space-y-3">
              {leaveRequests.map((lv) => (
                <div key={lv.id} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{lv.applicantName} ({lv.applicantType})</span>
                    <StatusLabel
                      tone={lv.status === 'Approved' ? 'success' : lv.status === 'Rejected' ? 'danger' : 'warning'}
                      text={lv.status}
                    />
                  </div>
                  <p className="text-slate-500">{lv.meta} · <span className="font-mono">{lv.fromDate} → {lv.toDate}</span></p>
                  <p className="text-slate-700 dark:text-slate-300">{lv.reason}</p>
                  {lv.status === 'Pending' && (
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => reviewLeaveRequest(lv.id, 'Rejected')}
                        className="px-2.5 py-1 rounded border border-red-300 text-red-700 dark:text-red-400 flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3 h-3" /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewLeaveRequest(lv.id, 'Approved')}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-white flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" /> Staff HR Directory & Performance Notes ({staff.length})
            </h2>
            <div className="max-h-[460px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {staff.map((m) => (
                <div key={m.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {m.name} <span className="font-mono text-slate-400 font-normal">({m.empCode})</span>
                    </p>
                    <p className="text-slate-500">{m.roleTitle} · {m.department} · Joined {m.joiningDate}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">{m.performanceNote}</p>
                  </div>
                  <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                    ★ {m.performanceRating}/5
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EVENTS & CALENDAR */}
      {section === 'events' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <CalendarPlus className="w-4 h-4 text-blue-600" /> Academic Events, Holidays & Exams Calendar
            </h2>
            <button
              type="button"
              onClick={() => setEventModalOpen(true)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Event
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((ev) => (
              <div key={ev.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-mono">{ev.date}{ev.endDate ? ` → ${ev.endDate}` : ''}</span>
                  <span className="font-medium text-blue-700 dark:text-blue-400">{ev.category}</span>
                </div>
                <p className="text-sm font-semibold">{ev.title}</p>
                <p className="text-xs text-slate-500">{ev.audience}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">{ev.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Issue Book Modal */}
      <Modal open={!!issueBookId} title="Issue Library Book" onClose={() => setIssueBookId(null)}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Select Student</label>
            <select
              value={issueStudentId}
              onChange={(e) => setIssueStudentId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {students.slice(0, 40).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Class {s.className})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIssueBookId(null)} className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (issueBookId) issueLibraryBook(issueBookId, issueStudentId);
                setIssueBookId(null);
              }}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white cursor-pointer"
            >
              Confirm Issue (14 Days)
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Event Modal */}
      <Modal open={eventModalOpen} title="Add School Calendar Event" onClose={() => setEventModalOpen(false)}>
        <form onSubmit={handleAddEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Event Title</label>
            <input
              required
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Date</label>
              <input
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select
                value={evCat}
                onChange={(e) => setEvCat(e.target.value as SchoolEvent['category'])}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Cultural">Cultural</option>
                <option value="Exam">Exam</option>
                <option value="PTM">PTM</option>
                <option value="Sports">Sports</option>
                <option value="Holiday">Holiday</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Audience</label>
            <input
              value={evAudience}
              onChange={(e) => setEvAudience(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEventModalOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white cursor-pointer">
              Publish Event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
