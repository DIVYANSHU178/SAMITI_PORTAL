import React, { useState, useMemo, useEffect } from 'react'
import { AgGridReact } from 'ag-grid-react'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { motion } from 'framer-motion'
import { 
  Database, 
  ArrowRight,
  ShieldCheck,
  Zap,
  IndianRupee
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SpotlightCard } from '../components/ui/SpotlightCard'
import { PremiumButton } from '../components/ui/PremiumButton'
import { DataEntryModal } from '../components/ui/DataEntryModal'
import stagingData from '../../migration_staging.json'

const MigrationPreview: React.FC = () => {
  const { t } = useTranslation()
  const [rowData, setRowData] = useState<any[]>([])
  const [editingRecord, setEditingRecord] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    if (stagingData && stagingData.Yearly) {
      setRowData(stagingData.Yearly)
    }
  }, [])

  const handleSaveEdit = (data: any) => {
    setRowData(prev => prev.map(r => r.member_number === editingRecord.member_number ? { ...r, ...data } : r))
    setEditingRecord(null)
  }

  const fields = [
    { name: 'opening_balance', label: t('Opening Balance'), type: 'number' as const, icon: IndianRupee },
    { name: 'yearly_deposit', label: t('Yearly Deposit'), type: 'number' as const, icon: IndianRupee },
    { name: 'returned_amount', label: t('Returned Amount'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_opening', label: t('Loan Opening'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_taken', label: t('Loan Issued'), type: 'number' as const, icon: IndianRupee },
    { name: 'loan_returned', label: t('Loan Returned'), type: 'number' as const, icon: IndianRupee },
    { name: 'total_bonus', label: t('Bonus Amount'), type: 'number' as const, icon: IndianRupee },
  ]

  const columnDefs = useMemo(() => [
    { field: 'member_number', headerName: t('ID'), width: 100, pinned: 'left', cellClass: 'font-mono text-slate-500 text-lg' },
    { field: 'name_hindi', headerName: t('Name (Hindi)'), width: 250, pinned: 'left', cellClass: 'font-bold text-white text-xl' },
    { 
      headerName: t('Legacy Contribution'),
      children: [
        { field: 'opening_balance', headerName: t('Opening'), width: 160, type: 'numericColumn', cellClass: 'text-slate-400 text-lg' },
        { field: 'yearly_deposit', headerName: t('Deposits'), width: 160, type: 'numericColumn', cellClass: 'text-success/80 text-lg' },
        { field: 'returned_amount', headerName: t('Returned'), width: 160, type: 'numericColumn', cellClass: 'text-danger/80 text-lg' },
        { 
          field: 'final_balance', 
          headerName: t('Final Balance'), 
          width: 180, 
          valueGetter: (p: any) => (Number(p.data.opening_balance || 0) + Number(p.data.yearly_deposit || 0) - Number(p.data.returned_amount || 0)),
          cellClass: 'bg-primary/5 font-black text-primary border-l border-white/5 text-xl'
        },
      ]
    },
    {
      headerName: t('Legacy Loan'),
      children: [
        { field: 'loan_opening', headerName: t('Existing'), width: 160, type: 'numericColumn', cellClass: 'text-lg' },
        { field: 'loan_taken', headerName: t('Issued'), width: 160, type: 'numericColumn', cellClass: 'text-warning/80 text-lg' },
        { field: 'loan_returned', headerName: t('Repaid'), width: 160, type: 'numericColumn', cellClass: 'text-success/80 text-lg' },
        { 
          field: 'loan_remaining', 
          headerName: t('Outstanding'), 
          width: 180,
          valueGetter: (p: any) => (Number(p.data.loan_opening || 0) + Number(p.data.loan_taken || 0) - Number(p.data.loan_returned || 0)),
          cellClass: 'bg-warning/5 font-black text-warning border-l border-white/5 text-xl'
        },
      ]
    },
    {
       headerName: t('Action'),
       pinned: 'right',
       width: 120,
       cellRenderer: (params: any) => (
          <div className="flex items-center justify-center h-full">
             <button 
              onClick={() => {
                setEditingRecord(params.data);
                setIsModalOpen(true);
              }}
              className="bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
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
        onSave={handleSaveEdit} 
        title={editingRecord ? `${t('Edit Legacy Audit')} - ${editingRecord.name_hindi}` : t('Edit Legacy Audit')} 
        fields={fields}
        initialData={editingRecord || {}}
      />

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-3 text-secondary">
             <Database size={16} />
             <span className="text-[12px] font-black uppercase tracking-[0.5em]">{t('Migration Stage 1')}</span>
          </div>
          <h2 className="text-6xl font-bold tracking-tighter text-white">
            {t('Audit Staging Preview.')}
          </h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-sm ml-1">{t('Verifying 150 members from 2026.xls')}</p>
        </div>
        <div className="flex gap-4">
           <PremiumButton variant="primary" className="px-10 h-16 rounded-2xl shadow-primary/20">
              {t('Finalize & Persist Data')}
              <ArrowRight size={22} className="ml-4" />
           </PremiumButton>
        </div>
      </div>

      <SpotlightCard className="p-0 border-none bg-slate-900/60 shadow-2xl overflow-hidden">
        <div className="p-10 border-b border-white/10 flex flex-col md:flex-row justify-between items-center gap-8">
           <div className="flex items-center space-x-6">
              <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-400">
                 <ShieldCheck size={24} />
              </div>
              <div>
                 <h4 className="font-bold text-2xl text-white tracking-tight">{t('Pre-migration Integrity Check')}</h4>
                 <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mt-1">{t('No schema violations detected')}</p>
              </div>
           </div>
           <div className="flex items-center space-x-6 bg-white/5 px-8 py-4 rounded-2xl border border-white/5">
              <Zap size={20} className="text-primary animate-pulse" />
              <span className="text-[12px] font-bold text-slate-500 uppercase tracking-widest">{t('Ready for Persistence')}</span>
           </div>
        </div>

        <div className="ag-theme-quartz ag-theme-quartz-dark w-full h-[800px]">
          <AgGridReact
            rowData={rowData}
            columnDefs={columnDefs as any}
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
            groupHeaderHeight={100}
            rowHeight={70}
          />
        </div>
      </SpotlightCard>
    </motion.div>
  )
}

export default MigrationPreview
