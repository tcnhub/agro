# Esquema de Navegación y Campos Obligatorios
## Trígamo Zootécnico Universal

---

## 1. ARQUITECTURA DE NAVEGACIÓN

### 1.1 Estructura Jerárquica de Pantallas

La aplicación móvil se organiza en una estructura de navegación por pestañas (tab-based) con navegación anidada dentro de cada módulo. Esta estructura es consistente con las directrices de diseño de iOS (Apple Human Interface Guidelines) y proporciona una experiencia intuitiva para usuarios de una sola mano.

```
Aplicación Raíz
├── Autenticación
│   ├── Pantalla de Inicio de Sesión
│   ├── Pantalla de Registro
│   └── Recuperación de Contraseña
│
├── Navegación Principal (Tab Bar)
│   ├── Inicio (Home)
│   ├── Animales (Animals)
│   ├── Módulos (Modules)
│   ├── Calendario (Calendar)
│   └── Configuración (Settings)
│
├── Módulo: Animales
│   ├── Lista de Animales
│   ├── Detalle de Animal
│   ├── Agregar Animal
│   ├── Editar Animal
│   └── Historial Completo del Animal
│
├── Módulo: Reproducción
│   ├── Ciclos Estrales
│   ├── Inseminaciones
│   ├── Gestaciones
│   ├── Partos
│   └── Crías
│
├── Módulo: Sanidad
│   ├── Vacunaciones
│   ├── Desparasitaciones
│   ├── Diagnósticos
│   ├── Tratamientos
│   └── Registro de Enfermedades
│
├── Módulo: Alimentación
│   ├── Dietas
│   ├── Consumo de Alimento
│   ├── Calidad de Forraje
│   └── Condición Corporal
│
├── Calendario Perpetuo
│   ├── Vista Mensual
│   ├── Vista Semanal
│   ├── Eventos y Festividades
│   └── Alertas Programadas
│
└── Configuración
    ├── Perfil de Usuario
    ├── Preferencias de Idioma
    ├── Unidades de Medida
    ├── Ubicación Geográfica
    ├── Privacidad y Seguridad
    └── Acerca de la Aplicación
```

### 1.2 Flujos de Navegación Principales

#### Flujo 1: Onboarding (Primera Vez)
```
Pantalla de Bienvenida
  ↓
Registro de Usuario
  ↓
Selección de Idioma y Región
  ↓
Configuración Inicial de Rebaño
  ↓
Pantalla de Inicio
```

#### Flujo 2: Registro de Animal Nuevo
```
Pantalla de Inicio
  ↓
Pestaña "Animales"
  ↓
Botón "Agregar Animal"
  ↓
Formulario de Registro
  ↓
Confirmación
  ↓
Detalle del Animal
```

#### Flujo 3: Registro de Evento Reproductivo
```
Detalle del Animal
  ↓
Pestaña "Reproducción"
  ↓
Seleccionar Tipo de Evento (Estro, Inseminación, etc.)
  ↓
Formulario de Evento
  ↓
Confirmación
  ↓
Actualización de Cronograma
```

#### Flujo 4: Registro de Evento de Salud
```
Detalle del Animal
  ↓
Pestaña "Sanidad"
  ↓
Seleccionar Tipo de Evento (Vacunación, Diagnóstico, etc.)
  ↓
Formulario de Evento
  ↓
Confirmación
  ↓
Generación de Alerta (si aplica)
```

---

## 2. CAMPOS OBLIGATORIOS POR MÓDULO

### 2.1 Módulo de Autenticación

#### Pantalla de Registro
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Nombre | Text | Mín. 2 caracteres | No | Sí |
| Apellido | Text | Mín. 2 caracteres | No | Sí |
| Correo Electrónico | Email | RFC 5322 | No | Sí |
| Contraseña | Password | Mín. 8 caracteres, 1 mayúscula, 1 número | No | Sí |
| Confirmación de Contraseña | Password | Debe coincidir con contraseña | No | Sí |
| País | Dropdown | Lista de países | Sí (nombres) | Sí |
| Región | Text | Ubicación genérica | Sí | No |
| Acepta Términos | Checkbox | Debe estar marcado | Sí | Sí |

#### Pantalla de Inicio de Sesión
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Correo Electrónico | Email | RFC 5322 | No | Sí |
| Contraseña | Password | Mín. 8 caracteres | No | Sí |
| Recuérdame | Checkbox | Booleano | Sí | No |

