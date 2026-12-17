import React from 'react';
import { GameSettings, MusicStyle } from '../types/game';
import { Language, LANGUAGE_OPTIONS, getT } from '../utils/i18n';
import { sound } from '../utils/audio';
import { X, Settings, ZoomIn, Volume2, VolumeX, Music, Globe } from 'lucide-react';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (settings: GameSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const t = getT(settings.language);

  const handleZoomChange = (val: number) => {
    onUpdateSettings({ ...settings, zoom: val });
  };

  const handleVolumeChange = (vol: number) => {
    sound.setVolume(vol);
    onUpdateSettings({ ...settings, volume: vol });
  };

  const toggleSound = () => {
    sound.playClick();
    const next = !settings.soundEnabled;
    sound.setMuted(!next);
    onUpdateSettings({ ...settings, soundEnabled: next });
  };

  const toggleMusic = () => {
    sound.playClick();
    const next = !settings.musicEnabled;
    sound.setMusicEnabled(next);
    onUpdateSettings({ ...settings, musicEnabled: next });
  };

  const handleMusicVolumeChange = (vol: number) => {
    sound.unlockAndStartMusic();
    sound.setMusicVolume(vol);
    onUpdateSettings({ ...settings, musicVolume: vol });
  };

  const handleMusicStyleChange = (style: MusicStyle) => {
    sound.playClick();
    sound.unlockAndStartMusic();
    sound.setMusicStyle(style);
    onUpdateSettings({ ...settings, musicStyle: style });
  };

  const setLanguage = (lang: Language) => {
    sound.playClick();
    onUpdateSettings({ ...settings, language: lang });
  };

  const musicStyles: { id: MusicStyle; label: string }[] = [
    { id: 'heroic', label: t.musicHeroic },
    { id: 'march', label: t.musicMarch },
    { id: 'calm', label: t.musicCalm },
    { id: 'steppe', label: t.musicSteppe },
    { id: 'siege', label: t.musicSiege },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 animate-in fade-in select-none">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-800 rounded-xl text-slate-300">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-['Cinzel'] text-white">{t.settingsTitle}</h2>
              <p className="text-xs text-slate-400">{t.settingsSub}</p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* 6-LANGUAGE SWITCHER */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-amber-500/30 space-y-3">
            <div className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-sm text-white">{t.languageLabel}</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setLanguage(opt.id)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    settings.language === opt.id
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  <span>{opt.flag}</span>
                  <span className="truncate">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* CAMERA ZOOM CONTROL */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-cyan-500/30">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <ZoomIn className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-sm text-white">{t.zoomLabel}</span>
              </div>
              <span className="font-mono text-xs text-cyan-300 font-bold">
                {Math.round(settings.zoom * 100)}%
              </span>
            </div>

            <p className="text-[11px] text-slate-400 mb-3">{t.zoomSub}</p>

            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={settings.zoom}
              onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />

            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 font-mono">
              <button
                onClick={() => handleZoomChange(0.6)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                {t.zoomWide}
              </button>
              <button
                onClick={() => handleZoomChange(1.0)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer text-cyan-300"
              >
                {t.zoomMed}
              </button>
              <button
                onClick={() => handleZoomChange(1.8)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                {t.zoomClose}
              </button>
            </div>
          </div>

          {/* SOUND EFFECTS CONTROL */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-amber-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500" />
                )}
                <span className="font-bold text-sm text-white">{t.soundLabel}</span>
              </div>

              <button
                onClick={toggleSound}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  settings.soundEnabled
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {settings.soundEnabled ? t.soundOn : t.soundOff}
              </button>
            </div>

            {settings.soundEnabled && (
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{t.volumeLabel}</span>
                  <span className="font-mono">{Math.round(settings.volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
              </div>
            )}
          </div>

          {/* BACKGROUND MUSIC CONTROL */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-emerald-500/35 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Music className={`w-4 h-4 ${settings.musicEnabled ? 'text-emerald-400' : 'text-slate-500'}`} />
                <div>
                  <span className="font-bold text-sm text-white block">{t.musicLabel}</span>
                  <span className="text-[11px] text-slate-400">{t.musicSub}</span>
                </div>
              </div>

              <button
                onClick={toggleMusic}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  settings.musicEnabled
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {settings.musicEnabled ? t.soundOn : t.soundOff}
              </button>
            </div>

            {settings.musicEnabled && (
              <div className="space-y-3 pt-2 border-t border-slate-800/80">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>{t.musicVolumeLabel}</span>
                    <span className="font-mono text-emerald-300">
                      {Math.round((settings.musicVolume ?? 0.45) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.musicVolume ?? 0.45}
                    onChange={(e) => handleMusicVolumeChange(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  />
                </div>

                <div>
                  <span className="text-xs text-slate-400 block mb-1.5">{t.musicStyleLabel}</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {musicStyles.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => handleMusicStyleChange(st.id)}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          (settings.musicStyle || 'heroic') === st.id
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
