import { extractDriveFolderId, getEmbedPreviewUrl, isValidHttpUrl } from '../../utils/drive';

export function DocumentViewer({ doc, categoryTitle, categoryLabel }) {
  const hasUrl = isValidHttpUrl(doc?.url);
  const embedUrl = getEmbedPreviewUrl(doc);
  const isFolder = Boolean(extractDriveFolderId(doc?.url));

  return (
    <section className="bg-white border border-[#e7edf4] rounded-[18px] rpl-shadow overflow-hidden flex flex-col">
      <div className="flex items-center justify-between gap-2.5 px-[17px] py-[15px] border-b border-[#edf1f6]">
        <div className="min-w-0">
          <div className="font-display text-xs font-extrabold text-[#173b68] truncate">
            {categoryTitle || categoryLabel}
          </div>
          <div className="text-[10px] text-[#7b8ba0] mt-0.5">
            Pratinjau dokumen mahasiswa dalam aplikasi
          </div>
        </div>

        {hasUrl && (
          <a
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#397bd5] bg-[#eaf2ff] hover:bg-[#dceaff] rounded-lg px-2.5 py-2 text-[10px] font-extrabold whitespace-nowrap transition-colors"
          >
            Buka dokumen ↗
          </a>
        )}
      </div>

      <div className="h-[390px] sm:h-[440px] lg:h-[700px] bg-[#f7f9fc] flex flex-col">
        {!hasUrl ? (
          <div className="h-full flex items-center justify-center text-center p-6 text-[#7b8ba0] text-xs leading-relaxed">
            <div>
              <strong className="block text-[#173b68] text-sm mb-1.5">
                Dokumen belum tersedia
              </strong>
              Link dokumen untuk kategori ini belum diisi pada sheet Nilai RPL.
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-white border-b border-[#e8eef5]">
              <strong className="text-[10px] text-[#7b8ba0]">
                {isFolder ? 'Isi Folder Google Drive' : 'Pratinjau Dokumen'}
              </strong>
              <a
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#397bd5] text-[10px] font-extrabold hover:underline"
              >
                Buka dokumen ↗
              </a>
            </div>

            <iframe
              key={embedUrl}
              title={categoryTitle || categoryLabel || 'Dokumen'}
              src={embedUrl}
              className="flex-1 w-full min-h-0 border-0 bg-white"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="autoplay; fullscreen"
            />

            {isFolder && (
              <div className="px-4 py-2.5 bg-white border-t border-[#e8eef5] text-[#7b8ba0] text-[11px] leading-snug">
                Jika isi folder tidak muncul, pastikan folder dibagikan kepada akun Google penilai atau menggunakan akses Anyone with the link (Viewer).
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
