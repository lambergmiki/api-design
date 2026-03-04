# Dockerfile
FROM node:22-slim

# Set working directory
WORKDIR /app

# Copy package files and install only production dependencies
# RUN npm install --omit=dev <- use this when going to production
COPY package*.json ./

RUN npm install

# Copy relevant source code
COPY src/ src/

CMD ["npm", "run", "import"]