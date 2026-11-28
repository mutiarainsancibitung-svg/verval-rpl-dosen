export function isValidHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return /^https?:\/\/\S+/i.test(url.trim());
}

export function extractDriveFolderId(url) {
  if (!isValidHttpUrl(url)) return '';
  const folderMatch = url.match(
    /drive\.google\.com\/(?:drive\/(?:u\/\d+\/)?folders\/|folderview\?id=)([a-zA-Z0-9_-]+)/i
  );
  if (folderMatch?.[1]) return folderMatch[1];

  const openMatch = url.match(/drive\.google\.com\/open\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i);
  if (openMatch?.[1]) return openMatch[1];

  return '';
}

export function extractDriveFileId(url) {
  if (!isValidHttpUrl(url)) return '';
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  return fileMatch?.[1] || '';
}

export function getEmbedPreviewUrl(doc) {
  if (!doc) return '';
  if (isValidHttpUrl(doc.previewUrl)) return doc.previewUrl.trim();
  if (!isValidHttpUrl(doc.url)) return '';

  const folderId = extractDriveFolderId(doc.url);
  if (folderId) {
    return `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
  }

  const fileId = extractDriveFileId(doc.url);
  if (fileId) {
    return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
  }

  return doc.url.trim();
}
