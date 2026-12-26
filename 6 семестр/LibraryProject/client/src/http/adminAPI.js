import { $authHost } from './index';

export const fetchAdminStats = async () => {
  const { data } = await $authHost.get('admin/stats');
  return data;
};
