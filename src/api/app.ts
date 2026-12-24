import { readFileSync } from 'node:fs';
import Fastify, { type FastifyInstance } from 'fastify';
import { EMPLOYEES } from '../data/employees.ts';
import { calculatePayslip } from '../payroll/rules.ts';
import type { PayslipInput } from '../payroll/types.ts';
import { renderPage } from '../web/page.ts';
import { findPayslip, SEEDED_MONTH } from './payslips.ts';
import { monthQuerySchema, previewBodySchema } from './schemas.ts';

const stylesheet = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');

export function buildApp(): FastifyInstance {
  // Payroll input must be exact: never coerce "100" to 100 or silently drop unknown fields.
  const app = Fastify({ ajv: { customOptions: { coerceTypes: false, removeAdditional: false } } });

  app.get('/api/employees', () =>
    EMPLOYEES.map(({ id, name, role, startDate }) => ({ id, name, role, startDate })),
  );

  app.get<{ Params: { id: string }; Querystring: { month?: string } }>(
    '/api/employees/:id/payslip',
    { schema: { querystring: monthQuerySchema } },
    (request, reply) => {
      const month = request.query.month ?? SEEDED_MONTH;
      const result = findPayslip(request.params.id, month);
      if (!result.found) return reply.code(404).send({ error: result.reason });
      return { employeeId: result.employee.id, month, ...result.payslip };
    },
  );

  app.post<{ Body: PayslipInput }>(
    '/api/payslips/preview',
    { schema: { body: previewBodySchema } },
    (request) => calculatePayslip(request.body),
  );

  app.get<{ Querystring: { employee?: string; month?: string } }>('/', (request, reply) => {
    const { employee, month = SEEDED_MONTH } = request.query;
    const selection = employee === undefined ? undefined : findPayslip(employee, month);
    return reply.type('text/html; charset=utf-8').send(renderPage(month, selection));
  });

  app.get('/styles.css', (_request, reply) => reply.type('text/css').send(stylesheet));

  return app;
}
