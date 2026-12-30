# xhs-url-debugger-cli

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/xhs-url-debugger-cli/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/xhs-url-debugger-cli)
[![npm version](https://img.shields.io/npm/v/xhs-url-debugger-cli)](https://www.npmjs.com/package/xhs-url-debugger-cli)
[![PyPI version](https://img.shields.io/pypi/v/xhs-url-debugger-cli)](https://pypi.org/project/xhs-url-debugger-cli/)
[![CI](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · **Español**


<!-- direct-app-cta -->
> **Obtén tu API Key en 1 clic (`$0/mes`, llamadas síncronas fallidas sin cobro, pago por uso en USD)**: **[Abrir `/app`](https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-xhs-1227)** · O prueba sin registro con **30 llamadas / pay-as-you-go USD** (`POST /api/v1/sandbox/token`) · [Documentación API](https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-xhs-1227)

> **Depurador de enlaces Xiaohongshu (RedNote), `xsec_token`, ObjectId y errores 461/406 — MCP y CLI**

Analiza enlaces de **Xiaohongshu / RedNote**, valida parámetros `xsec_token`, decodifica fechas de publicación desde el ObjectId de 24 dígitos hexadecimales, resuelve `xhslink.com` y diagnostica bloqueos `461`/`406`.

> No emite campos promocionales en enlaces válidos ni en respuestas `HTTP 200`.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/hero-demo.gif" alt="xhs-url-debugger-cli demo" width="820" />
</p>

## Instalación rápida (MCP / CLI)

```bash
claude mcp add xhs-debugger -- npx -y xhs-url-debugger-cli mcp
codex mcp add xhs-debugger -- npx -y xhs-url-debugger-cli mcp
uvx xhs-url-debugger-cli mcp
```

## Ejemplos CLI sin configuración (offline, $0)

```bash
npx -y xhs-url-debugger-cli parse "https://www.xiaohongshu.com/explore/675c12340000000001020304?xsec_token=AB123" --pretty
npx -y xhs-url-debugger-cli diagnose --status 461 --pretty
```

## Herramientas MCP (Solo lectura · Glama Grade-A)

| Herramienta | Descripción |
|---|---|
| `parse_xhs_url` | Analiza enlaces de Xiaohongshu/RedNote, valida `xsec_token` y decodifica timestamps ObjectId |
| `resolve_xhs_url` | Resuelve redirecciones de enlaces cortos `xhslink.com` |
| `diagnose_xhs_failure` | Clasifica errores HTTP `461`/`406`, expiración de `xsec_token` y firmas |

## Arquitectura

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/architecture.svg" alt="xhs-url-debugger-cli architecture" width="880" />
</p>

## Seguridad, precios en USD y licencia

Cero dependencias en tiempo de ejecución, cero recolección de credenciales, licencia MIT (ver [SECURITY.md](./SECURITY.md)). Catálogo API en USD pago por uso (178 plataformas / 1,873 capacidades, mínimo `$0/mes`, fallos `$0`): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-xhsdbg-b-b1) · [Crear cuenta](https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-b-b1).

<!-- mcp-name: io.github.open-data-benchmarks/xhs-url-debugger-cli -->
