import { History, Skull, Trophy } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ROLE_BY_ID } from '@/lib/roles';
import { formatTimestamp } from '@/lib/format';
import type { HistoryRound } from '@/lib/types';
import RoleBadge from '@/components/RoleBadge';

export default function HistoryTab({ history }: { history: HistoryRound[] }) {
  if (history.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <History className="h-8 w-8 text-muted-foreground/50" />
          <p className="text-muted-foreground">Истории пока нет — сделайте первый ролл.</p>
        </CardContent>
      </Card>
    );
  }

  const reversed = [...history].reverse();

  return (
    <div className="space-y-3">
      {reversed.map((round) => (
        <Card key={round.round}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">Раунд #{round.round}</CardTitle>
              {round.outcome === 'win' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                  <Trophy className="h-3 w-3" /> Победа
                </span>
              )}
              {round.outcome === 'loss' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-400">
                  <Skull className="h-3 w-3" /> Поражение
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {formatTimestamp(round.timestamp)}
            </span>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {round.assignments.map((a) => (
              <div
                key={a.player}
                className="flex items-center gap-2 rounded-md border border-border bg-card px-2 py-1"
              >
                <span className="max-w-[140px] truncate text-sm font-medium">{a.player}</span>
                <span className="text-muted-foreground">→</span>
                <RoleBadge role={ROLE_BY_ID[a.role]} />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
