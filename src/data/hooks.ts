import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../state/store';
import {
  activatePremium,
  addCoinToCollection,
  fetchCatalog,
  fetchProfile,
  fetchUserCoins,
} from './api';
import { Coin } from './types';

export function useCatalog() {
  return useQuery({ queryKey: ['catalog'], queryFn: fetchCatalog, staleTime: 5 * 60_000 });
}

export function useUserCoins() {
  const session = useApp((s) => s.session);
  return useQuery({
    queryKey: ['coins', session?.user.id ?? 'anon'],
    queryFn: fetchUserCoins,
    enabled: !!session,
  });
}

export function useProfile() {
  const session = useApp((s) => s.session);
  return useQuery({
    queryKey: ['profile', session?.user.id ?? 'anon'],
    queryFn: () => fetchProfile(session!.user.id),
    enabled: !!session,
  });
}

export function useAddToCollection() {
  const queryClient = useQueryClient();
  const session = useApp((s) => s.session);
  const setCurrentCoin = useApp((s) => s.setCurrentCoin);
  const showToast = useApp((s) => s.showToast);
  return useMutation({
    mutationFn: (coin: Coin) => addCoinToCollection(coin, session!.user.id),
    onSuccess: (saved) => {
      setCurrentCoin(saved);
      queryClient.invalidateQueries({ queryKey: ['coins'] });
      showToast('Added to collection — ' + saved.name);
    },
    onError: (e) => showToast(e instanceof Error ? e.message : 'Could not add coin'),
  });
}

export function useActivatePremium() {
  const queryClient = useQueryClient();
  const session = useApp((s) => s.session);
  return useMutation({
    mutationFn: () => activatePremium(session!.user.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });
}
