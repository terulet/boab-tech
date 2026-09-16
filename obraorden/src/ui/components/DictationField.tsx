import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { useVoiceDictation } from '@/state/useVoiceDictation';
import { notify } from '@/ui/confirm';

import { spacing } from '../theme';
import { Button } from './Button';
import { Field, type FieldProps } from './Field';
import { AppText } from './Text';

export interface DictationFieldProps extends Omit<FieldProps, 'multiline' | 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (text: string) => void;
}

/**
 * Un campo de texto multilínea con un botón de dictado por voz debajo. Lo
 * reconocido se añade a lo que ya hubiera escrito, nunca lo sustituye, así
 * que se puede alternar entre teclear y dictar sin perder nada.
 *
 * El reconocimiento en sí vive en `useVoiceDictation`; este componente solo
 * decide cómo se ve (el campo, la vista previa de lo que se está diciendo y
 * el botón) y qué hacer con el resultado y con un posible error.
 */
export function DictationField({ value, onChangeText, testID, ...rest }: DictationFieldProps) {
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  });

  const appendTranscript = useCallback(
    (text: string) => {
      const current = valueRef.current.trim();
      onChangeText(current.length > 0 ? `${current} ${text}` : text);
    },
    [onChangeText]
  );

  const handleError = useCallback((message: string) => {
    notify('No se ha podido dictar', message);
  }, []);

  const dictation = useVoiceDictation({ onFinalResult: appendTranscript, onError: handleError });
  const listening = dictation.status === 'listening';

  return (
    <View>
      <Field {...rest} value={value} onChangeText={onChangeText} multiline testID={testID} />

      {listening && dictation.interimText ? (
        <AppText variant="caption" muted style={styles.interim}>
          «{dictation.interimText}…»
        </AppText>
      ) : null}

      <Button
        label={listening ? 'Detener dictado' : 'Dictar'}
        icon={<AppText>{listening ? '⏹️' : '🎙️'}</AppText>}
        variant={listening ? 'danger' : 'secondary'}
        onPress={dictation.toggle}
        accessibilityHint={
          listening
            ? 'Termina el dictado y añade lo reconocido al texto'
            : 'Reconoce lo que digas por el micrófono y lo añade al texto'
        }
        testID={testID ? `${testID}-dictar` : undefined}
      />
    </View>
  );
}

// El espacio hasta el siguiente campo ya lo pone `Field` (su propio
// `marginBottom`); aquí solo hace falta acercar la vista previa al campo.
const styles = StyleSheet.create({
  interim: { marginTop: -spacing.sm, marginBottom: spacing.sm, fontStyle: 'italic' },
});
