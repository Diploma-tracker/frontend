import { requireAdmin } from '@/app/config/router/guards';
import { Outlet, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/(app)/_app/design')({
  beforeLoad: requireAdmin,
  component: Outlet,
});
