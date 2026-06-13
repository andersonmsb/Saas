import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  format, 
  addDays, 
  isSameDay, 
  setHours,
  setMinutes,
  startOfDay,
  endOfDay,
  getHours,
  getMinutes,
  differenceInMinutes
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Filter,
  Clock,
  CheckCircle2,
  Calendar as CalendarIcon,
  AlertTriangle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useClinic } from '../contexts/ClinicContext';
import { 
  appointmentService, 
  membershipService, 
  patientService, 
  servicesService,
  clinicService
} from '../services/api';

const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export default function Schedule() {
  const { currentClinic } = useClinic();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [appointments, setAppointments] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  // Form states
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedProfId, setSelectedProfId] = useState('');
  const [selectedPackageId, setSelectedPackageId] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [patientPackages, setPatientPackages] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const fetchData = useCallback(async () => {
    if (!currentClinic) return;
    
    setLoading(true);
    try {
      const start = startOfDay(selectedDate).toISOString();
      const end = endOfDay(selectedDate).toISOString();

      const [appsData, profsData, patientsData, servicesData, settingsData] = await Promise.all([
        appointmentService.list(currentClinic.id, start, end),
        membershipService.list(currentClinic.id),
        patientService.list(currentClinic.id),
        servicesService.list(currentClinic.id),
        clinicService.getSettings(currentClinic.id)
      ]);

      setAppointments(appsData.map((app: any) => ({
        ...app,
        start: new Date(app.startTime),
        end: new Date(app.endTime),
        patientName: app.patient.name,
        serviceName: app.service.name
      })));

      const colors = ['bg-brand-500', 'bg-indigo-500', 'bg-emerald-500', 'bg-rose-500', 'bg-amber-500'];
      setProfessionals(profsData.map((p: any, i: number) => ({
        ...p,
        color: colors[i % colors.length]
      })));
      
      setPatients(patientsData);
      setServices(servicesData);
      setSettings(settingsData);
    } catch (error) {
      console.error('Erro ao buscar dados da agenda:', error);
    } finally {
      setLoading(false);
    }
  }, [currentClinic, selectedDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const dynamicHours = useMemo(() => {
    if (!settings) return Array.from({ length: 13 }, (_, i) => i + 8);

    const dayName = dayKeys[selectedDate.getDay()];
    const dayConfig = settings.businessHours?.[dayName] || { start: '08:00', end: '18:00', active: true };
    
    let startHour = parseInt(dayConfig.start.split(':')[0]);
    let endHour = parseInt(dayConfig.end.split(':')[0]);

    appointments.forEach(app => {
      const appStartHour = getHours(app.start);
      const appEndHour = getHours(app.end);
      if (appStartHour < startHour) startHour = appStartHour;
      if (appEndHour >= endHour) endHour = appEndHour + 1;
    });

    return Array.from({ length: endHour - startHour + 1 }, (_, i) => i + startHour);
  }, [settings, selectedDate, appointments]);

  const gridStartHour = dynamicHours[0] || 8;

  const handlePrevDay = () => setSelectedDate(addDays(selectedDate, -1));
  const handleNextDay = () => setSelectedDate(addDays(selectedDate, 1));
  const handleToday = () => setSelectedDate(new Date());

  const handleOpenModal = (app?: any, hour?: number, profId?: string) => {
    if (app) {
      setSelectedAppointment(app);
      setSelectedPatientId(app.patientId);
      setSelectedServiceId(app.serviceId);
      setSelectedProfId(app.professionalId);
      setStartTime(format(new Date(app.startTime), 'HH:mm'));
    } else {
      setSelectedAppointment(null);
      setSelectedPatientId('');
      setSelectedServiceId('');
      setSelectedProfId(profId || (professionals[0]?.id || ''));
      if (hour !== undefined) setStartTime(`${hour.toString().padStart(2, '0')}:00`);
      setSelectedPackageId('');
      setPatientPackages([]);
    }
    setIsModalOpen(true);
  };

  useEffect(() => {
    async function loadPatientPackages() {
      if (selectedPatientId) {
        try {
          const patient = await patientService.getById(selectedPatientId);
          setPatientPackages(patient.patientPackages || []);
        } catch (error) {
          console.error('Erro ao buscar pacotes do paciente:', error);
          setPatientPackages([]);
        }
      } else {
        setPatientPackages([]);
      }
    }
    loadPatientPackages();
  }, [selectedPatientId]);

  const handleCreateOrUpdate = async () => {
    if (!currentClinic || !selectedPatientId || !selectedServiceId || !selectedProfId || isSaving) {
       return;
    }

    setIsSaving(true);
    const [h, m] = startTime.split(':').map(Number);
    const start = setMinutes(setHours(selectedDate, h), m);
    const service = services.find(s => s.id === selectedServiceId);
    const duration = service?.durationMinutes || settings?.appointmentSlot || 60;
    const end = new Date(start.getTime() + duration * 60000);

    const payload = {
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      patientId: selectedPatientId,
      serviceId: selectedServiceId,
      professionalId: selectedProfId,
      clinicId: currentClinic.id,
      patientPackageId: selectedPackageId || undefined,
    };

    try {
      await appointmentService.create(payload);
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Erro ao salvar agendamento:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCompleteAppointment = async (appId: string) => {
    try {
      await appointmentService.complete(appId);
      fetchData();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Erro ao finalizar agendamento:', error);
    }
  };

  const isOutOfRange = (date: Date) => {
    if (!settings) return false;
    const dayName = dayKeys[date.getDay()];
    const dayConfig = settings.businessHours?.[dayName];
    if (!dayConfig || !dayConfig.active) return true;

    const timeStr = format(date, 'HH:mm');
    return timeStr < dayConfig.start || timeStr >= dayConfig.end;
  };

  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col relative text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Agenda</h1>
          <p className="text-slate-900 font-bold">
            {format(selectedDate, "EEEE, dd 'de' MMMM", { locale: ptBR })}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
           <button onClick={handlePrevDay} className="p-2 hover:bg-slate-50 rounded-xl text-slate-600 transition-all"><ChevronLeft size={20} /></button>
           <button onClick={handleToday} className="px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-all">Hoje</button>
           <button onClick={handleNextDay} className="p-2 hover:bg-slate-50 rounded-xl text-slate-600 transition-all"><ChevronRight size={20} /></button>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-900 text-slate-900 font-black text-sm shadow-sm hover:bg-slate-50 transition-all">
            <Filter size={18} /> Filtros
          </button>
          <button onClick={() => handleOpenModal()} className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-2xl font-bold text-sm shadow-lg shadow-slate-900/10 hover:bg-brand-600 transition-all active:scale-95">
            <Plus size={18} /> Novo Agendamento
          </button>
        </div>
      </div>

      {/* Grid Desktop */}
      <div className="hidden lg:flex flex-1 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex-col">
        <div className="flex border-b border-slate-100">
          <div className="w-20 border-r border-slate-100" /> 
          {professionals.map(prof => (
            <div key={prof.id} className="flex-1 py-4 px-6 text-center border-r border-slate-100 last:border-r-0">
               <div className="flex items-center justify-center gap-3">
                 <div className={cn("w-3 h-3 rounded-full", prof.color)} />
                 <span className="font-bold text-slate-900">{prof.name}</span>
               </div>
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto relative custom-scrollbar">
          <div className="flex min-h-full">
            <div className="w-20 border-r border-slate-100 select-none">
              {dynamicHours.map(hour => (
                <div key={hour} className="h-24 border-b border-slate-100 flex flex-col items-center pt-2 text-slate-900">
                   <span className="text-xs font-black">{hour.toString().padStart(2, '0')}:00</span>
                </div>
              ))}
            </div>

            {professionals.map(prof => (
              <div key={prof.id} className="flex-1 relative border-r border-slate-100 last:border-r-0 group">
                {dynamicHours.map(hour => (
                  <button 
                    key={hour} 
                    className="w-full h-24 border-b border-slate-50/50 hover:bg-slate-50/50 transition-colors focus:outline-none"
                    onClick={() => handleOpenModal(null, hour, prof.id)}
                  />
                ))}

                <AnimatePresence>
                  {(() => {
                    const profApps = appointments.filter(app => app.professionalId === prof.id);
                    if (profApps.length === 0) return null;

                    // Sort by start time
                    const sorted = [...profApps].sort((a, b) => a.start.getTime() - b.start.getTime());

                    const groups: any[][] = [];
                    let currentGroup: any[] = [];
                    let groupEnd = 0;

                    sorted.forEach(app => {
                      if (app.start.getTime() >= groupEnd) {
                        if (currentGroup.length > 0) groups.push(currentGroup);
                        currentGroup = [app];
                        groupEnd = app.end.getTime();
                      } else {
                        currentGroup.push(app);
                        groupEnd = Math.max(groupEnd, app.end.getTime());
                      }
                    });
                    if (currentGroup.length > 0) groups.push(currentGroup);

                    const layoutedApps = groups.flatMap(group => {
                      const columns: any[][] = [];
                      group.forEach(app => {
                        let placed = false;
                        for (let i = 0; i < columns.length; i++) {
                          if (app.start.getTime() >= columns[i][columns[i].length - 1].end.getTime()) {
                            columns[i].push(app);
                            placed = true;
                            break;
                          }
                        }
                        if (!placed) columns.push([app]);
                      });

                      const totalCols = columns.length;
                      return columns.flatMap((col, colIndex) => 
                        col.map(app => ({
                          ...app,
                          layout: {
                            width: totalCols > 1 ? `calc(${100 / totalCols}% - 4px)` : "calc(100% - 16px)",
                            left: totalCols > 1 ? `calc(${(colIndex * 100) / totalCols}% + 2px)` : "8px"
                          }
                        }))
                      );
                    });

                    return layoutedApps.map(app => {
                      const topPosition = (getHours(app.start) - gridStartHour) * 96 + (getMinutes(app.start) / 60) * 96;
                      const height = Math.max((differenceInMinutes(app.end, app.start) / 60) * 96, 40);
                      const isExtra = isOutOfRange(app.start);

                      return (
                        <motion.div
                          key={app.id}
                          layoutId={app.id}
                          onClick={() => handleOpenModal(app)}
                          className={cn(
                            "absolute rounded-2xl p-3 border-l-4 shadow-sm cursor-pointer transition-all hover:shadow-md z-10",
                            app.status === 'COMPLETED' ? "bg-emerald-50 border-emerald-500" : "bg-white border-brand-500",
                            isExtra && "border-dashed border-amber-500 ring-2 ring-amber-500/10"
                          )}
                          style={{ 
                            top: `${topPosition}px`, 
                            height: `${height}px`,
                            left: app.layout.left,
                            width: app.layout.width
                          }}
                        >
                          <div className="flex justify-between items-start gap-2 h-full overflow-hidden">
                            <div className="min-w-0">
                               <p className="text-[13px] font-black truncate text-slate-900">{app.patientName}</p>
                               <p className="text-[11px] font-black text-slate-900/60 truncate">{app.serviceName}</p>
                               <div className="flex items-center gap-1 mt-1">
                                 {isExtra && <AlertTriangle size={10} className="text-amber-500" />}
                                 <span className={cn("text-[10px] font-black", isExtra ? "text-amber-600" : "text-slate-900/40")}>
                                   {format(app.start, 'HH:mm')} - {format(app.end, 'HH:mm')}
                                 </span>
                               </div>
                            </div>
                            {app.status === 'COMPLETED' && <CheckCircle2 size={16} className="text-emerald-500" />}
                          </div>
                        </motion.div>
                      );
                    });
                  })()}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col">
               <div className="p-8 pb-4">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedAppointment ? 'Editar Agendamento' : 'Novo Agendamento'}</h2>
                  {isOutOfRange(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), parseInt(startTime.split(':')[0]), parseInt(startTime.split(':')[1]))) && (
                    <div className="mt-2 flex items-center gap-2 bg-amber-50 text-amber-700 p-2 rounded-xl text-xs font-bold border border-amber-100">
                      <AlertTriangle size={14} /> Horário fora do expediente configurado.
                    </div>
                  )}
               </div>
               <div className="p-8 space-y-5">
                  <select value={selectedPatientId} onChange={(e) => setSelectedPatientId(e.target.value)} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none cursor-pointer">
                    <option value="">Paciente...</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <select value={selectedServiceId} onChange={(e) => setSelectedServiceId(e.target.value)} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none cursor-pointer">
                    <option value="">Serviço...</option>
                    {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>

                  {patientPackages.length > 0 && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Usar Pacote Ativo?</label>
                      <select 
                        value={selectedPackageId} 
                        onChange={(e) => setSelectedPackageId(e.target.value)} 
                        className="w-full bg-indigo-50/50 border border-indigo-100 text-indigo-900 rounded-2xl p-4 font-bold outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
                      >
                        <option value="">Não usar pacote (Cobrança avulsa)</option>
                        {patientPackages
                          .filter(pp => pp.remainingSessions > 0)
                          .map(pp => (
                            <option key={pp.id} value={pp.id}>
                              {pp.package?.name} ({pp.remainingSessions} sessões restantes)
                            </option>
                          ))
                        }
                      </select>
                    </div>
                  )}

                  <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none cursor-pointer" />
               </div>
               <div className="p-8 bg-slate-50 flex gap-4">
                  {selectedAppointment && selectedAppointment.status !== 'COMPLETED' && (
                    <button onClick={() => handleCompleteAppointment(selectedAppointment.id)} className="flex-1 bg-emerald-500 text-white font-bold py-4 rounded-2xl hover:bg-emerald-600 transition-all">Finalizar</button>
                  )}
                  <button 
                    disabled={isSaving}
                    onClick={handleCreateOrUpdate} 
                    className={cn(
                      "flex-1 bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all cursor-pointer",
                      isSaving && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {isSaving ? 'Salvando...' : 'Salvar'}
                  </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
