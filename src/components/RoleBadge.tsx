import type { Role } from '@/lib/types';

export default function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium"
      style={{
        color: role.color,
        borderColor: `${role.color}66`,
        backgroundColor: `${role.color}1a`,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: role.color }} />
      {role.name}
    </span>
  );
}
