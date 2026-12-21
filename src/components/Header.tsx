import React from 'react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onBraceletTap: () => void;
  currentUser: 'Mateo' | 'Sofía';
  onToggleUser: () => void;
  braceletConnected: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onBraceletTap,
  currentUser,
  onToggleUser,
  braceletConnected,
}) => {
  return (
    <header className="fixed top-0 w-full z-50 bg-[#131315]/85 backdrop-blur-xl shadow-[0_12px_32px_-8px_rgba(0,0,0,0.45)] border-b border-[#2a2a2c]/40 pt-safe">
      <div className="h-16 md:h-20 max-w-[1200px] mx-auto px-3.5 sm:px-6 md:px-8 flex items-center justify-between">
        {/* Brand Zone */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#201f21] flex items-center justify-center border border-[#353437]/50 shadow-inner flex-shrink-0">
            <span className="material-symbols-filled text-[#ffb2b9] text-[20px] md:text-[22px]">favorite</span>
          </div>
          <span className="text-[17px] md:text-[18px] font-semibold text-[#e5e1e4] tracking-tight">
            Between Us
          </span>
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#2a2a2c]/80 border border-[#353437]/60">
            <span className={`w-1.5 h-1.5 rounded-full ${braceletConnected ? 'bg-[#ffb2b9] animate-pulse' : 'bg-zinc-500'}`}></span>
            <span className="text-[9px] md:text-[10px] font-semibold text-[#debfc1] uppercase tracking-wider">
              {braceletConnected ? 'NFC LINKED' : 'OFFLINE'}
            </span>
          </div>
        </div>

        {/* Desktop Navigation Tabs (Hidden on mobile, where bottom bar takes over) */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[#1b1b1d] border border-[#2a2a2c]">
          <button
            onClick={() => setActiveTab('shared-moments')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'shared-moments'
                ? 'bg-[#fb7185] text-[#6f0122] font-semibold shadow-md shadow-[#fb7185]/20'
                : 'text-[#debfc1] hover:text-[#e5e1e4] hover:bg-[#2a2a2c]'
            }`}
          >
            Shared Moments
          </button>
          <button
            onClick={() => setActiveTab('soundtrack')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'soundtrack'
                ? 'bg-[#fb7185] text-[#6f0122] font-semibold shadow-md shadow-[#fb7185]/20'
                : 'text-[#debfc1] hover:text-[#e5e1e4] hover:bg-[#2a2a2c]'
            }`}
          >
            Soundtrack
          </button>
          <button
            onClick={() => setActiveTab('secret-notes')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'secret-notes'
                ? 'bg-[#fb7185] text-[#6f0122] font-semibold shadow-md shadow-[#fb7185]/20'
                : 'text-[#debfc1] hover:text-[#e5e1e4] hover:bg-[#2a2a2c]'
            }`}
          >
            Secret Notes
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'timeline'
                ? 'bg-[#fb7185] text-[#6f0122] font-semibold shadow-md shadow-[#fb7185]/20'
                : 'text-[#debfc1] hover:text-[#e5e1e4] hover:bg-[#2a2a2c]'
            }`}
          >
            Timeline
          </button>
        </nav>

        {/* Action Zone: Bracelet Ready & Profile */}
        <div className="flex items-center gap-2">
          <button
            onClick={onBraceletTap}
            title="Simular toque de pulsera NFC"
            className="group flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-full bg-[#1b1b1d] hover:bg-[#2a2a2c] text-[#debfc1] hover:text-[#e5e1e4] transition-all border border-[#2a2a2c] active:scale-95 cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px] text-[#ffb2b9] group-hover:scale-110 transition-transform">
              contactless
            </span>
            <span className="hidden sm:inline text-[11px] font-medium tracking-wide">
              Bracelet Ready
            </span>
          </button>

          <button
            onClick={onToggleUser}
            title={`Conectado como ${currentUser} (toca para cambiar a ${currentUser === 'Mateo' ? 'Sofía' : 'Mateo'})`}
            className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 min-h-[44px] rounded-full bg-[#201f21] hover:bg-[#2a2a2c] border border-[#353437] transition-all cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-full bg-[#ffb2b9] flex items-center justify-center text-[#67001f] text-[12px] font-bold shadow-sm">
              {currentUser[0]}
            </div>
            <span className="text-[12px] font-medium text-[#e5e1e4] hidden sm:inline">
              {currentUser}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
