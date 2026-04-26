# Dockerfile
FROM node:22-slim

# Set working directory
WORKDIR /app

# Copy package files and install only production dependencies
COPY package*.json ./

RUN npm install --omit=dev

# Copy relevant source code
COPY src/ src/
COPY start.sh .

# Make start script executable
RUN chmod +x start.sh

CMD ["./start.sh"]