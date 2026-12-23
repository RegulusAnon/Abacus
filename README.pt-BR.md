# Abacus 0.2.0

Abacus é uma calculadora estilo desktop que roda inteiramente no navegador: modos
padrão, científico e programador, histórico, memória e 12 temas, incluindo mármore
branco Olympus e mármore negro Hades. Sem etapa de compilação, servidor ou
dependências, sem conta e sem telemetria.

**Powered by Pantheon Corp**

## GitHub Pages

A versão web também está publicada em https://regulusanon.github.io/Abacus/ (Abacus 0.2.0).
Abra direto no navegador, sem instalação ou lançador. O mesmo site inclui a seção
[Readmes](https://regulusanon.github.io/Abacus/readmes/) com a documentação em inglês,
português, espanhol, francês e russo.

## Estrutura do repositório

- `calculator-pro/` — app web: `index.html`, `styles.css`, `app.js`, motores,
  `launcher.py`, testes e o README do projeto.
- `calculator-tauri/` — build nativo Tauri 2 (Rust + WebView2) com o mesmo front-end
  e a mesma suíte de 77 testes.
- `Abacus.spec` — especificação do PyInstaller para o lançador Windows.
- `release/` — artefatos Windows finalizados da versão 0.2.0 e checksums.

## Usar a versão empacotada

1. Extraia `release/Abacus-0.2.0-win64.zip` em qualquer pasta do Windows 10/11.
2. Dê duplo clique em `Abacus.exe`.
3. O app abre no navegador padrão.

O .exe é um lançador: na primeira execução (e sempre que a versão embutida mudar)
ele copia o app para `%LOCALAPPDATA%\Abacus` e abre `file:///.../index.html`. Depois
ele termina; o app fica no disco e continua funcionando sem o .exe.

Requisitos: Windows 10/11 (64 bits) e um navegador moderno.

Se o Windows mostrar o aviso do SmartScreen: Mais informações → Executar assim mesmo.
Se o arquivo veio da internet, também dá para botão direito → Propriedades → Desbloquear.

## Usar a versão web

Abra `calculator-pro/index.html` no navegador (duplo clique funciona). Ou sirva a
pasta:

```
python3 -m http.server 8000
```

e visite `http://localhost:8000/calculator-pro/`.

## Usar o build nativo Tauri

O release inclui `release/Abacus-tauri-0.2.0-win64.zip`, com `Abacus-tauri-0.2.0.exe`,
`WebView2Loader.dll` e `abacus_lib.dll`. Extraia todos na mesma pasta e execute o
.exe; ele abre uma janela nativa Tauri com WebView2. Para compilar:

```
cd calculator-tauri/src-tauri
cargo build --release
```

Saída: `src-tauri/target/release/abacus.exe`. Requisitos: Windows 10/11 com WebView2
(incluído no Windows 11) e uma toolchain de Rust. O .exe não é assinado, então o
SmartScreen pode avisar.

## Recursos

- **Padrão** — `+ - × ÷`, porcentagem com semântica do Windows, `±`, apagar, CE/C,
  memória (MC, MR, MS, M+) e `=` repetido.
- **Científico** — parênteses, exponenciação, `sin`/`cos`/`tan` em DEG/RAD/GRAD,
  `log`, `ln`, raiz quadrada, `x²`, `1/x`, `|x|`, fatorial, `π`, `asin`, `acos`,
  `atan`, porcentagem e apagar.
- **Programador** — entrada HEX/DEC/OCT/BIN, largura de 8/16/32/64 bits, operações
  bit a bit `and`/`or`/`xor`/`not`, deslocamentos e divisão truncada.
- **Histórico** — últimos 100 cálculos, salvos no navegador; clique para restaurar
  ou limpe o painel.
- **Tema** — 12 temas: light, dark, Olympus, Hades, Nimbus, Aegean, Verde, Rosa,
  Dourado, Cobre, Ametista e Slate. Olympus e Hades usam veios e manchas de mármore
  em CSS; a escolha fica salva entre visitas.
- **Teclado** — dígitos, `.`, `+ - * /`, `^`, `%`, `(`, `)`, `!`, `Enter`/`=`,
  `Backspace`, `Esc`.
- **Responsivo** — funciona de 320 px até desktop.
- **Ícone** — o abaco de três hastes em `favicon.svg`, usado na aba e na trilha dos
  módulos.

## Observações de comportamento

- 200 + 10% = 220; 200 - 10% = 180; 50% isolado = 0,5.
- 2 + 3 × 4 = 14; parênteses têm prioridade.
- No modo Programador a divisão trunca para zero e o resultado é mascarado pela
  largura (255 + 1 em 8 bits = 0).
- 15 dígitos por número.
- Histórico em `localStorage` sob `abacus.history.v1`, por navegador/perfil. As
  chaves antigas `calculator-pro.*` são lidas uma vez e migradas.
- Tudo é local: sem requisições de rede.

## Recompilar

Precisa de Python 3.14 com PyInstaller e Node.js para os testes web.

```
cd calculator-pro
node --test
cd ..
python3 -m PyInstaller Abacus.spec --noconfirm --clean --distpath dist --workpath build-abacus
```

Saída: `dist/Abacus.exe`. Para o build nativo, veja a seção Tauri acima.

A suíte de 77 testes cobre motor, programador, conversões, i18n, módulos, temas,
nome/armazenamento e a shell do app.

## Limitações conhecidas

- Sem conversão de unidades, funções financeiras ou edição de expressão (apagar e CE apenas).
- Modo Programador sem teclas de memória.
- Histórico por navegador/perfil; limpar dados do site apaga o histórico.
- O .exe não é assinado e não há auto-update; SmartScreen/antivírus pode avisar.
- Em janela muito baixa, o teclado precisa ser rolado.