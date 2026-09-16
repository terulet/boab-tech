import { buildReportEmail, isLikelyEmail } from './email';
import { buildReportModel } from './report/model';
import { DEFAULT_REPORT_OPTIONS } from './report/options';
import { makeIssue, makeProject, makeVisit } from './testing/factories';

const GENERATED_AT = '2026-03-20T12:00:00.000Z';

function model(overrides: Parameters<typeof buildReportModel>[0]['issues'] = []) {
  return buildReportModel({
    project: makeProject({ name: 'Reforma Vivienda Centro' }),
    visit: makeVisit({ name: 'Visita 07', visitedAt: '2026-03-12T09:30:00.000Z' }),
    issues: overrides,
    photos: [],
    options: DEFAULT_REPORT_OPTIONS,
    generatedAt: GENERATED_AT,
  });
}

describe('validación de correo', () => {
  it('acepta direcciones con formato razonable', () => {
    expect(isLikelyEmail('estudio@ejemplo.com')).toBe(true);
    expect(isLikelyEmail('  eloi.garcia@obraorden.es  ')).toBe(true);
  });

  it('rechaza direcciones incompletas', () => {
    expect(isLikelyEmail('estudio@ejemplo')).toBe(false);
    expect(isLikelyEmail('estudio.com')).toBe(false);
    expect(isLikelyEmail('')).toBe(false);
    expect(isLikelyEmail('con espacio@ejemplo.com')).toBe(false);
  });
});

describe('correo del informe', () => {
  it('incluye el proyecto y la visita en el asunto', () => {
    const { subject } = buildReportEmail(model());
    expect(subject).toBe('Informe de visita · Reforma Vivienda Centro · Visita 07');
  });

  it('resume las incidencias en el cuerpo', () => {
    const issues = [
      makeIssue({ status: 'open', priority: 'critical' }),
      makeIssue({ status: 'resolved' }),
    ];
    const { body } = buildReportEmail(model(issues));
    expect(body).toContain('Incidencias: 2');
    expect(body).toContain('Pendientes: 1');
    expect(body).toContain('Críticas: 1');
  });

  it('añade el nombre del estudio como firma cuando se indica', () => {
    const { body } = buildReportEmail(model(), 'Estudio de ejemplo');
    expect(body.trim().endsWith('Estudio de ejemplo')).toBe(true);
  });

  it('no añade una firma vacía', () => {
    const withNull = buildReportEmail(model(), null);
    const withBlank = buildReportEmail(model(), '   ');
    expect(withNull.body).toBe(withBlank.body);
    expect(withNull.body.trim().endsWith('observaciones de la visita.')).toBe(true);
  });

  it('funciona sin visita, para un resumen de proyecto', () => {
    const withoutVisit = buildReportModel({
      project: makeProject({ name: 'Obra' }),
      visit: null,
      issues: [],
      photos: [],
      options: DEFAULT_REPORT_OPTIONS,
      generatedAt: GENERATED_AT,
    });
    const { subject, body } = buildReportEmail(withoutVisit);
    expect(subject).toContain('Resumen del proyecto');
    expect(body).toContain('Resumen del proyecto');
  });
});
