import React from 'react';
import { ActiveTab } from '../types';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenUpload: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenUpload,
}) => {
  const tabs = [
    {
      id: 'shared-moments' as ActiveTab,
      label: 'Momentos',
      icon: 'photo_camera',
      filledIcon: 'photo_camera',
    },
    {
      id: 'soundtrack' as ActiveTab,
      label: 'Sintonía',
      icon: 'graphic_eq',
      filledIcon: 'graphic_eq',
    },
    {
      id: 'secret-notes' as ActiveTab,
      label: 'Notas',
      icon: 'mail',
      filledIcon: 'mail',
    },
    {
      id: 'timeline' as ActiveTab,
      label: 'Historia',
      icon: 'timeline',
      filledIcon: 'timeline',
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#131315]/95 backdrop-blur-2xl border-t border-[#2a2a2c]/80 pb-safe shadow-[0_-8px_24px_rgba(0,0,0,0.6)]">
      <div className="grid grid-cols-4 items-center h-16 max-w-md mx-auto px-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center min-h-[48px] min-w-[48px] py-1 cursor-pointer transition-all active:scale-95 relative"
            >
              <div
                className={`w-9 h-7 rounded-full flex items-center justify-center transition-colors ${
                  isActive ? 'bg-[#fb7185]/20 text-[#ffb2b9]' : 'text-[#debfc1]/70'
                }`}
              >
                <span
                  className={
                    isActive
                      ? 'material-symbols-filled text-[22px] text-[#ffb2b9]'
                      : 'material-symbols-outlined text-[22px]'
                  }
                >
                  {tab.icon}
                </span>
              </div>
              <span
                className={`text-[10px] font-medium tracking-tight mt-0.5 ${
                  isActive ? 'text-[#ffb2b9] font-semibold' : 'text-[#debfc1]/70'
                }`}
              >
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#fb7185]"></span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