### 2.2 Módulo de Perfil de Usuario

#### Pantalla de Perfil
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Nombre Completo | Text | Mín. 2 caracteres | No | Sí |
| Correo Electrónico | Email | RFC 5322 | No | Sí |
| Teléfono | Phone | Formato internacional | No | No |
| País | Dropdown | Lista de países | Sí | Sí |
| Región | Text | Ubicación genérica | Sí | No |
| Tamaño del Rebaño | Number | Mín. 1 | No | Sí |
| Especies Manejadas | Multiselect | Cattle, Swine, Poultry, Other | Sí | Sí |
| Categoría Productiva | Dropdown | Dairy, Beef, Mixed, Breeding, Fattening | Sí | Sí |
| Idioma Preferido | Dropdown | es, en, pt, fr, zh | No | Sí |
| Sistema de Medidas | Dropdown | Métrico, Imperial | No | Sí |
| Foto de Perfil | Image | JPG/PNG, máx. 5MB | No | No |

### 2.3 Módulo de Animales

#### Pantalla de Agregar/Editar Animal
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Identificación Única | Text | Alfanumérica, única por usuario | No | Sí |
| Especie | Dropdown | Bos taurus, Sus scrofa, Gallus gallus, Other | Sí | Sí |
| Raza | Dropdown/Text | Lista de razas o texto libre | Sí | Sí |
| Fecha de Nacimiento | Date | Formato ISO 8601, no futura | No | Sí |
| Sexo | Radio | Male, Female | Sí | Sí |
| Fecha de Adquisición | Date | Formato ISO 8601, no futura | No | No |
| Fuente de Adquisición | Dropdown | Birth, Purchase, Transfer, Other | Sí | No |
| Características Productivas | JSON | Flexible según especie | Sí | No |
| Estado Inicial de Salud | Dropdown | Healthy, Recovering, Under Treatment | Sí | Sí |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

### 2.4 Módulo de Reproducción

#### Ciclo Estral
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Fecha de Inicio del Ciclo | Date | Formato ISO 8601 | No | Sí |
| Fecha de Fin del Ciclo | Date | Posterior a fecha de inicio | No | No |
| Duración del Ciclo | Number | Calculado automáticamente (días) | No | No |
| Signos de Comportamiento | Multiselect | Standing heat, Vulvar swelling, Other | Sí | No |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

#### Inseminación
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Fecha de Inseminación | Date | Formato ISO 8601 | No | Sí |
| Tipo de Inseminación | Dropdown | Natural, Artificial, Embryo Transfer | Sí | Sí |
| Identificador del Macho | Text | Alfanumérica | No | No |
| Técnico | Text | Nombre del técnico | No | No |
| Fuente de Semen | Dropdown | On-farm, Commercial, Other | Sí | No |
| Indicador de Éxito | Checkbox | Booleano | Sí | No |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

#### Gestación
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Inseminación | Dropdown | Seleccionar inseminación relacionada | No | Sí |
| Fecha de Inicio de Gestación | Date | Formato ISO 8601 | No | Sí |
| Fecha Esperada de Parto | Date | Calculada automáticamente | No | No |
| Estado de Gestación | Dropdown | Confirmed, Suspected, Failed, Aborted | Sí | Sí |
| Método de Confirmación | Dropdown | Ultrasound, Palpation, Blood test, Other | Sí | No |
| Fecha de Confirmación | Date | Formato ISO 8601 | No | No |
| Complicaciones | Multiselect | Dystocia, Infection, Other | Sí | No |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

#### Parto
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Gestación | Dropdown | Seleccionar gestación relacionada | No | Sí |
| Fecha de Parto | Date | Formato ISO 8601 | No | Sí |
| Hora de Parto | Time | Formato HH:MM | No | No |
| Tipo de Parto | Dropdown | Natural, Assisted, Cesarean | Sí | Sí |
| Complicaciones | Multiselect | Retained placenta, Hemorrhage, Other | Sí | No |
| Número de Crías | Number | Mín. 1 | No | Sí |
| Detalles de Crías | JSON | Array de crías | Sí | Sí |
| Condición Materna | Dropdown | Good, Fair, Poor | Sí | No |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

### 2.5 Módulo de Sanidad Pecuaria

