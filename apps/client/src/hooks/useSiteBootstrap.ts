import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export function useSiteBootstrap() {
  return useQuery({
    queryKey: ['site', 'bootstrap'],
    queryFn: api.getBootstrap,
    staleTime: 5 * 60 * 1000,
  });
}
