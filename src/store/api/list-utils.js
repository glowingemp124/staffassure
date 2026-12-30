export const toListParams = ({ page = 0, limit = 10, search, ...filters }) => ({
  page: page + 1,
  limit,
  ...(search && { keyword: search }),
  ...filters,
});

export const toListResponse = (response) => ({
  data: response.data ?? [],
  meta: response.meta ?? {},
  total_length: response.meta?.totalRecords ?? 0,
});

export const toData = (response) => response.data;