#### Vacunación
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Nombre de Vacuna | Dropdown | FMD, Brucellosis, Newcastle, Other | Sí | Sí |
| Fecha de Vacunación | Date | Formato ISO 8601 | No | Sí |
| Próxima Fecha de Vacunación | Date | Calculada automáticamente | No | No |
| Fabricante | Text | Nombre del fabricante | No | No |
| Número de Lote | Text | Alfanumérica | No | No |
| Vía de Administración | Dropdown | Intramuscular, Subcutaneous, Intranasal, Oral | Sí | Sí |
| Administrado Por | Text | Nombre del veterinario | No | No |
| Número de Aprobación Veterinaria | Text | Alfanumérica | No | No |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

#### Desparasitación
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Fecha de Desparasitación | Date | Formato ISO 8601 | No | Sí |
| Próxima Fecha de Desparasitación | Date | Calculada automáticamente | No | No |
| Tipo de Desparasitación | Dropdown | Internal, External, Both | Sí | Sí |
| Nombre del Producto | Text | Nombre del antiparasitario | No | Sí |
| Dosis | Text | Ej. "10 mg/kg" | No | Sí |
| Vía de Administración | Dropdown | Oral, Injection, Topical | Sí | Sí |
| Administrado Por | Text | Nombre del técnico | No | No |
| Parásitos Objetivo | Multiselect | GI Nematodes, Ticks, Lice, Other | Sí | No |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

#### Diagnóstico
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Fecha de Diagnóstico | Date | Formato ISO 8601 | No | Sí |
| Enfermedad | Dropdown | Mastitis, Pneumonia, Coccidiosis, Other | Sí | Sí |
| Categoría de Enfermedad | Dropdown | Infectious, Parasitic, Metabolic, Nutritional, Reproductive, Other | Sí | Sí |
| Relevancia Regional | Multiselect | Africa, South America, Asia, Europe, Oceania | Sí | No |
| Severidad | Dropdown | Mild, Moderate, Severe | Sí | Sí |
| Método de Diagnóstico | Dropdown | Clinical signs, Laboratory test, Imaging, Other | Sí | Sí |
| Resultados de Diagnóstico | Textarea | Descripción de resultados | Sí | No |
| Veterinario | Text | Nombre del veterinario | No | No |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

#### Tratamiento
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Diagnóstico | Dropdown | Seleccionar diagnóstico relacionado | No | Sí |
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Fecha de Inicio | Date | Formato ISO 8601 | No | Sí |
| Fecha de Fin | Date | Posterior a fecha de inicio | No | No |
| Nombre del Medicamento | Text | Nombre del medicamento | No | Sí |
| Dosis | Text | Ej. "500 mg" | No | Sí |
| Vía de Administración | Dropdown | Oral, Injection, Topical, Inhalation | Sí | Sí |
| Frecuencia | Dropdown | Once daily, Twice daily, Every 12 hours, Other | Sí | Sí |
| Duración | Number | Duración en días | No | Sí |
| Veterinario | Text | Nombre del veterinario | No | No |
| Resultado del Tratamiento | Dropdown | Recovered, Improved, Unchanged, Worsened, Euthanized | Sí | No |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

### 2.6 Módulo de Alimentación

#### Dieta
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Nombre de Dieta | Text | Mín. 3 caracteres | Sí | Sí |
| Especie | Dropdown | Cattle, Swine, Poultry, Other | Sí | Sí |
| Categoría Productiva | Dropdown | Dairy, Beef, Breeding, Fattening, Other | Sí | Sí |
| Recursos Locales | Multiselect | Corn, Sorghum, Alfalfa, Cassava leaves, Other | Sí | No |
| Adaptación Continental | Dropdown | Africa, South America, Asia, Europe, Oceania | Sí | Sí |
| Ingredientes | JSON | Array de ingredientes con cantidad | Sí | Sí |
| Consumo Diario Total | Number | Cantidad en kg o lbs | No | Sí |
| Contenido Nutricional | JSON | Proteína %, Energía kcal/kg, Fibra % | No | Sí |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

#### Consumo de Alimento
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Dieta | Dropdown | Seleccionar dieta | No | Sí |
| Fecha de Registro | Date | Formato ISO 8601 | No | Sí |
| Cantidad Ofrecida | Number | Cantidad en kg o lbs | No | Sí |
| Cantidad Consumida | Number | Cantidad en kg o lbs | No | Sí |
| Porcentaje de Rechazo | Number | Calculado automáticamente (%) | No | No |
| Tipo de Alimento | Dropdown | Forage, Concentrate, Mixed | Sí | Sí |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

