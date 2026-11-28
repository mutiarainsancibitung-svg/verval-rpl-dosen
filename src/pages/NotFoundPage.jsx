import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShieldCheck } from 'lucide-react';
import { Card } from '../components/ui/Card';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-4 py-12">
      <Card animate className="max-w-md w-full p-8 text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-navy/10 text-navy flex items-center justify-center mb-4">
          <Compass className="h-7 w-7" />
        </div>
        <p className="text-sm font-bold text-brand-blue uppercase tracking-wider">404</p>
        <h1 className="mt-1 text-2xl font-extrabold font-display text-navy">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Alamat yang Anda tuju tidak tersedia pada aplikasi Penilaian RPL PPG.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-navy text-white hover:bg-navy-light transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Halaman Penilai</span>
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-navy border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Portal Admin</span>
          </Link>
        </div>
      </Card>
    </div>
  );
}
