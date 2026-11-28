import { ParticipantRow } from './ParticipantRow';
import { buildParticipantDetailPath } from '../../constants/routes';

export function ParticipantList({ students, hasActiveFilter }) {
  if (!students || students.length === 0) {
    return (
      <div className="py-8 px-4 text-center text-[#7b8ba0] text-xs leading-relaxed">
        {hasActiveFilter
          ? 'Tidak ada peserta yang cocok dengan pencarian atau filter.'
          : 'Belum ada mahasiswa pada daftar Anda. Daftar mahasiswa akan muncul setelah ID, nama, atau akun penilai Anda dicantumkan pada kolom J di sheet Nilai RPL.'}
      </div>
    );
  }

  return (
    <div className="p-3 grid gap-2.5">
      {students.map((student, index) => (
        <ParticipantRow
          key={`${student.rowNumber}-${student.account}`}
          student={student}
          index={index}
          to={buildParticipantDetailPath(student.rowNumber)}
        />
      ))}
    </div>
  );
}
