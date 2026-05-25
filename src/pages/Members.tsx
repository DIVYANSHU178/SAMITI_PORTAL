import React, { useState, useMemo, useEffect, useRef } from 'react'
import { AgGridReact } from 'ag-grid-react'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { motion } from 'framer-motion'
import { 
  UserPlus,
  Fingerprint,
  ShieldAlert,
  Calendar,
  User,
  Zap,
  Power,
  PowerOff,
  Download,
  ArrowUpCircle
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { SpotlightCard } from '../components/ui/SpotlightCard'
import { PremiumButton } from '../components/ui/PremiumButton'
import { DataEntryModal } from '../components/ui/DataEntryModal'
import { cn } from '../lib/utils'
import { transliterate } from '../lib/utils/transliteration'
import { supabase } from '../lib/supabase'

const Members: React.FC = () => {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const [rowData, setRowData] = useState<any[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [editingMember, setEditingMember] = useState<any>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const searchTerm = new URLSearchParams(location.search).get('q') || ''

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .order('member_number', { ascending: true })
      
      if (error) throw error
      if (data) setRowData(data)
    } catch (err) {
      console.error('Error fetching members:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleExport = () => {
    import('xlsx').then(XLSX => {
      const ws = XLSX.utils.json_to_sheet(rowData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Members");
      XLSX.writeFile(wb, "Members_Registry.xlsx");
    });
  }

  const columnDefs = useMemo(() => [
    { field: 'member_number', headerName: t('ID'), width: 120, pinned: 'left', cellClass: 'font-mono text-primary font-bold text-lg' },
    { field: 'name_hindi', headerName: t('Name (Hindi)'), width: 350, pinned: 'left', editable: true, cellClass: 'font-bold text-white tracking-wide text-xl' },
    { 
      field: 'joining_date', 
      headerName: t('Joining Date'), 
      width: 220, 
      editable: true, 
      cellClass: 'font-mono text-slate-400 text-lg',
      valueFormatter: (params: any) => {
        if (!params.value || params.value === '1970-01-01') return '----';
        return params.value;
      }
    },
    { 
      field: 'is_active', 
      headerName: t('Status'), 
      width: 220,
      cellRenderer: (params: any) => {
        const isActive = params.value;
        return (
          <div className="flex items-center h-full">
             <button 
              onClick={async () => {
                const { error } = await supabase.from('members').update({ is_active: !isActive }).eq('id', params.data.id);
                if (!error) params.api.applyTransaction({ update: [{ ...params.data, is_active: !isActive }] });
              }}
              className={cn(
                "flex items-center px-6 py-2 rounded-xl border transition-all font-black text-[10px] uppercase tracking-widest",
                isActive ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-rose-500/10 border-rose-500/20 text-rose-400"
              )}
             >
               {isActive ? t('Active') : t('Non-active')}
             </button>
          </div>
        )
      }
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
                setEditingMember(params.data);
                setIsModalOpen(true);
              }}
              className="bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/10"
             >
                {t('Edit')}
             </button>
          </div>
       )
    }
  ], [t])

  const onCellValueChanged = async (params: any) => {
    const { data } = params;
    await supabase.from('members').update({
        name_hindi: data.name_hindi,
        joining_date: (!data.joining_date || data.joining_date === '----') ? null : data.joining_date
    }).eq('id', data.id);
  }

  const handleSaveMember = async (data: any) => {
    const joiningDate = data.joining_date === '' ? null : data.joining_date;

    if (editingMember) {
      const { error } = await supabase.from('members').update({
        name_hindi: data.name_hindi,
        name_english: transliterate(data.name_hindi, 'en'),
        joining_date: joiningDate
      }).eq('id', editingMember.id);
      
      if (!error) {
        setRowData(prev => prev.map(m => m.id === editingMember.id ? { ...m, ...data, joining_date: joiningDate } : m));
      }
    } else {
      const nextId = rowData.length > 0 ? Math.max(...rowData.map(r => r.member_number || 0)) + 1 : 1;
      const newMember = {
        member_number: nextId,
        name_hindi: data.name_hindi,
        name_english: transliterate(data.name_hindi, 'en'),
        joining_date: joiningDate || new Date().toISOString().split('T')[0],
        is_active: true
      }
      const { data: inserted, error } = await supabase.from('members').insert([newMember]).select().single();
      if (!error && inserted) setRowData([...rowData, inserted])
    }
    setEditingMember(null);
  }

  const fields = [
    { name: 'name_hindi', label: t('Member Name (Hindi)'), type: 'text' as const, icon: User },
    { name: 'joining_date', label: t('Joining Date'), type: 'date' as const, icon: Calendar },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-12 pb-20">
      <DataEntryModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingMember(null);
        }} 
        onSave={handleSaveMember} 
        title={editingMember ? t('Edit Identity') : t('Issue New Membership Identity')} 
        fields={fields}
        initialData={editingMember || {}}
      />

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-3 text-primary">
             <Fingerprint size={16} className="fill-current" />
             <span className="text-[12px] font-black uppercase tracking-[0.5em]">{t('Member Registry')}</span>
          </div>
          <h2 className="text-6xl font-bold tracking-tighter text-white">
            {i18n.language === 'hi' ? <>सदस्यता <br /> प्रमाणीकरण।</> : <>Membership <br /> Registry.</>}
          </h2>
        </div>
        <div className="flex gap-4">
           <PremiumButton onClick={() => setIsModalOpen(true)} className="px-10 h-16 rounded-2xl shadow-primary/20">
              <UserPlus size={22} className="mr-4" />
              {t('New Identity')}
           </PremiumButton>
        </div>
      </div>

      <SpotlightCard className="p-0 border-none bg-slate-900/40 shadow-[0_0_100px_rgba(0,0,0,0.4)] overflow-hidden">
        <div className="p-10 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
           <div className="flex items-center space-x-8">
              <div className="flex flex-col">
                 <span className="text-[12px] font-black text-slate-500 uppercase tracking-widest mb-1">{t('Total Members')}</span>
                 <span className="text-4xl font-bold text-white tabular-nums tracking-tighter">{rowData.length}</span>
              </div>
              <div className="h-12 w-[1px] bg-white/10" />
              <div className="bg-emerald-500/10 px-6 py-3 rounded-2xl border border-emerald-500/20">
                 <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center">
                    <Zap size={12} className="mr-2 fill-current" />
                    {t('Database Synced')}
                 </span>
              </div>
           </div>
           <div className="flex items-center space-x-4">
              <button onClick={handleExport} className="px-10 py-4 bg-primary/10 hover:bg-primary/20 border border-primary/20 rounded-2xl text-sm font-bold text-primary transition-all uppercase tracking-widest flex items-center shadow-[0_0_20px_rgba(0,229,255,0.1)]">
                <Download size={18} className="mr-2" />
                {t('Export Master List')}
              </button>
           </div>
        </div>

        <div className="ag-theme-quartz ag-theme-quartz-dark w-full h-[700px] rounded-2xl">
          <AgGridReact
            rowData={rowData}
            columnDefs={columnDefs as any}
            onCellValueChanged={onCellValueChanged}
            quickFilterText={searchTerm}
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
            rowHeight={70}
            pagination={true}
            paginationPageSize={100}
            overlayNoRowsTemplate={isLoading ? `<div class="flex flex-col items-center justify-center space-y-6 opacity-50"><span class="animate-spin"><Zap size={40}/></span><p class="font-bold tracking-[0.3em] uppercase text-sm">${t('Loading...')}</p></div>` : `<div class="flex flex-col items-center justify-center space-y-6 opacity-30"><ShieldAlert size={80} /><p class="font-black tracking-[0.3em] uppercase text-sm">${t('No Members Found')}</p></div>`}
          />
        </div>
      </SpotlightCard>
    </motion.div>
  )
}

export default Members
