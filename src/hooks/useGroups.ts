import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchGroupById } from '@/services/backendService';
import { useCurrentUser } from './useCurrentUser';
import { GroupResponse } from '@/types/movie';

export const useGroups = () => {
  const queryClient = useQueryClient();
  const { data: userData, isLoading: loadingUser, isError: userFailed, refetch: refetchUser } = useCurrentUser();

  const groupIds = userData?.groups ?? [];

  const { data: groups = [], isLoading: loadingGroups, isError: groupsFailed, refetch: refetchGroups } = useQuery<GroupResponse[]>({
    queryKey: ['groups', groupIds],
    queryFn: () => Promise.all(groupIds.map((gId) => fetchGroupById(gId))),
    enabled: groupIds.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const refreshGroups = async () => {
    await queryClient.invalidateQueries({ queryKey: ['user'] });
    await queryClient.invalidateQueries({ queryKey: ['groups'] });
  };

  return {
    groups,
    loading: loadingUser || loadingGroups,
    // Not knowing is not the same as having none: when the account or its
    // groups could not be loaded, say so instead of offering to create one.
    failed: userFailed || groupsFailed,
    retry: () => {
      void refetchUser();
      void refetchGroups();
    },
    hasNoGroups: !loadingUser && !loadingGroups && !userFailed && !groupsFailed && groups.length === 0,
    refreshGroups,
  };
};
