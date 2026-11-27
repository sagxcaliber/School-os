import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Download,
  IndianRupee,
  Plus,
  Printer,
  Receipt,
  Search,
  Wallet,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { SCHOOL_IMAGES, TODAY_ISO } from '../../data/seedData';
import { ExpenseRecord, FeePayment, PayrollSlip } from '../../types/school';
import { DonutGauge, DualBarChart } from '../charts/Charts';
import {
  exportToCsv,
  formatINR,
  Modal,
  PaginationBar,
  StatusLabel,
} from '../ui/DataPrimitives';

export const FinanceModule: React.FC = () => {
  const {
    students,
    feeStructures,
    feePayments,
    expenses,
    payrollSlips,
    liveMetrics,
    settings,
    collectFee,
    sendFeeReminder,
    addExpense,
    releasePayrollSlip,
    openStudentProfile,
  } = useSchool();

  const [subTab, setSubTab] = useState<
    'overview' | 'collect' | 'defaulters' | 'structures' | 'expenses' | 'payroll'
  >('overview');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'overdue' | 'partial' | 'paid'>('all');
  const [page, setPage] = useState(1);

  // Modals
  const [collectModalOpen, setCollectModalOpen] = useState(false);
  const [collectStudentId, setCollectStudentId] = useState('STU-8A-01');
  const [collectAmount, setCollectAmount] = useState('20000');
  const [collectDiscount, setCollectDiscount] = useState('0');
  const [collectMode, setCollectMode] = useState<FeePayment['mode']>('UPI');
  const [collectTerm, setCollectTerm] = useState('Q3 (Oct–Dec)');
  const [collectRemarks, setCollectRemarks] = useState('Quarterly Tuition & Lab Fee');

  const [receiptPreview, setReceiptPreview] = useState<FeePayment | null>(null);
  const [payslipPreview, setPayslipPreview] = useState<PayrollSlip | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expCategory, setExpCategory] = useState<ExpenseRecord['category']>('Supplies');
  const [expDesc, setExpDesc] = useState('');
  const [expVendor, setExpVendor] = useState('');
  const [expAmount, setExpAmount] = useState('');

  const monthlyPnL = useMemo(() => {
    const months = [
      { key: '2026-09', label: 'Sep 2026' },
      { key: '2026-10', label: 'Oct 2026' },
      { key: '2026-11', label: 'Nov 2026' },
    ];
    return months.map((m) => {
      const income = feePayments
        .filter((p) => p.date.startsWith(m.key))
        .reduce((s, p) => s + p.amount, 0);
      const expense = expenses
        .filter((e) => e.date.startsWith(m.key))
        .reduce((s, e) => s + e.amount, 0);
      return { label: m.label, primary: income, secondary: expense, net: income - expense };
    });
  }, [expenses, feePayments]);

  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        if (statusFilter !== 'all' && s.feeStatus !== statusFilter) return false;
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.parentName.toLowerCase().includes(q) ||
          s.className.toLowerCase() === q ||
          s.admissionNo.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.feeDueTotal - a.feeDueTotal);
  }, [search, statusFilter, students]);

  const defaulters = useMemo(
    () => students.filter((s) => s.feeDueTotal > 0).sort((a, b) => b.feeDueTotal - a.feeDueTotal),
    [students]
  );

  const pageSize = 12;
  const pagedStudents = filteredStudents.slice((page - 1) * pageSize, page * pageSize);

  const handleOpenCollectFor = (studentId: string) => {
    const stu = students.find((s) => s.id === studentId);
    setCollectStudentId(studentId);
    setCollectAmount(String(Math.min(stu?.feeDueTotal || 20000, 20000)));
    setCollectDiscount('0');
    setCollectModalOpen(true);
  };

  const handleCollectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(collectAmount);
    const disc = Number(collectDiscount) || 0;
    if (!amt || amt <= 0) return;
    const receipt = collectFee({
      studentId: collectStudentId,
      amount: amt,
      discount: disc,
      mode: collectMode,
      term: collectTerm,
      remarks: collectRemarks,
    });
    setCollectModalOpen(false);
    if (receipt) setReceiptPreview(receipt);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expDesc.trim() || !expVendor.trim() || !amt) return;
    addExpense({
      date: TODAY_ISO,
      category: expCategory,
      description: expDesc.trim(),
      vendor: expVendor.trim(),
      amount: amt,
      approvedBy: 'CA Suresh Kulkarni',
      paymentMode: 'Bank Transfer',
    });
    setExpDesc('');
    setExpVendor('');
    setExpAmount('');
    setExpenseModalOpen(false);
  };

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const totalIncomeLogged = feePayments.reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Finance, Fee Collection & Payroll Tracker
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            INR fee ledger, instant receipt generation, defaulter reminders, expense tracking, and staff salary slips
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleOpenCollectFor('STU-8A-01')}
            className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <IndianRupee className="w-3.5 h-3.5" /> Collect Fee
          </button>
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'fee-defaulters-2026.csv',
                defaulters.map((d) => ({
                  AdmissionNo: d.admissionNo,
                  Student: d.name,
                  Class: d.className,
                  Parent: d.parentName,
                  Phone: d.parentPhone,
                  AnnualFee: d.annualFeeTotal,
                  Paid: d.feePaidTotal,
                  PendingDue: d.feeDueTotal,
                  Status: d.feeStatus,
                }))
              )
            }
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Dues CSV
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-fit">
        {[
          { id: 'overview', label: 'Overview & P&L' },
          { id: 'collect', label: 'Fee Ledger & Receipts' },
          { id: 'defaulters', label: `Defaulters (${defaulters.length})` },
          { id: 'structures', label: 'Fee Structure' },
          { id: 'expenses', label: 'Expenses' },
          { id: 'payroll', label: 'Staff Payroll' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id as typeof subTab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW & P&L */}
      {subTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Collected Today</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {formatINR(liveMetrics.feesCollectedToday)}
              </p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">
                {feePayments.filter((p) => p.date === TODAY_ISO).length} receipts issued today
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Annual Fee Collected</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                {formatINR(liveMetrics.totalFeesCollected)}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Target: {formatINR(liveMetrics.totalAnnualFeeTarget)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Pending Dues</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-1">
                {formatINR(liveMetrics.totalPendingDues)}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Across {defaulters.length} students
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">3-Month Operating Surplus</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
                {formatINR(totalIncomeLogged - totalExpenses)}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Expenses: {formatINR(totalExpenses)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
                Income vs Expense (Sep – Nov 2026)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                Monthly fee inflows compared against payroll, utilities, and campus maintenance
              </p>
              <DualBarChart
                data={monthlyPnL}
                primaryLabel="Fee Collections"
                secondaryLabel="Total Expenses"
                formatValue={(v) => `₹${(v / 100000).toFixed(1)}L`}
              />
            </div>

            <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
                  Collection Rate Gauge
                </h2>
                <DonutGauge
                  percentage={liveMetrics.collectionRatePct}
                  label={`${liveMetrics.collectionRatePct}% of Annual Fees Collected`}
                  sublabel="Q1 & Q2 settled; Q3 collection window active through Dec 15."
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Monthly Net Profit / Loss Summary
                </p>
                {monthlyPnL.map((m) => (
                  <div key={m.label} className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className="font-sans text-slate-600 dark:text-slate-400">{m.label}</span>
                    <span className={m.net >= 0 ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-red-600'}>
                      {m.net >= 0 ? '+' : ''}
                      {formatINR(m.net)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FEE LEDGER & RECEIPTS */}
      {subTab === 'collect' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search student, parent, class…"
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 w-64"
                />
              </div>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['all', 'overdue', 'partial', 'paid'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded capitalize cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-2 font-medium">Student</th>
                    <th className="py-2.5 px-2 font-medium">Class</th>
                    <th className="py-2.5 px-2 font-medium text-right">Paid</th>
                    <th className="py-2.5 px-2 font-medium text-right">Due</th>
                    <th className="py-2.5 px-2 font-medium">Status</th>
                    <th className="py-2.5 px-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {pagedStudents.map((stu) => (
                    <tr key={stu.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-2">
                        <button
                          type="button"
                          onClick={() => openStudentProfile(stu.id)}
                          className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 cursor-pointer"
                        >
                          {stu.name}
                        </button>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {stu.parentName} {stu.scholarshipPct > 0 ? `· ${stu.scholarshipPct}% Scholarship` : ''}
                        </p>
                      </td>
                      <td className="py-2.5 px-2 font-mono">{stu.className}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        {formatINR(stu.feePaidTotal)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums font-semibold">
                        {formatINR(stu.feeDueTotal)}
                      </td>
                      <td className="py-2.5 px-2">
                        <StatusLabel
                          tone={
                            stu.feeStatus === 'paid'
                              ? 'success'
                              : stu.feeStatus === 'partial'
                              ? 'warning'
                              : 'danger'
                          }
                          text={stu.feeStatus === 'paid' ? 'Paid' : stu.feeStatus === 'partial' ? 'Partial' : 'Overdue'}
                        />
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        {stu.feeDueTotal > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleOpenCollectFor(stu.id)}
                            className="px-2.5 py-1 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                          >
                            Collect
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">Settled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar
              page={page}
              totalItems={filteredStudents.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>

          {/* Recent Receipts Feed */}
          <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-3">
              <Receipt className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Recent Fee Receipts
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[520px] overflow-y-auto">
              {feePayments.slice(0, 12).map((pay) => (
                <div key={pay.id} className="py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {pay.studentName} · Class {pay.className}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      {pay.receiptNo} · {pay.mode} · {pay.date}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                      {formatINR(pay.amount)}
                    </p>
                    <button
                      type="button"
                      onClick={() => setReceiptPreview(pay)}
                      className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      View Receipt
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DEFAULTERS */}
      {subTab === 'defaulters' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Pending Dues & Fee Defaulter Action List
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                One-click WhatsApp/SMS payment link dispatch to parents with outstanding balances
              </p>
            </div>
            <button
              type="button"
              onClick={() => sendFeeReminder(defaulters.slice(0, 20).map((d) => d.id))}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-amber-600 text-white hover:bg-amber-700 flex items-center gap-1.5 cursor-pointer"
            >
              <BellRing className="w-3.5 h-3.5" /> Blast Reminder to Top 20
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-2 font-medium">Student & Class</th>
                  <th className="py-2.5 px-2 font-medium">Parent Contact</th>
                  <th className="py-2.5 px-2 font-medium">Last Paid</th>
                  <th className="py-2.5 px-2 font-medium text-right">Due Balance</th>
                  <th className="py-2.5 px-2 font-medium text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {defaulters.slice(0, 20).map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-2">
                      <span className="font-medium text-slate-900 dark:text-slate-100">{stu.name}</span>
                      <span className="ml-2 font-mono text-slate-500">({stu.className})</span>
                    </td>
                    <td className="py-2.5 px-2 text-slate-600 dark:text-slate-400">
                      {stu.parentName} · <span className="font-mono">{stu.parentPhone}</span>
                    </td>
                    <td className="py-2.5 px-2 font-mono text-slate-500">{stu.lastPaymentDate}</td>
                    <td className="py-2.5 px-2 text-right font-mono font-semibold text-red-700 dark:text-red-400">
                      {formatINR(stu.feeDueTotal)}
                    </td>
                    <td className="py-2.5 px-2 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => sendFeeReminder([stu.id])}
                        className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Remind
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenCollectFor(stu.id)}
                        className="px-2.5 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                      >
                        Collect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FEE STRUCTURE */}
      {subTab === 'structures' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Class-Wise Quarterly Fee Structure (AY 2026–27 · INR)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3 font-medium">Wing / Classes</th>
                  <th className="py-2.5 px-3 font-medium text-right">Tuition</th>
                  <th className="py-2.5 px-3 font-medium text-right">Lab & IT</th>
                  <th className="py-2.5 px-3 font-medium text-right">Exam</th>
                  <th className="py-2.5 px-3 font-medium text-right">Library & Sports</th>
                  <th className="py-2.5 px-3 font-medium text-right">Annual Share</th>
                  <th className="py-2.5 px-3 font-medium text-right">Quarterly Total</th>
                  <th className="py-2.5 px-3 font-medium text-right">Transport (Opt.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-mono tabular-nums">
                {feeStructures.map((fs) => (
                  <tr key={fs.id}>
                    <td className="py-3 px-3 font-sans font-semibold text-slate-900 dark:text-slate-100">
                      {fs.classRange}
                    </td>
                    <td className="py-3 px-3 text-right">{formatINR(fs.tuition)}</td>
                    <td className="py-3 px-3 text-right">{formatINR(fs.lab)}</td>
                    <td className="py-3 px-3 text-right">{formatINR(fs.exam)}</td>
                    <td className="py-3 px-3 text-right">{formatINR(fs.librarySports)}</td>
                    <td className="py-3 px-3 text-right">{formatINR(fs.annualCharges)}</td>
                    <td className="py-3 px-3 text-right font-bold text-blue-700 dark:text-blue-400">
                      {formatINR(fs.totalQuarterly)}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-500">{formatINR(fs.transportOptional)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EXPENSES */}
      {subTab === 'expenses' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                School Operating Expenses
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total logged across Sep–Nov 2026: {formatINR(totalExpenses)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExpenseModalOpen(true)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Record Expense
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-2 font-medium">Date</th>
                  <th className="py-2.5 px-2 font-medium">Category</th>
                  <th className="py-2.5 px-2 font-medium">Description & Vendor</th>
                  <th className="py-2.5 px-2 font-medium">Mode</th>
                  <th className="py-2.5 px-2 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {expenses.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-2.5 px-2 font-mono text-slate-500">{ex.date}</td>
                    <td className="py-2.5 px-2 font-medium text-slate-900 dark:text-slate-100">{ex.category}</td>
                    <td className="py-2.5 px-2">
                      <p className="text-slate-800 dark:text-slate-200">{ex.description}</p>
                      <p className="text-[11px] text-slate-500">{ex.vendor} · Approved by {ex.approvedBy}</p>
                    </td>
                    <td className="py-2.5 px-2 text-slate-500">{ex.paymentMode}</td>
                    <td className="py-2.5 px-2 text-right font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {formatINR(ex.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STAFF PAYROLL */}
      {subTab === 'payroll' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                November 2026 Staff Payroll & Salary Slips
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Includes HRA allowances, performance bonuses, PF, TDS & leave deductions
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-2 font-medium">Staff</th>
                  <th className="py-2.5 px-2 font-medium text-right">Base + Allow.</th>
                  <th className="py-2.5 px-2 font-medium text-right">Bonus</th>
                  <th className="py-2.5 px-2 font-medium text-right">Deductions</th>
                  <th className="py-2.5 px-2 font-medium text-right">Net Pay</th>
                  <th className="py-2.5 px-2 font-medium">Status</th>
                  <th className="py-2.5 px-2 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {payrollSlips.map((slip) => (
                  <tr key={slip.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-2">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{slip.staffName}</p>
                      <p className="text-[11px] text-slate-500">
                        {slip.empCode} · {slip.roleTitle}
                      </p>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                      {formatINR(slip.baseSalary + slip.allowances)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      +{formatINR(slip.bonus)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-red-600 dark:text-red-400">
                      -{formatINR(slip.pfDeduction + slip.tdsDeduction + slip.leaveDeduction)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums font-bold">
                      {formatINR(slip.netPay)}
                    </td>
                    <td className="py-2.5 px-2">
                      <StatusLabel
                        tone={slip.status === 'Paid' ? 'success' : 'warning'}
                        text={slip.status}
                      />
                    </td>
                    <td className="py-2.5 px-2 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setPayslipPreview(slip)}
                        className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        Slip
                      </button>
                      {slip.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => releasePayrollSlip(slip.id)}
                          className="px-2 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          Pay Now
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COLLECT FEE MODAL */}
      <Modal
        open={collectModalOpen}
        title="Collect Student Fee & Generate Receipt"
        subtitle="Supports partial payment, scholarships/discounts, and instant WhatsApp receipt"
        onClose={() => setCollectModalOpen(false)}
      >
        <form onSubmit={handleCollectSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Student</label>
            <select
              value={collectStudentId}
              onChange={(e) => {
                const id = e.target.value;
                setCollectStudentId(id);
                const s = students.find((x) => x.id === id);
                if (s) setCollectAmount(String(Math.min(s.feeDueTotal || 20000, 20000)));
              }}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Class {s.className}) — Due: {formatINR(s.feeDueTotal)}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Amount Paid (INR)</label>
              <input
                type="number"
                min={1}
                required
                value={collectAmount}
                onChange={(e) => setCollectAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Concession / Discount (INR)</label>
              <input
                type="number"
                min={0}
                value={collectDiscount}
                onChange={(e) => setCollectDiscount(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Payment Mode</label>
              <select
                value={collectMode}
                onChange={(e) => setCollectMode(e.target.value as FeePayment['mode'])}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                <option value="NetBanking">NetBanking / NEFT</option>
                <option value="Card">Debit / Credit Card</option>
                <option value="Cheque">Cheque</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Term / Quarter</label>
              <select
                value={collectTerm}
                onChange={(e) => setCollectTerm(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Q3 (Oct–Dec)">Q3 (Oct–Dec 2026)</option>
                <option value="Q4 (Jan–Mar)">Q4 (Jan–Mar 2027)</option>
                <option value="Partial Installment">Partial Installment</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Remarks</label>
            <input
              value={collectRemarks}
              onChange={(e) => setCollectRemarks(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCollectModalOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              Confirm & Print Receipt
            </button>
          </div>
        </form>
      </Modal>

      {/* PRINTABLE FEE RECEIPT MODAL */}
      <Modal
        open={!!receiptPreview}
        title="Official School Fee Receipt"
        subtitle={receiptPreview?.receiptNo}
        onClose={() => setReceiptPreview(null)}
      >
        {receiptPreview && (
          <div className="space-y-4">
            <div className="p-5 border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50/70 dark:bg-slate-950 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={SCHOOL_IMAGES.crest}
                    alt="School Crest"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-slate-100">{settings.schoolName}</h3>
                    <p className="text-[11px] text-slate-500">{settings.address}</p>
                  </div>
                </div>
                <div className="text-right font-mono text-xs">
                  <p className="font-bold text-slate-900 dark:text-slate-100">{receiptPreview.receiptNo}</p>
                  <p className="text-slate-500">Date: {receiptPreview.date}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Student Name:</span>{' '}
                  <strong className="text-slate-900 dark:text-slate-100">{receiptPreview.studentName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Class:</span>{' '}
                  <strong className="font-mono">{receiptPreview.className}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Fee Term:</span> <strong>{receiptPreview.term}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Payment Mode:</span> <strong>{receiptPreview.mode}</strong>
                </div>
              </div>

              <div className="border-t border-b border-slate-200 dark:border-slate-800 py-3 space-y-1.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="font-sans text-slate-600 dark:text-slate-400">Tuition, Lab & Term Fees</span>
                  <span>{formatINR(receiptPreview.amount + receiptPreview.discount)}</span>
                </div>
                {receiptPreview.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                    <span className="font-sans">Scholarship / Discount</span>
                    <span>-{formatINR(receiptPreview.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span className="font-sans">Net Amount Received</span>
                  <span>{formatINR(receiptPreview.amount)}</span>
                </div>
              </div>

              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Collected By: {receiptPreview.collectedBy}</span>
                <span>Computer-generated receipt · Valid without signature</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* PAYSLIP PREVIEW MODAL */}
      <Modal
        open={!!payslipPreview}
        title="Staff Monthly Salary Slip"
        subtitle={payslipPreview ? `${payslipPreview.staffName} · ${payslipPreview.month}` : ''}
        onClose={() => setPayslipPreview(null)}
      >
        {payslipPreview && (
          <div className="space-y-4">
            <div className="p-5 border border-slate-300 dark:border-slate-700 rounded-lg space-y-3 text-xs">
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <p className="font-bold text-sm">{settings.schoolName}</p>
                  <p className="text-slate-500">{payslipPreview.empCode} · {payslipPreview.roleTitle}</p>
                </div>
                <div className="text-right font-mono">
                  <p className="font-semibold">{payslipPreview.month}</p>
                  <p>{payslipPreview.status}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 font-mono">
                <div className="space-y-1.5">
                  <p className="font-sans font-semibold text-slate-500">Earnings</p>
                  <div className="flex justify-between"><span>Basic Pay</span><span>{formatINR(payslipPreview.baseSalary)}</span></div>
                  <div className="flex justify-between"><span>HRA & DA</span><span>{formatINR(payslipPreview.allowances)}</span></div>
                  <div className="flex justify-between"><span>Bonus</span><span>{formatINR(payslipPreview.bonus)}</span></div>
                </div>
                <div className="space-y-1.5">
                  <p className="font-sans font-semibold text-slate-500">Deductions</p>
                  <div className="flex justify-between"><span>Provident Fund</span><span>{formatINR(payslipPreview.pfDeduction)}</span></div>
                  <div className="flex justify-between"><span>TDS</span><span>{formatINR(payslipPreview.tdsDeduction)}</span></div>
                  <div className="flex justify-between"><span>Leave Adj.</span><span>{formatINR(payslipPreview.leaveDeduction)}</span></div>
                </div>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-sm font-bold font-mono">
                <span className="font-sans">Net Salary Payable</span>
                <span>{formatINR(payslipPreview.netPay)}</span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print Payslip
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ADD EXPENSE MODAL */}
      <Modal
        open={expenseModalOpen}
        title="Record Operating Expense"
        onClose={() => setExpenseModalOpen(false)}
      >
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Category</label>
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value as ExpenseRecord['category'])}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="Supplies">Supplies</option>
              <option value="Utilities">Utilities</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Transport Fuel">Transport Fuel</option>
              <option value="Events">Events</option>
              <option value="Salaries">Salaries</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <input
              required
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              placeholder="e.g., Smartboard projector bulb replacement"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Vendor Name</label>
              <input
                required
                value={expVendor}
                onChange={(e) => setExpVendor(e.target.value)}
                placeholder="Vendor Pvt Ltd"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Amount (INR)</label>
              <input
                type="number"
                required
                min={1}
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder="15000"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setExpenseModalOpen(false)}
              className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              Save Expense
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
