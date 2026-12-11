import { useState } from 'react';
import { FolderOpen, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { RolerStore } from '@/hooks/useRoler';

export default function PresetDialog({ roler }: { roler: RolerStore }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');

  const handleSave = () => {
    if (roler.savePreset(name)) {
      setName('');
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" type="button">
          <FolderOpen className="mr-1" />
          Пресеты
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Составы пати</DialogTitle>
          <DialogDescription>
            Сохраняйте состав, чтобы не вводить ники каждый вечер.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2">
          <Input
            value={name}
            placeholder="Название состава"
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
            }}
          />
          <Button onClick={handleSave} disabled={!name.trim() || !roler.playersValid} type="button">
            <Save className="mr-1" />
            Сохранить
          </Button>
        </div>

        <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
          {roler.presets.length === 0 ? (
            <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
              Пресетов пока нет.
            </p>
          ) : (
            roler.presets.map((preset) => (
              <div
                key={preset.id}
                className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2"
              >
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => {
                    roler.applyPreset(preset);
                    setOpen(false);
                  }}
                >
                  <div className="truncate text-sm font-medium">{preset.name}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {preset.players.join(' · ')}
                  </div>
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={() => roler.deletePreset(preset.id)}
                  type="button"
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
