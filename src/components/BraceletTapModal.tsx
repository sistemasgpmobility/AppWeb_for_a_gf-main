import React, { useState } from 'react';
import { soundEngine } from '../utils/audio';
import { UserName } from '../types';

interface BraceletTapModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserName;
  onSendLoveTouch: () => void;
  /** Contador compartido de toques de amor (el mismo que se ve en la Foto del Día). */
  loveCount: number;
}

export const BraceletTapModal: React.FC<BraceletTapModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSendLoveTouch,
  loveCount,
}) => {
  const [vibrating, setVibrating] = useState(false);
  const partner = currentUser === 'Mateo' ? 'Sofía' : 'Mateo';

  if (!isOpen) return null;

  const handleSendVibration = () => {
    setVibrating(true);
    void soundEngine.unlock();
    soundEngine.playHeartbeat();
    soundEngine.playLoveChime();
    soundEngine.haptic([100, 50, 100]);
    onSendLoveTouch();

    setTimeout(() => {
      setVibrating(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#1b1b1d] border-t sm:border border-[#2a2a2c] rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden text-center max-h-[92vh] overflow-y-auto pb-safe">
        {/* Mobile Drag Handle */}
        <div className="w-10 h-1 bg-[#353437] rounded-full mx-auto mb-3 sm:hidden"></div>

        {/* Ambient glow */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#fb7185]/20 rounded-full blur-[80px] pointer-events-none"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#debfc1] flex items-center justify-center transition-colors cursor-pointer min-h-[44px] min-w-[44px]"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>

        {/* Bracelet NFC Graphics */}
        <div className="my-4 relative flex items-center justify-center h-36">
          {/* Waves */}
          <div className={`absolute w-32 h-32 rounded-full border border-[#fb7185]/30 transition-all duration-700 ${vibrating ? 'scale-125 opacity-100 animate-ping' : 'opacity-40'}`}></div>
          <div className={`absolute w-24 h-24 rounded-full border border-[#fb7185]/40 transition-all duration-700 ${vibrating ? 'scale-110 opacity-80' : 'opacity-60'}`}></div>

          {/* Connected Bracelets Illustration */}
          <div className="flex items-center gap-2 z-10">
            {/* Mateo's Bracelet */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#201f21] border-2 border-[#ffb2b9] flex items-center justify-center shadow-lg relative group">
                <span className="material-symbols-filled text-[#ffb2b9] text-[24px]">favorite</span>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#1b1b1d]"></span>
              </div>
              <span className="text-[11px] text-[#debfc1] mt-1 font-medium">{currentUser}</span>
            </div>

            {/* Wireless Pulse Stream */}
            <div className="flex items-center gap-1 px-1">
              <span className={`material-symbols-outlined text-[#ffb2b9] text-[20px] ${vibrating ? 'animate-bounce' : 'animate-pulse'}`}>
                sensors
              </span>
            </div>

            {/* Partner's Bracelet */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#201f21] border-2 border-[#ffb4a1] flex items-center justify-center shadow-lg relative">
                <span className="material-symbols-filled text-[#ffb4a1] text-[24px]">favorite</span>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#1b1b1d]"></span>
              </div>
              <span className="text-[11px] text-[#debfc1] mt-1 font-medium">{partner}</span>
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#201f21] text-[#ffb2b9] text-[12px] font-semibold mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          Enlace NFC Verificado ✓
        </div>

        <h3 className="text-[20px] font-semibold text-[#e5e1e4] tracking-tight">
          Toque Háptico de Pareja
        </h3>
        <p className="text-[13px] text-[#debfc1] mt-1 max-w-xs mx-auto">
          Al pulsar, la pulsera de {partner} vibrará suavemente con el patrón de un latido del corazón para recordarle que estás pensando en {partner === 'Sofía' ? 'ella' : 'él'}.
        </p>

        {/* Estado web: sin batería ni telemetría, las pulseras son etiquetas NFC pasivas */}
        <div className="my-4 bg-[#131315]/80 p-3 rounded-xl border border-[#2a2a2c]/60 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#201f21] text-[11px] font-medium text-[#e5e1e4]">
              <span className="material-symbols-outlined text-[14px] text-emerald-400">sync</span>
              Sincronizado en tiempo real
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#201f21] text-[11px] font-medium text-[#e5e1e4]">
              <span className="material-symbols-filled text-[14px] text-[#ffb2b9]">favorite</span>
              Pulsera activa de {currentUser}
            </span>
          </div>
          <div className="text-center border-t border-[#2a2a2c] pt-2">
            <span className="text-[10px] uppercase text-[#debfc1]/70 block font-semibold">Toques de amor</span>
            <span className="text-[15px] font-semibold text-[#ffb2b9]">{loveCount}</span>
          </div>
        </div>

        {/* Send Heartbeat Action */}
        <button
          onClick={handleSendVibration}
          className="w-full py-3 px-4 rounded-full bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] font-semibold text-[14px] transition-all shadow-lg shadow-[#fb7185]/20 flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
        >
          <span className={`material-symbols-filled text-[20px] ${vibrating ? 'scale-125' : ''}`}>
            favorite
          </span>
          <span>{vibrating ? '¡Latido transmitido con amor!' : `Enviar toque de amor a ${partner}`}</span>
        </button>
      </div>
    </div>
  );
};
