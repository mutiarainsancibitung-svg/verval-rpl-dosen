export function formatPercentage(completed, total) {
  if (!total || total <= 0) return 0;
  return Math.round((completed / total) * 100);
}

export function countFilledCategoryScores(scoresArray) {
  if (!Array.isArray(scoresArray)) return 0;
  return scoresArray.filter((val) => val === 70 || val === 80 || val === 90).length;
}

export function isCategoryComplete(scoresArray) {
  return countFilledCategoryScores(scoresArray) === 3;
}

export function computeStudentSummary(scoresByCategory, categoryIds) {
  let completedIndicators = 0;
  for (const id of categoryIds) {
    completedIndicators += countFilledCategoryScores(scoresByCategory?.[id]);
  }
  const totalIndicators = categoryIds.length * 3;
  const progress = formatPercentage(completedIndicators, totalIndicators);
  const complete = totalIndicators > 0 && completedIndicators === totalIndicators;

  return {
    completedIndicators,
    totalIndicators,
    progress,
    complete,
    status: complete ? 'Selesai' : 'Belum selesai',
  };
}
