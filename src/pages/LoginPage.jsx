import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login, isLoggingIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [logoError, setLogoError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!username.trim() || !password) {
      setErrorMessage('Username dan password wajib diisi.');
      return;
    }

    try {
      await login({
        username: username.trim(),
        password,
        expectedRole: 'reviewer',
      });
    } catch (err) {
      setErrorMessage(err.message || 'Login gagal. Periksa kembali akun Anda.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 sm:p-7 relative overflow-hidden login-bg">
      <div
        aria-hidden="true"
        className="absolute w-[260px] h-[260px] rounded-full pointer-events-none opacity-65 -top-[100px] right-[8%] bg-[#397bd5]/10"
      />
      <div
        aria-hidden="true"
        className="absolute w-[180px] h-[180px] rounded-full pointer-events-none opacity-65 -bottom-[55px] left-[7%] bg-[#ff826f]/12"
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="w-full max-w-[460px] relative z-10 bg-white/95 border border-white/80 rounded-2xl p-7 sm:p-[38px] shadow-[0_24px_70px_rgba(26,61,101,0.13)]"
      >
        <div className="flex gap-3.5 items-center mb-7">
          {!logoError ? (
            <div className="w-[62px] h-[62px] grid place-items-center rounded-2xl bg-white border border-[#e7edf4] shadow-sm p-1.5 shrink-0">
              <img
                src="/logo_uin.png"
                alt="Logo UIN Syarif Hidayatullah Jakarta"
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-[58px] h-[58px] grid place-items-center rounded-2xl text-white text-2xl brand-gradient shrink-0">
              ✦
            </div>
          )}
          <div>
            <div className="font-display font-extrabold text-[15px] leading-[1.35] text-[#173b68]">
              PENILAIAN RPL
              <br />
              PPG UIN JAKARTA
            </div>
            <div className="text-[11px] text-[#7b8ba0] mt-1">
              Recognition of Prior Learning
            </div>
          </div>
        </div>

        <div className="text-[#397bd5] uppercase tracking-[0.13em] text-[10px] font-extrabold">
          Portal Penilaian Terintegrasi
        </div>
        <h1 className="font-display text-[27px] font-extrabold leading-tight mt-1 mb-2 text-[#173b68]">
          Selamat datang
        </h1>
        <p className="text-[#7b8ba0] text-[13px] leading-relaxed mb-6">
          Masuk menggunakan akun yang telah diberikan. Silakan gunakan ID penilai atau akun penilai untuk mengakses ruang penilaian.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="text-[#e45c67] bg-[#fff1f2] rounded-[10px] px-3 py-2.5 text-xs mb-4 font-medium"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="reviewer-username"
            className="block text-xs font-bold text-[#53677e] mb-2"
          >
            Username / ID Penilai
          </label>
          <div className="relative mb-4">
            <span className="absolute left-3.5 top-3.5 text-[#91a2b6] text-[15px] pointer-events-none">
              ◎
            </span>
            <input
              id="reviewer-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username"
              autoComplete="username"
              disabled={isLoggingIn}
              required
              className="w-full h-[49px] border border-[#dfe7f0] bg-[#fbfdff] rounded-xl pl-[43px] pr-4 text-sm text-[#24364b] outline-none transition-all focus:border-[#397bd5] focus:bg-white focus:ring-4 focus:ring-[#397bd5]/10"
            />
          </div>

          <label
            htmlFor="reviewer-password"
            className="block text-xs font-bold text-[#53677e] mb-2"
          >
            Password
          </label>
          <div className="relative mb-5">
            <span className="absolute left-3.5 top-3.5 text-[#91a2b6] text-[15px] pointer-events-none">
              ⌘
            </span>
            <input
              id="reviewer-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
              disabled={isLoggingIn}
              required
              className="w-full h-[49px] border border-[#dfe7f0] bg-[#fbfdff] rounded-xl pl-[43px] pr-4 text-sm text-[#24364b] outline-none transition-all focus:border-[#397bd5] focus:bg-white focus:ring-4 focus:ring-[#397bd5]/10"
            />
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full h-[50px] rounded-[13px] text-white font-extrabold text-sm tracking-wide btn-gradient transition-all disabled:opacity-65 disabled:cursor-wait flex items-center justify-center gap-2"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Memeriksa akun...</span>
              </>
            ) : (
              <span>Masuk ke Platform →</span>
            )}
          </button>
        </form>

        <div className="text-center mt-5 text-[11px] text-[#9aa8b8] flex flex-col gap-2">
          <span>PPG UIN Syarif Hidayatullah Jakarta · Platform Internal RPL</span>
          <Link
            to="/admin"
            className="text-[#397bd5] font-bold hover:text-[#173b68] transition-colors"
          >
            Masuk sebagai Administrator →
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
