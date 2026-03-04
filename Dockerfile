# Dockerfile
FROM node:22-slim

# Set working directory
WORKDIR /app

# Copy package files and install only production dependencies
# RUN npm install --omit=dev <- use this when going to production
COPY package*.json ./

# Copy relevant source code
COPY src/ src/
COPY data/ data/

# Try to mount at runtime instead (docker-compose.yaml)
# COPY data/ data/

CMD ["npm", "import"]