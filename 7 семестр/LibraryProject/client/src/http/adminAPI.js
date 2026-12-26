import { $authHost } from './index';

export const fetchAdminStats = async (period = 'week') => {
  const { data } = await $authHost.get('admin/stats', { params: { period } });
  return data;
};
