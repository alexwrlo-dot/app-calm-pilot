# Calma & Dominio Pro — Suite PWA Completa (v2.0)

Aplicación Web Progresiva (PWA) Offline-First optimizada para Android (WebAPK nativo en Chrome / OxygenOS), iOS Safari y escritorio, con diseño híbrido **Glassmorphism + Neumorfismo Accesible (Soft UI)** y bloqueo antideslizamiento lateral (`overflow-x: clip` + `overscroll-behavior-x: none`).

## Correcciones v2.0 incluidas
1. **Ruteo canónico Cloudflare Pages (`start_url: "./"` + `sw.js` v2.0.0):** Elimina el error de redirección `308` (`/index.html` -> `/`) al abrir la app instalada desde el ícono en Android (OnePlus / Samsung / Xiaomi) e incluye íconos rasterizados `icon-192.png`, `icon-512.png` e `icon-maskable-512.png`.
2. **Estabilidad táctil sin movimiento lateral:** Contención de bordes, selectores y grillas responsivas de `320px` a escritorio en los 3 niveles tipográficos (`A`, `A+`, `A++`).

## Despliegue en GitHub y Cloudflare Pages
1. Sube todos los archivos de esta carpeta a la raíz de tu repositorio en GitHub.
2. En tu celular Android, si tenías instalada la versión anterior, **desinstala el ícono viejo**, abre `https://app-calm-pilot.pages.dev/`, recarga una vez y vuelve a pulsar **Instalar**.
