import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Settings as SettingsIcon, 
  Clock, 
  Save, 
  CheckCircle2, 
  AlertCircle,
  Calendar,
  ToggleLeft as Toggle,
  Lock,
  Building2,
  Phone,
  Mail,
  FileText,
  MapPin
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useClinic } from '../contexts/ClinicContext';
import { clinicService } from '../services/api';

const daysOfWeek = [
  { id: 'monday', label: 'Segunda-feira' },
  { id: 'tuesday', label: 'Terça-feira' },
  { id: 'wednesday', label: 'Quarta-feira' },
  { id: 'thursday', label: 'Quinta-feira' },
  { id: 'friday', label: 'Sexta-feira' },
  { id: 'saturday', label: 'Sábado' },
  { id: 'sunday', label: 'Domingo' },
];

const slotOptions = [15, 30, 45, 60];

export default function Settings() {
  const { currentClinic } = useClinic();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  // Clinic Info State
  const [clinicData, setClinicData] = useState({
    name: '',
    email: '',
    phone: '',
    cnpj: '',
    address: '',
  });

  const [businessHours, setBusinessHours] = useState<any>({
    monday: { start: '08:00', end: '18:00', active: true },
    tuesday: { start: '08:00', end: '18:00', active: true },
    wednesday: { start: '08:00', end: '18:00', active: true },
    thursday: { start: '08:00', end: '18:00', active: true },
    friday: { start: '08:00', end: '18:00', active: true },
    saturday: { start: '09:00', end: '13:00', active: false },
    sunday: { start: '09:00', end: '13:00', active: false },
  });
  
  const [appointmentSlot, setAppointmentSlot] = useState(30);

  const fetchSettings = useCallback(async () => {
    if (!currentClinic) {
       setLoading(false);
       return;
    }
    setLoading(true);
    try {
      const data = await clinicService.getSettings(currentClinic.id);
      if (data.settings) {
        if (data.settings.businessHours) setBusinessHours(data.settings.businessHours);
        if (data.settings.appointmentSlot) setAppointmentSlot(data.settings.appointmentSlot);
      }
      if (data.clinic) {
        setClinicData({
          name: data.clinic.name || '',
          email: data.clinic.email || '',
          phone: data.clinic.phone || '',
          cnpj: data.clinic.cnpj || '',
          address: data.clinic.address || '',
        });
      } else {
         console.warn('Clinic data not found in settings response');
      }
    } catch (error) {
      console.error('Erro ao buscar configurações:', error);
    } finally {
      setLoading(false);
    }
  }, [currentClinic]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings, currentClinic]);

  const handleToggleDay = (dayId: string) => {
    setBusinessHours((prev: any) => ({
      ...prev,
      [dayId]: { ...prev[dayId], active: !prev[dayId].active }
    }));
  };

  const handleTimeChange = (dayId: string, type: 'start' | 'end', value: string) => {
    setBusinessHours((prev: any) => ({
      ...prev,
      [dayId]: { ...prev[dayId], [type]: value }
    }));
  };

  const handleSave = async () => {
    if (!currentClinic) return;
    setSaving(true);
    try {
      // Atualizar configurações (horários e slot)
      await clinicService.updateSettings(currentClinic.id, {
        businessHours,
        appointmentSlot
      });
      // Atualizar dados da clínica
      await clinicService.update(currentClinic.id, clinicData);
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!currentClinic) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <h2 className="text-xl font-bold text-slate-900 mb-2">Nenhuma Clínica Selecionada</h2>
        <p className="text-slate-500">Selecione ou crie uma clínica para acessar as configurações.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Configurações</h1>
          <p className="text-slate-900 font-bold">Personalize os dados e o funcionamento da sua clínica.</p>
        </div>
        
        <button 
          onClick={handleSave}
          disabled={saving}
          className={cn(
            "flex items-center gap-2 px-8 py-3 rounded-2xl font-bold text-sm shadow-lg transition-all active:scale-95 cursor-pointer",
            success ? "bg-emerald-500 text-white shadow-emerald-500/20" : "bg-slate-900 text-white shadow-slate-900/10 hover:bg-brand-600"
          )}
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : success ? (
            <>
              <CheckCircle2 size={18} />
              Salvo
            </>
          ) : (
            <>
              <Save size={18} />
              Salvar Alterações
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Clinic Data */}
        <div className="lg:col-span-2 space-y-8">
          {/* Clinic Details */}
          <section className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-50 text-brand-500 rounded-xl flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900">Dados da Clínica</h2>
                <p className="text-xs text-slate-900 font-black uppercase tracking-tight">Informações principais e contato</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nome da Clínica</label>
                <div className="relative group">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                  <input 
                    type="text" 
                    value={clinicData.name}
                    onChange={(e) => setClinicData({...clinicData, name: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-brand-500/5 transition-all" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">E-mail de Contato</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                  <input 
                    type="email" 
                    value={clinicData.email}
                    onChange={(e) => setClinicData({...clinicData, email: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-brand-500/5 transition-all" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Telefone / WhatsApp</label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                  <input 
                    type="tel" 
                    value={clinicData.phone}
                    onChange={(e) => setClinicData({...clinicData, phone: e.target.value})}
                    placeholder="(00) 00000-0000"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-brand-500/5 transition-all" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">CNPJ / Documento</label>
                <div className="relative group">
                  <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                  <input 
                    type="text" 
                    value={clinicData.cnpj}
                    onChange={(e) => setClinicData({...clinicData, cnpj: e.target.value})}
                    placeholder="00.000.000/0000-00"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-brand-500/5 transition-all" 
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Endereço Completo</label>
                <div className="relative group">
                  <MapPin className="absolute left-4 top-4 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={18} />
                  <textarea 
                    value={clinicData.address}
                    onChange={(e) => setClinicData({...clinicData, address: e.target.value})}
                    placeholder="Av. Paulista, 1000 - Bela Vista, São Paulo - SP"
                    rows={2}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-brand-500/5 transition-all resize-none" 
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Business Hours */}
          <section className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center">
                  <Calendar size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">Horários de Funcionamento</h2>
                  <p className="text-xs text-slate-900 font-black uppercase tracking-tight">Configuração por dia da semana</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {daysOfWeek.map((day) => (
                <div 
                  key={day.id}
                  className={cn(
                    "flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-3xl border transition-all gap-4",
                    businessHours[day.id].active 
                      ? "bg-slate-50/50 border-slate-100" 
                      : "bg-white border-dashed border-slate-200 opacity-60"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => handleToggleDay(day.id)}
                      className={cn(
                        "w-12 h-6 rounded-full relative transition-all duration-300",
                        businessHours[day.id].active ? "bg-slate-900" : "bg-slate-300"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                        businessHours[day.id].active ? "right-1" : "left-1"
                      )} />
                    </button>
                    <span className="font-bold text-slate-900 min-w-[120px]">{day.label}</span>
                  </div>

                  {businessHours[day.id].active ? (
                    <div className="flex items-center gap-3">
                       <input 
                         type="time" 
                         value={businessHours[day.id].start}
                         onChange={(e) => handleTimeChange(day.id, 'start', e.target.value)}
                         className="bg-white border border-slate-200 rounded-xl px-4 py-2 font-bold text-sm text-slate-600 focus:ring-4 focus:ring-brand-500/5 outline-none cursor-pointer"
                       />
                       <span className="text-slate-300 font-black">às</span>
                       <input 
                         type="time" 
                         value={businessHours[day.id].end}
                         onChange={(e) => handleTimeChange(day.id, 'end', e.target.value)}
                         className="bg-white border border-slate-200 rounded-xl px-4 py-2 font-bold text-sm text-slate-600 focus:ring-4 focus:ring-brand-500/5 outline-none cursor-pointer"
                       />
                    </div>
                  ) : (
                    <span className="text-xs font-black text-slate-900 uppercase tracking-widest sm:mr-4">Clínica Fechada</span>
                  )}
                </div>
              ))}
            </div>

            <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100 flex gap-4">
               <AlertCircle className="text-amber-500 flex-shrink-0" size={24} />
               <div>
                  <p className="text-amber-700 font-black text-sm mb-1 uppercase tracking-tight">Aviso Importante</p>
                  <p className="text-amber-600/80 text-xs font-medium leading-relaxed">
                     Alterar os horários de fechamento não cancela agendamentos já existentes. A agenda se expandirá automaticamente para mostrar compromissos fora do horário padrão.
                  </p>
               </div>
            </div>
          </section>
        </div>

        {/* Right Column: General & Slot & Security */}
        <div className="space-y-8">
          <section className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-50 text-brand-500 rounded-xl flex items-center justify-center">
                <Clock size={20} />
              </div>
              <h2 className="text-lg font-black text-slate-900">Agenda</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest block mb-2">Intervalo entre agendamentos</label>
                <div className="grid grid-cols-2 gap-2">
                  {slotOptions.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setAppointmentSlot(slot)}
                      className={cn(
                        "py-3 rounded-xl font-bold text-sm border-2 transition-all",
                        appointmentSlot === slot 
                          ? "bg-slate-900 border-slate-900 text-white" 
                          : "bg-white border-slate-200 text-slate-900 hover:border-slate-400"
                      )}
                    >
                      {slot} min
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate-900 font-bold leading-relaxed">
                Define a precisão do grid no desktop e a duração padrão dos novos serviços.
              </p>
            </div>
          </section>

          <section className="bg-slate-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden shadow-xl shadow-slate-900/10">
             <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                   <div className="w-10 h-10 bg-white/10 text-white rounded-xl flex items-center justify-center backdrop-blur-md">
                      <Lock size={20} />
                   </div>
                   <h2 className="text-lg font-black tracking-tight">Equipe e Acessos</h2>
                </div>
                <p className="text-slate-400 text-sm font-medium mb-6">Configurações de permissões e convites para membros da clínica.</p>
                <button 
                  onClick={() => navigate('/team')}
                  className="w-full bg-white text-slate-900 hover:bg-brand-50 font-black py-3 rounded-xl transition-all shadow-lg active:scale-95 cursor-pointer"
                >
                   Gerenciar Membros
                </button>
             </div>
             <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-brand-500/30 blur-[60px] rounded-full" />
             <div className="absolute -left-10 top-0 w-40 h-40 bg-indigo-500/20 blur-[60px] rounded-full" />
          </section>
        </div>

      </div>
    </div>
  );
}
