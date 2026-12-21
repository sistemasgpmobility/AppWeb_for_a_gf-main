import React, { useState } from 'react';
import { Memory } from '../types';
import { soundEngine } from '../utils/audio';

interface MemoryDetailModalProps {
  memory: Memory | null;
  onClose: () => void;
  onToggleLike: (id: string) => void;
  currentUser: 'Mateo' | 'Sofía';
}

export const MemoryDetailModal: React.FC<MemoryDetailModalProps> = ({
  memory,
  onClose,
  onToggleLike,
  currentUser,
}) => {
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'Sofía', text: '¡Qué momento tan mágico! No puedo dejar de mirar esta foto.', time: 'Hace 2 horas' },
    { sender: 'Mateo', text: 'Cada vez que vibra mi pulsera me alegra el día entero ❤️', time: 'Hace 1 hora' }
  ]);

  if (!memory) return null;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    soundEngine.playLoveChime();
    setComments((prev) => [
      ...prev,
      { sender: currentUser, text: commentText.trim(), time: 'Justo ahora' }
    ]);
    setCommentText('');
  };

  const handleLike = () => {
    soundEngine.playHeartbeat();
    soundEngine.playLoveChime();
    onToggleLike(memory.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#1b1b1d] border-t sm:border border-[#2a2a2c] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] pb-safe">
        {/* Mobile Drag Handle */}
        <div className="w-10 h-1 bg-[#353437] rounded-full mx-auto my-2.5 sm:hidden"></div>

        {/* Header bar */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#2a2a2c] bg-[#131315]/70">
          <div className="flex items-center gap-2">
            <span className="material-symbols-filled text-[#ffb2b9] text-[20px]">photo_camera</span>
            <span className="text-[13px] font-semibold text-[#e5e1e4] tracking-wide">
              {memory.category} • Recuerdo NFC
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#201f21] hover:bg-[#2a2a2c] text-[#debfc1] flex items-center justify-center transition-colors cursor-pointer min-h-[44px] min-w-[44px]"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2">
          {/* Photo Frame */}
          <div className="relative bg-[#0e0e10] flex items-center justify-center p-3">
            <img
              src={memory.imageUrl}
              alt={memory.title}
              className="w-full h-full max-h-[400px] object-cover rounded-xl shadow-lg"
            />
            <div className="absolute bottom-5 left-5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] font-medium text-white flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[14px] text-[#ffb2b9]">location_on</span>
              <span>{memory.location}</span>
            </div>
          </div>

          {/* Details & Comments */}
          <div className="p-5 flex flex-col justify-between bg-[#1b1b1d]">
            <div>
              <div className="flex items-center justify-between text-[11px] text-[#debfc1] mb-1.5">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-[#ffb2b9]">calendar_today</span>
                  {memory.date}
                </span>
                <span className="text-[#debfc1]/70">Enviado por {memory.sender}</span>
              </div>

              <h2 className="text-[18px] font-semibold text-[#e5e1e4] leading-snug mb-2">
                {memory.title}
              </h2>

              {memory.caption && (
                <div className="p-3 rounded-xl bg-[#201f21] border border-[#2a2a2c] text-[13px] text-[#debfc1] italic mb-4">
                  “{memory.caption.replace(/[“”]/g, '')}”
                </div>
              )}

              {/* Comments list */}
              <div className="mt-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#debfc1]/70 block mb-2">
                  Mensajes de la pareja
                </span>
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {comments.map((c, i) => (
                    <div key={i} className="text-[12px] bg-[#131315] p-2.5 rounded-lg border border-[#2a2a2c]/40">
                      <div className="flex items-center justify-between font-medium mb-0.5">
                        <span className={c.sender === 'Mateo' ? 'text-[#ffb2b9]' : 'text-[#ffb4a1]'}>
                          {c.sender}
                        </span>
                        <span className="text-[10px] text-[#debfc1]/50">{c.time}</span>
                      </div>
                      <p className="text-[#e5e1e4]">{c.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-[#2a2a2c] mt-4 flex flex-col gap-2.5">
              <form onSubmit={handleAddComment} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={`Escribe un mensaje como ${currentUser}...`}
                  className="flex-1 px-3 py-1.5 text-[12px] rounded-full bg-[#201f21] border border-[#2a2a2c] text-[#e5e1e4] placeholder:text-zinc-600 outline-none focus:ring-1 focus:ring-[#ffb2b9]"
                />
                <button
                  type="submit"
                  className="w-8 h-8 rounded-full bg-[#fb7185] hover:bg-[#ffb2b9] text-[#6f0122] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">send</span>
                </button>
              </form>

              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#e5e1e4] flex items-center gap-1.5">
                  <span className="material-symbols-filled text-[#ffb2b9] text-[18px]">favorite</span>
                  <span>{memory.likes} toques de amor</span>
                </span>

                <button
                  onClick={handleLike}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium transition-all active:scale-95 cursor-pointer ${
                    memory.likedByMe
                      ? 'bg-[#fb7185]/20 text-[#ffb2b9] border border-[#fb7185]/40'
                      : 'bg-[#201f21] hover:bg-[#2a2a2c] text-[#e5e1e4] border border-[#2a2a2c]'
                  }`}
                >
                  <span className="material-symbols-filled text-[16px] text-[#ffb2b9]">favorite</span>
                  <span>{memory.likedByMe ? '¡Te encanta!' : 'Dar amor'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
