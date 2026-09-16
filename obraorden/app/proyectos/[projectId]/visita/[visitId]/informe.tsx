import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { listIssuesByVisit } from '@/data/repositories/issues';
import { listPhotosByVisit } from '@/data/repositories/photos';
import { getProject } from '@/data/repositories/projects';
import { createReport, getLastReportForVisit } from '@/data/repositories/reports';
import { getStudioProfile } from '@/data/repositories/studioProfile';
import { getVisit } from '@/data/repositories/visits';
import { formatDateTime } from '@/domain/dates';
import { buildReportEmail } from '@/domain/email';
import { buildReportModel } from '@/domain/report/model';
import {
  DEFAULT_REPORT_OPTIONS,
  serializeReportOptions,
  type ReportOptions,
} from '@/domain/report/options';
import { sendReportEmail } from '@/files/mailer';
import { buildReportHtml, generateReportPdf, shareReport } from '@/files/reportService';
import { useDatabase, useQuery } from '@/state/DatabaseProvider';
import { Button } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { Chip } from '@/ui/components/Chip';
import { DataGate } from '@/ui/components/DataGate';
import { EmptyState } from '@/ui/components/EmptyState';
import { Field } from '@/ui/components/Field';
import { HtmlPreview } from '@/ui/components/HtmlPreview';
import { OptionGroup } from '@/ui/components/OptionGroup';
import { LoadingState, Screen } from '@/ui/components/Screen';
import { SectionHeader } from '@/ui/components/SectionHeader';
import { StatPills } from '@/ui/components/StatPills';
import { AppText } from '@/ui/components/Text';
import { notify } from '@/ui/confirm';
import { spacing } from '@/ui/theme';

interface Props {
  projectId: string;
  visitId: string;
}

