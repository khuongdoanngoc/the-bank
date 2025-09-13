FROM node:22-alpine

WORKDIR /app

# Copy package files first for better Docker layer caching
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production=false

# Copy application source code
COPY . .

# Run tests when container starts
CMD ["npm", "test"] 