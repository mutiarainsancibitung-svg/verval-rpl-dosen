import { Search, X } from 'lucide-react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua Status' },
  { value: 'pending', label: 'Belum Selesai' },
  { value: 'complete', label: 'Selesai' },
];

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  statusValue,
  onStatusChange,
  searchPlaceholder = 'Cari nama atau nomor akun peserta...',
  reviewerOptions = null,
  reviewerValue = 'all',
  onReviewerChange = null,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-4">
      <div
        className={`grid grid-cols-1 gap-3 ${
          reviewerOptions ? 'md:grid-cols-12' : 'sm:grid-cols-12'
        }`}
      >
        <div className={reviewerOptions ? 'md:col-span-5' : 'sm:col-span-8'}>
          <Input
            id="search-student"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            icon={Search}
            rightElement={
              searchValue ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                  aria-label="Hapus pencarian"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null
            }
          />
        </div>

        {reviewerOptions && onReviewerChange && (
          <div className="md:col-span-4">
            <Select
              id="filter-reviewer"
              value={reviewerValue}
              onChange={(e) => onReviewerChange(e.target.value)}
              options={reviewerOptions}
            />
          </div>
        )}

        <div className={reviewerOptions ? 'md:col-span-3' : 'sm:col-span-4'}>
          <Select
            id="filter-status"
            value={statusValue}
            onChange={(e) => onStatusChange(e.target.value)}
            options={STATUS_OPTIONS}
          />
        </div>
      </div>
    </div>
  );
}
