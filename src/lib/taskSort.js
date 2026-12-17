const IMPORTANCE_RANK = {
  high: 3,
  medium: 2,
  low: 1,
};

/**
 * Sort tasks by priority:
 * 1. Importance (high -> medium -> low -> none)
 * 2. Date (earliest first; undated last)
 * 3. Time (earliest HH:mm first; untimed last)
 */
export function sortTasks(list = []) {
  return [...list].sort((a, b) => {
    const impA = IMPORTANCE_RANK[a.importance] || 0;
    const impB = IMPORTANCE_RANK[b.importance] || 0;
    if (impA !== impB) return impB - impA;

    const dateA = a.date || '9999-99-99';
    const dateB = b.date || '9999-99-99';
    if (dateA !== dateB) return dateA.localeCompare(dateB);

    const timeA = a.time || '99:99';
    const timeB = b.time || '99:99';
    if (timeA !== timeB) return timeA.localeCompare(timeB);

    return 0;
  });
}
