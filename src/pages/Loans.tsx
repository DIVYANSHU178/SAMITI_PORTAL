import React, { useState, useMemo, useEffect } from 'react'
import { AgGridReact } from 'ag-grid-react'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { motion } from 'framer-motion'
import { 
  History,
  TrendingUp,
  AlertCircle,
  Zap,
  Download,
  Filter,
  ArrowUpRight,
  IndianRupee
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SpotlightCard } from '../components/ui/SpotlightCard'
import { PremiumButton } from '../components/ui/PremiumButton'
import { DataEntryModal } from '../components/ui/DataEntryModal'
import { supabase } from '../lib/supabase'

const Loans: React.FC = () => {
  const { t, i18n } = useTranslation()
  const [rowData, setRowData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingLoan, setEditingLoan] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchLoans()
  }, [])

  const fetchLoans = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('yearly_records')
        .select(`
          *,
          members (member_number, name_hindi)
        `)
        .or('loan_taken.gt.0,loan_opening.gt.0')
        .order('id', { ascending: true })
      
      if (error) throw error

      if (data) {
        const flatData = data.map((r: any) => ({
          member_id: r.member_id,
          yearly_record_id: r.id,
          financial_year_id: r.financial_year_id,
          sr_no: r.members?.member_number,
          member_name_hindi: r.members?.name_hindi,
          loan_opening: r.loan_opening || 0,
          loan_taken: r.loan_taken || 0,
          loan_returned: r.loan_returned || 0,
          pending_loan: r.pending_loan || 0,
          interest_rate: '1.5%',
          status: (Number(r.pending_loan || 0) > 0) ? 'Active' : 'Closed'
        }))
        setRowData(flatData)
      }
    } catch (err) {
      console.error('Error fetching loans:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveLoan = async (data: any) => {
    const pending = (Number(data.loan_opening || 0) + Number(data.loan_taken || 0) - Number(data.loan_returned || 0));
    const { data: synced, error } = await supabase.from('yearly_records').upsert({
       id: editingLoan?.yearly_record_id,
       member_id: editingLoan?.member_id,
       financial_year_id: editingLoan?.financial_year_id,
       loan_opening: data.loan_opening || 0,
       loan_taken: data.loan_taken || 0,
       loan_returned: data.loan_returned || 0,
       pending_loan: pending
    }).select().single();
    
    if (!error && synced) {
       setRowData(prev => prev.map(r => r.member_id === editingLoan.member_id ? { ...r, ...data, pending_loan: pending, status: pending > 0 ? 'Active' : 'Closed' } : r));
    }
    setEditingLoan(null);
  }

  const fields = [
    { name: 'loan_opening', label: t('Opening Loan'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_taken', label: t('Loan Issued'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_returned', label: t('Loan Returned'), type: 'number' as const, icon: IndianRupee },
  ]

  const columnDefs = useMemo(() => [
    { field: 'sr_no', headerName: t('ID'), width: 120, pinned: 'left', cellClass: 'font-mono text-primary font-bold text-xl' },
    { field: 'member_name_hindi', headerName: t('Name (Hindi)'), width: 350, pinned: 'left', cellClass: 'font-bold text-white text-2xl' },
    { field: 'loan_opening', headerName: t('Opening Loan'), width: 220, type: 'numericColumn', cellClass: 'text-slate-400 text-lg' },
    { field: 'loan_taken', headerName: t('Loan Issued'), width: 220, type: 'numericColumn', cellClass: 'text-warning/80 font-bold text-lg' },
    { field: 'loan_returned', headerName: t('Loan Returned'), width: 220, type: 'numericColumn', cellClass: 'text-success/80 text-lg' },
    { 
      field: 'pending_loan', 
      headerName: t('Outstanding Balance'), 
      width: 250, 
      cellClass: 'bg-warning/10 font-black text-warning border-l border-white/5 text-2xl'
    },
    { field: 'interest_rate', headerName: t('Rate'), width: 150, cellClass: 'text-slate-500 font-bold text-lg' },
    { 
      field: 'status', 
      headerName: t('Status'), 
      width: 180,
      cellRenderer: (p: any) => (
        <span className={`px-4 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest ${p.value === 'Active' ? 'bg-warning/10 border-warning/20 text-warning' : 'bg-success/10 border-success/20 text-success'}`}>
          {p.value}
        </span>
      )
    },
    {
       headerName: t('Action'),
       pinned: 'right',
       width: 120,
       cellRenderer: (params: any) => (
          <div className="flex items-center justify-center h-full">
             <button 
              onClick={(e) => {
                e.stopPropagation();
                setEditingLoan(params.data);
                setIsModalOpen(true);
              }}
              className="bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
             >
                {t('Edit')}
             </button>
          </div>
       )
    }
  ], [t])

  const stats = [
    { label: t('Active Loans'), val: rowData.filter(r => r.status === 'Active').length, icon: TrendingUp, color: 'text-warning' },
    { label: t('Total Outstanding'), val: `₹${rowData.reduce((acc, r) => acc + (r.pending_loan || 0), 0).toLocaleString()}`, icon: Zap, color: 'text-primary' },
    { label: t('Collections (YTD)'), val: `₹${rowData.reduce((acc, r) => acc + (r.loan_returned || 0), 0).toLocaleString()}`, icon: History, color: 'text-success' },
    { label: t('Default Risk'), val: t('Zero'), icon: AlertCircle, color: 'text-danger' },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-12 pb-20">
      <DataEntryModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingLoan(null);
        }} 
        onSave={handleSaveLoan} 
        title={editingLoan ? `${t('Edit Loan')} - ${editingLoan.member_name_hindi}` : t('Edit Loan')} 
        fields={fields}
        initialData={editingLoan || {}}
      />
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-3 text-warning">
             <History size={16} className="fill-current" />
             <span className="text-[12px] font-black uppercase tracking-[0.5em]">{t('Credit Operations Registry')}</span>
          </div>
          <h2 className="text-6xl font-bold tracking-tighter text-white">
            {i18n.language === 'hi' ? <>ऋण खाता <br /> एवं प्रबंधन।</> : <>Loan Ledger <br /> & Analytics.</>}
          </h2>
        </div>
        <div className="flex gap-4">
           <PremiumButton className="px-10 h-16 rounded-2xl shadow-warning/20">
              <ArrowUpRight size={22} className="mr-4" />
              {t('New Loan Disbursement')}
           </PremiumButton>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
         {stats.map((s) => (
           <SpotlightCard key={s.label} className="p-10 bg-slate-900/40">
              <div className="flex items-center space-x-4 mb-6 opacity-50">
                 <s.icon size={22} className={s.color} />
                 <span className="text-[12px] font-black uppercase tracking-[0.2em] text-slate-400">{s.label}</span>
              </div>
              <h3 className="text-4xl font-bold tracking-tighter text-white">{s.val}</h3>
           </SpotlightCard>
         ))}
      </div>

      <SpotlightCard className="p-0 border-none bg-slate-900/40 shadow-[0_0_100px_rgba(0,0,0,0.4)] overflow-hidden">
        <div className="p-10 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
           <div className="flex items-center space-x-6">
              <div className="p-4 bg-warning/10 rounded-2xl text-warning">
                 <History size={24} />
              </div>
              <div>
                 <h4 className="font-bold text-2xl text-white tracking-tight">{t('Historical Debt Ledger')}</h4>
                 <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mt-1">{t('Active & Closed Obligations')}</p>
              </div>
           </div>
           <div className="flex items-center space-x-4">
              <button className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 text-slate-400 transition-all"><Filter size={22} /></button>
              <button className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 text-slate-400 transition-all"><Download size={22} /></button>
           </div>
        </div>

        <div className="ag-theme-quartz ag-theme-quartz-dark w-full h-[600px] rounded-2xl">
          <AgGridReact
            rowData={rowData}
            columnDefs={columnDefs as any}
            defaultColDef={{
              resizable: true,
              sortable: true,
              filter: true,
              suppressMovable: true,
              flex: 1,
              minWidth: 120,
              wrapHeaderText: true,
              autoHeaderHeight: true,
            }}
            animateRows={true}
            headerHeight={80}
            rowHeight={75}
            pagination={true}
            paginationPageSize={100}
            overlayNoRowsTemplate={isLoading ? 'Scanning Registry...' : 'No Active Loans Found'}
          />
        </div>
      </SpotlightCard>
    </motion.div>
  )
}

export default Loans
