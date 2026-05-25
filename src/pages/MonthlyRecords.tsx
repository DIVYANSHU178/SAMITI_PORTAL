import React, { useState, useMemo, useEffect } from 'react'
import { AgGridReact } from 'ag-grid-react'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { motion } from 'framer-motion'
import { 
  Download, 
  Activity,
  IndianRupee,
  Database
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { SpotlightCard } from '../components/ui/SpotlightCard'
import { YearSelector } from '../components/ui/YearSelector'
import { MonthSelector } from '../components/ui/MonthSelector'
import { DataEntryModal } from '../components/ui/DataEntryModal'
import { supabase } from '../lib/supabase'

const MonthlyRecords: React.FC = () => {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const months = [
    'May-25', 'June-25', 'July-25', 'Aug-25', 'Sep-25', 'Oct-25', 'Nov-25', 'Dec-25',
    'Jan-26', 'Feb-26', 'Mar-26', 'Apr-26'
  ]
  const [currentMonthIndex, setCurrentMonthIndex] = useState(0)
  const currentMonth = months[currentMonthIndex]
  const [rowData, setRowData] = useState<any[]>([])
  const [selectedYear, setSelectedYear] = useState('FY 2025-2026')
  const [isLoading, setIsLoading] = useState(true)
  const [dbStatus, setDbStatus] = useState('Connecting...')
  const [editingRecord, setEditingRecord] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const searchTerm = new URLSearchParams(location.search).get('q') || ''

  const handlePrev = () => setCurrentMonthIndex(prev => (prev > 0 ? prev - 1 : months.length - 1))
  const handleNext = () => setCurrentMonthIndex(prev => (prev < months.length - 1 ? prev + 1 : 0))

  useEffect(() => {
    fetchMonthlyRecords()
  }, [currentMonth, selectedYear])

  const fetchMonthlyRecords = async () => {
    setIsLoading(true)
    setDbStatus('Syncing...')
    try {
      const yearLabel = selectedYear.replace('FY ', '');
      const { data: fyData } = await supabase.from('financial_years').select('id').eq('label', yearLabel).maybeSingle()
      
      if (!fyData) {
        setDbStatus('FY Missing');
        setRowData([]); setIsLoading(false); return;
      }

      const monthMap: Record<string, number> = {
        'Jan': 1, 'Feb': 2, 'Mar': 3, 'March': 3, 'Apr': 4, 'April': 4, 'May': 5, 'June': 6, 'Jun': 6,
        'Jul': 7, 'July': 7, 'Aug': 8, 'August': 8, 'Sep': 9, 'Sept': 9, 'Oct': 10, 'Nov': 11, 'Dec': 12
      }
      const [monthStr, yearStr] = currentMonth.split('-')
      const monthNum = monthMap[monthStr]
      const yearNum = 2000 + parseInt(yearStr, 10)

      const { data, error } = await supabase
        .from('monthly_records')
        .select(`*, members (member_number, name_hindi)`)
        .eq('financial_year_id', fyData.id)
        .eq('month', monthNum)
        .eq('year', yearNum)
        .order('id', { ascending: true })
      
      if (error) throw error

      if (data && data.length > 0) {
        setDbStatus(`Live: ${data.length} records`);
        setRowData(data.map((r: any) => ({
          ...r,
          sr_no: r.members?.member_number,
          member_name_hindi: r.members?.name_hindi
        })))
      } else {
        setDbStatus('Draft Mode (0 sync)');
        const { data: members } = await supabase.from('members').select('*').order('member_number', { ascending: true })
        if (members) {
          setRowData(members.map(m => ({
            member_id: m.id,
            financial_year_id: fyData.id,
            month: monthNum,
            year: yearNum,
            sr_no: m.member_number,
            member_name_hindi: m.name_hindi,
            membership_fee: 0,
            deposit_amount: 0,
            contribution_return: 0,
            loan_installment: 0,
            interest_paid: 0,
            late_fee: 0,
            loan_given: 0,
            total_paid: 0
          })))
        }
      }
    } catch (err) {
      setDbStatus('Sync Failed');
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveMonthly = async (data: any) => {
     const total = Number(data.membership_fee || 0) + Number(data.deposit_amount || 0) + Number(data.contribution_return || 0) + Number(data.loan_installment || 0) + Number(data.interest_paid || 0) + Number(data.late_fee || 0);
     
     const { data: synced, error } = await supabase.from('monthly_records').upsert({
        id: editingRecord?.id,
        member_id: editingRecord?.member_id,
        financial_year_id: editingRecord?.financial_year_id,
        month: editingRecord?.month,
        year: editingRecord?.year,
        membership_fee: data.membership_fee || 0,
        deposit_amount: data.deposit_amount || 0,
        contribution_return: data.contribution_return || 0,
        loan_installment: data.loan_installment || 0,
        interest_paid: data.interest_paid || 0,
        late_fee: data.late_fee || 0,
        loan_given: data.loan_given || 0,
        total_paid: total
     }).select().single();
     
     if (!error && synced) {
        setRowData(prev => prev.map(r => r.member_id === editingRecord.member_id ? { ...r, ...data, total_paid: total, id: synced.id } : r));
     }
     setEditingRecord(null);
  }

  const fields = [
    { name: 'membership_fee', label: t('Membership Fee'), type: 'number' as const, icon: IndianRupee },
    { name: 'deposit_amount', label: t('Monthly Deposit'), type: 'number' as const, icon: IndianRupee },
    { name: 'contribution_return', label: t('Contribution Return'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_installment', label: t('Loan Installment'), type: 'number' as const, icon: IndianRupee },
    { name: 'interest_paid', label: t('Interest Paid'), type: 'number' as const, icon: IndianRupee },
    { name: 'late_fee', label: t('Late Fee'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_given', label: t('Loan Given'), type: 'number' as const, icon: IndianRupee },
  ]

  const columnDefs = useMemo(() => [
    { field: 'sr_no', headerName: t('ID'), width: 100, pinned: 'left' },
    { field: 'member_name_hindi', headerName: t('Name (Hindi)'), width: 280, pinned: 'left', cellClass: 'font-bold text-white' },
    { field: 'membership_fee', headerName: t('Fee'), width: 120, type: 'numericColumn' },
    { field: 'deposit_amount', headerName: t('Deposit'), width: 140, type: 'numericColumn', cellClass: 'text-primary font-bold' },
    { field: 'contribution_return', headerName: t('Return'), width: 140, type: 'numericColumn' },
    { field: 'loan_installment', headerName: t('Loan Repay'), width: 140, type: 'numericColumn' },
    { field: 'interest_paid', headerName: t('Interest'), width: 140, type: 'numericColumn' },
    { field: 'late_fee', headerName: t('Late Fee'), width: 120, type: 'numericColumn' },
    { field: 'loan_given', headerName: t('Loan Given'), width: 140, type: 'numericColumn', cellClass: 'text-rose-400' },
    { 
      field: 'total_paid', 
      headerName: t('Total'), 
      width: 180,
      valueGetter: (p: any) => (
        Number(p.data.membership_fee || 0) + 
        Number(p.data.deposit_amount || 0) + 
        Number(p.data.contribution_return || 0) + 
        Number(p.data.loan_installment || 0) + 
        Number(p.data.interest_paid || 0) + 
        Number(p.data.late_fee || 0)
      ),
      cellClass: 'bg-emerald-500/10 font-black text-emerald-400 text-xl'
    },
    {
       headerName: t('Action'),
       pinned: 'right',
       width: 120,
       cellRenderer: (params: any) => (
          <div className="flex items-center h-full">
             <button 
              onClick={() => {
                setEditingRecord(params.data);
                setIsModalOpen(true);
              }}
              className="bg-primary/10 hover:bg-primary/20 border border-primary/20 text-primary px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
             >
                {t('Edit')}
             </button>
          </div>
       )
    }
  ], [t])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10 pb-20">
      <DataEntryModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingRecord(null);
        }} 
        onSave={handleSaveMonthly} 
        title={editingRecord ? `${t('Edit Receipt')} - ${editingRecord.member_name_hindi}` : t('Edit Receipt')} 
        fields={fields}
        initialData={editingRecord || {}}
      />

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-3 text-primary">
             <Activity size={16} />
             <span className="text-[12px] font-black uppercase tracking-[0.5em]">{t('Live Operation Ledger')}</span>
          </div>
          <h2 className="text-6xl font-bold tracking-tighter text-white">
            {i18n.language === 'hi' ? <>मासिक रसीद जर्नल</> : <>Monthly Receipt Journal</>}
          </h2>
          <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${dbStatus.includes('Live') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-400'}`}>
            <Database size={12} className="mr-2" />
            {dbStatus}
          </div>
        </div>
      </div>

      <SpotlightCard className="p-0 border-none bg-slate-900/60 shadow-2xl">
        <div className="p-8 border-b border-white/10 flex flex-col xl:flex-row justify-between items-center gap-8">
           <div className="flex flex-wrap items-center gap-10">
              <MonthSelector currentMonth={currentMonth} onPrev={handlePrev} onNext={handleNext} />
              <YearSelector selectedYear={selectedYear} onYearChange={setSelectedYear} className="w-64" />
           </div>
        </div>

        <div className="ag-theme-quartz ag-theme-quartz-dark w-full" style={{ height: '850px', position: 'relative', zIndex: 50 }}>
          <AgGridReact
            rowData={rowData}
            columnDefs={columnDefs as any}
            quickFilterText={searchTerm}
            defaultColDef={{ 
              resizable: true, 
              sortable: true, 
              filter: true, 
              flex: 1, 
              minWidth: 150,
              wrapHeaderText: true,
              autoHeaderHeight: true,
            }}
            animateRows={true}
            headerHeight={100}
            rowHeight={70}
            pagination={true}
            paginationPageSize={100}
            overlayNoRowsTemplate={`<div style="padding: 40px; text-align: center; color: #64748b; font-weight: bold; text-transform: uppercase;">${isLoading ? 'Connecting to Ledger...' : 'Empty Sheet'}</div>`}
          />
        </div>
      </SpotlightCard>
    </motion.div>
  )
}
export default MonthlyRecords
