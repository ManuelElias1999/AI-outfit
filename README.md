# AI Outfit

Un armario digital con una estética editorial: marfil, nogal, tipografía limpia y detalles discretos. Ropero con puertas animadas, categorías interactivas, colección de prendas y un estilista personal.

## Iniciar

Requiere Node.js 22.12+ o 24 LTS.

```bash
npm ci
npm run dev
```

Abre `http://127.0.0.1:5173`. `npm run build` valida TypeScript y genera `dist`.

## Qué funciona sin configurar servicios

- Landing responsive y ropero ilustrado con puertas que se abren y cierran.
- Explorar por categorías, buscar y filtrar colecciones para mujer, hombre o todas.
- Subir fotografías JPG, PNG y WebP; compresión local a JPEG, máximo 1200 px.
- Guardar nombre, categoría, color, formalidad y colección de cada prenda.
- Marcar prendas en lavado, devolverlas al armario y eliminarlas con confirmación.
- Crear combinaciones de demostración según ocasión, formalidad y prendas disponibles.
- Guardar y retirar looks favoritos. Fotos y colección persisten en IndexedDB en ese navegador.
- Modales nativos con foco contenido, cierre con Escape y adaptación a movimiento reducido.

**La demo está etiquetada. No realiza llamadas a IA, no crea cuentas y no sincroniza dispositivos.** Usa 12 prendas ilustradas para probar el recorrido. El ropero es una representación ilustrativa; al elegir una sección se muestran las prendas reales de la colección.

## Activar cuentas y almacenamiento privado

1. Crea un proyecto Supabase y ejecuta `supabase/setup.sql` una vez en el SQL Editor de ese proyecto nuevo.
2. Copia `.env.example` a `.env`. Completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` con la URL y la clave pública publicable del proyecto.
3. Configura Auth: email/password, confirmación por correo, Site URL y redirect URLs del dominio desplegado. Configura SMTP para correos en producción.
4. Reinicia Vite o vuelve a desplegar. «Entrar» habilita registro e inicio de sesión reales.

Cada cuenta empieza con un armario vacío y separado de la demo. Las fotos van a un bucket privado; se accede con URLs firmadas de una hora. Recarga para renovar las URLs si mantienes la página abierta más tiempo. RLS restringe tablas y archivos al propietario. No se necesita ni se debe poner una clave `service_role` en el cliente.

El formulario clasifica prendas manualmente. No incluye reconocimiento automático de imágenes, eliminación de fondo, probador virtual ni sugerencias basadas en medidas corporales.

## Activar estilista IA en Vercel

Importa este repositorio en Vercel: framework **Vite**, build `npm run build`, output `dist`. La carpeta `api/` contiene la función serverless. Configura las variables anteriores y también:

| Variable del servidor      | Contenido                                |
| -------------------------- | ---------------------------------------- |
| `SUPABASE_URL`             | Misma URL del proyecto                   |
| `SUPABASE_PUBLISHABLE_KEY` | Misma clave pública                      |
| `OPENAI_API_KEY`           | Clave privada, nunca con prefijo `VITE_` |
| `OPENAI_MODEL`             | Opcional; por defecto `gpt-4.1-mini`     |

`/api/stylist` valida la sesión con Supabase, lee el inventario del usuario en el servidor y considera únicamente prendas disponibles de la colección elegida. Envía nombres, categorías, colores y formalidad al modelo; **no envía fotografías**. Valida los IDs de cada sugerencia para rechazar prendas inventadas. La solicitud usa `store: false`.

El asistente real requiere una sesión y configuración completa. Si el proveedor falla, muestra el error: no sustituye silenciosamente la IA por reglas. `npm run dev` ejecuta el frontend; para probar la función usa Vercel Preview o `vercel dev`.

El endpoint limita a 5 solicitudes por minuto y usuario en cada instancia. Antes de un lanzamiento público, configura un límite distribuido en el gateway y presupuesto del proveedor. No se ha ejecutado una prueba real de Supabase/OpenAI: no se proporcionaron credenciales. Verifica registro, confirmación, aislamiento entre dos cuentas, archivos privados y respuesta del modelo en tu entorno.

## Pruebas

```bash
npm run test:unit
npx playwright install chromium
npm test
```

Playwright cubre escritorio y móvil: abrir el ropero, filtros, subir imagen, persistencia, lavado, borrado con confirmación, favoritos y cierre de modales. Si usas un navegador ya instalado, indica `CHROMIUM_PATH=/ruta/al/chromium npm test`.

## Estructura

- `src/App.tsx`: landing, colección, estilista y favoritos.
- `src/components/Wardrobe.tsx`: ropero accesible con animación CSS.
- `src/components/GarmentArt.tsx`: ilustraciones SVG originales, sin recursos de terceros.
- `src/lib/storage.ts`: IndexedDB, Supabase y procesamiento local de fotos.
- `api/stylist.ts`: endpoint autenticado para recomendaciones.
- `supabase/setup.sql`: tablas, permisos RLS y bucket privado.

Las fuentes DM Sans y Cormorant Garamond se cargan desde Google Fonts; hay alternativas locales si la red no está disponible. No se incluyen rastreadores ni analítica.

## Dirección visual

Portada editorial con Cormorant Garamond y DM Sans, cristal esmerilado y tonos salvia y perla. `src/glass.css` aplica transparencias, bordes luminosos y superficies de vidrio a la portada y a los flujos del armario. Incluye fondos opacos para navegadores sin desenfoque y para la preferencia de transparencia reducida. Fotografías servidas desde `public/images/`; las fuentes tienen alternativas locales.

Imágenes editoriales de Unsplash, ajenas a la colección privada del usuario:

- Portada: https://images.unsplash.com/photo-1539109136881-3be0616acf4b.
- Colección: https://images.unsplash.com/photo-1490481651871-ab68de25d43d.

El armario interactivo, la carga de prendas, los favoritos y la distinción entre demo y estilista IA conservan sus flujos.
