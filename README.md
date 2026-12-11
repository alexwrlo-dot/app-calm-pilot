# Calma & Dominio Pro — Suite PWA Completa

Aplicación Web Progresiva (PWA) Offline-First con arquitectura modular, diseño híbrido **Glassmorphism + Neumorfismo Accesible (Soft UI)**, escalador tipográfico `A / A+ / A++` y curaduría original bajo escudo de propiedad intelectual.

## Estructura del Proyecto
- `index.html`: Interfaz Mobile-First con 5 vistas y Brújula S.O.S.
- `styles.css`: Sistema visual Glassmorphism (`backdrop-filter` + `-webkit-backdrop-filter`) + Neumorfismo claro/oscuro con contraste WCAG AA.
- `app.js`: Motor interactivo (Tarjetas Leitner 3D, Carrusel de Diapositivas, Mapas Mentales Táctiles Offline, Simulador Dual, Marcapasos Respiratorio 4x4, Racha de Estrellas, Cuota 10/20 Decisiones, Narrador TTS y Exportación a WhatsApp).
- `data/cap1.js` a `data/cap8.js`: Los 8 capítulos completos desarrollados de forma exhaustiva.
- `manifest.json`, `icon.svg`, `sw.js`: Configuración PWA instalable y 100% funcional en Modo Avión.
- `audio/resumen.mp3` *(opcional)*: Coloca aquí el podcast comprimido en MP3 (64 kbps mono, <25 MB) generado con NotebookLM.

## Despliegue en GitHub y Cloudflare Pages
1. Sube todos los archivos de esta carpeta a un repositorio en GitHub.
2. En Cloudflare Dashboard -> **Workers & Pages** -> **Create** -> **Pages** -> conecta tu repositorio.
3. Deja *Build command* vacío y *Build output directory* en `/`. ¡Listo en 30 segundos!
