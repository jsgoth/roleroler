import { Info, Settings2 } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { WeightSettings } from '@/lib/types';

interface Props {
  settings: WeightSettings;
  onChange: (patch: Partial<WeightSettings>) => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function Help({ children }: { children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" className="text-muted-foreground/70 hover:text-muted-foreground">
          <Info className="h-3.5 w-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-[260px]">{children}</TooltipContent>
    </Tooltip>
  );
}

export default function SettingsPanel({ settings, onChange }: Props) {
  return (
    <Accordion type="single" collapsible className="rounded-xl border border-border bg-card px-4">
      <AccordionItem value="settings" className="border-0">
        <AccordionTrigger className="text-sm">
          <span className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-muted-foreground" />
            Настройки весов
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label htmlFor="decay">Коэффициент затухания</Label>
                <Help>
                  Насколько сильно падает шанс роли при повторах. 0 — повторы не влияют, 1 —
                  максимальное затухание.
                </Help>
              </div>
              <Input
                id="decay"
                type="number"
                min={0}
                max={1}
                step={0.05}
                value={settings.decay}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (!Number.isNaN(v)) onChange({ decay: clamp(v, 0, 1) });
                }}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>Формула затухания</Label>
                <Help>
                  «Экспонента» — decay^count (быстрее гасит повторы). «Линейная» — 1 / (1 +
                  decay·count) (мягче).
                </Help>
              </div>
              <Select
                value={settings.decayMode}
                onValueChange={(v) => onChange({ decayMode: v as WeightSettings['decayMode'] })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="exponential">Экспоненциальная (decay^n)</SelectItem>
                  <SelectItem value="linear">Линейная (1 / (1 + decay·n))</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>Учитывать историю</Label>
                <Help>Вся история либо только последние N роллов.</Help>
              </div>
              <Select
                value={settings.historyMode}
                onValueChange={(v) => onChange({ historyMode: v as WeightSettings['historyMode'] })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Вся история</SelectItem>
                  <SelectItem value="lastN">Последние N роллов</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {settings.historyMode === 'lastN' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="lastN">Последние N роллов</Label>
                  <Help>Сколько последних роллов учитывать при расчёте весов.</Help>
                </div>
                <Input
                  id="lastN"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={settings.lastN}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    if (!Number.isNaN(v)) onChange({ lastN: clamp(v, 1, 100) });
                  }}
                />
              </div>
            )}

            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="recovery">Восстановление давних ролей</Label>
                  <Help>
                    Лёгкая прибавка к весу ролей, которые долго не выпадали (кап — 10 раундов).
                  </Help>
                </div>
                <Switch
                  id="recovery"
                  checked={settings.recoveryEnabled}
                  onCheckedChange={(v) => onChange({ recoveryEnabled: v })}
                />
              </div>

              {settings.recoveryEnabled && (
                <div className="flex items-center gap-3 pt-1">
                  <Label htmlFor="recovery-coef" className="whitespace-nowrap">
                    Прибавка за раунд
                  </Label>
                  <Input
                    id="recovery-coef"
                    type="number"
                    min={0}
                    max={1}
                    step={0.01}
                    value={settings.recovery}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      if (!Number.isNaN(v)) onChange({ recovery: clamp(v, 0, 1) });
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
