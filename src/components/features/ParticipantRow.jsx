import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export function ParticipantRow({ student, index = 0, to }) {
  const staggerDelay = Math.min(index, 12) * 0.02;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, delay: staggerDelay }}
    >
      <Link
        to={to}
        className="w-full text-left no-underline border border-[#e7edf4] bg-white rounded-[14px] px-4 py-3.5 hover:border-[#8db5e9] hover:bg-[#f4f8ff] transition-all grid grid-cols-[38px_minmax(0,1fr)] md:grid-cols-[44px_minmax(0,1.7fr)_minmax(130px,1fr)_125px_70px] gap-x-4 gap-y-2.5 items-center"
      >
        <span className="w-[34px] h-[34px] grid place-items-center rounded-[10px] bg-[#eaf2ff] text-[#397bd5] font-extrabold text-[13px]">
          {index + 1}
        </span>

        <span className="min-w-0">
          <span className="block text-[15px] font-extrabold text-[#173b68] leading-snug truncate">
            {student.name}
          </span>
          <span className="block text-xs text-[#7b8ba0] mt-0.5">
            No. Akun: {student.account || '-'}
          </span>
        </span>

        <span className="col-start-2 md:col-start-auto">
          <span className="block h-1.5 bg-[#e9eff5] rounded-lg overflow-hidden">
            <span
              className="block h-full rounded-lg transition-all duration-300"
              style={{
                width: `${student.progress}%`,
                background: 'linear-gradient(90deg, #397bd5, #22b8a7)',
              }}
            />
          </span>
          <small className="block mt-1.5 text-[11px] text-[#7b8ba0]">
            {student.completedIndicators}/15 indikator · {student.progress}%
          </small>
        </span>

        <span
          className={`col-start-2 md:col-start-auto inline-block text-[11px] font-extrabold rounded-full px-3 py-1.5 text-center w-fit md:w-auto whitespace-nowrap ${
            student.complete
              ? 'text-[#13875f] bg-[#e7f8f1]'
              : 'text-[#bd7d17] bg-[#fff5df]'
          }`}
        >
          {student.complete ? 'Sudah dinilai' : 'Belum dinilai'}
        </span>

        <span className="col-start-2 md:col-start-auto text-[#397bd5] font-extrabold text-[13px] md:text-right whitespace-nowrap">
          {student.complete ? 'Lihat' : 'Nilai'} →
        </span>
      </Link>
    </motion.div>
  );
}
