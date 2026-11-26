import type { User } from '@/modules/user';
import { redirect } from '@tanstack/react-router';

export const requireAdmin = ({
  context,
}: {
  context: { role: User['role'] };
}) => {
  if (context.role !== 'admin') throw redirect({ to: '/', replace: true });
};
