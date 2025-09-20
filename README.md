
## Contenido del repositorio

- `Dockerfile` - imagen Docker usada para construir `tolgee-mcp:dev`.
- `main.ts` - punto de entrada de la aplicación (TypeScript/Node).
- `package.json` - dependencias y scripts del proyecto.
- `.vscode/mcp.json` - configuración para ejecutar el servidor desde el entorno MCP (añadido en este repo).


## Requisitos

- Docker instalado y funcionando.
- Node.js (solo si necesitas ejecutar/comprobar localmente fuera de Docker).

## Construir la imagen Docker

Desde la raíz del proyecto (donde está el `Dockerfile`) ejecuta:

```bash
docker build -t tolgee-mcp:dev .
```

Esta orden construye la imagen etiquetada como `tolgee-mcp:dev` usando el `Dockerfile` del repositorio.

## Ejecutar (modo recomendado: Docker)

La configuración para MCP propuesta usa exactamente el siguiente comando Docker (configurado en `.vscode/mcp.json`):

```bash
docker run --rm -i \
	-e TOLGEE_TOKEN=KEY \
	-e TOLGEE_URL=http://tolgee \
	-e TOLGEE_PROJECT_ID=1 \
	tolgee-mcp:dev
```

Sustituye `KEY`, `TOLGEE_URL` y `TOLGEE_PROJECT_ID` por los valores apropiados de tu entorno.

## `.vscode/mcp.json`

Este archivo contiene la configuración que pediste para el lanzador MCP en VS Code. Su propósito es ejecutar la imagen Docker creada arriba con las variables de entorno necesarias.

Contenido (ya presente en el repo):

```json 
{
	"servers": {
		"tolgee": {
			"command": "docker",
			"args": [
				"run", "--rm", "-i",
				"-e", "TOLGEE_TOKEN=KEY",
				"-e", "TOLGEE_URL=http://tolgee",
				"-e", "TOLGEE_PROJECT_ID=1",
				"tolgee-mcp:dev"
			]
		}
	}
}
```
