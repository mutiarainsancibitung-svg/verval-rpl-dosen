import { useState } from 'react';

function getInitials(name) {
  return String(name || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x.charAt(0))
    .join('')
    .toUpperCase();
}

export function PageHeader({
  title = 'Ruang Penilaian',
  subtitle = 'Sistem Penilaian RPL · PPG UIN Jakarta',
  userLabel = 'Pengguna',
  roleLabel = 'Tim Penilai',
  showLogo = true,
  onLogout,
}) {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="h-[74px] sm:h-[78px] bg-white/95 border-b border-[#e7edf4] px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20 backdrop-blur-md">
      <div className="flex items-center gap-3 min-w-0">
        {showLogo && !logoError && (
          <img
            src="/logo_uin.png"
            alt="Logo UIN Jakarta"
            onError={() => setLogoError(true)}
            className="w-10 h-10 object-contain shrink-0"
          />
        )}
        <div className="min-w-0">
          <div className="font-display text-sm sm:text-base font-extrabold text-[#173b68] truncate">
            {title}
          </div>
          <div className="text-[10px] sm:text-[11px] text-[#7b8ba0] mt-0.5 truncate">
            {subtitle}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div className="w-[38px] h-[38px] rounded-[13px] bg-[#eaf2ff] text-[#397bd5] font-extrabold text-sm grid place-items-center shrink-0">
          {getInitials(userLabel)}
        </div>
        <div className="hidden sm:block text-left">
          <div className="text-xs font-extrabold text-[#173b68] leading-tight">
            {userLabel}
          </div>
          <div className="text-[10px] text-[#7b8ba0] mt-0.5">{roleLabel}</div>
        </div>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="border border-[#e7edf4] bg-white text-[#687b91] rounded-[10px] px-3 py-2 text-[11px] font-bold hover:border-[#ffc5bc] hover:text-[#d65f54] hover:bg-[#fff8f6] transition-colors"
          >
            Keluar
          </button>
        )}
      </div>
    </header>
  );
}
