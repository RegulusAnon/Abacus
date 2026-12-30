# Abacus 0.2.1

Abacus es una calculadora estilo escritorio que funciona enteramente en el navegador:
modos estándar, científico y programador, historial, memoria y 12 temas, incluyendo
mármore blanco Olympus y mármore negro Hades. Sin compilación, servidor ni
dependencias, sin cuenta ni telemetría.

**Powered by Pantheon Corp**

## GitHub Pages

La versión web también está publicada en https://regulusanon.github.io/Abacus/ (Abacus 0.2.1).
Ábrela directamente en el navegador, sin instalación ni lanzador. El mismo sitio incluye
la sección [Readmes](https://regulusanon.github.io/Abacus/readmes/) con la documentación
en inglés, portugués, español, francés y ruso.

## Estructura del repositorio

- `calculator-pro/` — aplicación web: `index.html`, `styles.css`, `app.js`, motores,
  `launcher.py`, pruebas y el README del proyecto.
- `calculator-tauri/` — compilado nativo Tauri 2 (Rust + WebView2) con el mismo
  frontend, copiado de `calculator-pro/`.
- `tests-ui/` — pruebas de navegador que pulsan las teclas y leen la pantalla.
- `Abacus.spec` — especificación de PyInstaller para el lanzador Windows.
- `release/` — los archivos antiguos de la 0.2.0 para Windows. Los actuales están en la
  [página de releases](https://github.com/RegulusAnon/Abacus/releases/latest).

## Usar la versión empaquetada

1. Descarga `Abacus-0.2.1.exe` de la [página de releases](https://github.com/RegulusAnon/Abacus/releases/latest).
2. Haz doble clic en él.
3. La app se abre en el navegador predeterminado.

El .exe es un lanzador: en la primera ejecución (y cada vez que cambie la versión
incorporada) copia la app a `%LOCALAPPDATA%\Abacus` y abre
`file:///.../index.html`. Luego termina; la app queda en disco y sigue funcionando
sin el .exe.

Requisitos: Windows 10/11 (64 bits) y un navegador moderno.

Si Windows muestra el aviso de SmartScreen: Más información → Ejecutar de todos modos.
Si el archivo vino de internet, también puedes clic derecho → Propiedades → Desbloquear.

## Usar la versión web

Abre `calculator-pro/index.html` en un navegador (doble clic funciona). O sirve la
carpeta:

```
python3 -m http.server 8000
```

y visita `http://localhost:8000/calculator-pro/`.

## Usar el compilado nativo Tauri

Descarga `Abacus-tauri-0.2.1.exe` de la [página de releases](https://github.com/RegulusAnon/Abacus/releases/latest) y ejecútalo.
Es un solo archivo y abre una ventana nativa con WebView2. Para compilarlo:

```
cd calculator-tauri/src-tauri
cargo build --release
```

Salida: `src-tauri/target/release/abacus.exe`. Requisitos: Windows 10/11 con WebView2
(incluido en Windows 11) y una toolchain de Rust. El .exe no está firmado, así que
SmartScreen puede advertir.

## Funcionalidades

- **Estándar** — `+ - × ÷`, porcentaje con semántica de Windows, `±`, borrar, CE/C,
  memoria (MC, MR, M+, M-, MS) y `=` repetido.
- **Científico** — paréntesis, exponente, `sin`/`cos`/`tan` en DEG/RAD/GRAD,
  `log`, `ln`, raíz cuadrada, `x²`, `1/x`, `|x|`, factorial, `π`, `asin`, `acos`,
  `atan`, porcentaje y borrar.
- **Programador** — entrada HEX/DEC/OCT/BIN, ancho de 8/16/32/64 bits, operaciones
  bit a bit `and`/`or`/`xor`/`not`, desplazamientos y división truncada. Cambiar la base
  convierte el número.
- **Fecha, resolución y medidas** — días entre fechas, proporción y PPI de la pantalla, y
  conversión de unidades en 12 categorías.
- **Idiomas** — 18, con los separadores numéricos de cada uno.
- **Historial** — últimos 100 cálculos, guardados en el navegador; clic para
  restaurar o limpia el panel.
- **Tema** — 12 temas: light, dark, Olympus, Hades, Nimbus, Aegean, Verde, Rosa,
  Dourado, Cobre, Ametista y Slate. Olympus y Hades usan vetas y manchas de mármore
  en CSS; la elección se conserva entre visitas.
- **Teclado** — dígitos, `.`, `+ - * /`, `^`, `%`, `(`, `)`, `!`, `Enter`/`=`,
  `Backspace`, `Delete` (CE), `Esc` y `A`–`F` en HEX. La `,` también escribe el decimal.
- **Responsive** — funciona de 320 px hasta escritorio.
- **Icono** — el ábaco de tres varillas en `favicon.svg`, usado en la pestaña y en
  la barra de módulos.

## Notas de comportamiento

- 200 + 10% = 220; 200 - 10% = 180; 50% aislado = 0,5.
- 2 + 3 × 4 = 14; los paréntesis tienen prioridad.
- En Programador la división trunca hacia cero y el resultado se enmascara por el
  ancho (255 + 1 en 8 bits = 0). Los valores se muestran sin signo: -5 en 8 bits es 251.
- `±`, `√`, `|x|` y `x²` actúan sobre el último número o paréntesis: `5 ± x²` = 25.
- Un segundo `=` repite la última operación; los paréntesis abiertos se cierran solos.
- 15 dígitos por número, conservados con exactitud en el resultado.
- Historial en `localStorage` bajo `abacus.history.v1`, por navegador/perfil. Las
  claves antiguas `calculator-pro.*` se leen una vez y se migran.
- Todo es local: sin solicitudes de red.

## Recompilar

Necesita Python 3.14 con PyInstaller y Node.js para las pruebas web.

```
cd calculator-pro
node --test
cd ../tests-ui
npm install
npx playwright install chromium
npm test
cd ..
python3 scripts/build-pages.py
python3 -m PyInstaller Abacus.spec --noconfirm --clean --distpath dist --workpath build-abacus
```

Salida: `dist/Abacus.exe`. Para el compilado nativo, ver la sección Tauri.

`calculator-pro/` es la única fuente de la app: `scripts/build-pages.py` la copia a
`docs/` y al frontend de Tauri. Las pruebas unitarias cubren motores, lógica de teclas,
conversiones, traducciones y temas; las de navegador usan la página real.

## Limitaciones conocidas

- Sin funciones financieras ni edición libre de la expresión (solo
  borrar y CE).
- Modo Programador sin teclas de memoria.
- Historial por navegador/perfil; borrar datos del sitio borra el historial.
- El .exe no está firmado y no hay autoactualización; SmartScreen/antivirus puede
  advertir.
- En una ventana muy baja, hay que hacer scroll para ver el teclado.