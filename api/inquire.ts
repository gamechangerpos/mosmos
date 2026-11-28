// Vercel Serverless API Route: /api/inquire
// Alias for /api/submit-form — routes all inquiries through the unified dual-dispatch pipeline

import submitFormHandler from './submit-form';

export default submitFormHandler;
