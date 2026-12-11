import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ROLE_BY_ID, ROLE_IDS, ROLES } from '@/lib/roles';
import type { MatrixData } from '@/hooks/useRoler';

function heatColor(hex: string, prob: number): string {
  const alpha = Math.min(0.4, Math.max(0.03, prob * 1.4));
  return `${hex}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0')}`;
}

export default function WeightMatrixTab({ matrix }: { matrix: MatrixData | null }) {
  if (!matrix) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <p className="text-muted-foreground">
            Заполните 5 уникальных никнеймов на вкладке «Ролл ролей», чтобы увидеть матрицу.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Матрица весов и шансов</CardTitle>
        <CardDescription>
          Для каждой пары «игрок → роль»: множитель веса, точная вероятность выпадения (по всем
          120 перестановкам) и счётчик выпадений.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 bg-card p-2 text-left font-medium text-muted-foreground">
                  Игрок
                </th>
                {ROLES.map((role) => (
                  <th
                    key={role.id}
                    className="whitespace-nowrap p-2 text-center font-semibold"
                    style={{ color: role.color }}
                  >
                    {role.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.players.map((player, i) => (
                <tr key={player}>
                  <td className="sticky left-0 bg-card p-2 font-medium">{player}</td>
                  {ROLE_IDS.map((roleId, j) => {
                    const role = ROLE_BY_ID[roleId];
                    const prob = matrix.marginals[i][j];
                    return (
                      <td
                        key={roleId}
                        className="p-2 text-center align-top"
                        style={{ backgroundColor: heatColor(role.color, prob) }}
                      >
                        <div className="font-semibold">{matrix.weights[i][j].toFixed(2)}×</div>
                        <div className="text-xs text-muted-foreground">
                          {(prob * 100).toFixed(1)}%
                        </div>
                        <div className="text-[11px] text-muted-foreground/80">
                          {matrix.counts[i][j]}×
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
