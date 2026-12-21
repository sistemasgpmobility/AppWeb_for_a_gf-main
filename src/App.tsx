import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Camera, Heart, LogOut, Music2, PawPrint, Pause, Play, Plus, Sparkles, Volume2, X } from 'lucide-react';
import { Session } from '@supabase/supabase-js';
import { Memory } from './types';
import { TRACKS } from './data/mockData';
import { soundEngine } from './utils/audio';
import { usePersistentState } from './utils/storage';
import { useTrackPlayer } from './hooks/useTrackPlayer';
import { UploadModal } from './components/UploadModal';
import { OwnerLoginModal, UploaderAccess } from './components/OwnerLoginModal';
import { supabase } from './lib/supabase';
import { formatShortDate } from './utils/format';

type GalleryFilter = 'all' | 'favorites';

export default function App() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [favoriteIds, setFavoriteIds] = usePersistentState<string[]>('dogs-favorite-ids', []);
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [uploaderAccess, setUploaderAccess] = useState<UploaderAccess>(supabase ? 'checking' : 'error');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isRequestingPasswordRecovery, setIsRequestingPasswordRecovery] = useState(false);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const player = useTrackPlayer(TRACKS);
  const heroMemory = memories.find((memory) => memory.isHeroDailyPhoto) ?? null;
  const visibleMemories = memories.filter((memory) => !memory.isHeroDailyPhoto && (filter === 'all' || memory.likedByMe));
  const client = supabase;

  useEffect(() => {
    soundEngine.installAutoUnlock();
  }, []);

  const loadMemories = useCallback(async () => {
    if (!client) {
      setLoadError('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await client
        .from('memories')
        .select('id,title,caption,location,image_path,is_featured,likes,created_at')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);

      const rows = data ?? [];
      const signedRows = await Promise.all(rows.map(async (row) => {
        const { data: signedPhoto, error: signedPhotoError } = await client
          .storage
          .from('dog-photos')
          .createSignedUrl(row.image_path, 60 * 60);
        if (signedPhotoError) throw new Error(signedPhotoError.message);
        return { row, imageUrl: signedPhoto.signedUrl };
      }));

      setMemories(signedRows.map(({ row, imageUrl }) => ({
        id: row.id,
        title: row.title,
        date: formatShortDate(new Date(row.created_at)),
        createdAt: row.created_at,
        category: 'Recuerdo de ellas',
        location: row.location,
        imageUrl,
        caption: row.caption,
        sender: 'Sofía',
        likes: row.likes,
        likedByMe: favoriteIds.includes(row.id),
        isHeroDailyPhoto: row.is_featured,
      })));
      setLoadError(null);
    } catch (error) {
      setLoadError(`No se pudo cargar la galería de Supabase: ${error instanceof Error ? error.message : 'Error desconocido.'}`);
    } finally {
      setIsLoading(false);
    }
  }, [client, favoriteIds]);

  useEffect(() => {
    if (uploaderAccess !== 'allowed') {
      setMemories([]);
      setIsLoading(false);
      if (uploaderAccess === 'signed-out') setLoadError(null);
      return;
    }
    void loadMemories();
  }, [uploaderAccess, loadMemories]);

  useEffect(() => {
    if (!supabase) {
      setUploaderAccess('error');
      setAuthError('Faltan las credenciales de Supabase en .env.');
      setIsLoginOpen(true);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setAuthError(`No se pudo recuperar la sesión: ${error.message}`);
        setUploaderAccess('error');
        return;
      }
      setSession(data.session);
      setUploaderAccess(data.session ? 'checking' : 'signed-out');
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        setIsLoginOpen(true);
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
      }
      setSession(nextSession);
      setAuthError(null);
      setUploaderAccess(nextSession ? 'checking' : 'signed-out');
      if (!nextSession) setIsLoginOpen(true);
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isPasswordRecovery) return;
    if (!supabase || !session) {
      setUploaderAccess('signed-out');
      return;
    }

    let active = true;
    setUploaderAccess('checking');
    supabase.rpc('is_gallery_uploader').then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setAuthError(`No se pudo verificar el permiso de subida: ${error.message}`);
        setUploaderAccess('error');
      } else if (data) {
        setAuthError(null);
        setUploaderAccess('allowed');
      } else {
        setAuthError('Esta cuenta no está autorizada. Revisa el correo configurado en gallery_settings.');
        setUploaderAccess('denied');
      }
    });

    return () => {
      active = false;
    };
  }, [isPasswordRecovery, session?.user.id]);

  useEffect(() => {
    if (uploaderAccess === 'allowed' && !isPasswordRecovery) {
      setIsLoginOpen(false);
    }
  }, [isPasswordRecovery, uploaderAccess]);

  const openPhotoUpload = () => {
    setAuthError(null);
    if (uploaderAccess === 'allowed') {
      setIsUploadOpen(true);
      return;
    }
    if (session && uploaderAccess === 'checking') {
      setIsLoginOpen(true);
      return;
    }
    if (!supabase) {
      setAuthError('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env.');
      setUploaderAccess('error');
    } else if (session && uploaderAccess === 'denied') {
      setAuthError('Esta cuenta no está autorizada. Revisa el correo configurado en gallery_settings.');
    } else if (session && uploaderAccess === 'error') {
      setAuthError('No se pudo comprobar el permiso. Revisa las políticas y la función is_gallery_uploader en Supabase.');
    } else {
      setUploaderAccess('signed-out');
    }
    setIsLoginOpen(true);
  };

  const handleSignIn = async (email: string, password: string) => {
    if (!supabase) {
      setAuthError('Configura primero las credenciales de Supabase en .env.');
      return;
    }
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw new Error(error.message);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido.';
      const normalizedMessage = message.toLowerCase();
      if (normalizedMessage.includes('email not confirmed')) {
        setAuthError('Supabase aún marca este correo sin confirmar. Confírmalo una vez en Authentication → Users; después podrás entrar con correo y contraseña.');
      } else if (normalizedMessage.includes('invalid login credentials')) {
        setAuthError('Correo o contraseña incorrectos. Verifica los datos o establece una contraseña para esa cuenta en Supabase → Authentication → Users.');
      } else {
        setAuthError(`No se pudo iniciar sesión: ${message}`);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleRequestPasswordRecovery = async (email: string) => {
    if (!supabase) {
      setAuthError('Faltan las credenciales de Supabase.');
      return false;
    }
    setIsRequestingPasswordRecovery(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) throw new Error(error.message);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido.';
      setAuthError(`No se pudo enviar el correo para crear la contraseña: ${message}`);
      return false;
    } finally {
      setIsRequestingPasswordRecovery(false);
    }
  };

  const handleSetPassword = async (password: string) => {
    if (!supabase) {
      setAuthError('Faltan las credenciales de Supabase.');
      return;
    }
    setIsUpdatingPassword(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(error.message);
      setIsPasswordRecovery(false);
      setUploaderAccess('checking');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido.';
      setAuthError(`No se pudo guardar la contraseña: ${message}`);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthError(`No se pudo cerrar la sesión: ${error.message}`);
      setUploaderAccess('error');
      return;
    }
    setSession(null);
    setUploaderAccess('signed-out');
    setIsLoginOpen(true);
  };

  const handleAddMemory = async (newMemory: Memory, setAsFeatured: boolean) => {
    if (!supabase || !session || uploaderAccess !== 'allowed') {
      throw new Error('Inicia sesión con el correo autorizado antes de subir fotos.');
    }

    const response = await fetch(newMemory.imageUrl);
    if (!response.ok) throw new Error('No se pudo preparar la imagen seleccionada.');
    const imageBlob = await response.blob();
    const imagePath = `${session.user.id}/${newMemory.id}.jpg`;
    const { error: uploadError } = await supabase.storage
      .from('dog-photos')
      .upload(imagePath, imageBlob, { contentType: 'image/jpeg', upsert: false });
    if (uploadError) throw new Error(`No se pudo subir la foto: ${uploadError.message}`);

    let previousFeaturedId: string | null = null;
    try {
      if (setAsFeatured) {
        const { data: previous, error: previousError } = await supabase
          .from('memories')
          .select('id')
          .eq('is_featured', true)
          .maybeSingle();
        if (previousError) throw new Error(previousError.message);
        previousFeaturedId = previous?.id ?? null;

        const { error: unfeatureError } = await supabase
          .from('memories')
          .update({ is_featured: false })
          .eq('is_featured', true);
        if (unfeatureError) throw new Error(unfeatureError.message);
      }

      const { error: insertError } = await supabase.from('memories').insert({
        title: newMemory.title,
        caption: newMemory.caption ?? '',
        location: newMemory.location,
        image_path: imagePath,
        is_featured: setAsFeatured,
        created_by: session.user.id,
      });
      if (insertError) throw new Error(insertError.message);
    } catch (error) {
      const cleanupErrors: string[] = [];
      if (previousFeaturedId) {
        const { error: restoreError } = await supabase
          .from('memories')
          .update({ is_featured: true })
          .eq('id', previousFeaturedId);
        if (restoreError) cleanupErrors.push(`No se pudo restaurar la portada anterior: ${restoreError.message}`);
      }
      const { error: removeError } = await supabase.storage.from('dog-photos').remove([imagePath]);
      if (removeError) cleanupErrors.push(`No se pudo borrar el archivo incompleto: ${removeError.message}`);
      const reason = error instanceof Error ? error.message : 'Error desconocido.';
      throw new Error([`No se guardó el recuerdo: ${reason}`, ...cleanupErrors].join(' '));
    }

    await loadMemories();
  };

  const toggleLike = useCallback((id: string) => {
    const update = (memory: Memory) => ({
      ...memory,
      likes: memory.likedByMe ? Math.max(0, memory.likes - 1) : memory.likes + 1,
      likedByMe: !memory.likedByMe,
    });

    setMemories((previous) => previous.map((memory) => memory.id === id ? update(memory) : memory));
    setSelectedMemory((previous) => previous?.id === id ? update(previous) : previous);
    setFavoriteIds((previous) => previous.includes(id) ? previous.filter((favoriteId) => favoriteId !== id) : [...previous, id]);
  }, [setFavoriteIds]);

  const favoriteCount = memories.filter((memory) => memory.likedByMe).length;

  return (
    <div className="min-h-screen overflow-hidden bg-[#faf8f2] text-[#26352c]">
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <a href="#" className="flex items-center gap-3" aria-label="Patitas, inicio">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#315d48] text-[#fffdf7] shadow-lg shadow-[#315d48]/15">
            <PawPrint size={22} strokeWidth={2.2} />
          </span>
          <span>
            <span className="block font-serif text-xl font-bold tracking-tight text-[#26352c]">Patitas</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7b887c]">un álbum para ellas</span>
          </span>
        </a>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full border border-[#e7e5d9] bg-white/70 px-4 py-2 text-sm text-[#667365] sm:flex">
            <Sparkles size={15} className="text-[#d18a58]" />
            <span>{memories.length} recuerdos juntos</span>
          </div>
          {session && (
            <button
              onClick={() => void handleSignOut()}
              aria-label="Cerrar sesión"
              title={`Cerrar sesión de ${session.user.email ?? 'la cuenta'}`}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e7e5d9] bg-white text-[#667365] transition hover:bg-[#f0eee5]"
            >
              <LogOut size={17} />
            </button>
          )}
          <button
            onClick={openPhotoUpload}
            className="flex min-h-11 items-center gap-2 rounded-full bg-[#315d48] px-4 text-sm font-semibold text-white shadow-md shadow-[#315d48]/15 transition hover:-translate-y-0.5 hover:bg-[#244b38] active:translate-y-0"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Agregar foto</span>
            <span className="sm:hidden">Foto</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:px-12">
        {loadError && (
          <div role="alert" className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#e4c6b8] bg-[#fff6ef] px-4 py-3 text-sm text-[#8a493b] sm:flex-row sm:items-center sm:justify-between">
            <span>{loadError}</span>
            <button onClick={() => void loadMemories()} className="shrink-0 font-semibold underline">Reintentar</button>
          </div>
        )}
        <section className="relative mb-12 grid items-center gap-9 pt-5 md:grid-cols-[0.95fr_1.05fr] md:gap-16 md:pt-12">
          <div className="relative z-[1] order-2 md:order-1">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#f0eadc] px-3.5 py-2 text-xs font-semibold tracking-wide text-[#6a765f]">
              <PawPrint size={14} className="text-[#d18a58]" />
              DOS PERRITAS, UN MONTÓN DE AMOR
            </div>
            <h1 className="max-w-xl font-serif text-5xl font-medium leading-[1.07] tracking-[-0.04em] text-[#26352c] sm:text-6xl lg:text-7xl">
              La vida es más bonita <span className="italic text-[#cb8054]">con ellas.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-[#738071] sm:text-lg">
              Sus paseos, sus siestas, sus ocurrencias. Un rinconcito para guardar cada momento de nuestras compañeras favoritas.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={() => document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex min-h-12 items-center gap-2 rounded-full bg-[#315d48] px-6 text-sm font-semibold text-white transition hover:bg-[#244b38]"
              >
                <Camera size={17} /> Ver sus fotos
              </button>
              <span className="flex items-center gap-2 px-2 text-sm text-[#788476]">
                <Heart size={16} className="fill-[#d98c70] text-[#d98c70]" /> Hecho con muchísimo cariño
              </span>
            </div>
            <div className="mt-10 flex items-center gap-4 border-t border-[#e7e5d9] pt-5">
              <div className="flex -space-x-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#faf8f2] bg-[#e6c19b] text-[#7a5738]"><PawPrint size={15} /></span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#faf8f2] bg-[#d6dfc9] text-[#526c4e]"><PawPrint size={15} /></span>
              </div>
              <span className="text-sm text-[#788476]">Nuestras dos pequeñas aventureras</span>
            </div>
          </div>

          <div className="relative order-1 mx-auto w-full max-w-[560px] md:order-2">
            <div className="absolute -right-7 -top-8 h-36 w-36 rounded-full bg-[#e8d7b6]/70 blur-3xl" />
            <div className="absolute -bottom-8 -left-7 h-40 w-40 rounded-full bg-[#cbd8c4]/80 blur-3xl" />
            <div className="relative rotate-1 rounded-[2rem] bg-white p-3 shadow-[0_30px_70px_-35px_rgba(47,69,53,0.42)] sm:p-4">
              <div className="relative aspect-[1.22/1] overflow-hidden rounded-[1.45rem] bg-[#e8e2d4]">
                {heroMemory?.imageUrl ? (
                  <>
                    <img
                      src={heroMemory.imageUrl}
                      alt="Las protagonistas de este álbum"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1c2d22]/60 via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-[#fbfaf5]/90 px-3 py-1.5 text-xs font-semibold text-[#526451] backdrop-blur">
                      <span className="h-2 w-2 rounded-full bg-[#d18a58]" /> FOTO FAVORITA
                    </span>
                    <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                      <div>
                        <p className="font-serif text-2xl sm:text-3xl">{heroMemory.title}</p>
                        <p className="mt-1 text-sm text-white/80">{heroMemory.caption}</p>
                      </div>
                      <button
                        onClick={() => toggleLike(heroMemory.id)}
                        aria-label={heroMemory.likedByMe ? 'Quitar de favoritas' : 'Añadir a favoritas'}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur transition hover:scale-105"
                      >
                        <Heart size={20} className={heroMemory.likedByMe ? 'fill-[#ffb5a2] text-[#ffb5a2]' : 'text-white'} />
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    onClick={openPhotoUpload}
                    className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-[#657361] transition hover:bg-[#e1e4d7]"
                  >
                    <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#cb8054] shadow-sm">
                      <Camera size={24} />
                    </span>
                    <span className="font-serif text-2xl text-[#334337]">Su primera foto favorita</span>
                    <span className="mt-2 max-w-xs text-sm">El álbum está listo para empezar con ellas.</span>
                    <span className="mt-5 rounded-full bg-[#315d48] px-5 py-2.5 text-sm font-semibold text-white">Agregar primera foto</span>
                  </button>
                )}
              </div>
            </div>
            <div className="absolute -bottom-5 -right-2 flex rotate-3 items-center gap-2 rounded-2xl border border-[#ece8dd] bg-white px-4 py-3 shadow-lg sm:-right-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f6ede0] text-[#ca8458]"><Heart size={17} className="fill-current" /></span>
              <span className="text-xs font-medium text-[#687466]">{favoriteCount} momentos favoritos</span>
            </div>
          </div>
        </section>

        <section className="mb-11 overflow-hidden rounded-[1.75rem] bg-[#e9eee4] p-5 sm:p-7 lg:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[#315d48] shadow-sm ${player.isPlaying ? 'music-pulse' : ''}`}>
                <Music2 size={23} />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7b887c]">Un poquito de música</p>
                <h2 className="mt-1 font-serif text-xl text-[#26352c] sm:text-2xl">{player.currentTrack.title}</h2>
                <p className="mt-0.5 text-sm text-[#768273]">LATIN MAFIA &amp; Omar Apollo · canción fija</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Volume2 size={18} className="hidden text-[#7b887c] sm:block" />
              <button
                onClick={player.togglePlay}
                aria-label={player.isPlaying ? 'Pausar música' : 'Reproducir música'}
                className="flex h-12 items-center gap-2 rounded-full bg-[#315d48] px-5 text-sm font-semibold text-white shadow-md transition hover:bg-[#244b38]"
              >
                {player.isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
                {player.isPlaying ? 'Pausar' : 'Reproducir'}
              </button>
            </div>
          </div>
          {player.error && <p role="alert" className="mt-4 text-sm text-red-700">{player.error}</p>}
          <p className="mt-4 text-xs leading-5 text-[#7b887c]">La canción no se puede cambiar. Toca reproducir cuando quieras escucharla.</p>
        </section>

        <section id="galeria" className="scroll-mt-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#cb8054]">
                <Sparkles size={14} /> PEQUEÑOS GRANDES MOMENTOS
              </p>
              <h2 className="font-serif text-3xl tracking-tight text-[#26352c] sm:text-4xl">Su álbum de aventuras</h2>
              <p className="mt-2 text-sm text-[#788476]">{memories.length} recuerdos para volver a mirar una y otra vez</p>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-[#e7e5d9] bg-white p-1">
              <button
                onClick={() => setFilter('all')}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${filter === 'all' ? 'bg-[#315d48] text-white' : 'text-[#788476] hover:text-[#26352c]'}`}
              >
                Todas
              </button>
              <button
                onClick={() => setFilter('favorites')}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${filter === 'favorites' ? 'bg-[#315d48] text-white' : 'text-[#788476] hover:text-[#26352c]'}`}
              >
                <Heart size={14} className={filter === 'favorites' ? 'fill-current' : ''} /> Favoritas
              </button>
            </div>
          </div>

          {isLoading ? (
            <div role="status" className="rounded-3xl border border-[#ebe8dd] bg-white/70 px-6 py-14 text-center text-sm text-[#788476]">
              Cargando sus fotos...
            </div>
          ) : visibleMemories.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {visibleMemories.map((memory, index) => (
                <article
                  key={memory.id}
                  className={`group overflow-hidden rounded-2xl border border-[#ebe8dd] bg-white p-2.5 shadow-[0_8px_24px_-20px_rgba(38,53,44,0.5)] transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:rounded-3xl sm:p-3 ${index === 0 ? 'sm:col-span-2 sm:row-span-2' : ''}`}
                >
                  <div className={`relative overflow-hidden rounded-xl bg-[#ede8dc] ${index === 0 ? 'aspect-[1.25/1] sm:aspect-[1.08/1]' : 'aspect-square sm:rounded-2xl'}`}>
                    <button onClick={() => setSelectedMemory(memory)} className="absolute inset-0 block h-full w-full text-left">
                      <img src={memory.imageUrl} alt={memory.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      <span className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-[#fbfaf5]/90 px-2.5 py-1 text-[10px] font-semibold text-[#536450] backdrop-blur sm:left-3 sm:top-3 sm:text-xs">
                        <CalendarDays size={12} /> {memory.date}
                      </span>
                    </button>
                    <button
                      onClick={() => toggleLike(memory.id)}
                      aria-label={memory.likedByMe ? 'Quitar de favoritas' : 'Añadir a favoritas'}
                      className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#c67c66] shadow-sm backdrop-blur transition hover:scale-110 sm:bottom-3 sm:right-3"
                    >
                      <Heart size={17} className={memory.likedByMe ? 'fill-current' : ''} />
                    </button>
                  </div>
                  <button onClick={() => setSelectedMemory(memory)} className="block w-full text-left">
                    <div className="px-1 pb-1 pt-3 sm:px-2 sm:pb-2 sm:pt-4">
                      <h3 className="truncate font-serif text-base text-[#334337] sm:text-lg">{memory.title}</h3>
                      <p className="mt-1 truncate text-xs text-[#8a9385] sm:text-sm">{memory.location}</p>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#d9ddcf] bg-white/60 px-6 py-14 text-center">
              {filter === 'favorites' ? (
                <>
                  <Heart size={27} className="mx-auto text-[#d18a58]" />
                  <p className="mt-3 font-serif text-xl text-[#334337]">Todavía no hay favoritas</p>
                  <p className="mt-1 text-sm text-[#788476]">Toca el corazón de una foto para guardarla aquí.</p>
                </>
              ) : (
                <>
                  <PawPrint size={27} className="mx-auto text-[#d18a58]" />
                  <p className="mt-3 font-serif text-xl text-[#334337]">El álbum empieza aquí</p>
                  <p className="mt-1 text-sm text-[#788476]">Agrega la primera foto de sus aventuras.</p>
                  <button
                    onClick={openPhotoUpload}
                    className="mt-5 rounded-full bg-[#315d48] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#244b38]"
                  >
                    Agregar primera foto
                  </button>
                </>
              )}
            </div>
          )}
        </section>

        <footer className="mt-16 border-t border-[#e7e5d9] py-7 text-center">
          <p className="flex items-center justify-center gap-2 font-serif text-lg text-[#637260]">
            Hecho para ellas <Heart size={15} className="fill-[#d98c70] text-[#d98c70]" />
          </p>
          <p className="mt-1 text-xs text-[#9a9f91]">Cada patita deja una huella en el corazón.</p>
        </footer>
      </main>

      {selectedMemory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17231b]/75 p-4 backdrop-blur-sm" onClick={() => setSelectedMemory(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label={selectedMemory.title}
            className="relative grid max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-[1.75rem] bg-[#faf8f2] shadow-2xl md:grid-cols-[1.1fr_0.9fr]"
            onClick={(event) => event.stopPropagation()}
          >
            <button onClick={() => setSelectedMemory(null)} aria-label="Cerrar foto" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#334337] shadow-sm">
              <X size={19} />
            </button>
            <div className="min-h-0 bg-[#ede8dc]">
              <img src={selectedMemory.imageUrl} alt={selectedMemory.title} className="h-full max-h-[55vh] w-full object-cover md:max-h-[82vh]" />
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-9">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#cb8054]">
                <PawPrint size={14} /> UN RECUERDO JUNTAS
              </p>
              <h2 className="mt-3 font-serif text-3xl text-[#26352c]">{selectedMemory.title}</h2>
              <p className="mt-2 text-sm text-[#859080]">{selectedMemory.date}{selectedMemory.location ? ` · ${selectedMemory.location}` : ''}</p>
              {selectedMemory.caption && <p className="mt-6 text-base leading-7 text-[#596858]">{selectedMemory.caption}</p>}
              <button
                onClick={() => toggleLike(selectedMemory.id)}
                className="mt-8 flex min-h-12 w-fit items-center gap-2 rounded-full border border-[#e2ded1] bg-white px-5 text-sm font-semibold text-[#536450] transition hover:border-[#d7b6a1]"
              >
                <Heart size={17} className={selectedMemory.likedByMe ? 'fill-[#d98c70] text-[#d98c70]' : 'text-[#d98c70]'} />
                {selectedMemory.likedByMe ? 'En sus favoritas' : 'Guardar en favoritas'}
              </button>
            </div>
          </section>
        </div>
      )}

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddMemory={handleAddMemory}
        currentUser="Sofía"
      />
      <OwnerLoginModal
        isOpen={isLoginOpen}
        access={uploaderAccess}
        email={session?.user.email ?? null}
        error={authError}
        isSigningIn={isSigningIn}
        isRequestingPasswordRecovery={isRequestingPasswordRecovery}
        isPasswordRecovery={isPasswordRecovery}
        isUpdatingPassword={isUpdatingPassword}
        onClose={() => {
          if (uploaderAccess === 'allowed') setIsLoginOpen(false);
        }}
        onSignIn={handleSignIn}
        onRequestPasswordRecovery={handleRequestPasswordRecovery}
        onSetPassword={handleSetPassword}
        onSignOut={() => void handleSignOut()}
      />
    </div>
  );
}
