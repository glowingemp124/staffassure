import { useSearchParams } from 'react-router-dom';

import { useGetStaffOptionsQuery } from 'src/store/api/facility-admin-api';

/** Keeps the chosen employee in the URL, starting with the first active one. */
export const useStaffSelection = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data = [], error, refetch } = useGetStaffOptionsQuery();

  const options = data.filter(({ isInvited }) => !isInvited);
  const requested = searchParams.get('staff');
  const staffId = options.find(({ _id }) => _id === requested)?._id ?? options[0]?._id ?? '';

  return { options, staffId, error, refetch, onChange: (id) => setSearchParams({ staff: id }, { replace: true }) };
};