#### Calidad de Forraje
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Tipo de Forraje | Dropdown | Alfalfa, Timothy, Corn silage, Pasture, Other | Sí | Sí |
| Fecha de Cosecha | Date | Formato ISO 8601 | No | Sí |
| Método de Almacenamiento | Dropdown | Fresh, Hay, Silage, Dried, Other | Sí | No |
| Contenido de Humedad | Number | Porcentaje (%) | No | No |
| Contenido de Proteína | Number | Porcentaje (%) | No | No |
| Contenido de Fibra | Number | Porcentaje (%) | No | No |
| Digestibilidad | Number | Porcentaje (%) | No | No |
| Calificación de Calidad | Dropdown | Excellent, Good, Fair, Poor | Sí | Sí |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

#### Puntuación de Condición Corporal
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Animal | Dropdown | Seleccionar de lista de animales | No | Sí |
| Fecha de Evaluación | Date | Formato ISO 8601 | No | Sí |
| Puntuación | Number | Escala 1-5 o 1-9 según especie | No | Sí |
| Sistema de Puntuación | Dropdown | 1-5, 1-9 | Sí | Sí |
| Peso Corporal | Number | Cantidad en kg o lbs | No | No |
| Cambio de Peso | Number | Cantidad en kg o lbs | No | No |
| Evaluador | Text | Nombre del evaluador | No | No |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

### 2.7 Módulo de Calendario Perpetuo

#### Evento de Calendario
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Fecha del Evento | Date | Formato ISO 8601 | No | Sí |
| Nombre del Evento | Text | Mín. 3 caracteres | Sí | Sí |
| Tipo de Evento | Dropdown | Holiday, Labor day, Festival, Custom | Sí | Sí |
| Hemisferio | Dropdown | Northern, Southern | Sí | No |
| Región | Text | Ubicación genérica | Sí | No |
| País | Dropdown | Lista de países | Sí | No |
| Nombre Traducido | JSON | Traducciones en 5 idiomas | Sí | Sí |
| Notas | Textarea | Máx. 500 caracteres | Sí | No |

### 2.8 Módulo de Configuración

#### Preferencias de Usuario
| Campo | Tipo | Validación | Multilingüe | Requerido |
|-------|------|-----------|-------------|-----------|
| Idioma Preferido | Dropdown | es, en, pt, fr, zh | No | Sí |
| Sistema de Medidas | Dropdown | Métrico, Imperial | No | Sí |
| Zona Horaria | Dropdown | Lista de zonas horarias | No | Sí |
| Notificaciones Habilitadas | Checkbox | Booleano | Sí | No |
| Frecuencia de Notificaciones | Dropdown | Immediate, Daily, Weekly | Sí | No |
| Tema de Interfaz | Dropdown | Light, Dark, Auto | Sí | Sí |

---

## 3. REGLAS DE VALIDACIÓN

### 3.1 Validaciones Generales

**Campos de Fecha**
- Formato ISO 8601 (YYYY-MM-DD)
- No pueden ser fechas futuras (excepto fechas esperadas)
- Deben estar dentro de un rango razonable (últimos 10 años)

**Campos Numéricos**
- Deben ser números válidos
- Deben estar dentro de rangos específicos según el campo
- Valores negativos no permitidos (excepto cambios de peso)

**Campos de Texto**
- Mínimo 2 caracteres (excepto abreviaturas)
- Máximo 500 caracteres para notas
- No se permiten caracteres especiales peligrosos

**Campos de Email**
- Validación RFC 5322
- Debe ser único en la base de datos

**Campos de Contraseña**
- Mínimo 8 caracteres
- Al menos 1 mayúscula
- Al menos 1 número
- Al menos 1 carácter especial (opcional pero recomendado)

### 3.2 Validaciones Específicas por Dominio

**Identificación de Animal**
- Debe ser única por usuario
- Alfanumérica, sin espacios
- Máximo 20 caracteres

**Ciclos Estrales**
- Duración típica: 18-24 días (varía por especie)
- Fecha de fin debe ser posterior a fecha de inicio

