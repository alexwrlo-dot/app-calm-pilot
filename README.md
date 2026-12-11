# Calma & Dominio Pro — Suite PWA Completa (v2.1)

Aplicación Web Progresiva (PWA) Offline-First optimizada para Android (WebAPK nativo en Chrome / OxygenOS), iOS Safari y escritorio, con diseño híbrido **Glassmorphism + Neumorfismo Accesible (Soft UI)**.

## Correcciones v2.1 incluidas
1. **Botones elásticos multilínea en `A`, `A+` y `A++`:** Todos los botones de acción interna (*Modo Estudio*, *Modo Examen*, *Marcar apartado como estudiado*, Laboratorio y Audio) ajustan su texto automáticamente en múltiples líneas sin salirse jamás del borde neumórfico, reservando `nowrap` exclusivamente para las barras de filtros deslizables.
2. **Cabecera compacta en `px` + `🧭 S.O.S.` integrado arriba:** La barra superior y la navegación inferior mantienen una altura compacta fija aunque el usuario active `A++`, e integran el botón `🧭 S.O.S.` arriba a la derecha para que nunca tape títulos ni tarjetas al hacer scroll.
3. **Actualización automática de caché (`sw.js` v2.1.0):** Al subir estos archivos a GitHub y desplegar en Cloudflare Pages, la PWA instalada detecta la nueva versión y actualiza los estilos automáticamente.
