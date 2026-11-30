import type { Route } from '@memotic/core/dashboard/routes';
import type { DashMessages } from '@memotic/core/i18n/dashboard';
import type { DashboardActions, DashboardData } from './data';

/** What every dashboard page receives. */
export interface PageProps {
  d: DashMessages;
  data: DashboardData;
  actions: DashboardActions;
  route: Route;
}
