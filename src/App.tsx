import { Swords } from 'lucide-react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRoler } from '@/hooks/useRoler';
import RollTab from '@/components/RollTab';
import WeightMatrixTab from '@/components/WeightMatrixTab';
import HistoryTab from '@/components/HistoryTab';
import StatsTab from '@/components/StatsTab';

export default function App() {
  const roler = useRoler();

  return (
    <TooltipProvider delayDuration={200}>
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border/60 bg-card/40 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Swords className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight">Role Roler</h1>
              <p className="truncate text-xs text-muted-foreground">
                Случайные роли для Dota 2 · full party 5-stack
              </p>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 pb-20 pt-6">
          <Tabs defaultValue="roll" className="w-full">
            <TabsList className="grid w-full grid-cols-2 sm:inline-flex">
              <TabsTrigger value="roll">Ролл ролей</TabsTrigger>
              <TabsTrigger value="matrix">Матрица весов</TabsTrigger>
              <TabsTrigger value="history">История</TabsTrigger>
              <TabsTrigger value="stats">Статистика</TabsTrigger>
            </TabsList>

            <TabsContent value="roll">
              <RollTab roler={roler} />
            </TabsContent>
            <TabsContent value="matrix">
              <WeightMatrixTab matrix={roler.matrix} />
            </TabsContent>
            <TabsContent value="history">
              <HistoryTab history={roler.history} />
            </TabsContent>
            <TabsContent value="stats">
              <StatsTab stats={roler.stats} />
            </TabsContent>
          </Tabs>
        </main>

        <footer className="mx-auto max-w-5xl px-4 pb-8 text-center text-xs text-muted-foreground/60">
          Все данные хранятся локально в вашем браузере (localStorage).
        </footer>
      </div>
    </TooltipProvider>
  );
}
