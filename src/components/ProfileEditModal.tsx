import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Trash2, X } from 'lucide-react';
import { AVATAR_PRESETS, MinecraftAvatar } from './MinecraftAvatar';
import { playModalCloseSound, playSoftTickSound } from '../utils/sound';

interface ProfileEditModalProps {
  isOpen: boolean;
  muted?: boolean;
  currentName: string;
  currentPhotoURL: string;
  googlePhotoURL?: string;
  onClose: () => void;
  onSave: (newName: string, newPhotoURL: string) => Promise<void> | void;
  onDeleteAccount?: () => Promise<void> | void;
}

export function ProfileEditModal({
  isOpen,
  muted = false,
  currentName,
  currentPhotoURL,
  googlePhotoURL,
  onClose,
  onSave,
  onDeleteAccount,
}: ProfileEditModalProps) {
  const [name, setName] = useState(currentName);
  const [selectedLogo, setSelectedLogo] = useState(currentPhotoURL || 'preset:emerald');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(currentName);
      setSelectedLogo(currentPhotoURL || 'preset:emerald');
      setError(null);
      setSaving(false);
      setDeleting(false);
      setConfirmingDelete(false);
    }
  }, [isOpen, currentName, currentPhotoURL]);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(cleaned.slice(0, 32), selectedLogo);
      onClose();
    } catch {
      setError('Could not save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="animate-craftiq-backdrop fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-edit-title"
    >
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="animate-craftiq-modal voxel-panel max-w-md w-full rounded-xl p-5 space-y-4 relative"
      >
        <button
          type="button"
          aria-label="Close profile editor"
          onClick={() => {
            playModalCloseSound(muted);
            onClose();
          }}
          className="craftiq-btn absolute top-3.5 right-3.5 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#232A32] dark:hover:bg-[#2C3540] flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <MinecraftAvatar
            photoURL={selectedLogo}
            displayName={name || currentName}
            sizeClass="w-11 h-11"
          />
          <div>
            <h2
              id="profile-edit-title"
              className="text-lg font-bold text-slate-900 dark:text-white leading-tight"
            >
              Customize Player Identity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Updates your name and logo across CraftIQ &amp; Leaderboard
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="player-name-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Display Name
          </label>
          <input
            id="player-name-input"
            type="text"
            maxLength={32}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your Minecraft tag..."
            className="w-full rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0F1215] px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Select Player Logo
          </span>
          <div className="grid grid-cols-4 gap-2">
            {AVATAR_PRESETS.map((preset) => {
              const active = selectedLogo === preset.value;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.label}
                  onClick={() => {
                    playSoftTickSound(muted);
                    setSelectedLogo(preset.value);
                  }}
                  className={`relative p-2 rounded-lg border flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                      : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111519] hover:border-slate-400 dark:hover:border-white/25'
                  }`}
                >
                  <MinecraftAvatar
                    photoURL={preset.value}
                    displayName={preset.label}
                    sizeClass="w-8 h-8"
                  />
                  <span className="text-[10px] font-medium text-slate-700 dark:text-slate-300 truncate max-w-full">
                    {preset.label.split(' ')[0]}
                  </span>
                  {active && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {googlePhotoURL && !googlePhotoURL.startsWith('preset:') && (
            <button
              type="button"
              onClick={() => setSelectedLogo(googlePhotoURL)}
              className={`w-full mt-1 px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-between cursor-pointer ${
                selectedLogo === googlePhotoURL
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-200'
                  : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111519] text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>Use Google Account Photo</span>
              {selectedLogo === googlePhotoURL && <Check className="w-3.5 h-3.5 text-emerald-500" />}
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              playModalCloseSound(muted);
              onClose();
            }}
            className="craftiq-btn px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || deleting}
            className="craftiq-btn voxel-button-bevel px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {onDeleteAccount && (
          <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2.5">
            {!confirmingDelete ? (
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  Delete account? Removes you from Leaderboard with a 7-day restore window.
                </p>
                <button
                  type="button"
                  data-testid="open-delete-account-btn"
                  onClick={() => {
                    playSoftTickSound(muted);
                    setConfirmingDelete(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Account</span>
                </button>
              </div>
            ) : (
              <div
                data-testid="delete-account-confirm-box"
                className="rounded-lg border border-rose-500/40 bg-rose-50 dark:bg-rose-950/35 p-3 space-y-2.5"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
                    <p className="font-bold">Schedule 7-Day Account Deletion?</p>
                    <p className="text-[11px] text-rose-800 dark:text-rose-300">
                      Your profile will be immediately removed from the Leaderboard and permanently deleted after 7 days. Sign back in anytime before 7 days to cancel deletion and restore all your data.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => {
                      playSoftTickSound(muted);
                      setConfirmingDelete(false);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#1B2026] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                  >
                    Keep Account
                  </button>
                  <button
                    type="button"
                    data-testid="confirm-delete-account-btn"
                    disabled={deleting}
                    onClick={async () => {
                      setDeleting(true);
                      setError(null);
                      try {
                        await onDeleteAccount();
                        onClose();
                      } catch {
                        setError('Could not schedule account deletion. Please try again.');
                      } finally {
                        setDeleting(false);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    {deleting ? 'Deleting...' : 'Confirm Delete (7d Timer)'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
