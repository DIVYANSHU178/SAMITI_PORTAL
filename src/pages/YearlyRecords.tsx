import React, { useState, useMemo, useEffect } from 'react'
import { AgGridReact } from 'ag-grid-react'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { motion } from 'framer-motion'
import { 
  Download, 
  Printer, 
  Calculator,
  FileSpreadsheet,
  IndianRupee,
  Database
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { SpotlightCard } from '../components/ui/SpotlightCard'
import { YearSelector } from '../components/ui/YearSelector'
import { DataEntryModal } from '../components/ui/DataEntryModal'
import { supabase } from '../lib/supabase'

const YearlyRecords: React.FC = () => {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const [rowData, setRowData] = useState<any[]>([])
  const [selectedYear, setSelectedYear] = useState('FY 2025-2026')
  const [isLoading, setIsLoading] = useState(true)
  const [dbStatus, setDbStatus] = useState<string>('Connecting...')
  const [editingRecord, setEditingRecord] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  const searchTerm = new URLSearchParams(location.search).get('q') || ''

  useEffect(() => {
    fetchYearlyRecords()
  }, [selectedYear])

  const fetchYearlyRecords = async () => {
    setIsLoading(true)
    setDbStatus('Fetching...')
    try {
      const yearLabel = selectedYear.replace('FY ', '');
      const { data: fyData, error: fyError } = await supabase.from('financial_years').select('id').eq('label', yearLabel).maybeSingle()
      
      if (fyError) {
          setDbStatus(`FY Error: ${fyError.message}`);
          setIsLoading(false);
          return;
      }

      if (!fyData) {
        setDbStatus('FY not found in DB');
        setRowData([])
        setIsLoading(false)
        return;
      }

      const { data, error } = await supabase
        .from('yearly_records')
        .select(`
          *,
          members (member_number, name_hindi, mobile_number)
        `)
        .eq('financial_year_id', fyData.id)
        .order('id', { ascending: true })
      
      if (error) {
          setDbStatus(`Data Error: ${error.message}`);
          throw error
      }

      if (data && data.length > 0) {
        setDbStatus(`Success: Loaded ${data.length} records`);
        const flatData = data.map((r: any) => ({
          id: r.id,
          member_id: r.member_id,
          sr_no: r.members?.member_number,
          member_name_hindi: r.members?.name_hindi,
          opening_balance: r.opening_balance || 0,
          yearly_deposit: r.yearly_deposit || 0,
          returned_amount: r.returned_amount || 0,
          loan_opening: r.loan_opening || 0,
          loan_taken: r.loan_taken || 0,
          loan_returned: r.loan_returned || 0,
          pending_loan: r.pending_loan || 0,
          bonus_amount: r.bonus_amount || 0,
          entry_date_time: new Date(r.updated_at).toLocaleString()
        }))
        setRowData(flatData)
      } else {
        setDbStatus('Draft Mode (Syncing Members)');
        const { data: members } = await supabase.from('members').select('*').order('member_number', { ascending: true })
        if (members) {
           setRowData(members.map(m => ({
              member_id: m.id,
              sr_no: m.member_number,
              member_name_hindi: m.name_hindi,
              opening_balance: 0,
              yearly_deposit: 0,
              returned_amount: 0,
              loan_opening: 0,
              loan_taken: 0,
              loan_returned: 0,
              pending_loan: 0,
              bonus_amount: 0
           })))
        }
      }
    } catch (err: any) {
      console.error('Fetch error:', err)
      setDbStatus(`Critical: ${err.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveYearly = async (data: any) => {
    const yearLabel = selectedYear.replace('FY ', '');
    const { data: fy } = await supabase.from('financial_years').select('id').eq('label', yearLabel).single();
    if (!fy) return;

    const { data: synced, error } = await supabase.from('yearly_records').upsert({
       id: editingRecord?.id,
       member_id: editingRecord?.member_id,
       financial_year_id: fy.id,
       opening_balance: data.opening_balance || 0,
       yearly_deposit: data.yearly_deposit || 0,
       returned_amount: data.returned_amount || 0,
       loan_opening: data.loan_opening || 0,
       loan_taken: data.loan_taken || 0,
       loan_returned: data.loan_returned || 0,
       bonus_amount: data.bonus_amount || 0
    }).select().single();
    
    if (!error && synced) {
       setRowData(prev => prev.map(r => r.member_id === editingRecord.member_id ? { 
         ...r, 
         ...data, 
         id: synced.id,
         pending_loan: (Number(data.loan_opening || 0) + Number(data.loan_taken || 0) - Number(data.loan_returned || 0))
       } : r));
    }
    setEditingRecord(null);
  }

  const fields = [
    { name: 'opening_balance', label: t('Opening Balance'), type: 'number' as const, icon: IndianRupee },
    { name: 'yearly_deposit', label: t('Yearly Deposit'), type: 'number' as const, icon: IndianRupee },
    { name: 'returned_amount', label: t('Returned Amount'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_opening', label: t('Loan Opening'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_taken', label: t('Loan Taken'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_returned', label: t('Loan Returned'), type: 'number' as const, icon: IndianRupee },
    { name: 'bonus_amount', label: t('Bonus Amount'), type: 'number' as const, icon: IndianRupee },
  ]

  const columnDefs = useMemo(() => [
    { field: 'sr_no', headerName: t('ID'), width: 100, pinned: 'left' },
    { field: 'member_name_hindi', headerName: t('Name (Hindi)'), width: 280, pinned: 'left', cellClass: 'font-bold' },
    { 
      headerName: t('Contribution'),
      children: [
        { field: 'opening_balance', headerName: t('Opening'), width: 150, type: 'numericColumn' },
        { field: 'yearly_deposit', headerName: t('Deposits'), width: 150, type: 'numericColumn' },
        { field: 'returned_amount', headerName: t('Returned'), width: 150, type: 'numericColumn' },
        { 
          field: 'final_balance', 
          headerName: t('Final'), 
          width: 160, 
          valueGetter: (p: any) => (Number(p.data.opening_balance || 0) + Number(p.data.yearly_deposit || 0) - Number(p.data.returned_amount || 0)),
          cellClass: 'bg-primary/5 font-black text-primary text-lg'
        },
      ]
    },
    {
      headerName: t('Loan'),
      children: [
        { field: 'loan_opening', headerName: t('Open'), width: 150, type: 'numericColumn' },
        { field: 'loan_taken', headerName: t('Taken'), width: 150, type: 'numericColumn' },
        { field: 'loan_returned', headerName: t('Repaid'), width: 150, type: 'numericColumn' },
        { 
          field: 'loan_remaining', 
          headerName: t('Balance'), 
          width: 160,
          valueGetter: (p: any) => (Number(p.data.loan_opening || 0) + Number(p.data.loan_taken || 0) - Number(p.data.loan_returned || 0)),
          cellClass: 'bg-warning/5 font-black text-warning text-lg'
        },
      ]
    },
    {
       headerName: t('Operations'),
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
  ], [t, selectedYear])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10 pb-20">
      <DataEntryModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingRecord(null);
        }} 
        onSave={handleSaveYearly} 
        title={editingRecord ? `${t('Edit Audit')} - ${editingRecord.member_name_hindi}` : t('Edit Audit')} 
        fields={fields}
        initialData={editingRecord || {}}
      />
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-3 text-secondary">
             <FileSpreadsheet size={16} />
             <span className="text-[12px] font-black uppercase tracking-[0.5em]">{t('Annual Financial Audit')}</span>
          </div>
          <h2 className="text-6xl font-bold tracking-tighter text-white">
            {i18n.language === 'hi' ? <>वार्षिक सामान्य खाता</> : <>Yearly General Ledger</>}
          </h2>
          <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${dbStatus.includes('Success') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
            <Database size={12} className="mr-2" />
            {dbStatus}
          </div>
        </div>
      </div>

      <SpotlightCard className="p-0 border-none bg-slate-900/60 shadow-2xl relative">
        <div className="p-8 border-b border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex items-center space-x-8">
              <YearSelector selectedYear={selectedYear} onYearChange={setSelectedYear} className="w-64" />
              <div className="flex items-center space-x-4 bg-white/5 px-6 py-2.5 rounded-2xl border border-white/5">
                 <Calculator size={18} className="text-primary" />
                 <span className="text-xs font-bold text-slate-400">{t('Auto-Compute Active')}</span>
              </div>
           </div>
        </div>

        <div 
            className="ag-theme-quartz ag-theme-quartz-dark w-full" 
            style={{ height: '850px', minHeight: '850px', position: 'relative', zIndex: 50 }}
        >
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
            groupHeaderHeight={90}
            rowHeight={70}
            pagination={true}
            paginationPageSize={100}
            overlayNoRowsTemplate={`<div style="padding: 40px; text-align: center;"><div style="font-weight: bold; font-size: 18px; color: #64748b; text-transform: uppercase; letter-spacing: 2px;">${isLoading ? 'System Loading Data...' : 'No Records Found In Database'}</div></div>`}
          />
        </div>
      </SpotlightCard>
    </motion.div>
  )
}
export default YearlyRecords
