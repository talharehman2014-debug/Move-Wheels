import serverless from 'serverless-http';
import { createApp } from '../../backend/src/app.ts';

const app = createApp();

export const handler = serverless(app, {
  binary: ['image/*', 'multipart/form-data'],
});
