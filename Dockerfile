# Dockerfile simple con tsx
FROM node:20-alpine
WORKDIR /app

# Instala dependencias (incluye dev porque usamos tsx en runtime)
COPY package.json package-lock.json* ./
RUN npm ci

# Copia el código
COPY . .

# No exponemos puertos (STDIO).
# Ejecuta el server por STDIO: el cliente MCP conectará stdin/stdout.
CMD ["npx", "--yes", "tsx", "main.ts"]
