FROM node:24-bookworm-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

ENV PORT=5000
ENV DATABASE_PATH=/app/data/bookshelf.db

EXPOSE 5000

CMD ["npm", "start"]
