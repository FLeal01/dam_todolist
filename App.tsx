import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button, ThemeProvider, createTheme } from '@rneui/themed';
import LoadingScreen from './src/components/LoadingScreen';
import { createAppServices, type AppServices } from './src/db/bootstrap';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { TasksProvider } from './src/context/TasksContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import TaskFormScreen from './src/screens/TaskFormScreen';
import TaskListScreen from './src/screens/TaskListScreen';
import { colors, fonts, radius, spacing, typography } from './src/theme/theme';
import type { RootStackParamList } from './src/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

const uiTheme = createTheme({
  lightColors: { primary: colors.primary },
  components: {
    Button: {
      buttonStyle: {
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        paddingVertical: 14,
      },
      titleStyle: {
        ...typography.label,
        color: colors.primaryText,
      },
    },
  },
});

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.background,
    primary: colors.primary,
    border: colors.border,
  },
};

function RootNavigator() {
  const { currentUser, restoring } = useAuth();

  // Evita mostrar un destello de Login mientras se restaura la sesión guardada.
  if (restoring) return <LoadingScreen message="Abriendo tu sesión…" />;

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text, fontFamily: fonts.serif, fontSize: 20, fontWeight: '600' },
      }}
    >
      {currentUser ? (
        <>
          <Stack.Screen
            name="TaskList"
            component={TaskListScreen}
            options={{ title: `Tareas de ${currentUser.firstName}` }}
          />
          <Stack.Screen
            name="TaskForm"
            component={TaskFormScreen}
            options={({ route }) => ({
              title: route.params?.task ? 'Editar tarea' : 'Nueva tarea',
            })}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Registro' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

type BootState =
  | { status: 'loading' }
  | { status: 'ready'; services: AppServices }
  | { status: 'error' };

// Abre la base de datos local antes de mostrar la app.
function useAppServices() {
  const [state, setState] = useState<BootState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    createAppServices()
      .then((services) => active && setState({ status: 'ready', services }))
      .catch(() => active && setState({ status: 'error' }));
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { state, retry };
}

export default function App() {
  const { state, retry } = useAppServices();

  return (
    <SafeAreaProvider>
      <ThemeProvider theme={uiTheme}>
        {state.status === 'loading' ? (
          <LoadingScreen message="Preparando tus datos…" />
        ) : state.status === 'error' ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              No se pudo abrir el almacenamiento local de la aplicación.
            </Text>
            <Button title="Reintentar" onPress={retry} />
          </View>
        ) : (
          <AuthProvider userRepository={state.services.userRepository}>
            <TasksProvider repository={state.services.taskRepository}>
              <NavigationContainer theme={navTheme}>
                <RootNavigator />
              </NavigationContainer>
            </TasksProvider>
          </AuthProvider>
        )}
        <StatusBar style="dark" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.md,
  },
  errorText: { ...typography.body, color: colors.danger, textAlign: 'center' },
});
