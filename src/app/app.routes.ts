import { Routes } from '@angular/router';
import { ConsoleLayoutComponent } from './shell/console-layout/console-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: ConsoleLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/console-home/console-home.component').then((m) => m.ConsoleHomeComponent),
      },
      {
        path: 'services/iam',
        loadComponent: () =>
          import('./pages/services/iam/iam-service.component').then((m) => m.IamServiceComponent),
      },
      {
        path: 'services/lambda',
        loadComponent: () =>
          import('./pages/services/lambda/lambda-service.component').then((m) => m.LambdaServiceComponent),
      },
      {
        path: 'services/s3',
        loadComponent: () =>
          import('./pages/services/s3/s3-service.component').then((m) => m.S3ServiceComponent),
      },
      {
        path: 'services/cloudwatch',
        loadComponent: () =>
          import('./pages/services/cloudwatch/cloudwatch-service.component').then(
            (m) => m.CloudwatchServiceComponent,
          ),
      },
      {
        path: 'services/sns',
        loadComponent: () =>
          import('./pages/services/sns/sns-service.component').then((m) => m.ContactServiceComponent),
      },
      {
        path: 'services/billing',
        loadComponent: () =>
          import('./pages/services/billing/billing-service.component').then((m) => m.BillingServiceComponent),
      },
      {
        path: 'services/architecture',
        loadComponent: () =>
          import('./pages/services/architecture/architecture-service.component').then(
            (m) => m.ArchitectureServiceComponent,
          ),
      },
      {
        path: 'cv',
        loadComponent: () =>
          import('./pages/classic-cv/classic-cv.component').then((m) => m.ClassicCvComponent),
      },
      { path: '**', redirectTo: '' },
    ],
  },
];
