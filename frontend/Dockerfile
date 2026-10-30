FROM node:20-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Run as non-root to avoid host file ownership issues with bind mounts
USER node

EXPOSE 3000

CMD ["npm", "run", "dev"]