export const countByStatus = (items) => items.reduce((counts, { status }) => ({ ...counts, [status]: (counts[status] ?? 0) + 1 }), {});

export const listResponse = (items, { page = 1, limit = 10, keyword = '', status }, searchKeys) => {
  const term = keyword.trim().toLowerCase();
  const matches = items.filter((item) => searchKeys.some((key) => String(item[key]).toLowerCase().includes(term)));
  const filtered = status ? matches.filter((item) => item.status === status) : matches;

  return {
    data: filtered.slice((page - 1) * limit, page * limit),
    meta: { totalRecords: filtered.length, page, limit, counts: countByStatus(matches) },
  };
};
