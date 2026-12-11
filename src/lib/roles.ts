import type { Role, RoleId } from './types';

export const ROLES: Role[] = [
  {
    id: 'pos1',
    name: 'Керри',
    short: 'Pos 1',
    description: 'Carry — герой поздней игры, фармит всю карту.',
    color: '#f87171',
  },
  {
    id: 'pos2',
    name: 'Мид',
    short: 'Pos 2',
    description: 'Mid — соло-линия, задаёт темп и делает ротации.',
    color: '#fbbf24',
  },
  {
    id: 'pos3',
    name: 'Оффлейн',
    short: 'Pos 3',
    description: 'Offlane — инициатор, создаёт пространство для команды.',
    color: '#60a5fa',
  },
  {
    id: 'pos4',
    name: 'Семи-саппорт',
    short: 'Pos 4',
    description: 'Soft Support — роумер, помогает оффлейну.',
    color: '#34d399',
  },
  {
    id: 'pos5',
    name: 'Фулл-саппорт',
    short: 'Pos 5',
    description: 'Hard Support — саппорт керри, варды и стаки.',
    color: '#c084fc',
  },
];

export const ROLE_IDS: RoleId[] = ROLES.map((r) => r.id);

export const ROLE_BY_ID: Record<RoleId, Role> = Object.fromEntries(
  ROLES.map((r) => [r.id, r]),
) as Record<RoleId, Role>;

/** Индекс роли в массиве ROLE_IDS. */
export const ROLE_INDEX: Record<RoleId, number> = {
  pos1: 0,
  pos2: 1,
  pos3: 2,
  pos4: 3,
  pos5: 4,
};
