FROM node:20-alpine
WORKDIR /app
COPY servidor-simasball/ ./servidor-simasball/
COPY public/jogos/simasball/index.html ./public/jogos/simasball/index.html
RUN cd servidor-simasball && node gerar.mjs && cd node && npm install --omit=dev
WORKDIR /app/servidor-simasball/node
ENV HOST=0.0.0.0 PORTA=8787
EXPOSE 8787
CMD ["node", "servidor.mjs"]
