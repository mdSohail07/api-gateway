FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

ENV DATABASE_URL=postgresql://postgres:dummy@localhost:5432/dummy

RUN npx prisma generate

EXPOSE 3000

CMD ["node", "src/server.js"]

