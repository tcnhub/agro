# Diseño de Interfaz Móvil: Trígamo Zootécnico Universal

## Orientación y Contexto de Uso
- **Orientación**: Portrait (9:16)
- **Uso**: Una sola mano (thumb-friendly)
- **Contexto**: Usuarios en campo, operaciones ganaderas, conexión intermitente
- **Estilo**: Basado en Apple Human Interface Guidelines (HIG)

---

## 1. Paleta de Colores

### Colores Primarios
- **Primary (Teal)**: #0a7ea4 - Acciones principales, botones, énfasis
- **Background**: #ffffff (light) / #151718 (dark)
- **Surface**: #f5f5f5 (light) / #1e2022 (dark) - Tarjetas, superficies elevadas
- **Foreground**: #11181c (light) / #ecedee (dark) - Texto principal
- **Muted**: #687076 (light) / #9ba1a6 (dark) - Texto secundario

### Colores de Estado
- **Success (Green)**: #22c55e - Confirmaciones, estados positivos
- **Warning (Amber)**: #f59e0b - Alertas, acciones que requieren atención
- **Error (Red)**: #ef4444 - Errores, estados críticos
- **Border**: #e5e7eb (light) / #334155 (dark) - Divisores, bordes

---

## 2. Lista de Pantallas

### Flujo de Autenticación
1. **Pantalla de Bienvenida**: Introducción a la aplicación, opciones de inicio de sesión/registro
2. **Pantalla de Registro**: Formulario de creación de cuenta con validación
3. **Pantalla de Inicio de Sesión**: Formulario de autenticación
4. **Pantalla de Recuperación de Contraseña**: Flujo de restablecimiento

### Flujo Principal
5. **Pantalla de Inicio (Home)**: Dashboard con resumen del rebaño, alertas próximas, accesos rápidos
6. **Pantalla de Animales (List)**: Lista de todos los animales del usuario
7. **Pantalla de Detalle de Animal**: Información completa del animal con pestañas de módulos
8. **Pantalla de Agregar Animal**: Formulario para registrar nuevo animal

### Módulo de Reproducción
9. **Pantalla de Ciclos Estrales**: Lista de ciclos registrados
10. **Pantalla de Agregar Ciclo Estral**: Formulario de registro
11. **Pantalla de Inseminaciones**: Lista de inseminaciones
12. **Pantalla de Agregar Inseminación**: Formulario de registro
13. **Pantalla de Gestaciones**: Lista de gestaciones con seguimiento visual
14. **Pantalla de Agregar Gestación**: Formulario de registro
15. **Pantalla de Partos**: Lista de partos registrados
16. **Pantalla de Agregar Parto**: Formulario con registro de crías

### Módulo de Sanidad
17. **Pantalla de Vacunaciones**: Lista de vacunaciones con próximas fechas
18. **Pantalla de Agregar Vacunación**: Formulario de registro
19. **Pantalla de Desparasitaciones**: Lista de desparasitaciones
20. **Pantalla de Agregar Desparasitación**: Formulario de registro
21. **Pantalla de Diagnósticos**: Lista de diagnósticos por animal
22. **Pantalla de Agregar Diagnóstico**: Formulario de registro
23. **Pantalla de Tratamientos**: Lista de tratamientos activos/completados
24. **Pantalla de Agregar Tratamiento**: Formulario de registro

### Módulo de Alimentación
25. **Pantalla de Dietas**: Lista de dietas disponibles
26. **Pantalla de Crear Dieta**: Formulario para crear nueva dieta
27. **Pantalla de Consumo de Alimento**: Registro diario de consumo
28. **Pantalla de Agregar Consumo**: Formulario de registro
29. **Pantalla de Calidad de Forraje**: Registro de calidad de forrajes
30. **Pantalla de Agregar Forraje**: Formulario de registro
31. **Pantalla de Condición Corporal**: Gráfico de evolución y registro
32. **Pantalla de Agregar Condición**: Formulario de registro

### Calendario y Configuración
33. **Pantalla de Calendario**: Vista mensual/semanal con eventos y alertas
34. **Pantalla de Configuración**: Preferencias de usuario, idioma, unidades
35. **Pantalla de Perfil**: Edición de datos del usuario

---

## 3. Flujos de Usuario Principales

### Flujo 1: Onboarding
```
Bienvenida
  ↓ (Usuario nuevo)
Registro
  ↓
Seleccionar Idioma y Región
  ↓
Configurar Rebaño Inicial
  ↓
Pantalla de Inicio
```

### Flujo 2: Registro de Animal
```
Pantalla de Inicio
  ↓ (Botón "Agregar Animal")
Formulario de Registro
  ↓
Confirmación
  ↓
Detalle del Animal
```

### Flujo 3: Seguimiento Reproductivo
```
Detalle del Animal
  ↓ (Pestaña "Reproducción")
Seleccionar Tipo de Evento
  ↓
Formulario de Evento
  ↓
Confirmación
  ↓
Actualización de Cronograma
```

### Flujo 4: Gestión de Salud
```
Detalle del Animal
  ↓ (Pestaña "Sanidad")
Seleccionar Tipo de Evento
  ↓
Formulario de Evento
  ↓
Confirmación
  ↓
Generación de Alertas
```

---

## 4. Componentes de Interfaz

### Navegación
- **Tab Bar**: 5 pestañas principales (Inicio, Animales, Módulos, Calendario, Configuración)
- **Navigation Stack**: Navegación jerárquica dentro de cada módulo
- **Breadcrumbs**: Navegación secundaria en pantallas profundas

