
import { renderReportHtml } from './html';
import { buildReportModel, selectIssues } from './model';
import { DEFAULT_REPORT_OPTIONS, parseReportOptions, serializeReportOptions } from './options';
import { makeIssue, makePhoto, makeProject, makeVisit } from '../testing/factories';
import type { DimensionLine } from '../types';

const GENERATED_AT = '2026-03-20T12:00:00.000Z';

const issues = [
  makeIssue({
    id: 'i1',
    title: 'Fisura en el forjado',
    description: 'Fisura de 40 cm.',
    floor: 'Planta 1',
    area: 'Salón',
    priority: 'critical',
    status: 'open',
    assignee: 'Estructurista',
    dueDate: '2026-03-01',
    sortOrder: 0,
    internalNote: 'Avisar al cliente',
  }),
  makeIssue({
    id: 'i2',
    title: 'Rodapié sin colocar',
    floor: 'Planta 1',
    area: 'Pasillo',
    status: 'resolved',
    sortOrder: 1,
  }),
  makeIssue({ id: 'i3', title: 'Escombros', status: 'dismissed', sortOrder: 2 }),
  makeIssue({ id: 'i4', title: 'Cuadro eléctrico', status: 'in_progress', sortOrder: 3 }),
];

const photos = [
  makePhoto({ id: 'f1', issueId: 'i1', sortOrder: 1 }),
  makePhoto({ id: 'f2', issueId: 'i1', sortOrder: 0 }),
  makePhoto({ id: 'f3', issueId: 'i2', sortOrder: 0 }),
];

function build(overrides: Partial<typeof DEFAULT_REPORT_OPTIONS> = {}) {
  return buildReportModel({
    project: makeProject(),
    visit: makeVisit(),
    issues,
    photos,
    options: { ...DEFAULT_REPORT_OPTIONS, ...overrides },
    generatedAt: GENERATED_AT,
  });
}

describe('selección de incidencias del informe', () => {
  it('con «todas» incluye pendientes y resueltas, pero no descartadas', () => {
    const selected = selectIssues(issues, DEFAULT_REPORT_OPTIONS);
    expect(selected.map((issue) => issue.id)).toEqual(['i1', 'i2', 'i4']);
  });

  it('con «solo pendientes» excluye las resueltas si no se piden', () => {
    const selected = selectIssues(issues, {
      ...DEFAULT_REPORT_OPTIONS,
      scope: 'pending',
      includeResolved: false,
    });
    expect(selected.map((issue) => issue.id)).toEqual(['i1', 'i4']);
  });

  it('incluye las descartadas solo si se piden', () => {
    const selected = selectIssues(issues, { ...DEFAULT_REPORT_OPTIONS, includeDismissed: true });
    expect(selected.map((issue) => issue.id)).toContain('i3');
  });
});

describe('modelo del informe', () => {
  it('numera las incidencias sobre el total de la visita, no sobre el filtro', () => {
    const model = build({ scope: 'pending', includeResolved: false });
    const numbers = model.groups.flatMap((group) => group.items).map((issue) => issue.number);
    // i1 es la 1 y i4 la 4 aunque i2 e i3 queden fuera del informe.
    expect(numbers.sort()).toEqual([1, 4]);
  });

  it('agrupa por planta y zona y ordena las fotos por el orden manual', () => {
    const model = build();
    expect(model.groups.map((group) => group.label)).toEqual([
      'Planta 1 · Pasillo',
      'Planta 1 · Salón',
      'Sin ubicación',
    ]);

    const fisura = model.groups
      .flatMap((group) => group.items)
      .find((issue) => issue.id === 'i1');
    expect(fisura?.photos.map((photo) => photo.id)).toEqual(['f2', 'f1']);
  });

  it('puede agrupar por responsable', () => {
    const model = build({ groupBy: 'assignee' });
    expect(model.groups[0]?.label).toBe('Estructurista');
  });

  it('cuenta solo las incidencias incluidas', () => {
    const model = build();
    expect(model.counters.total).toBe(3);
    expect(model.counters.pending).toBe(2);
    expect(model.counters.overdue).toBe(1);
    expect(model.totalPhotos).toBe(3);
  });
});