**Gestación**
- Duración esperada según especie (calculada automáticamente)
- Fecha de parto esperada = fecha de inicio + duración de gestación

**Dosis de Medicamentos**
- Formato: número + unidad (ej. "10 mg/kg")
- Debe ser válida para la especie

**Puntuación de Condición Corporal**
- Escala 1-5: 1 (delgado) a 5 (obeso)
- Escala 1-9: 1 (muy delgado) a 9 (muy obeso)

---

## 4. FLUJOS DE DATOS ENTRE MÓDULOS

### 4.1 Integración Reproducción-Animales
```
Crear Animal
  ↓
Registrar Ciclo Estral
  ↓
Registrar Inseminación
  ↓
Registrar Gestación (calcula fecha esperada de parto)
  ↓
Registrar Parto
  ↓
Crear registros de Crías como nuevos Animales
  ↓
Sistema genera alertas para vacunaciones de crías
```

### 4.2 Integración Sanidad-Animales
```
Registrar Diagnóstico
  ↓
Sistema sugiere tratamientos
  ↓
Registrar Tratamiento
  ↓
Sistema genera alertas de seguimiento
  ↓
Registrar Resultado
  ↓
Actualizar estado de salud del animal
```

### 4.3 Integración Alimentación-Animales
```
Crear Dieta
  ↓
Asignar Dieta a Animal
  ↓
Registrar Consumo Diario
  ↓
Registrar Condición Corporal
  ↓
Sistema analiza tendencias
  ↓
Sugerir ajustes de dieta (si es necesario)
```

### 4.4 Integración Calendario-Alertas
```
Crear Evento en Calendario
  ↓
Sistema identifica eventos relevantes
  ↓
Generar Alertas automáticas
  ↓
Enviar notificaciones en idioma preferido
  ↓
Usuario recibe recordatorios
```

---

## 5. CONSIDERACIONES DE DISEÑO MÓVIL

### 5.1 Orientación y Seguridad
- Todas las pantallas están optimizadas para orientación vertical (portrait)
- Altura mínima de botones: 44 puntos (iOS) / 48 dp (Android)
- Área táctil mínima: 44x44 puntos
- Espaciado mínimo entre elementos interactivos: 8 puntos

### 5.2 Accesibilidad
- Todos los campos tienen etiquetas claras
- Los campos requeridos se marcan con asterisco (*)
- Los mensajes de error son claros y accionables
- Contraste de color cumple con WCAG AA (4.5:1 para texto)

### 5.3 Rendimiento
- Los formularios se dividen en secciones lógicas
- Se implementa guardado automático de borradores
- Las listas utilizan virtualización para manejar grandes conjuntos de datos
- Las imágenes se comprimen automáticamente

### 5.4 Internacionalización
- Todos los textos de interfaz se traducen a los 5 idiomas
- Los formatos de fecha se adaptan a la región
- Los símbolos de moneda se adaptan a la ubicación
- Los nombres de enfermedades y medicamentos se localizan

---

## 6. MATRIZ DE CAMPOS OBLIGATORIOS CONSOLIDADA

| Módulo | Pantalla | Campos Obligatorios | Total |
|--------|----------|-------------------|-------|
| Autenticación | Registro | 7 | 7 |
| Autenticación | Inicio de Sesión | 2 | 2 |
| Perfil | Perfil de Usuario | 8 | 8 |
| Animales | Agregar/Editar | 6 | 6 |
| Reproducción | Ciclo Estral | 2 | 2 |
| Reproducción | Inseminación | 3 | 3 |
| Reproducción | Gestación | 4 | 4 |
| Reproducción | Parto | 6 | 6 |
| Sanidad | Vacunación | 4 | 4 |
| Sanidad | Desparasitación | 5 | 5 |
| Sanidad | Diagnóstico | 6 | 6 |
| Sanidad | Tratamiento | 6 | 6 |
| Alimentación | Dieta | 6 | 6 |
| Alimentación | Consumo | 5 | 5 |
| Alimentación | Calidad de Forraje | 2 | 2 |
| Alimentación | Condición Corporal | 3 | 3 |
| Calendario | Evento | 4 | 4 |
| Configuración | Preferencias | 3 | 3 |

**Total de campos obligatorios en la aplicación: 103**

---

**Última actualización**: 2026-02-03
**Versión**: 1.0
**Mantenedor**: Manus AI - Trígamo Zootécnico Universal