### Formularios
- **Text Input**: Campos de texto con validación en tiempo real
- **Dropdown/Picker**: Selección de opciones con búsqueda
- **Date Picker**: Selector de fechas adaptado a región
- **Number Input**: Campos numéricos con incremento/decremento
- **Multiselect**: Selección múltiple con checkboxes
- **Toggle**: Interruptores para opciones booleanas

### Listas
- **Animal List**: Tarjetas con información resumida, deslizable
- **Event List**: Eventos con fecha, tipo y estado
- **Alert List**: Alertas con prioridad visual

### Tarjetas (Cards)
- **Animal Card**: Foto (si disponible), nombre, ID, especie, edad
- **Event Card**: Tipo de evento, fecha, animal, estado
- **Alert Card**: Icono de prioridad, mensaje, fecha

### Indicadores Visuales
- **Progress Bar**: Seguimiento de gestación (% completado)
- **Status Badge**: Estados de salud, tratamientos
- **Timeline**: Línea de tiempo de eventos reproductivos
- **Chart**: Gráfico de condición corporal, consumo de alimento

---

## 5. Paleta de Tipografía

- **Display**: SF Pro Display (iOS) / Roboto (Android), 28-32pt, Bold
- **Heading**: SF Pro Display, 20-24pt, Semibold
- **Body**: SF Pro Text, 16-17pt, Regular
- **Caption**: SF Pro Text, 12-14pt, Regular
- **Small Caption**: SF Pro Text, 11-12pt, Regular

---

## 6. Espaciado y Márgenes

- **Padding de pantalla**: 16pt (horizontal)
- **Espaciado vertical entre secciones**: 24pt
- **Espaciado entre elementos**: 12pt
- **Espaciado dentro de tarjetas**: 12pt
- **Altura mínima de botón**: 44pt
- **Altura de fila de lista**: 56-72pt

---

## 7. Interacciones y Feedback

### Press Feedback
- **Botones primarios**: Scale 0.97 + Haptic (Light)
- **Elementos de lista**: Opacity 0.7
- **Iconos**: Opacity 0.6

### Animaciones
- **Transiciones de pantalla**: Slide in/out (300ms)
- **Cambios de estado**: Fade (200ms)
- **Cargas**: Skeleton loading (pulse effect)

### Notificaciones
- **Toast**: Confirmaciones breves (3 segundos)
- **Alert**: Confirmaciones críticas (modal)
- **Badge**: Contador de alertas no leídas

---

## 8. Accesibilidad

- **Contraste mínimo**: 4.5:1 (WCAG AA)
- **Tamaño de texto mínimo**: 16pt (body)
- **Área táctil mínima**: 44x44pt
- **Etiquetas descriptivas**: Todos los elementos interactivos
- **Soporte para lectores de pantalla**: VoiceOver (iOS) / TalkBack (Android)

---

## 9. Consideraciones Regionales

### Adaptación por Idioma
- **Español**: Términos técnicos zootécnicos españoles
- **Inglés**: Términos técnicos internacionales
- **Portugués**: Términos técnicos brasileños
- **Francés**: Términos técnicos franceses
- **Mandarín**: Términos técnicos chinos simplificado

### Adaptación por Región
- **Unidades de medida**: Automáticas según país
- **Formato de fecha**: Según región (DD/MM/YYYY, MM/DD/YYYY, etc.)
- **Calendarios**: Eventos locales y festividades
- **Enfermedades relevantes**: Según región geográfica

---

## 10. Estructura de Pantalla Típica

### Pantalla de Lista
```
┌─────────────────────────────┐
│ [Header con título]         │
├─────────────────────────────┤
│ [Barra de búsqueda/filtro]  │
├─────────────────────────────┤
│ ┌───────────────────────┐   │
│ │ [Tarjeta 1]           │   │
│ └───────────────────────┘   │
│ ┌───────────────────────┐   │
│ │ [Tarjeta 2]           │   │
│ └───────────────────────┘   │
│ ┌───────────────────────┐   │
│ │ [Tarjeta 3]           │   │
│ └───────────────────────┘   │
├─────────────────────────────┤
│ [Botón flotante "Agregar"]  │
└─────────────────────────────┘
```

### Pantalla de Formulario
```
┌─────────────────────────────┐
│ [Header con título]         │
├─────────────────────────────┤
│ Sección 1                   │
│ ┌───────────────────────┐   │
│ │ [Campo 1]             │   │
│ └───────────────────────┘   │
│ ┌───────────────────────┐   │
│ │ [Campo 2]             │   │
│ └───────────────────────┘   │
├─────────────────────────────┤
│ Sección 2                   │
│ ┌───────────────────────┐   │
│ │ [Campo 3]             │   │
│ └───────────────────────┘   │
├─────────────────────────────┤
│ [Botón Cancelar] [Guardar]  │
└─────────────────────────────┘
```

---

## 11. Consideraciones de Rendimiento

- **Lazy loading**: Listas virtualizadas para manejar miles de registros
- **Caché local**: Datos sincronizados con AsyncStorage
- **Imágenes**: Compresión automática y carga progresiva
- **Búsqueda**: Debounce de 300ms en campos de búsqueda

---

## 12. Próximas Fases de Diseño

1. **Wireframes detallados**: Crear wireframes de baja fidelidad para cada pantalla
2. **Mockups de alta fidelidad**: Diseños visuales completos en Figma
3. **Prototipo interactivo**: Flujos de usuario completos
4. **Validación con usuarios**: Testing de usabilidad con ganaderos reales
5. **Guía de estilos**: Documentación completa de componentes y patrones

---

**Última actualización**: 2026-02-03
**Versión**: 1.0
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal
