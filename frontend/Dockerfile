FROM node:24-bookworm-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

ENV HOST=0.0.0.0
ENV PORT=3000
ENV CHOKIDAR_USEPOLLING=true
ENV REACT_APP_API_BASE_URL=http://localhost:5000

EXPOSE 3000

CMD ["npm", "start"]
