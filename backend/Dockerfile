FROM node:20-alpine

WORKDIR /app

# Install dependencies first for caching
COPY package*.json ./
RUN npm install --frozen-lockfile

# Copy source code
COPY . .

# Expose application port
EXPOSE 3000

# Set default command
CMD ["npm", "start"]