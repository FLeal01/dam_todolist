<img width="2455" height="701" alt="Image" src="https://github.com/user-attachments/assets/0a2e96c1-9acf-45d2-8c58-4bfa0c193556" />  


# To Do List
Autora: Fabiola Leal, estudiante de Ingeniería en Informática.  
**Versión actual: 3.0**

---

Aplicación móvil de gestión de tareas pendientes desarrollada con **React Native**, **Expo** y **TypeScript**. Permite registrar, visualizar, editar y eliminar tareas, cada una con un título y una descripción.

La **versión 2.0** incorpora cuentas de usuario con contraseñas cifradas, tareas aisladas por usuario, uso de los periféricos del dispositivo (**cámara** y **GPS**) con gestión de permisos, fechas de vencimiento con temporizador en vivo, estado completado, integración con un servicio web externo (importación y sincronización) y una suite de pruebas automatizadas con Jest. La interfaz adopta un tema oscuro de alto contraste, inspirado en consolas de desarrollo.

La **versión 3.0** añade **almacenamiento local avanzado** con SQLite (`expo-sqlite`): las tareas y las cuentas de usuario se guardan en el dispositivo y funcionan **sin conexión a internet**. También incorpora **sesión persistente** (el usuario sigue autenticado al reabrir la aplicación, con su identificador guardado en `expo-secure-store`) y validación de la **propiedad de cada tarea** directamente en la capa de datos.

Proyecto desarrollado para la **Evaluación Sumativa Unidad N.º 1** (versión 1.0) y la **Evaluación de la Unidad N.º 2** (versión 2.0) de la asignatura *Desarrollo de Aplicaciones Móviles* (Instituto Profesional San Sebastián). La versión 3.0 incorpora el almacenamiento local persistente y es la base para un servicio web propio en las siguientes unidades.

---

## Tabla de contenidos

