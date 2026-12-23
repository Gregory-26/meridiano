# Meridiano

Projeto fictício independente em Next.js. As demonstrações usam dados simulados.

## Rodar localmente

Use Node.js 22. Extraia o ZIP, abra um terminal na pasta `meridiano` e execute:

```bash
npm ci
npm run dev
```

Abra http://localhost:3000. Para validar os tipos, execute `npm run typecheck`.
Para produção, use `npm run build` e `npm start`.

A página inicial está em `app/page.tsx`. Os componentes e módulos usados pelo
site estão nas pastas `components/` e `lib/`.
