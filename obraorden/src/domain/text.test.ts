import { escapeHtml, escapeHtmlMultiline, normalizeText, trimToNull, truncate } from './text';

describe('utilidades de texto', () => {
  it('normaliza acentos, mayúsculas y espacios', () => {
    expect(normalizeText('  Baño Público ')).toBe('bano publico');
    expect(normalizeText(null)).toBe('');
  });

  it('escapa los caracteres peligrosos del HTML', () => {
    expect(escapeHtml('<a href="x">Tom & Jerry\'s</a>')).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;'
    );
  });

  it('convierte los saltos de línea en <br />', () => {
    expect(escapeHtmlMultiline('uno\ndos')).toBe('uno<br />dos');
    expect(escapeHtmlMultiline('uno\r\ndos')).toBe('uno<br />dos');
  });

  it('recorta textos largos', () => {
    expect(truncate('abcdefghij', 5)).toBe('abcd…');
    expect(truncate('corto', 10)).toBe('corto');
  });

  it('convierte cadenas vacías en null', () => {
    expect(trimToNull('   ')).toBeNull();
    expect(trimToNull(null)).toBeNull();
    expect(trimToNull('  hola ')).toBe('hola');
  });
});
