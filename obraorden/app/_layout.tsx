import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DatabaseProvider } from '@/state/DatabaseProvider';
import { colors } from '@/ui/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.action,
            headerTitleStyle: { color: colors.text, fontWeight: '600' },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
            headerBackTitle: 'Atrás',
          }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen
            name="bienvenida"
            options={{ headerShown: false, gestureEnabled: false }}
          />
          <Stack.Screen name="mis-datos" options={{ title: 'Mis datos' }} />
          <Stack.Screen name="proyectos/index" options={{ title: 'Proyectos' }} />
          <Stack.Screen name="proyectos/nuevo" options={{ title: 'Nuevo proyecto' }} />
          <Stack.Screen name="proyectos/[projectId]/index" options={{ title: 'Proyecto' }} />
          <Stack.Screen name="proyectos/[projectId]/editar" options={{ title: 'Editar proyecto' }} />
          <Stack.Screen name="proyectos/[projectId]/pendientes" options={{ title: 'Pendientes' }} />
          <Stack.Screen name="proyectos/[projectId]/visita-nueva" options={{ title: 'Nueva visita' }} />
          <Stack.Screen
            name="proyectos/[projectId]/visita/[visitId]/index"
            options={{ title: 'Visita' }}
          />
          <Stack.Screen
            name="proyectos/[projectId]/visita/[visitId]/editar"
            options={{ title: 'Editar visita' }}
          />
          <Stack.Screen
            name="proyectos/[projectId]/visita/[visitId]/informe"
            options={{ title: 'Informe' }}
          />
          <Stack.Screen name="incidencia/[issueId]" options={{ title: 'Incidencia' }} />
          <Stack.Screen name="croquis/[photoId]" options={{ title: 'Croquis' }} />
          <Stack.Screen name="incidencia/nueva" options={{ title: 'Nueva incidencia' }} />
          <Stack.Screen name="pendientes" options={{ title: 'Todos los pendientes' }} />
          <Stack.Screen name="ajustes" options={{ title: 'Ajustes' }} />
        </Stack>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}
