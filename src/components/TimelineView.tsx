import React, { useState } from 'react';
import { Milestone } from '../types';
import { soundEngine } from '../utils/audio';

interface TimelineViewProps {
  milestones: Milestone[];
  onAddMilestone: (milestone: Milestone) => void;
  currentUser: 'Mateo' | 'Sofía';
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  milestones,
  onAddMilestone,
  currentUser,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate.trim()) return;

    soundEngine.playLoveChime();
    const created: Milestone = {
      id: `ms-${Date.now()}`,
      title: newTitle.trim(),
      date: newDate.trim(),
      location: newLocation.trim() || 'Nuestra ciudad',
      description: newDesc.trim() || 'Un momento inolvidable juntos.',
      imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80',
      icon: 'favorite'
    };

    onAddMilestone(created);
    setNewTitle('');
    setNewDate('');
    setNewLocation('');
    setNewDesc('');
    setShowAddModal(false);
  };

  return (
    <div className="w-full max-w-[1140px] mx-auto pt-4 pb-12">
      {/* Header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-[#1b1b1d]/70 backdrop-blur-2xl p-4 sm:p-5 md:p-6 rounded-2xl shadow-xl mb-6 sm:mb-8 border border-[#2a2a2c]/60">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#2a2a2c] text-[#ffb2b9] text-[10px] sm:text-[11px] font-semibold mb-1.5 sm:mb-2">
            <span className="material-symbols-outlined text-[14px]">timeline</span>
            <span>Nuestra Historia de Amor • Desde 2023</span>
          </div>
          <h1 className="text-[22px] sm:text-[26px] md:text-[28px] font-semibold text-[#e5e1e4]">
            Línea de Tiempo de Sofía y Mateo
          </h1>
          <p className="text-[12px] sm:text-[13px] text-[#debfc1] mt-0.5">
            Cada paso, viaje y recuerdo guardado en el ecosistema Between Us.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 pt-1 sm:pt-0">
          <div className="flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 sm:py-2 bg-[#201f21] border border-[#353437] rounded-full text-center min-h-[44px] flex flex-col justify-center">
            <span className="text-[9px] sm:text-[10px] text-[#debfc1] uppercase font-medium">Días Juntos</span>
            <span className="text-[14px] sm:text-[16px] font-bold text-[#ffb2b9]">482 días</span>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex-1 sm:flex-initial px-4 py-2 min-h-[44px] bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-[#fb7185]/20 active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Añadir Hito</span>
          </button>
        </div>
      </div>

      {/* Timeline track */}
      <div className="relative pl-6 md:pl-10 border-l-2 border-[#353437] space-y-10 ml-4 md:ml-8">
        {milestones.map((ms, idx) => (
          <div key={ms.id} className="relative group">
            {/* Timeline node icon */}
            <div className="absolute -left-[37px] md:-left-[53px] top-1.5 w-10 h-10 rounded-full bg-[#201f21] border-2 border-[#ffb2b9] flex items-center justify-center text-[#ffb2b9] shadow-lg group-hover:scale-110 transition-transform">
              <span className="material-symbols-filled text-[18px]">{ms.icon}</span>
            </div>

            {/* Milestone Card */}
            <div className="bg-[#1b1b1d]/90 backdrop-blur-xl border border-[#2a2a2c] rounded-2xl p-5 md:p-6 shadow-xl transition-all duration-300 hover:border-[#ffb2b9]/40 group-hover:translate-x-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-[#201f21] text-[#ffb2b9] text-[11px] font-semibold self-start border border-[#353437]">
                  {ms.date}
                </span>
                <span className="text-[12px] text-[#debfc1] flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-[#ffb4a1]">location_on</span>
                  {ms.location}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-8">
                  <h3 className="text-[18px] font-semibold text-[#e5e1e4] mb-2 leading-snug">
                    {ms.title}
                  </h3>
                  <p className="text-[14px] text-[#debfc1] leading-relaxed">
                    {ms.description}
                  </p>
                </div>

                {ms.imageUrl && (
                  <div className="md:col-span-4 aspect-[16/10] rounded-xl overflow-hidden bg-[#201f21] border border-[#353437] shadow-md">
                    <img
                      src={ms.imageUrl}
                      alt={ms.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Milestone Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#1b1b1d] border-t sm:border border-[#2a2a2c] rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto pb-safe">
            {/* Mobile Drag Handle */}
            <div className="w-10 h-1 bg-[#353437] rounded-full mx-auto mb-3 sm:hidden"></div>

            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#debfc1] flex items-center justify-center cursor-pointer min-h-[44px] min-w-[44px]"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>

            <h3 className="text-[18px] font-semibold text-[#e5e1e4] mb-3">
              Añadir Hito a Nuestra Historia
            </h3>

            <form onSubmit={handleCreateMilestone} className="flex flex-col gap-3">
              <div>
                <label className="text-[12px] text-[#debfc1] block mb-1">Título del hito</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej: Nos mudamos juntos"
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[12px] text-[#debfc1] block mb-1">Fecha</label>
                  <input
                    type="text"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    placeholder="Ej: 15 Octubre 2024"
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                  />
                </div>
                <div>
                  <label className="text-[12px] text-[#debfc1] block mb-1">Lugar</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Ej: Nuestro nuevo piso"
                    className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[12px] text-[#debfc1] block mb-1">Recuerdo o descripción</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe cómo fue ese día..."
                  className="w-full px-3 py-2 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] text-[13px] outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2a2a2c]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-1.5 text-[12px] rounded-full bg-[#201f21] text-[#e5e1e4]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-[12px] rounded-full bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] font-semibold"
                >
                  Guardar Hito
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
