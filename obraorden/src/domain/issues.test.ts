import {
  countIssues,
  distinctValues,
  filterIssues,
  groupIssues,
  locationLabel,
  numberIssues,
  sortByCapture,
  sortByUrgency,
} from './issues';
import { makeIssue } from './testing/factories';

const REFERENCE = new Date('2026-03-20T12:00:00.000Z');

describe('filtrado de incidencias', () => {
  const issues = [
    makeIssue({ title: 'Grieta en pilar', status: 'open', priority: 'critical', floor: 'Planta 1' }),
    makeIssue({ title: 'Rodapié', status: 'resolved', priority: 'low', floor: 'Planta 2' }),
    makeIssue({ title: 'Humedad', status: 'in_progress', priority: 'high', area: 'Cocina' }),
    makeIssue({ title: 'Escombros', status: 'dismissed', priority: 'medium' }),
  ];

  it('devuelve todo cuando el filtro está vacío', () => {
    expect(filterIssues(issues, {})).toHaveLength(4);
  });

  it('filtra por estado', () => {
    expect(filterIssues(issues, { status: ['open', 'in_progress'] })).toHaveLength(2);
  });

  it('filtra solo las pendientes', () => {
    const pending = filterIssues(issues, { onlyPending: true });
    expect(pending.map((issue) => issue.title)).toEqual(['Grieta en pilar', 'Humedad']);
  });

  it('filtra por planta ignorando mayúsculas y acentos', () => {
    expect(filterIssues(issues, { floor: ['planta 1'] })).toHaveLength(1);
  });

  it('busca en título, descripción, ubicación y responsable', () => {
    const withText = [
      ...issues,
      makeIssue({ title: 'Otra', description: 'Revisar la bajante del patio' }),
      makeIssue({ title: 'Tercera', assignee: 'Fontanería Pérez' }),
    ];
    expect(filterIssues(withText, { search: 'bajante' })).toHaveLength(1);
    expect(filterIssues(withText, { search: 'perez' })).toHaveLength(1);
    expect(filterIssues(withText, { search: 'cocina' })).toHaveLength(1);
  });

  it('filtra las vencidas solo entre las que siguen sin resolver', () => {
    const list = [
      makeIssue({ title: 'Vencida', status: 'open', dueDate: '2026-03-01' }),
      makeIssue({ title: 'Vencida pero resuelta', status: 'resolved', dueDate: '2026-03-01' }),
      makeIssue({ title: 'En plazo', status: 'open', dueDate: '2026-04-01' }),
      makeIssue({ title: 'Sin fecha', status: 'open' }),
    ];
    const overdue = filterIssues(list, { onlyOverdue: true }, REFERENCE);
    expect(overdue.map((issue) => issue.title)).toEqual(['Vencida']);
  });
});

describe('ordenación de incidencias', () => {
  it('mantiene el orden de captura dentro de la visita', () => {
    const issues = [
      makeIssue({ title: 'C', sortOrder: 2 }),
      makeIssue({ title: 'A', sortOrder: 0 }),
      makeIssue({ title: 'B', sortOrder: 1 }),
    ];
    expect(sortByCapture(issues).map((issue) => issue.title)).toEqual(['A', 'B', 'C']);
  });

  it('coloca primero lo vencido, luego por estado, prioridad y fecha límite', () => {
    const issues = [
      makeIssue({ title: 'Baja en plazo', priority: 'low', dueDate: '2026-04-10' }),
      makeIssue({ title: 'Crítica en plazo', priority: 'critical', dueDate: '2026-04-10' }),
      makeIssue({ title: 'Media vencida', priority: 'medium', dueDate: '2026-03-01' }),
      makeIssue({ title: 'Resuelta crítica', priority: 'critical', status: 'resolved' }),
    ];

    expect(sortByUrgency(issues, REFERENCE).map((issue) => issue.title)).toEqual([
      'Media vencida',
      'Crítica en plazo',
      'Baja en plazo',
      'Resuelta crítica',
    ]);
  });

  it('prefiere la fecha límite más próxima a igualdad de prioridad', () => {
    const issues = [
      makeIssue({ title: 'Lejana', priority: 'high', dueDate: '2026-05-01' }),
      makeIssue({ title: 'Cercana', priority: 'high', dueDate: '2026-04-01' }),
      makeIssue({ title: 'Sin fecha', priority: 'high' }),
    ];
    expect(sortByUrgency(issues, REFERENCE).map((issue) => issue.title)).toEqual([
      'Cercana',
      'Lejana',
      'Sin fecha',
    ]);
  });
});

describe('recuentos', () => {
  it('cuenta por estado, vencidas y críticas pendientes', () => {
    const issues = [
      makeIssue({ status: 'open', priority: 'critical', dueDate: '2026-03-01' }),
      makeIssue({ status: 'in_progress', priority: 'high' }),
      makeIssue({ status: 'resolved', priority: 'critical' }),
      makeIssue({ status: 'dismissed' }),
    ];

    expect(countIssues(issues, REFERENCE)).toEqual({
      total: 4,
      open: 1,
      inProgress: 1,
      resolved: 1,
      dismissed: 1,
      pending: 2,
      overdue: 1,
      critical: 1,
    });
  });
});

describe('agrupación', () => {
  it('agrupa por planta y zona dejando «Sin ubicación» al final', () => {
    const issues = [
      makeIssue({ title: 'A', floor: 'Planta 1', area: 'Cocina' }),
      makeIssue({ title: 'B' }),
      makeIssue({ title: 'C', floor: 'Planta 1', area: 'Cocina' }),
      makeIssue({ title: 'D', floor: 'Cubierta' }),
    ];

    const groups = groupIssues(issues, 'location');
    expect(groups.map((group) => group.label)).toEqual([
      'Cubierta',
      'Planta 1 · Cocina',
      'Sin ubicación',
    ]);
    expect(groups[1]?.items).toHaveLength(2);
  });

  it('agrupa por responsable dejando «Sin responsable» al final', () => {
    const issues = [
      makeIssue({ assignee: 'Pintor' }),
      makeIssue({ assignee: null }),
      makeIssue({ assignee: 'Electricista' }),
    ];
    expect(groupIssues(issues, 'assignee').map((group) => group.label)).toEqual([
      'Electricista',
      'Pintor',
      'Sin responsable',
    ]);
  });

  it('describe la ubicación con las partes disponibles', () => {
    expect(locationLabel({ floor: 'Planta 1', area: 'Cocina' })).toBe('Planta 1 · Cocina');
    expect(locationLabel({ floor: 'Planta 1', area: null })).toBe('Planta 1');
    expect(locationLabel({ floor: null, area: null })).toBe('Sin ubicación');
  });
});

describe('utilidades de listado', () => {
  it('reúne los valores distintos sin duplicar por acentos o mayúsculas', () => {
    const issues = [
      makeIssue({ floor: 'Planta 1' }),
      makeIssue({ floor: 'planta 1' }),
      makeIssue({ floor: 'Cubierta' }),
      makeIssue({ floor: null }),
    ];
    expect(distinctValues(issues, 'floor')).toEqual(['Cubierta', 'Planta 1']);
  });

  it('numera las incidencias de forma estable por orden de captura', () => {
    const issues = [
      makeIssue({ id: 'b', sortOrder: 1 }),
      makeIssue({ id: 'a', sortOrder: 0 }),
      makeIssue({ id: 'c', sortOrder: 2 }),
    ];
    const numbers = numberIssues(issues);
    expect(numbers.get('a')).toBe(1);
    expect(numbers.get('b')).toBe(2);
    expect(numbers.get('c')).toBe(3);
  });
});
