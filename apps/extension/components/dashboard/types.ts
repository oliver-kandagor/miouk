import type { Route } from '@miouk/core/dashboard/routes';
import type { DashMessages } from '@miouk/core/i18n/dashboard';
import type { DashboardActions, DashboardData } from './data';

/** What every dashboard page receives. */
export interface PageProps {
  d: DashMessages;
  data: DashboardData;
  actions: DashboardActions;
  route: Route;
}
