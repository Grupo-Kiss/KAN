# KAN - Plan de Desarrollo del Juego

Este documento describe las fases y tareas para el desarrollo de la aplicación web del juego KAN.

---

## Fase 1: Prototipo Funcional Local

**Objetivo:** Tener una versión del juego completamente jugable para dos personas en el mismo navegador. La interfaz será básica pero funcional.

### Tareas:

- [x] **1.1: Configuración del Entorno de Desarrollo**
    - [x] Inicializar repositorio Git.
    - [x] Crear archivo `PROJECT_PLAN.md`.
    - [x] Crear archivo `.gitignore`.
    - [x] Inicializar proyecto web (Vite + React + TypeScript).
- [ ] **1.2: Modelado de Datos del Juego**
    - [ ] Definir tipos para Tablero, Casilla, Ficha y Jugador.
    - [ ] Crear constantes para los colores y la configuración de las fichas.
- [ ] **1.3: Renderizado del Tablero y Fichas (SVG)**
    - [ ] Crear componente React para el tablero hexagonal.
    - [ ] Crear componente React para las fichas hexagonales.
    - [ ] Implementar la visualización de los colores en los lados de las fichas.
    - [ ] Implementar la rotación visual de las fichas.
- [ ] **1.4: Lógica de Juego Principal**
    - [ ] Implementar la acción: "Colocar ficha".
    - [ ] Implementar la acción: "Mover ficha".
    - [ ] Implementar la validación de adyacencia por color.
    - [ ] Gestionar los turnos de los jugadores.
- [ ] **1.5: Lógica de Victoria y Captura**
    - [ ] Implementar la mecánica de captura ("invasión por 2 lados").
    - [ ] Implementar la condición de victoria: colocar las 11 fichas.
    - [ ] Implementar la condición de victoria: capturar la ficha "Qudak".
    - [ ] Implementar la condición de victoria: formar la "Flor del Gran Kan".

---

## Fase 2: Interfaz de Usuario y Experiencia de Juego

**Objetivo:** Mejorar la interfaz gráfica y la experiencia del usuario.

### Tareas:

- [ ] **2.1: Mejoras Visuales**
    - [ ] Diseñar un panel de información (turno actual, fichas restantes).
    - [ ] Añadir animaciones para el movimiento y rotación de fichas.
    - [ ] Mejorar el estilo general de la aplicación.
- [ ] **2.2: Interacción del Usuario**
    - [ ] Implementar un sistema de selección de ficha y acción más intuitivo.
    - [ ] Mostrar movimientos válidos al seleccionar una ficha.
    - [ ] Añadir notificaciones para eventos del juego (captura, victoria, etc.).

---

## Fase 3: Multijugador Online (Futuro)

**Objetivo:** Permitir que dos jugadores jueguen a través de internet.

### Tareas:

- [ ] **3.1: Configuración del Servidor**
    - [ ] Inicializar proyecto de Node.js (Express).
    - [ ] Configurar `Socket.IO` para comunicación en tiempo real.
- [ ] **3.2: Lógica de Red**
    - [ ] Implementar la gestión de "salas" de juego.
    - [ ] Sincronizar el estado del juego entre los dos clientes.
    - [ ] Gestionar la reconexión de jugadores.
