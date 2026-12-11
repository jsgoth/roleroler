import { Card, CardContent } from '@/components/ui/card';
import { ROLE_BY_ID, ROLE_INDEX } from '@/lib/roles';
import { cn } from '@/lib/utils';
import type { RolerStore } from '@/hooks/useRoler';
import RoleBadge from '@/components/RoleBadge';

export default function ResultCards({ roler }: { roler: RolerStore }) {
  const { result, rolling, preview, players } = roler;
  if (!rolling && !result) return null;

  const shownPlayers = result?.players ?? players.map((p) => p.trim());
  const assignment = result?.assignment ?? preview ?? null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {shownPlayers.map((player, i) => {
        const roleId = assignment?.[i] ?? null;
        const role = roleId ? ROLE_BY_ID[roleId] : null;
        const roleIdx = roleId ? ROLE_INDEX[roleId] : -1;

        const weight = result && roleIdx >= 0 ? result.weights[i][roleIdx] : null;
        const chance = result && roleIdx >= 0 ? result.marginals[i][roleIdx] : null;
        const count = result && roleIdx >= 0 ? result.counts[i][roleIdx] : null;

        return (
          <Card
            key={`${player}-${i}`}
            className={cn('relative overflow-hidden transition-colors', rolling && 'role-rolling')}
            style={role ? { borderColor: `${role.color}55` } : undefined}
          >
            {role && (
              <div className="absolute inset-y-0 left-0 w-1" style={{ background: role.color }} />
            )}
            <CardContent className="space-y-2 p-4 pl-5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-semibold">{player}</span>
                {role && <RoleBadge role={role} />}
              </div>

              {role && !rolling && weight !== null && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>
                    Вес{' '}
                    <span className="font-medium text-foreground">{weight.toFixed(2)}×</span>
                  </span>
                  <span>
                    Шанс{' '}
                    <span className="font-medium text-foreground">
                      {((chance ?? 0) * 100).toFixed(1)}%
                    </span>
                  </span>
                  <span>
                    Была {count}×
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