describe('HTML del informe', () => {
  const resolver = (photoId: string) => ({
    src: `data:image/jpeg;base64,${photoId}`,
    width: 1200,
    height: 900,
  });

  it('genera un documento completo con cabecera, resumen e incidencias', () => {
    const html = renderReportHtml(build(), resolver);
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('Informe de visita de obra');
    expect(html).toContain('Reforma Vivienda Centro');
    expect(html).toContain('Fisura en el forjado');
    expect(html).toContain('Planta 1 · Salón');
    expect(html).toContain('Incidencia 1 · foto 1 de 2');
  });

  it('escapa el texto del usuario para no romper el HTML', () => {
    const model = buildReportModel({
      project: makeProject({ name: 'Obra <script>alert("x")</script>' }),
      visit: makeVisit(),
      issues: [
        makeIssue({
          id: 'x',
          title: 'Grieta en "muro" & pilar',
          description: '<b>negrita</b>\nsegunda línea',
        }),
      ],
      photos: [],
      options: DEFAULT_REPORT_OPTIONS,
      generatedAt: GENERATED_AT,
    });

    const html = renderReportHtml(model, resolver);
    expect(html).not.toContain('<script>alert');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('Grieta en &quot;muro&quot; &amp; pilar');
    expect(html).toContain('&lt;b&gt;negrita&lt;/b&gt;<br />segunda línea');
  });

  it('oculta la nota interna salvo que se pida incluirla', () => {
    expect(renderReportHtml(build(), resolver)).not.toContain('Avisar al cliente');
    expect(renderReportHtml(build({ includeInternalNotes: true }), resolver)).toContain(
      'Avisar al cliente'
    );
  });

  it('marca como vencida una incidencia pendiente fuera de plazo', () => {
    expect(renderReportHtml(build(), resolver)).toContain('Vencida');
  });

  it('omite la fecha límite cuando el usuario la desactiva', () => {
    const html = renderReportHtml(build({ includeDueDate: false }), resolver);
    expect(html).not.toContain('Fecha límite:');
  });

  it('cambia el ancho de las fotos según las columnas elegidas', () => {
    expect(renderReportHtml(build({ photosPerRow: 1 }), resolver)).toContain('.photo { width: 100%');
    expect(renderReportHtml(build({ photosPerRow: 2 }), resolver)).toContain(
      '.photo { width: calc(50% - 6px)'
    );
  });

  it('explica que no hay incidencias cuando la selección queda vacía', () => {
    const model = buildReportModel({
      project: makeProject(),
      visit: makeVisit(),
      issues: [],
      photos: [],
      options: DEFAULT_REPORT_OPTIONS,
      generatedAt: GENERATED_AT,
    });
    expect(renderReportHtml(model, resolver)).toContain('No hay incidencias que cumplan');
  });

  it('omite las imágenes que no se han podido resolver', () => {
    const html = renderReportHtml(build(), () => undefined);
    expect(html).not.toContain('<img src="data:');
    expect(html).toContain('Fisura en el forjado');
  });

  it('incluye las observaciones finales cuando las hay', () => {
    const html = renderReportHtml(build({ closingNotes: 'Próxima visita en dos semanas.' }), resolver);
    expect(html).toContain('Observaciones finales');
    expect(html).toContain('Próxima visita en dos semanas.');
  });
});

describe('cotas del croquis en el informe', () => {
  const resolver = () => ({ src: 'data:image/jpeg;base64,x', width: 1200, height: 900 });

  function withSketch(lines: DimensionLine[]) {
    return buildReportModel({
      project: makeProject(),
      visit: makeVisit(),
      issues: [makeIssue({ id: 'i1', title: 'Fachada norte', sortOrder: 0 })],
      photos: [
        makePhoto({
          id: 'f1',
          issueId: 'i1',
          width: 1200,
          height: 900,
          sketch: { lines },
        }),
      ],
      options: DEFAULT_REPORT_OPTIONS,
      generatedAt: GENERATED_AT,
    });
  }

  const line: DimensionLine = {
    id: 'c1',
    x1: 0.1,
    y1: 0.5,
    x2: 0.6,
    y2: 0.5,
    meters: 3.45,
    label: null,
  };

  it('dibuja un SVG con la línea y la medida cuando la foto tiene cotas', () => {
    const html = renderReportHtml(withSketch([line]), resolver);
    expect(html).toContain('<svg class="cotas"');
    expect(html).toContain('viewBox="0 0 1200 900"');
    expect(html).toContain('3,45 m');
  });

  it('no dibuja ningún SVG cuando la foto no tiene medidas', () => {
    const html = renderReportHtml(withSketch([]), resolver);
    expect(html).not.toContain('<svg class="cotas"');
  });

  it('marca en el pie de foto que la fotografía lleva medidas', () => {
    const html = renderReportHtml(withSketch([line]), resolver);
    expect(html).toContain('foto 1 de 1 · con medidas');
  });

  it('no dibuja el SVG si no se conocen las dimensiones de la foto', () => {
    const model = buildReportModel({
      project: makeProject(),
      visit: makeVisit(),
      issues: [makeIssue({ id: 'i1', title: 'Fachada', sortOrder: 0 })],
      photos: [
        makePhoto({ id: 'f1', issueId: 'i1', width: null, height: null, sketch: { lines: [line] } }),
      ],
      options: DEFAULT_REPORT_OPTIONS,
      generatedAt: GENERATED_AT,
    });
    expect(renderReportHtml(model, resolver)).not.toContain('<svg class="cotas"');
  });

  it('escapa cualquier valor extremo de la medida sin romper el HTML', () => {
    const html = renderReportHtml(withSketch([{ ...line, meters: 12.5 }]), resolver);
    expect(html).toContain('12,50 m');
  });
});

describe('opciones del informe', () => {
  it('serializa y recupera las opciones', () => {
    const options = { ...DEFAULT_REPORT_OPTIONS, groupBy: 'assignee' as const, photosPerRow: 1 as const };
    expect(parseReportOptions(serializeReportOptions(options))).toEqual(options);
  });

  it('vuelve a los valores por defecto ante un JSON inválido o vacío', () => {
    expect(parseReportOptions('{esto no es json')).toEqual(DEFAULT_REPORT_OPTIONS);
    expect(parseReportOptions(null)).toEqual(DEFAULT_REPORT_OPTIONS);
  });

  it('completa las claves que falten en un JSON antiguo', () => {
    expect(parseReportOptions('{"photosPerRow":1}').groupBy).toBe(DEFAULT_REPORT_OPTIONS.groupBy);
  });
});