1. [Características](#características)
2. [Stack tecnológico](#stack-tecnológico)
3. [Requisitos previos](#requisitos-previos)
4. [Instalación y ejecución](#instalación-y-ejecución)
5. [Scripts disponibles](#scripts-disponibles)
6. [Estructura del proyecto](#estructura-del-proyecto)
7. [Arquitectura y patrones de diseño](#arquitectura-y-patrones-de-diseño)
8. [Componentes principales](#componentes-principales)
9. [Modelo de datos](#modelo-de-datos)
10. [Funcionalidades de las versiones 2.0 y 3.0](#funcionalidades-de-la-versión-20)
11. [Seguridad y privacidad](#seguridad-y-privacidad)
12. [Pruebas automatizadas](#pruebas-automatizadas)
13. [Diseño de la interfaz](#diseño-de-la-interfaz)
14. [Manejo de errores y validaciones](#manejo-de-errores-y-validaciones)
15. [Correspondencia con la rúbrica (Unidad 2 y versión 3.0)](#correspondencia-con-la-rúbrica-de-la-unidad-2)
16. [Nota sobre el framework](#nota-sobre-el-framework)
17. [Solución de problemas](#solución-de-problemas)
18. [Evolución del proyecto](#evolución-del-proyecto)
19. [Evidencias (Imágenes V1.0,V2.0 y *V3.0*)](#evidencias)
20. [Licencia](#licencia)

---

## Características

- **Lista de tareas** con una tarjeta por tarea que muestra título y descripción.
- **Agregar tareas** mediante un formulario con campos de título y descripción. Los campos se limpian después de guardar.
- **Editar tareas** reutilizando el mismo formulario en modo edición.
- **Eliminar tareas** con un botón junto a cada una y confirmación previa.
- **Validación**: el título es obligatorio; la descripción es opcional.
- **Estados de interfaz**: indicador de carga, mensaje de lista vacía y mensajes de error visibles para el usuario.
- **Arquitectura preparada para crecer**: el acceso a datos está aislado detrás de una interfaz, de modo que cambiar la fuente de datos no obliga a modificar las pantallas.

### Novedades de la versión 2.0

- **Registro e inicio de sesión** con validación de formato de correo y de la complejidad de la contraseña (checklist en tiempo real).
- **Contraseñas cifradas con BCrypt** (`bcryptjs`), con aleatoriedad criptográfica del sistema (`expo-crypto`). La contraseña nunca se guarda ni se expone en texto plano.
- **Tareas aisladas por usuario**: cada cuenta ve únicamente sus propias tareas, aunque compartan el mismo dispositivo.
- **Cámara**: adjuntar una fotografía a la tarea, con vista previa, opción de cambiarla o quitarla y miniatura en la lista.
- **GPS**: registrar las coordenadas (latitud y longitud) de la tarea.
- **Gestión de permisos** de cámara y ubicación: se solicitan al momento de usarlos y la aplicación sigue funcionando si se deniegan.
- **Fecha límite opcional con temporizador en vivo**: atajos rápidos, fecha y hora exactas con validación de calendario real, y cuenta regresiva con estados visuales (normal, urgente, expirada, completada).
- **Estado completado**: marcar y reabrir tareas; las completadas pasan al final de la lista.
- **Orden inteligente**: las pendientes con vencimiento más próximo aparecen primero.
- **Integración con una API externa**: importar tareas y sincronizar las del usuario, con indicador de sincronización por tarea.
- **Resumen de la lista** ("N pendientes · M listas") y cierre de sesión con confirmación.
- **Tema oscuro** de alto contraste con tipografía monoespaciada.
- **Suite de pruebas unitarias con Jest** (5 archivos, 11 pruebas).

### Novedades de la versión 3.0

- **Almacenamiento local con SQLite** (`expo-sqlite`): tareas y usuarios persisten entre reinicios y funcionan sin conexión.
- **Esquema versionado con migraciones** (`PRAGMA user_version`), para evolucionar la base sin perder datos.
- **Usuarios persistentes**: las cuentas registradas se conservan al cerrar la aplicación.
- **Sesión persistente**: al abrir la aplicación se restaura la sesión sin volver a iniciar sesión; se guarda únicamente el identificador del usuario en `expo-secure-store` (Keychain en iOS, Keystore en Android).
- **Propiedad de tareas validada en el repositorio**: un usuario no puede leer, editar ni borrar las tareas de otro, ni siquiera conociendo su identificador.
- **Cancelar la cámara al editar conserva la foto** de la tarea (regla extraída a `resolvePhotoUri` y cubierta con pruebas).
- **Suite de pruebas ampliada**: 10 archivos, 52 pruebas, con SQL real mediante `sql.js` (SQLite compilado a WebAssembly).

---

## Stack tecnológico

| Área | Tecnología |
|---|---|
| Framework móvil | React Native 0.88 con Expo SDK 58 |
| Biblioteca de UI base | React 19 (componentes funcionales y hooks) |
| Lenguaje | TypeScript (modo `strict`) |
| Componentes de interfaz | React Native Elements (`@rneui/themed`) y componentes nativos de React Native |
| Navegación | React Navigation (`native-stack`) |
| Seguridad de contraseñas | `bcryptjs` (hash BCrypt) y `expo-crypto` (generador aleatorio criptográfico) |
| Cámara | `expo-image-picker` |
| Geolocalización (GPS) | `expo-location` |
| Almacenamiento local | `expo-sqlite` (SQLite en el dispositivo, con migraciones versionadas) |
| Sesión persistente | `expo-secure-store` (Keychain / Keystore; solo guarda el identificador del usuario) |
| Servicios web | `fetch` nativo contra una API REST externa (JSONPlaceholder) |
| Pruebas | Jest 30 con el preset `jest-expo` y `sql.js` (SQLite en memoria para probar el SQL real) |
| Entorno de desarrollo | Node.js 22 (LTS), npm, Docker y Docker Compose (opcional) |
| Soporte web | `react-native-web` (alternativa para probar en el navegador) |

---

## Requisitos previos

**Opción A, sin Docker**

- Node.js 22 (LTS) y npm.
- La aplicación **Expo Go** instalada en el teléfono (Android o iOS), o un emulador, o un navegador para la versión web.

**Opción B, con Docker**

- Docker y Docker Compose.
- La aplicación **Expo Go** en el teléfono, conectado a la misma red Wi-Fi que el equipo.

> Para probar la **cámara** y el **GPS** se recomienda un teléfono físico con Expo Go. Los emuladores ofrecen cámara y ubicación simuladas, y en la versión web el comportamiento de ambos periféricos depende del navegador.

---

## Instalación y ejecución

### Sin Docker

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo de Expo
npm start
```

Al iniciar, Expo muestra un código QR en la terminal:

- **Teléfono:** escanéalo con Expo Go (Android) o con la cámara (iOS).
- **Navegador:** ejecuta `npm run web` para abrir la versión web.
- **Emulador:** presiona `a` (Android) o `i` (iOS) en la terminal.

### Con Docker

1. Copia el archivo de variables de entorno y define la IP local de tu equipo:

   ```bash
   cp .env.example .env
   ```

   Edita `.env` y reemplaza el valor de `HOST_IP`. Para conocer tu IP:

   | Sistema | Comando |
   |---|---|
   | Windows | `ipconfig` |
   | macOS | `ipconfig getifaddr en0` |
   | Linux | `hostname -I` |

2. Levanta el entorno:

   ```bash
   docker compose up --build
   ```

3. Escanea el código QR con Expo Go. El bundler queda expuesto en el puerto `8081` y el código se recarga automáticamente al editarlo.

4. Para comprobar los tipos dentro del contenedor:

   ```bash
   docker compose run --rm app npx tsc --noEmit
   ```

Si cambias las dependencias, reconstruye el entorno con `docker compose down -v && docker compose up --build`.

> El archivo `.npmrc` activa `legacy-peer-deps` porque una dependencia de pruebas de `@rneui/base` declara un rango de `react-test-renderer` más estricto que la versión de React incluida en Expo. No afecta el funcionamiento de la aplicación.

### Primer acceso

La aplicación inicia en la pantalla de **inicio de sesión**. Hay dos formas de entrar:

| Opción | Datos |
|---|---|
| Cuenta de demostración | Correo `demo@correo.cl` · Contraseña `123456` |
| Cuenta nueva | Pulsa **Regístrate aquí** y completa el formulario. La contraseña debe cumplir los requisitos de seguridad indicados en pantalla |

> La cuenta de demostración existe solo para probar la aplicación. Se crea una única vez, la primera vez que se abre la base de datos, y a partir de ahí es una cuenta más. Las cuentas y las tareas **persisten** en el dispositivo (SQLite) y la sesión se restaura al reabrir la aplicación; para volver al estado inicial hay que borrar los datos de la aplicación (ver [Solución de problemas](#solución-de-problemas)).

### Flujo de uso recomendado

1. Inicia sesión (o regístrate).
2. Pulsa **Nueva tarea** y completa título y descripción.
3. Opcionalmente activa la **fecha límite**, adjunta una **foto** y registra el **GPS**.
4. Guarda: la tarea aparece en la lista, con su temporizador, miniatura y coordenadas.
5. Marca tareas como **Listo**, edítalas o elimínalas.
6. Usa **Importar API** para traer tareas externas y **Sincronizar** para enviar las tuyas.
7. Cierra sesión con **Salir**.

---

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm start` | Inicia el servidor de desarrollo de Expo |
| `npm run android` | Inicia Expo y abre la app en Android |
| `npm run ios` | Inicia Expo y abre la app en iOS |
| `npm run web` | Inicia Expo y abre la versión web |
| `npm run typecheck` | Comprueba los tipos de TypeScript sin generar archivos |
| `npm test` | Ejecuta la suite de pruebas unitarias con Jest |

---

## Estructura del proyecto

```
to-do-list/
├── __tests__/                         Suites de pruebas unitarias con Jest
│   ├── authService.test.ts            Registro, inicio de sesión y restauración de sesión
│   ├── dateTime.test.ts               Validación de fechas y formato del temporizador
│   ├── devicePeripherals.test.ts      Periféricos (cámara, ubicación, permisos) y cancelación de la cámara
│   ├── externalTaskApi.test.ts        Importación y sincronización con la API (fetch simulado)
│   ├── memoryTaskRepository.test.ts   Repositorio en memoria y aislamiento por usuario
│   ├── migrations.test.ts             Migraciones del esquema (versión e idempotencia)
│   ├── passwordHash.test.ts           Cifrado y verificación con BCrypt
│   ├── sessionStore.test.ts           Almacén de sesión sobre expo-secure-store
│   ├── sqliteTaskRepository.test.ts   CRUD en SQLite, propiedad por usuario y foto al cancelar la cámara
│   └── sqliteUserRepository.test.ts   Usuarios en SQLite y cuenta de demostración
├── test-utils/
│   └── sqliteTestDb.ts                Base SQLite real en memoria (sql.js) para las pruebas
├── App.tsx                            Punto de entrada: proveedores de Auth y Tasks, tema y navegación
├── index.ts                           Registro del componente raíz en Expo
├── app.json                           Configuración de la aplicación Expo
├── package.json                       Dependencias, scripts y preset de Jest
├── tsconfig.json                      Configuración de TypeScript (strict)
├── Dockerfile                         Imagen de desarrollo
├── docker-compose.yml                 Servicio, puertos y volúmenes
├── .env.example                       Plantilla de variables de entorno (HOST_IP)
├── .npmrc                             Configuración de npm (legacy-peer-deps)
├── .dockerignore                      Archivos excluidos de la imagen de Docker
├── LICENSE                            Licencia del repositorio
├── plan.md                            Plan de trabajo de la versión 1.0
├── assets/                            Íconos y recursos gráficos
└── src/
    ├── components/
    │   ├── LoadingScreen.tsx          Pantalla de carga (apertura de la base y restauración de sesión)
    │   ├── TaskItem.tsx               Tarjeta de tarea (estado, foto, GPS, temporizador, sincronización, acciones)
    │   ├── EmptyState.tsx             Mensaje cuando el usuario no tiene tareas
    │   └── PasswordInput.tsx          Campo de contraseña con botón mostrar/ocultar
    ├── db/
    │   ├── types.ts                   Interfaz mínima de base de datos (SqlDatabase)
    │   ├── migrations.ts              Esquema versionado con PRAGMA user_version
    │   ├── database.ts                Apertura de todo.db con expo-sqlite y migración
    │   └── bootstrap.ts               Abre la base, siembra la cuenta demo y crea los repositorios
    ├── context/
    │   ├── AuthContext.tsx            Sesión persistente, registro, inicio y cierre de sesión
    │   └── TasksContext.tsx           Tareas del usuario, CRUD, importación y sincronización
    ├── hooks/
    │   └── useCountdown.ts            Cuenta regresiva en vivo con refresco adaptativo
    ├── screens/
    │   ├── LoginScreen.tsx            Inicio de sesión
    │   ├── RegisterScreen.tsx         Registro de cuentas con checklist de contraseña
    │   ├── TaskListScreen.tsx         Lista, importación, sincronización y cierre de sesión
    │   └── TaskFormScreen.tsx         Formulario de creación y edición (cámara, GPS, vencimiento)
    ├── services/
    │   ├── taskRepository.ts          Interfaz (contrato) de acceso a tareas, acotado por usuario
    │   ├── sqliteTaskRepository.ts    Implementación en SQLite (la que usa la aplicación)
    │   ├── memoryTaskRepository.ts    Implementación en memoria (pruebas y referencia)
    │   ├── userRepository.ts          Interfaz de acceso a usuarios
    │   ├── sqliteUserRepository.ts    Usuarios en SQLite
    │   ├── authService.ts             Autenticación, registro y restauración de sesión
    │   ├── sessionStore.ts            Sesión en expo-secure-store (solo el id del usuario)
    │   ├── seedDemoUser.ts            Crea la cuenta de demostración una sola vez
    │   ├── devicePeripherals.ts       Acceso a cámara, GPS y permisos del dispositivo
    │   └── externalTaskApi.ts         Cliente REST para importar y sincronizar tareas
    ├── theme/
    │   └── theme.ts                   Paleta oscura, espaciado, radios y tipografía monoespaciada
    ├── types/
    │   ├── auth.ts                    Tipos User, AuthUser, NewUser y LoginCredentials
    │   ├── task.ts                    Tipos Task, TaskLocation, NewTask y UpdateTask
    │   └── navigation.ts              Tipos de las rutas públicas y protegidas
    └── utils/
        ├── confirm.ts                 Diálogo de confirmación multiplataforma
        ├── createId.ts                Generador de identificadores únicos
        ├── dateTime.ts                Validación de fechas, formato y cálculo de tiempo restante
        ├── passwordHash.ts            Hash y verificación de contraseñas (BCrypt + expo-crypto)
        └── validation.ts              Validación de correo y reglas de complejidad de contraseña
```

---

## Arquitectura y patrones de diseño

La aplicación separa responsabilidades en capas, de modo que cada archivo tiene un propósito claro.

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| Presentación | `screens/`, `components/`, `hooks/` | Mostrar datos y capturar la interacción del usuario |
| Estado | `context/` | Mantener la sesión y la lista de tareas, y exponer las operaciones |
| Acceso a datos | `services/` | Leer y escribir tareas detrás de una interfaz; comunicarse con la API externa |
| Soporte | `types/`, `theme/`, `utils/` | Tipos, estilos, validaciones y utilidades compartidas |

### Patrones aplicados

- **Componentes funcionales y hooks.** Toda la interfaz se construye con funciones y los hooks `useState`, `useEffect`, `useCallback`, `useMemo`, `useRef`, `useLayoutEffect` y `useContext`.
- **Context API con Provider (`AuthContext` y `TasksContext`).** La sesión y las tareas viven en proveedores y se consumen con los hooks `useAuth()` y `useTasks()`, evitando pasar datos por múltiples niveles (prop drilling). Ambos hooks lanzan un error si se usan fuera de su proveedor.
- **Proveedores anidados con dependencia explícita.** `TasksProvider` se monta dentro de `AuthProvider` y usa `useAuth()` para conocer al usuario activo, cargar sus tareas y recargarlas si cambia la sesión.
- **Navegación condicional por sesión.** El navegador muestra las rutas públicas (`Login`, `Register`) o las protegidas (`TaskList`, `TaskForm`) según exista un usuario autenticado, de modo que no se puede acceder a las tareas sin iniciar sesión.
- **Patrón Repository (`TaskRepository` y `UserRepository`).** Interfaces que definen el acceso a datos. `TaskRepository` expone `getAll(userId)`, `create`, `update(userId, id, data)` y `remove(userId, id)`: todas las operaciones están acotadas a un usuario. La aplicación usa las implementaciones SQLite (`SqliteTaskRepository`, `SqliteUserRepository`); existe además una implementación en memoria para pruebas. Los proveedores reciben el repositorio por props (inyección de dependencias), por lo que cambiar la fuente de datos no obliga a tocar las pantallas.
- **Composición en el arranque (`createAppServices`).** `App.tsx` abre la base, aplica las migraciones, siembra la cuenta demo y entrega los repositorios a los proveedores. Mientras tanto muestra una pantalla de carga y, si la base no se puede abrir, un mensaje con el botón Reintentar.
- **Lógica de autenticación fuera de la interfaz (`authService`).** Las funciones `authenticate`, `registerUser` y `restoreSession` reciben el repositorio como parámetro, de modo que se prueban sin renderizar componentes.
- **Esquema versionado.** Las migraciones se aplican en orden y cada una en su propia transacción; para cambiar el esquema se agrega una migración nueva, nunca se edita una existente.
- **Capa de servicio para la API externa (`externalTaskApi`).** Aísla las llamadas HTTP y transforma el formato del servicio externo (DTO) al modelo interno de la aplicación, de modo que el resto del código no depende de la estructura de la API.
- **Hook personalizado (`useCountdown`).** Encapsula la lógica del temporizador y su ciclo de vida (creación y limpieza del intervalo) para reutilizarla en cada tarjeta de tarea.
- **Estado derivado con `useMemo`.** La lista visible (tareas del usuario, ordenadas por estado y vencimiento) se calcula a partir del estado base en lugar de almacenarse por separado.
- **Minimización de datos sensibles.** El tipo `AuthUser` (`Omit<User, 'password'>`) garantiza que las pantallas nunca reciban el hash de la contraseña.
- **Separación entre pantallas y componentes de presentación.** Las pantallas (`screens/`) coordinan estado y navegación; los componentes (`components/`) reciben datos y callbacks por props y no conocen el origen de la información.
- **Componentes controlados.** Los campos `TextInput` están ligados al estado de React mediante `value` y `onChangeText`.
- **Comunicación hijo a padre mediante props.** `TaskItem` notifica las acciones del usuario con los callbacks `onToggleComplete`, `onEdit` y `onDelete`.
- **Reutilización de pantalla.** `TaskFormScreen` sirve para crear y para editar: el modo se determina según si recibe una tarea como parámetro de navegación.
- **Navegación en pila tipada.** React Navigation (`native-stack`) con un `RootStackParamList` que tipa las rutas y sus parámetros.
- **Virtualización de listas.** `FlatList` renderiza solo los elementos visibles, lo que mantiene el rendimiento con listas largas.
- **Sistema de diseño centralizado.** Colores, espaciado, radios y tipografía se definen una sola vez en `theme/theme.ts`.

---

## Componentes principales

| Componente | Origen | Uso en la aplicación |
|---|---|---|
| `NavigationContainer` y `Stack.Navigator` | React Navigation | Navegación entre pantallas públicas y protegidas; el encabezado de cada pantalla |
| `FlatList` | React Native | Lista de tareas con renderizado eficiente |
| `ListItem` | `@rneui/themed` | Tarjeta de cada tarea |
| `TextInput` | React Native | Campos de título, descripción, credenciales y fecha/hora |
| `Button` | `@rneui/themed` | Guardar, actualizar, importar, sincronizar y las acciones Listo, Editar y Eliminar |
| `Switch` | React Native | Activar o desactivar la fecha límite en el formulario |
| `Pressable` | React Native | Casilla de completado, atajos de fecha y botón mostrar/ocultar contraseña |
| `Image` | React Native | Vista previa de la foto en el formulario y miniatura en la lista |
| `KeyboardAvoidingView` y `ScrollView` | React Native | Formularios que no quedan tapados por el teclado |
| `ActivityIndicator` | React Native | Indicador de carga |
| `SafeAreaProvider` y `SafeAreaView` | `react-native-safe-area-context` | Respeta las áreas seguras del dispositivo |
| `PasswordInput` | Propio | Campo de contraseña con visibilidad conmutable |
| `TaskItem` | Propio | Tarjeta con estado, foto, GPS, temporizador y sincronización |
| `EmptyState` | Propio | Mensaje de lista vacía |

---

## Modelo de datos

**Versión 2.0**

```ts
type TaskLocation = {
  latitude: number;
  longitude: number;
};

type Task = {
  id: string;            // identificador único
  userId: string;        // propietario de la tarea (aislamiento por usuario)
  title: string;         // obligatorio
  description: string;   // opcional
  completed: boolean;    // estado de la tarea
  createdAt: string;     // fecha de creación (ISO 8601)
  dueAt?: string;        // fecha límite (ISO 8601), opcional
  syncedAt?: string;     // última sincronización con la API (ISO 8601)
  imageUri?: string;     // fotografía adjunta
  location?: TaskLocation; // coordenadas GPS
};

type NewTask = Omit<Task, 'id' | 'createdAt'> & { createdAt?: string };
type UpdateTask = Partial<Omit<Task, 'id' | 'userId'>>;
```

```ts
type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;      // almacena el HASH BCrypt, nunca la contraseña en texto plano
};

type AuthUser = Omit<User, 'password'>;   // lo único que ven las pantallas
type NewUser = Omit<User, 'id'>;
type LoginCredentials = { email: string; password: string };
```

Contrato de acceso a datos:

```ts
interface TaskRepository {
  getAll(userId: string): Promise<Task[]>;
  create(data: NewTask): Promise<Task>;                                  // data ya incluye userId
  update(userId: string, id: string, data: UpdateTask): Promise<Task>;
  remove(userId: string, id: string): Promise<void>;
}

interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(data: NewUser): Promise<User>;   // lanza DuplicateEmailError si el correo ya existe
}
```

**Persistencia (versión 3.0).** Las tareas y los usuarios se guardan en una base SQLite local (`todo.db`), por lo que sobreviven al cierre de la aplicación y funcionan sin internet. Esquema (migración v1):

| Tabla | Columnas |
|---|---|
| `users` | `id` (PK), `first_name`, `last_name`, `email` (único, sin distinguir mayúsculas), `password_hash`, `created_at` |
| `tasks` | `id` (PK), `user_id` (FK → `users`, `ON DELETE CASCADE`), `title`, `description`, `completed` (0/1), `created_at`, `due_at`, `synced_at`, `image_uri`, `latitude`, `longitude` |

Hay un índice en `tasks(user_id)`. En `update`, una clave ausente significa "no tocar el campo" y una clave presente con `undefined` significa "borrar el dato" (`NULL`); el `id` y el `userId` de una tarea nunca se pueden modificar.

<details>
<summary><strong>Versión 1.0 del modelo (histórico)</strong></summary>

```ts
type Task = {
  id: string;          // identificador único
  title: string;       // obligatorio
  description: string; // opcional
};

type NewTask = Omit<Task, 'id'>;
type TaskUpdate = Partial<NewTask>;
```

</details>

---

## Funcionalidades de la versión 2.0

> La versión 3.0 añade la subsección **Almacenamiento local (SQLite)**, la sesión persistente y mejoras en la cámara y en las tareas por usuario; se describen dentro de las siguientes secciones.

### Autenticación de usuarios

- **Registro** (`RegisterScreen`): nombre y apellido (mínimo 2 caracteres), correo con formato válido, contraseña que cumple las reglas de complejidad y confirmación de contraseña. Si el correo ya está registrado, se informa.
- **Inicio de sesión** (`LoginScreen`): valida campos vacíos y formato de correo. Ante credenciales incorrectas muestra siempre el mismo mensaje ("Correo o contraseña incorrectos."), sin revelar si el correo existe.
- **Sesión** (`AuthContext`): expone `currentUser`, `restoring`, `login`, `register` y `logout`. Al cerrar sesión se borra la sesión guardada, se vuelve a las pantallas públicas y las tareas del usuario dejan de mostrarse.
- **Sesión persistente**: tras iniciar sesión o registrarse se guarda el identificador del usuario en `expo-secure-store`. Al abrir la aplicación, `restoreSession` lo busca en la base: si el usuario existe, entra directamente a su lista (sin destello de la pantalla de Login, porque mientras `restoring` es verdadero se muestra la pantalla de carga); si ya no existe o el almacén seguro falla, se limpia la sesión y se muestra el Login. Nunca se guardan contraseñas ni hashes en el almacén de sesión.
- **Contraseña**: campo con botón para mostrar u ocultar; en el registro, una lista de requisitos se actualiza en tiempo real:

| Requisito | Regla |
|---|---|
| Longitud | Mínimo 8 caracteres |
| Mayúscula | Al menos una letra de la A a la Z |
| Minúscula | Al menos una letra de la a a la z |
| Número | Al menos un dígito |
| Símbolo | Al menos un carácter no alfanumérico |

### Tareas por usuario

Cada tarea guarda el `userId` de su propietario. `TasksContext` carga solo las tareas del usuario autenticado (y las recarga si cambia la sesión), y el repositorio filtra por `user_id` en cada consulta, edición y borrado. Dos cuentas en el mismo dispositivo no ven las tareas de la otra, y una tarea ajena se trata como inexistente. La lista se ordena así:

1. Las **completadas** van al final.
2. Entre las pendientes, las que tienen **fecha límite** van primero, de la más próxima a la más lejana.
3. Las pendientes **sin fecha límite** se ordenan de la más reciente a la más antigua.

### Almacenamiento local (SQLite)

- Al iniciar, `App.tsx` abre `todo.db`, activa `foreign_keys` y `journal_mode = WAL`, y aplica las migraciones pendientes.
- `SqliteTaskRepository` y `SqliteUserRepository` ejecutan consultas parametrizadas (sin concatenar datos en el SQL).
- La cuenta de demostración se crea una sola vez, con su contraseña cifrada con BCrypt.
- Todo funciona sin conexión; solo **Importar API** y **Sincronizar** requieren internet.
- Plataformas objetivo: **Android e iOS** (Expo Go o compilación propia). La versión web no está garantizada (ver [Limitaciones conocidas](#limitaciones-conocidas-y-trabajo-futuro)).

### Cámara

- El botón **Tomar foto** (o **Cambiar foto**) solicita el permiso de cámara y abre la cámara con `expo-image-picker` (`launchCameraAsync`).
- La captura se comprime (`quality: 0.7`) y permite recortar o editar antes de aceptar.
- El formulario muestra una **vista previa** con la opción **Quitar foto**; la lista muestra una **miniatura** en la tarjeta de la tarea.
- Cancelar la cámara no modifica la tarea.

Si el usuario **cancela la cámara** (o ésta falla) al editar una tarea, la foto existente se conserva: la regla vive en `resolvePhotoUri` (`devicePeripherals.ts`) y la verifican pruebas unitarias y una prueba contra SQLite. Quitar la foto es una acción explícita aparte.

### GPS

- El botón **Obtener GPS** (o **Actualizar GPS**) solicita el permiso de ubicación en primer plano y lee la posición actual con precisión equilibrada (`Location.Accuracy.Balanced`), que ahorra batería frente a la máxima precisión.
- Mientras se obtiene la posición, el botón muestra un indicador de carga y se deshabilita para evitar lecturas simultáneas.
- Las coordenadas se muestran en el formulario con 5 decimales y en la tarjeta de la tarea con 4 decimales.

### Permisos

| Recurso | Cuándo se solicita | Si se deniega |
|---|---|---|
| Cámara | Al pulsar **Tomar foto** o **Cambiar foto** (nunca al abrir la aplicación) | Mensaje "Se necesita permiso de cámara para adjuntar una foto." La tarea se puede guardar sin foto |
| Ubicación | Al pulsar **Obtener GPS** o **Actualizar GPS** (nunca al abrir la aplicación) | Mensaje "Se necesita permiso de ubicación para registrar el GPS." La tarea se puede guardar sin coordenadas |

Solo se solicitan los permisos necesarios: cámara y ubicación **en primer plano**. La aplicación no utiliza ubicación en segundo plano ni micrófono. Si ocurre un error al abrir la cámara o al leer el GPS, se muestra un mensaje y la aplicación continúa funcionando.

### Fecha límite y temporizador

- Un interruptor activa la fecha límite; al activarlo se propone por defecto **+2 horas**.
- **Atajos rápidos:** +1 hora, +3 horas, Hoy 23:59, Mañana y +3 días.
- **Fecha y hora exactas** en campos `DD / MM / AAAA` y `HH : MM`, con avance automático entre campos y entrada limitada a dígitos.
- **Validación de calendario real** (`parseCustomDateTime`): rechaza meses y días fuera de rango, horas y minutos inválidos y fechas inexistentes (por ejemplo, 31 de febrero), que JavaScript desbordaría silenciosamente.
- **Vista previa en vivo:** "Vence el miércoles 25 nov a las 18:30 (en 3 días y 2 horas)".
- Al **crear** una tarea, la fecha límite debe ser posterior a la hora actual; al **editar**, se permite conservar una fecha ya vencida.

Cada tarjeta muestra un temporizador (`useCountdown`) con estos estados:

| Estado | Condición | Texto | Refresco |
|---|---|---|---|
| Sin temporizador | La tarea no tiene fecha límite | — | — |
| Normal | Faltan 24 horas o más | `Quedan 3d 05h 12m` | Cada minuto |
| Urgente | Faltan menos de 24 horas | `Quedan 05h 12m 30s` (insignia ámbar) | Cada segundo |
| Expirada | La fecha límite ya pasó | `EXPIRADA` (insignia roja) | Sin intervalo activo |
| Completada | La tarea con fecha límite está completada | `Completada a tiempo ✓` | Sin intervalo activo |

El refresco adaptativo (cada minuto mientras falta más de un día y cada segundo solo en la última jornada) reduce el consumo de batería, y el intervalo se limpia al desmontar la tarjeta o al cambiar el estado.

### Estado completado

La casilla de la tarjeta y el botón **Listo** / **Reabrir** alternan el estado de la tarea. La casilla incluye rol y estado de accesibilidad (`checkbox`), y las tareas completadas se muestran atenuadas y con el título tachado.

### Integración con servicios web

Los botones **Importar API** y **Sincronizar** de la pantalla principal usan el servicio [JSONPlaceholder](https://jsonplaceholder.typicode.com), una API REST pública de pruebas, a través de HTTPS.

| Operación | Método y endpoint | Comportamiento |
|---|---|---|
| Importar | `GET /todos?_limit=5` | Descarga 5 tareas y las convierte al modelo interno: el título se recorta a 80 caracteres, la descripción indica el ID de origen y se conserva el estado `completed`. Las tareas importadas se asocian al usuario activo y quedan marcadas como sincronizadas |
| Sincronizar | `POST /posts` | Envía las tareas del usuario con la fecha de sincronización. Si la respuesta es correcta, actualiza `syncedAt` en todas ellas |

- Mientras hay una operación en curso, los botones de la pantalla principal se deshabilitan y muestran un indicador de carga (estado `syncing`).
- Cada tarjeta indica su estado: **✓ Sync (fecha)** o **☁ No sincronizada**. Editar una tarea la vuelve a marcar como no sincronizada.
- Los errores HTTP (`response.ok` falso) y de red se capturan y se muestran como mensajes visibles; los datos locales se conservan intactos.
- La pantalla informa el resultado: "Se importaron N tareas desde la API externa." o "Sincronización completa: N tareas enviadas a la nube."

> JSONPlaceholder acepta peticiones `POST`, pero no guarda los datos: simula la respuesta. La sincronización de esta versión demuestra el flujo completo de comunicación con un servicio web; en una versión de producción se reemplazará por un servicio propio con autenticación.

---

## Seguridad y privacidad

**Medidas implementadas**

| Ámbito | Medida |
|---|---|
| Contraseñas | Hash BCrypt con sal única por usuario (`bcryptjs`, factor de costo 8). La aleatoriedad de la sal proviene del generador criptográfico del sistema (`expo-crypto`) |
| Exposición de datos | La contraseña no se almacena en texto plano y las pantallas solo reciben `AuthUser`, sin el hash |
| Política de contraseña | Cinco reglas de complejidad verificadas en el registro, con retroalimentación en tiempo real |
| Inicio de sesión | Mensaje único para correo inexistente o contraseña incorrecta, sin revelar qué dato falló |
| Control de acceso | Las rutas con tareas solo existen para una sesión activa |
| Aislamiento | Cada usuario ve únicamente las tareas con su `userId`, y el repositorio exige el `userId` en toda consulta, edición y borrado (`WHERE id = ? AND user_id = ?`); una tarea ajena produce el mismo error que una inexistente |
| Sesión | Solo se guarda el identificador del usuario, en `expo-secure-store` (Keychain / Keystore). Si el usuario deja de existir, la sesión se descarta |
| Inyección SQL | Todas las consultas usan parámetros enlazados (`?`) |
| Unicidad de cuentas | El correo es único en la base (sin distinguir mayúsculas); la restricción protege incluso ante registros simultáneos |
| Permisos | Mínimo privilegio: cámara y ubicación en primer plano, solicitadas solo al usarlas |
| Comunicación | Todas las llamadas a servicios externos usan HTTPS |
| Entrada de datos | Validación de formato de correo, complejidad de contraseña, longitud del título (80 caracteres) y calendario real de las fechas |
| Secretos | El archivo `.env` está excluido del control de versiones (`.gitignore`) |



---

## Pruebas automatizadas

Las pruebas unitarias se ejecutan con **Jest** (preset `jest-expo`):

```bash
npm test
```

| Archivo | Pruebas | Qué verifica |
|---|---|---|
| `authService.test.ts` | 9 | Registro (solo hash, correo normalizado, duplicados), inicio de sesión (mensaje único ante error) y restauración de sesión (usuario válido, sin sesión, usuario borrado) |
| `dateTime.test.ts` | 3 | Una fecha válida se convierte a ISO; una fecha inexistente (31 de febrero) se rechaza; el tiempo restante se formatea en horas y minutos |
| `devicePeripherals.test.ts` | 9 | Servicios de periféricos (cámara, ubicación y permisos) y **cancelar la cámara conserva la foto original** (cancelación, error de permiso, captura exitosa y tarea sin foto) |
| `externalTaskApi.test.ts` | 2 | La importación transforma la respuesta de la API al modelo local; la sincronización envía las tareas y devuelve el conteo (con `fetch` simulado mediante `jest.fn`) |
| `memoryTaskRepository.test.ts` | 2 | CRUD en memoria y aislamiento entre usuarios |
| `migrations.test.ts` | 2 | La base vacía queda en la versión más reciente con sus tablas; la migración es idempotente y conserva los datos |
| `passwordHash.test.ts` | 1 | El hash difiere de la contraseña, tiene formato BCrypt, valida la contraseña correcta y rechaza una incorrecta |
| `sessionStore.test.ts` | 4 | Guarda solo el id bajo la clave de sesión, lo carga, lo borra y no rompe la aplicación si el almacén seguro falla |
| `sqliteTaskRepository.test.ts` | 15 | CRUD sobre SQLite real, `syncedAt` a `NULL`, persistencia, **propiedad por usuario** (ver, editar, borrar, reasignar dueño, cascada) y **foto intacta al cancelar la cámara al editar** |
| `sqliteUserRepository.test.ts` | 5 | Alta y búsqueda de usuarios, correo duplicado sin distinguir mayúsculas y cuenta demo creada una sola vez con hash |

Las pruebas de SQLite no usan simulacros del SQL: `test-utils/sqliteTestDb.ts` crea una base SQLite real en memoria con `sql.js` (WebAssembly, sin compilación nativa), con las mismas claves foráneas y migraciones que la aplicación.

**Resultado de la última ejecución:** 10 suites y 52 pruebas aprobadas. La comprobación de tipos (`npm run typecheck`) finaliza sin errores.



---

## Diseño de la interfaz

### Versión 2.0 — Modo oscuro 

La interfaz adopta una estética inspirada en consolas y terminales de desarrollo, de alto contraste, con tipografía monoespaciada del sistema (Menlo en iOS, `monospace` en Android y Fira Code, Cascadia Code o Consolas en la web).

**Paleta**

| Rol | Color | Uso |
|---|---|---|
| Fondo principal | `#080C0A` (negro terminal) | Fondo de pantallas y encabezados |
| Superficie | `#0F1713` | Tarjetas, campos de formulario y cuadros de información |
| Acento primario | `#00FF66` (verde fósforo) | Botones principales, foco de los campos, estados activos y sincronización correcta |
| Texto sobre acento | `#04140A` | Texto de los botones principales |
| Texto | `#D8FBE5` | Títulos y contenido principal |
| Texto atenuado | `#6FA384` | Descripciones y metadatos secundarios |
| Texto de ayuda | `#3E634D` | Marcadores de posición (*placeholders*) |
| Bordes | `#1B3325` y `#00CC52` | Contornos finos y borde resaltado |
| Alerta / vencimiento | `#FF3B5C` sobre `#2B0D14` | Tareas expiradas, errores, validaciones y acciones destructivas |
| Advertencia | `#FFB020` sobre `#261A04` | Tareas no sincronizadas y temporizador urgente (menos de 24 horas) |

**Criterios aplicados**

- **Tipografía:** fuente monoespaciada en toda la interfaz, sin cargar fuentes externas.
- **Estilo terminal:** radios de borde pequeños (4, 6 y 8) para un aspecto más recto, bordes finos tipo cuadrícula y acentos de color con significado: verde para estado correcto, ámbar para advertencia y rojo para riesgo.
- **Jerarquía visual:** el título destaca por tipo y peso; la descripción y los metadatos usan tonos atenuados; las tareas completadas se atenúan y se tachan.
- **Retroalimentación:** el campo activo resalta su borde, el título muestra un contador de caracteres, los atajos de fecha y la vista previa del vencimiento responden en vivo y los botones deshabilitados o en carga cambian de tono.
- **Estado vacío:** ícono minimalista y mensaje que indica cómo agregar la primera tarea.
- **Accesibilidad:** etiquetas de accesibilidad en campos, casillas y botones de mostrar contraseña; roles `alert` y `status` en los mensajes de la lista. El contraste del texto principal sobre el fondo es de 17,7:1 y el del texto atenuado de 6,8:1 (WCAG AA exige 4,5:1 para texto normal).

### Versión 1.0 — Paleta clara neutra (histórico)

<details>
<summary><strong>Ver el diseño de la versión 1.0</strong></summary>

El diseño buscaba una estética sobria, elegante y serena, basada en colores neutros.

**Paleta**

| Rol | Color | Uso |
|---|---|---|
| Fondo | `#EFEEEC` (gris piedra) | Fondo de pantallas y encabezado |
| Superficie | `#FAFAF9` | Tarjetas y campos de texto |
| Texto | `#1F1F1E` | Títulos y texto principal |
| Texto atenuado | `#6E6D6A` | Descripciones y datos secundarios |
| Acento | `#2C2C2A` (carbón) | Botones principales y foco de los campos |
| Bordes | `#DDDCD8` | Separadores y contornos finos |
| Alerta | `#8E3B36` (rojo apagado) | Solo acciones destructivas y errores |

**Criterios aplicados**

- **Tipografía:** títulos con la tipografía serif del sistema (Georgia en iOS y web, serif en Android) y texto de apoyo en sans-serif, sin cargar fuentes externas.
- **Jerarquía visual:** el título de cada tarea destaca por tipo y peso; la descripción usa un tono atenuado; las acciones secundarias quedan separadas por un filete fino.
- **Tarjetas:** borde fino y sombra casi imperceptible, con radios de borde uniformes.
- **Ritmo y espaciado:** escala consistente (`4, 8, 16, 24, 32`) en toda la aplicación.
- **Retroalimentación:** el campo activo resalta su borde, el título muestra un contador de caracteres y los botones deshabilitados cambian de tono.
- **Estado vacío:** ícono minimalista y mensaje que indica cómo agregar la primera tarea.
- **Accesibilidad:** etiquetas de accesibilidad en campos y elementos de la lista, y contraste suficiente entre texto y fondo.

</details>

---

## Manejo de errores y validaciones

| Situación | Comportamiento |
|---|---|
| Título vacío al guardar | Se muestra el mensaje "Escribe un título para la tarea." y el borde del campo se resalta |
| Falla al guardar | Mensaje visible en el formulario; no se pierde lo escrito |
| Falla al cargar tareas | Mensaje de error en la pantalla principal |
| Falla al eliminar | Mensaje visible en la pantalla principal con el título de la tarea afectada |
| Eliminar una tarea | Diálogo de confirmación previo; funciona en móvil (`Alert`) y en web (`window.confirm`) |
| Lista sin tareas | Mensaje de estado vacío con indicación de cómo agregar la primera |
| Campos vacíos o correo con formato inválido en inicio de sesión | Mensaje claro en pantalla, sin bloquear la interfaz |
| Credenciales incorrectas | Mensaje único "Correo o contraseña incorrectos." |
| Registro con datos inválidos | Mensajes específicos: campos obligatorios, longitud mínima del nombre, formato de correo, requisitos de la contraseña y confirmación que no coincide |
| Correo ya registrado | Mensaje "Ya existe una cuenta registrada con ese correo." |
| Fecha u hora de vencimiento inválida | Validación de calendario real antes de guardar (`parseCustomDateTime`), con el motivo en pantalla |
| Fecha límite en el pasado al crear | Mensaje "La fecha límite debe ser posterior a la hora actual." |
| Permiso de cámara o GPS denegado | Mensaje visible en el formulario; no se cierra ni se rompe la aplicación y la tarea puede guardarse sin el adjunto |
| Error al abrir la cámara u obtener el GPS | Mensaje visible y la aplicación continúa funcionando |
| Error de red o HTTP al importar o sincronizar | Captura controlada con mensaje de error visible y conservación de los datos locales |
| Sesión no iniciada al importar, sincronizar o crear tareas | La operación se rechaza con un mensaje que pide iniciar sesión |
| La base de datos local no se puede abrir al iniciar | Pantalla con el mensaje "No se pudo abrir el almacenamiento local de la aplicación." y botón Reintentar |
| Editar o eliminar una tarea que ya no existe o que pertenece a otro usuario | Error "La tarea ya no existe." (el mismo mensaje en ambos casos) |
| Falla el almacén seguro de la sesión | La aplicación sigue funcionando; simplemente se pide iniciar sesión |

Tras guardar una tarea, los campos del formulario se restablecen y la aplicación vuelve a la lista, donde se ve la tarea recién agregada. Al abrir de nuevo "Nueva tarea", el formulario aparece vacío.

---

## Correspondencia con la rúbrica de la Unidad 2

La siguiente tabla indica dónde se evidencia cada indicador de la rúbrica de evaluación de la Unidad 2.

| Indicador | Qué implementa el proyecto | Dónde |
|---|---|---|
| **Periféricos del dispositivo** (cámara, GPS, sensores) | Captura de fotografía con compresión y vista previa; lectura de coordenadas GPS con precisión equilibrada; indicador de carga y manejo de errores. Optimización: temporizador con refresco adaptativo y listas virtualizadas. Patrones: Repository, Provider/Context, hooks personalizados y capa de servicio | `TaskFormScreen.tsx`, `devicePeripherals.ts`, `useCountdown.ts`, `TasksContext.tsx` |
| **Permisos de usuario** | Solicitud en el momento de uso, solo de los permisos necesarios (cámara y ubicación en primer plano), gestión de la negativa con mensajes y continuidad de la aplicación | `TaskFormScreen.tsx`, `devicePeripherals.ts` |
| **Pruebas de periféricos** | Pruebas de la validación de fechas y del temporizador, y de los servicios de periféricos del dispositivo | `__tests__/dateTime.test.ts`, `__tests__/devicePeripherals.test.ts` |
| **Integración con servicios web y APIs** | Importación (`GET`) y sincronización (`POST`) por HTTPS; transformación del DTO externo al modelo interno; estados de carga; manejo de errores HTTP y de red; marca de sincronización por tarea | `externalTaskApi.ts`, `TasksContext.tsx`, `TaskListScreen.tsx` |
| **Pruebas de integración con APIs** | Pruebas de importación y sincronización con `fetch` simulado | `__tests__/externalTaskApi.test.ts` |

### Versión 3.0 — Almacenamiento local y autenticación

| Requisito | Qué implementa el proyecto | Dónde |
|---|---|---|
| **Almacenamiento local avanzado** | Persistencia de tareas en SQLite en el dispositivo, funcionando sin conexión; esquema versionado con migraciones; repositorio inyectado en el proveedor | `db/`, `sqliteTaskRepository.ts`, `TasksContext.tsx`, `App.tsx` |
| **Autenticación de usuarios** | Registro e inicio de sesión con BCrypt, múltiples usuarios persistentes, sesión restaurada al abrir la aplicación (`expo-secure-store`) y tareas protegidas por `userId` en la capa de datos | `sqliteUserRepository.ts`, `authService.ts`, `sessionStore.ts`, `AuthContext.tsx` |
| **Pruebas de persistencia y autenticación** | SQL real con `sql.js`: CRUD, migraciones, propiedad por usuario, usuarios, sesión y foto intacta al cancelar la cámara | `__tests__/sqliteTaskRepository.test.ts`, `sqliteUserRepository.test.ts`, `migrations.test.ts`, `authService.test.ts`, `sessionStore.test.ts`, `devicePeripherals.test.ts` |

---

## Nota sobre el framework

El enunciado original de la evaluación está planteado con Ionic (`ion-header`, `ion-content`, `ion-list`, `ion-item`, `ion-input`, `ion-button`). El proyecto se implementó con **React Native** y Expo, un stack más moderno. Estas son las equivalencias utilizadas:

| Ionic | React Native (este proyecto) |
|---|---|
| `ion-header` | Encabezado del `Stack.Navigator` |
| `ion-content` | `View` y `ScrollView` |
| `ion-list` | `FlatList` |
| `ion-item` | `ListItem` de `@rneui/themed` |
| `ion-input` | `TextInput` |
| `ion-button` | `Button` de `@rneui/themed` |
| Cámara / Geolocation (plugins de Capacitor) | `expo-image-picker` y `expo-location` |
| Almacenamiento local (Capacitor Storage / SQLite) | `expo-sqlite` (tareas y usuarios) y `expo-secure-store` (sesión) |
| Servidor en `localhost:8100` | Servidor de Expo en el puerto `8081` (`npm run web` para el navegador) |

---

## Solución de problemas

| Problema | Posible solución |
|---|---|
| El teléfono no se conecta al servidor | Verifica que el teléfono y el equipo estén en la misma red Wi-Fi. Algunas redes aíslan a los clientes entre sí. Alternativa: `npx expo start --tunnel` |
| Conexión bloqueada por VPN o firewall | Desactiva la VPN o permite el puerto `8081`. Alternativa: `npx expo start --tunnel` (requiere `@expo/ngrok`) |
| Error de sesión en Expo Go al usar el túnel | Inicia sesión en la CLI con `npx expo login` (o define `EXPO_TOKEN`), o cierra la sesión en la aplicación Expo Go |
| El permiso de cámara o GPS no vuelve a aparecer en iOS | iOS guarda los permisos por aplicación (Expo Go). Puedes restablecerlos en Configuración → Expo Go |
| Permiso de cámara o ubicación denegado en Android | Actívalo manualmente en Ajustes → Aplicaciones → Expo Go → Permisos |
| Error de peer dependencies al instalar | Usa `npm install` desde la carpeta del proyecto para que se aplique el `.npmrc` incluido (`legacy-peer-deps=true`) |
| Docker no inicia por falta de `HOST_IP` | Copia `.env.example` como `.env` y define la IP local de tu equipo |
| Cambios de dependencias no se reflejan en Docker | Ejecuta `docker compose down -v && docker compose up --build` |
| Caché de Metro desactualizada | Ejecuta `npx expo start --clear` |
| Quiero restablecer los datos (cuentas, tareas y sesión) | Android: Ajustes → Aplicaciones → Expo Go → Almacenamiento → Borrar datos. iOS: desinstala y vuelve a instalar Expo Go. La cuenta de demostración se recreará |
| "No se pudo abrir el almacenamiento local" en la versión web | La versión web de `expo-sqlite` es experimental y requiere configuración adicional; usa un teléfono o emulador Android/iOS |
| Tras actualizar a la versión 3.0 ya no veo las tareas de antes | Las versiones anteriores guardaban todo en memoria, por lo que esos datos no se conservaron; crea las tareas de nuevo |


---

## Evolución del proyecto

- **Versión 1.0 (Unidad N.º 1):** arquitectura base en React Native + TypeScript, navegación en pila, `TasksContext`, patrón `TaskRepository` en memoria, CRUD completo de tareas y paleta clara neutra.
- **Versión 2.0 (Unidad N.º 2):** autenticación con contraseñas cifradas (`bcryptjs` + `expo-crypto`), tareas aisladas por usuario, captura de fotografía con la cámara (`expo-image-picker`), geolocalización GPS (`expo-location`) con gestión de permisos, fechas de vencimiento con temporizador en vivo, estado completado, importación y sincronización con una API externa, tema oscuro "hacker" y suite de 5 archivos de pruebas unitarias con Jest (11 pruebas).
- **Versión 3.0:** almacenamiento local con SQLite (`expo-sqlite`) y esquema versionado, usuarios y tareas persistentes sin conexión, sesión persistente con `expo-secure-store`, propiedad de las tareas validada por `userId` en el repositorio, foto conservada al cancelar la cámara y suite ampliada a 10 archivos y 52 pruebas (SQL real con `sql.js`).

---

## Evidencias

### Parte 1 — Versión 1.0

Las siguientes capturas corresponden a la **versión 1.0** (tema claro).

Vista de tareas:  

<img width="532" height="767" alt="Image" src="https://github.com/user-attachments/assets/1710af1f-8bb1-4100-9b8b-88626682c466" />

Validación del formulario de una nueva tarea:  

<img width="534" height="775" alt="Image" src="https://github.com/user-attachments/assets/503b0544-e330-4619-9664-da22fae6e403" />

Nueva tarea:  

<img width="534" height="775" alt="Image" src="https://github.com/user-attachments/assets/3ae4a5be-a0df-4ac5-9a5e-c957947eb48b" />

Vista de tareas con la nueva tarea creada:  

<img width="534" height="775" alt="Image" src="https://github.com/user-attachments/assets/1ca15f4a-3103-48aa-a9ac-f326c5fb619e" />

Editar tarea:  

<img width="537" height="777" alt="Image" src="https://github.com/user-attachments/assets/dd904cdd-2594-41db-b829-ac1b7fa2db07" />

Vista de tareas luego de la actualización:  

<img width="537" height="777" alt="Image" src="https://github.com/user-attachments/assets/9b53657f-a75c-4f60-b01b-4c841dd3d3cc" />

Eliminación de tarea:  

<img width="537" height="777" alt="Image" src="https://github.com/user-attachments/assets/b37c65c1-4f84-4f3b-a081-0ec714579605" />

---

### Parte 2 — Versión 2.0

Capturas de la **versión 2.0** (tema oscuro). 

**Cuentas y sesión**

Inicio de sesión:  
> <img width="828" height="1792" alt="IMG_7153" src="https://github.com/user-attachments/assets/da983ea9-1efa-4269-a72d-519dd618e0c2" />

Registro con la lista de requisitos de contraseña en tiempo real:  
> <img width="828" height="1792" alt="IMG_7142" src="https://github.com/user-attachments/assets/6f87a84a-7022-4c28-9f8f-6c0467fffcf9" />
> <img width="828" height="1792" alt="IMG_7131" src="https://github.com/user-attachments/assets/16849599-d71a-44d5-ab71-c96fde84cb76" />

Credenciales incorrectas (mensaje único):  
> <img width="828" height="1792" alt="fail" src="https://github.com/user-attachments/assets/8574a330-5665-42b2-b062-1d0721c9a74f" />

**Tareas**

Lista de tareas del usuario con resumen, temporizador y estado de sincronización:  
> <img width="828" height="1792" alt="Lista de tareas del usuario con resumen" src="https://github.com/user-attachments/assets/88624243-d5b3-4145-b28d-a1e9dc8e86be" />

> <img width="828" height="1792" alt="lista de tareas" src="https://github.com/user-attachments/assets/2d01c4de-d366-40c0-a64a-8552312e3ab5" />


Formulario de nueva tarea con fecha límite, foto y GPS:  
> <img width="828" height="1792" alt="Formulario de nueva tarea" src="https://github.com/user-attachments/assets/866db514-9cff-414e-9dab-16b10cb82531" />
> <img width="828" height="1792" alt="Formulario de nueva tarea (2)" src="https://github.com/user-attachments/assets/f33a9fc9-4784-4c1f-9454-ce44d1d2af09" />

Editar tarea:
> <img width="828" height="1792" alt="Editar_tarea" src="https://github.com/user-attachments/assets/3277c6a7-bbbe-4c05-80cf-88d1f3fd601b" />

Tarea con foto y coordenadas en la lista:  
> <img width="828" height="1792" alt="IMG_7146" src="https://github.com/user-attachments/assets/43e5edd0-1ad6-4137-91f6-b725acfb8629" />

Estados del temporizador:  
> <img width="828" height="1792" alt="IMG_7128" src="https://github.com/user-attachments/assets/aec86592-0e64-4e6f-b224-1d7b78392226" />


**Periféricos y permisos**

Solicitud de permiso de cámara:  
> <img width="828" height="1792" alt="Acceso_camara" src="https://github.com/user-attachments/assets/ab354908-013c-4135-9f5a-66f5c5a5f692" />

Permiso denegado: Tareas guardadas sin foto:  
> <img width="828" height="1792" alt="IMG_7148" src="https://github.com/user-attachments/assets/9afd1f0a-f43a-4d1f-8a06-e47fef026667" />

Solicitud de permiso de ubicación y GPS obtenido:  
> <img width="828" height="1792" alt="Solicitud de permiso de ubicación y GPS obtenido" src="https://github.com/user-attachments/assets/2af53506-60b0-463c-89e4-45b4c1d93dfe" />

**Servicios web**

Importación desde la API externa:  
> <img width="828" height="1792" alt="Importación desde la API externa" src="https://github.com/user-attachments/assets/39c86c7a-9794-42ac-8fc2-da9126abd8b7" />

Sincronización completa:  
> <img width="828" height="1792" alt="Antes_de_sincronizar" src="https://github.com/user-attachments/assets/348d523f-f633-46b1-8774-59e20e920401" />
<img width="828" height="1792" alt="Sincronización completa" src="https://github.com/user-attachments/assets/7ad48ad4-3848-4589-bbbf-9dab6dbfc226" />

**Pruebas y comprobación de tipos**

Resultado de `npm test` (5 suites, 11 pruebas aprobadas):  
> <img width="1027" height="618" alt="Tests" src="https://github.com/user-attachments/assets/b74370e4-4dbe-43f3-80f9-9832bbad627b" />

Resultado de `npm run typecheck` sin errores:  
> <img width="585" height="87" alt="typecheck" src="https://github.com/user-attachments/assets/634bb500-03f8-4844-a22d-3dd7be85b4c8" />

---

### Parte 3 - Versión 3.0
Emuladores

Emuladores configurados en Device Manager:
<img width="777" height="633" alt="Device manager" src="https://github.com/user-attachments/assets/e698a2a6-34a2-48ce-ba78-4dd5e2eb203b" />


Registro y sesión (E2)

Formulario de registro:

<img width="360" height="744" alt="1_registro" src="https://github.com/user-attachments/assets/84e652ea-148f-40b9-9458-05ab87912283" />

Validaciones del registro:
<img width="362" height="742" alt="2_validacion_correo_unico" src="https://github.com/user-attachments/assets/0a105fec-a797-44ce-97d6-66dffbd27a64" />
Aviso de correo ya registrado:

<img width="363" height="748" alt="3_registro" src="https://github.com/user-attachments/assets/33032ab6-969c-4122-8620-5da31abc8b96" />

Creación de la cuenta e inicio automático en la lista de tareas:

<img width="362" height="747" alt="4_lista_vacía" src="https://github.com/user-attachments/assets/8c647c78-4b08-4c9e-b6b6-9991d02b11f0" />

Tareas, API y permisos (E2)
<img width="360" height="749" alt="5_api_externa" src="https://github.com/user-attachments/assets/2c42b4d5-47b0-42b7-a5ea-894ec4d4d30a" />

Edición de una tarea:

<img width="359" height="747" alt="6_editar_tarea" src="https://github.com/user-attachments/assets/fa66c2a4-128b-4c91-b268-76da67d82785" />

Permiso de ubicación denegado:

<img width="362" height="750" alt="7_perm_location" src="https://github.com/user-attachments/assets/844afbd5-a887-411a-ac32-71473a0c6f78" />

Tarea actualizada:

<img width="365" height="746" alt="9_tarea_actualizada" src="https://github.com/user-attachments/assets/cb3944d6-212a-44cf-a253-dfac90981ba2" />

Sincronización de tareas:

<img width="359" height="746" alt="10_tarea_sinc" src="https://github.com/user-attachments/assets/9bedd416-512c-4fee-8170-a10ff5461a0e" />
Permiso de cámara:

PEGAR IMAGEN

Uso de la cámara:

PEGAR IMAGEN

Sin conexión (E2)

Modo avión activado:

<img width="330" height="684" alt="14_sin_conexion" src="https://github.com/user-attachments/assets/57ef6415-2eb1-4339-845b-8d270c0753e6" />

Creación de una tarea con imagen sin conexión:

<img width="328" height="683" alt="14_sin_conexion_nueva_tarea" src="https://github.com/user-attachments/assets/d3dc9ca8-88d6-4320-ad20-33504d049544" />

Tarea guardada en la lista sin conexión:
<img width="332" height="678" alt="14_sin_conexion_nueva_tarea_exitosa" src="https://github.com/user-attachments/assets/ba287c84-be35-4ead-a102-be30ac726e54" />

Rendimiento

Uso de memoria con dumpsys meminfo:

<img width="515" height="260" alt="15_e2_memoria" src="https://github.com/user-attachments/assets/46060aed-3185-43fa-9c98-4d166dbdedfe" />

Pruebas automatizadas con Jest

<img width="619" height="1028" alt="tests" src="https://github.com/user-attachments/assets/be26d68d-ed7e-49fe-a199-b472e89742ac" />

Maestro: crear tarea:

<img width="543" height="404" alt="16_maestro_1" src="https://github.com/user-attachments/assets/10a5338b-012a-41db-876f-2c54111ece56" />

Maestro: ingreso incorrecto:

<img width="633" height="379" alt="16_maestro_2" src="https://github.com/user-attachments/assets/eab471a7-6070-4adc-bdf0-d779f056928d" />

Maestro: título vacío:

<img width="630" height="645" alt="16_maestro_3" src="https://github.com/user-attachments/assets/bc5b4ea0-db2e-4c54-b1a5-b9098200e181" />

Tablet (E3)

Registro en la tablet:

<img width="1347" height="879" alt="registro_tablet" src="https://github.com/user-attachments/assets/03e7beb5-2977-4851-adcf-d8d2b939bca1" />


---
## Licencia

Proyecto académico desarrollado por **Fabiola Leal** — Instituto Profesional San Sebastián (2026).

El repositorio incluye un archivo `LICENSE` con la licencia MIT heredada de la plantilla de Expo.

Se utilizó IA