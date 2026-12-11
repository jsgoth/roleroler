import { Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { RolerStore } from '@/hooks/useRoler';
import PresetDialog from '@/components/PresetDialog';

export default function PlayerInputs({ roler }: { roler: RolerStore }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">Состав пати</h3>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={roler.quickFill} type="button">
            <Wand2 className="mr-1" />
            Быстрое заполнение
          </Button>
          <PresetDialog roler={roler} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {roler.players.map((player, i) => (
          <div key={i} className="space-y-1.5">
            <Label htmlFor={`player-${i}`} className="text-muted-foreground">
              Игрок {i + 1}
            </Label>
            <Input
              id={`player-${i}`}
              value={player}
              placeholder={`Ник игрока ${i + 1}`}
              maxLength={32}
              autoComplete="off"
              onChange={(e) => roler.setPlayer(i, e.target.value)}
            />
          </div>
        ))}
      </div>

      {roler.validationMessage && (
        <p className="text-sm text-destructive">{roler.validationMessage}</p>
      )}
    </div>
  );
}
