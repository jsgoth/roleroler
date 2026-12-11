import { BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ROLE_BY_ID, ROLE_IDS } from '@/lib/roles';
import { totalGames, totalWins, winRate, type PlayerRoleStats } from '@/lib/stats';
import { cn } from '@/lib/utils';

function winRateColor(rate: number | null): string {
  if (rate === null) return 'text-muted-foreground';
  if (rate >= 0.6) return 'text-emerald-400';
  if (rate >= 0.45) return 'text-amber-400';
  return 'text-red-400';
}

export default function StatsTab({ stats }: { stats: PlayerRoleStats }) {
  if (stats.players.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <BarChart3 className="h-8 w-8 text-muted-foreground/50" />
          <p className="max-w-sm text-muted-foreground">
            Статистики пока нет. Сделайте ролл и после игры нажмите «Выиграли» или «Проиграли».
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Статистика по ролям</CardTitle>
          <CardDescription>
            Победы / игры на каждой роли. Учитываются только матчи с отмеченным исходом.
          </CardDescription>
        </CardHeader>
      </Card>

      {stats.players.map((player) => {
        const p = stats.perPlayer[player];
        const games = totalGames(p);
        const wins = totalWins(p);
        const overall = winRate(games, wins);
        return (
          <Card key={player}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div className="space-y-1">
                <CardTitle className="text-base">{player}</CardTitle>
                <CardDescription>
                  {games} игр · {wins} побед
                </CardDescription>
              </div>
              {overall !== null && (
                <span className={cn('text-2xl font-bold', winRateColor(overall))}>
                  {Math.round(overall * 100)}%
                </span>
              )}
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {ROLE_IDS.map((roleId) => {
                  const role = ROLE_BY_ID[roleId];
                  const s = p[roleId];
                  const rate = winRate(s.games, s.wins);
                  return (
                    <div
                      key={roleId}
                      className="rounded-lg border bg-background/40 p-3"
                      style={{ borderColor: `${role.color}44` }}
                    >
                      <div
                        className="flex items-center gap-1.5 text-xs font-semibold"
                        style={{ color: role.color }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: role.color }}
                        />
                        {role.short}
                      </div>
                      {s.games === 0 ? (
                        <div className="mt-2 text-sm text-muted-foreground">нет игр</div>
                      ) : (
                        <>
                          <div className={cn('mt-1.5 text-lg font-bold', winRateColor(rate))}>
                            {Math.round((rate ?? 0) * 100)}%
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {s.wins} / {s.games}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
