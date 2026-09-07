import { localSuggestionProvider, suggestFromText } from './localRules';

const REFERENCE = new Date(2026, 2, 20);

describe('sugerencias locales basadas en reglas', () => {
  it('propone un título a partir de la primera frase', () => {
    const result = suggestFromText({ text: 'humedad en el techo. Revisar el sellado.' });
    expect(result.title?.value).toBe('Humedad en el techo');
    expect(result.title?.confidence).toBeLessThan(1);
  });

  it('detecta la planta escrita en el texto', () => {
    expect(suggestFromText({ text: 'Fisura en la planta 2' }).floor?.value).toBe('Planta 2');
    expect(suggestFromText({ text: 'Grieta en planta baja' }).floor?.value).toBe('Planta baja');
    expect(suggestFromText({ text: 'Gotera en la cubierta' }).floor?.value).toBe('Cubierta');
  });

  it('reutiliza la nomenclatura ya usada en el proyecto', () => {
    const result = suggestFromText({
      text: 'Falta rodapié en el pasillo del ático',
      knownAreas: ['Pasillo norte', 'Pasillo'],
      knownAssignees: ['Carpintero Ruiz'],
    });
    expect(result.area?.value).toBe('Pasillo');
    expect(result.area?.reason).toContain('proyecto');
  });

  it('deduce categoría y prioridad por palabras clave', () => {
    const result = suggestFromText({ text: 'Hay una filtración urgente en el baño' });
    expect(result.category?.value).toBe('humedad');
    expect(result.priority?.value).toBe('critical');
    expect(result.area?.value).toBe('Baño');
  });

  it('interpreta expresiones temporales sencillas', () => {
    expect(suggestFromText({ text: 'Corregir hoy', reference: REFERENCE }).dueDate?.value).toBe(
      '2026-03-20'
    );
    expect(suggestFromText({ text: 'Resolver mañana', reference: REFERENCE }).dueDate?.value).toBe(
      '2026-03-21'
    );
    expect(
      suggestFromText({ text: 'Revisar en 5 días', reference: REFERENCE }).dueDate?.value
    ).toBe('2026-03-25');
    expect(
      suggestFromText({ text: 'Lo vemos la semana que viene', reference: REFERENCE }).dueDate?.value
    ).toBe('2026-03-27');
  });

  it('no inventa nada cuando el texto no dice nada útil', () => {
    const result = suggestFromText({ text: '' });
    expect(result.title).toBeUndefined();
    expect(result.floor).toBeUndefined();
    expect(result.category).toBeUndefined();
    expect(result.dueDate).toBeUndefined();
  });

  it('acompaña cada sugerencia de un motivo legible', () => {
    const result = suggestFromText({ text: 'Grieta en el pilar de la planta 1' });
    expect(result.floor?.reason).toMatch(/planta 1/i);
    expect(result.category?.reason).toMatch(/pilar|grieta/i);
  });
});

describe('proveedor por defecto', () => {
  it('es local y no usa la red', () => {
    expect(localSuggestionProvider.usesNetwork).toBe(false);
    expect(localSuggestionProvider.id).toBe('local-rules');
  });

  it('cumple la interfaz asíncrona de sugerencias', async () => {
    const result = await localSuggestionProvider.suggestForIssue({
      text: 'Barandilla suelta, peligro en la escalera',
    });
    expect(result.category?.value).toBe('seguridad');
    expect(result.priority?.value).toBe('critical');
  });
});
