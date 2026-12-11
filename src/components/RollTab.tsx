import { useState } from 'react';
import { Check, Copy, Dices, RotateCcw, Skull, Trash2, Trophy, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import type { RolerStore } from '@/hooks/useRoler';
import { formatRollResult } from '@/lib/format';
import { cn } from '@/lib/utils';
import PlayerInputs from '@/components/PlayerInputs';
import ResultCards from '@/components/ResultCards';
import SettingsPanel from '@/components/SettingsPanel';

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

export default function RollTab({ roler }: { roler: RolerStore }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!roler.result) return;
    const ok = await copyToClipboard(
      formatRollResult(roler.result.players, roler.result.assignment),
    );
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Состав и ролл</CardTitle>
          <CardDescription>
            Введите 5 никнеймов — каждый получит ровно одну из 5 ролей.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PlayerInputs roler={roler} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="lg"
              onClick={roler.roll}
              disabled={!roler.playersValid || roler.rolling}
              className="min-w-[180px]"
            >
              <Dices className={roler.rolling ? 'animate-spin' : ''} />
              {roler.rolling ? 'Роллим…' : 'Зароллить роли'}
            </Button>

            <Button
              variant="outline"
              onClick={handleCopy}
              disabled={!roler.result}
              type="button"
            >
              {copied ? <Check className="text-emerald-400" /> : <Copy />}
              {copied ? 'Скопировано' : 'Скопировать'}
            </Button>

            <Button
              variant="outline"
              onClick={roler.rollback}
              disabled={roler.rolling || (roler.history.length === 0 && !roler.result)}
              type="button"
            >
              <Undo2 />
              Откатить
            </Button>
          </div>

          {roler.result && (
            <p className="text-xs text-muted-foreground">
              Вероятность именно этой раскладки:{' '}
              <span className="font-medium text-foreground">
                {(roler.result.probability * 100).toFixed(2)}%
              </span>{' '}
              (по всем 120 перестановкам S₅).
            </p>
          )}

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" type="button">
                  <RotateCcw />
                  Очистить историю
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Очистить историю?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Все веса вернутся к базовым (1.0), а прошлые роллы будут удалены. Ники и
                    настройки сохранятся.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Отмена</AlertDialogCancel>
                  <AlertDialogAction onClick={roler.resetHistory}>Очистить</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" type="button">
                  <Trash2 />
                  Сбросить всё
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Сбросить всё?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Будут удалены история, составы, настройки и никнеймы. Действие необратимо.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Отмена</AlertDialogCancel>
                  <AlertDialogAction onClick={roler.resetAll}>Сбросить</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      <ResultCards roler={roler} />

      {roler.result && (
        <Card>
          <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">Как прошла игра?</h3>
              <p className="text-xs text-muted-foreground">
                Отметьте исход матча — он сохранится в статистике по ролям.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={roler.currentOutcome === 'win' ? 'default' : 'outline'}
                className={cn(
                  'min-w-[130px]',
                  roler.currentOutcome === 'win' &&
                    'bg-emerald-600 text-white hover:bg-emerald-600/90',
                )}
                onClick={() => roler.recordOutcome('win')}
              >
                <Trophy />
                {roler.currentOutcome === 'win' ? 'Победа!' : 'Выиграли'}
              </Button>
              <Button
                type="button"
                variant={roler.currentOutcome === 'loss' ? 'default' : 'outline'}
                className={cn(
                  'min-w-[130px]',
                  roler.currentOutcome === 'loss' && 'bg-red-600 text-white hover:bg-red-600/90',
                )}
                onClick={() => roler.recordOutcome('loss')}
              >
                <Skull />
                {roler.currentOutcome === 'loss' ? 'Поражение' : 'Проиграли'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <SettingsPanel settings={roler.settings} onChange={roler.updateSettings} />
    </div>
  );
}