function ReportScreen({ projectId, visitId }: Props) {
  const router = useRouter();
  const { mutate } = useDatabase();

  const { data: project } = useQuery((driver) => getProject(driver, projectId), [projectId]);
  const { data: visit, loading } = useQuery((driver) => getVisit(driver, visitId), [visitId]);
  const { data: issues } = useQuery((driver) => listIssuesByVisit(driver, visitId), [visitId]);
  const { data: photos } = useQuery((driver) => listPhotosByVisit(driver, visitId), [visitId]);
  const { data: lastReport } = useQuery(
    (driver) => getLastReportForVisit(driver, visitId),
    [visitId]
  );
  const { data: profile } = useQuery((driver) => getStudioProfile(driver), []);

  const [options, setOptions] = useState<ReportOptions>(DEFAULT_REPORT_OPTIONS);
  const [preview, setPreview] = useState<string | null>(null);
  const [building, setBuilding] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedUri, setGeneratedUri] = useState<string | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);

  const model = useMemo(() => {
    if (!project || !visit) return null;
    return buildReportModel({
      project,
      visit,
      issues: issues ?? [],
      photos: photos ?? [],
      options,
    });
  }, [project, visit, issues, photos, options]);

  if (loading && !visit) {
    return (
      <Screen scroll={false}>
        <LoadingState />
      </Screen>
    );
  }

  if (!project || !visit || !model) {
    return (
      <Screen>
        <EmptyState
          title="Visita no encontrada"
          description="No se puede generar el informe porque la visita ya no existe."
          actionLabel="Volver a proyectos"
          onAction={() => router.replace('/proyectos')}
        />
      </Screen>
    );
  }

  const set = <K extends keyof ReportOptions>(key: K, value: ReportOptions[K]) => {
    setOptions((current) => ({ ...current, [key]: value }));
    setPreview(null);
    setGeneratedUri(null);
  };

  const buildPreview = async () => {
    setBuilding(true);
    try {
      setPreview(await buildReportHtml(model));
    } catch (caught) {
      notify(
        'No se ha podido preparar la vista previa',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setBuilding(false);
    }
  };

  const generate = async () => {
    setGenerating(true);
    try {
      const report = await generateReportPdf(model);
      await mutate((driver) =>
        createReport(driver, {
          projectId: project.id,
          visitId: visit.id,
          localUri: report.uri,
          options: serializeReportOptions(options),
        })
      );
      // No se comparte automáticamente: el usuario elige a continuación si lo
      // envía por correo o lo comparte por el menú del sistema.
      setGeneratedUri(report.uri);
    } catch (caught) {
      notify(
        'No se ha podido generar el informe',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const share = async () => {
    if (!generatedUri) return;
    try {
      const result = await shareReport(generatedUri);
      if (!result.shared && result.message) notify('No se puede compartir', result.message);
    } catch (caught) {
      notify(
        'No se ha podido compartir el informe',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    }
  };

  const sendEmail = async () => {
    if (!generatedUri) return;
    setSendingEmail(true);
    try {
      const { subject, body } = buildReportEmail(model, profile?.name ?? project.studioName);
      const result = await sendReportEmail({
        recipients: profile?.email ? [profile.email] : [],
        subject,
        body,
        attachments: [generatedUri],
      });
      if (result.status === 'unavailable' || result.status === 'error') {
        notify('No se ha podido abrir el correo', result.message);
      }
    } catch (caught) {
      notify(
        'No se ha podido abrir el correo',
        caught instanceof Error ? caught.message : 'Inténtalo de nuevo.'
      );
    } finally {
      setSendingEmail(false);
    }
  };

  const includedCount = model.groups.reduce((total, group) => total + group.items.length, 0);

  return (
    <>
      <Stack.Screen options={{ title: 'Informe de visita' }} />

      <Screen
        footer={
          <>
            {generatedUri ? (
              <>
                <Button
                  label="Enviar por email"
                  size="large"
                  loading={sendingEmail}
                  onPress={sendEmail}
                  testID="enviar-email"
                />
                <View style={styles.footerRow}>
                  <Button
                    label="Compartir de nuevo"
                    variant="secondary"
                    style={styles.footerButton}
                    onPress={share}
                  />
                  <Button
                    label="Generar de nuevo"
                    variant="ghost"
                    style={styles.footerButton}
                    loading={generating}
                    onPress={generate}
                  />
                </View>
              </>
            ) : (
              <Button
                label="Generar informe"
                size="large"
                loading={generating}
                onPress={generate}
                testID="generar-informe"
              />
            )}
            <Button
              label={preview ? 'Actualizar vista previa' : 'Ver vista previa'}
              variant="secondary"
              loading={building}
              onPress={buildPreview}
              testID="ver-vista-previa"
            />
          </>
        }>
        <Card>
          <AppText variant="label" muted>
            {project.name.toUpperCase()}
          </AppText>
          <AppText variant="heading" style={styles.title}>
            {visit.name?.trim() || 'Visita de obra'}
          </AppText>
          <AppText variant="caption" muted>
            {formatDateTime(visit.visitedAt)}
          </AppText>
          {lastReport ? (
            <AppText variant="caption" muted style={styles.lastReport}>
              Último informe generado el {formatDateTime(lastReport.generatedAt)}.
            </AppText>
          ) : null}
        </Card>

        <StatPills
          stats={[
            { label: 'Incluidas', value: includedCount },
            { label: 'Pendientes', value: model.counters.pending, tone: 'warning' },
            { label: 'Críticas', value: model.counters.critical, tone: 'danger' },
            { label: 'Fotos', value: model.totalPhotos, tone: 'action' },
          ]}
        />

        <SectionHeader title="Opciones del informe" />

        <OptionGroup
          label="Incidencias incluidas"
          options={[
            { value: 'pending', label: 'Solo pendientes' },
            { value: 'all', label: 'Todas' },
          ]}
          value={options.scope}
          onChange={(value) => set('scope', value)}
          testID="ambito"
        />

        <View style={styles.toggles}>
          <Chip
            label="Incluir resueltas"
            selected={options.includeResolved}
            onPress={() => set('includeResolved', !options.includeResolved)}
          />
          <Chip
            label="Incluir descartadas"
            selected={options.includeDismissed}
            onPress={() => set('includeDismissed', !options.includeDismissed)}
          />
          <Chip
            label="Incluir fecha límite"
            selected={options.includeDueDate}
            onPress={() => set('includeDueDate', !options.includeDueDate)}
          />
          <Chip
            label="Incluir notas internas"
            selected={options.includeInternalNotes}
            onPress={() => set('includeInternalNotes', !options.includeInternalNotes)}
          />
        </View>

        <OptionGroup
          label="Agrupar por"
          options={[
            { value: 'location', label: 'Planta y zona' },
            { value: 'assignee', label: 'Responsable' },
          ]}
          value={options.groupBy}
          onChange={(value) => set('groupBy', value)}
          testID="agrupacion"
        />

        <OptionGroup
          label="Fotografías por fila"
          options={[
            { value: '1', label: 'Una por fila' },
            { value: '2', label: 'Dos por fila' },
          ]}
          value={String(options.photosPerRow)}
          onChange={(value) => set('photosPerRow', value === '1' ? 1 : 2)}
          testID="fotos-por-fila"
        />

        <Field
          label="Observaciones finales"
          value={options.closingNotes}
          onChangeText={(text) => set('closingNotes', text)}
          placeholder="Conclusiones, próximos pasos, acuerdos…"
          multiline
          hint="Aparecerán al final del PDF. Puedes dictarlas con el micrófono del teclado."
        />

        {includedCount === 0 ? (
          <EmptyState
            title="El informe saldría vacío"
            description="Con las opciones actuales no se incluye ninguna incidencia. Cambia el ámbito o añade incidencias a la visita."
          />
        ) : null}

        {preview ? (
          <View>
            <SectionHeader title="Vista previa" subtitle="Así se verá el PDF antes de compartirlo" />
            <HtmlPreview html={preview} />
          </View>
        ) : null}

        {generatedUri ? (
          <Card>
            <AppText variant="subheading">Informe generado</AppText>
            <AppText variant="caption" muted style={styles.lastReport}>
              «Enviar por email» lo abre ya con{' '}
              {profile?.email ? `«${profile.email}» como destinatario` : 'el destinatario que escribas'}{' '}
              y el informe adjunto. Si el dispositivo no puede enviarlo así, usa «Compartir de
              nuevo» para hacerlo por mensajería o guardarlo en Archivos.
            </AppText>
          </Card>
        ) : null}
      </Screen>
    </>
  );
}

export default function ReportRoute() {
  const { projectId, visitId } = useLocalSearchParams<{ projectId: string; visitId: string }>();

  return (
    <DataGate>
      <ReportScreen projectId={String(projectId)} visitId={String(visitId)} />
    </DataGate>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.xs, marginBottom: spacing.xs },
  lastReport: { marginTop: spacing.sm },
  toggles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  footerRow: { flexDirection: 'row', gap: spacing.sm },
  footerButton: { flex: 1 },
});
