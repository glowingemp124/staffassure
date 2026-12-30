import { useSelector } from 'react-redux';

import { selectUser } from 'src/store/slices/userSlice';

import { getRoleHome } from '../utils';

export function useHomePath() {
  const user = useSelector(selectUser);
  return user ? getRoleHome(user.role) : '/';
}
