# Enxoval do Bebê 🍼

Lista de enxoval com controle de orçamento, gráfico por categoria e filtros.
Feito em React + Vite. Os dados ficam salvos no navegador (localStorage).

## Rodar localmente (opcional)

Precisa do Node.js instalado (https://nodejs.org).

```bash
npm install
npm run dev
```

Abra o endereço que aparecer (geralmente http://localhost:5173).

## Publicar no Vercel (grátis)

### Opção A — pelo site do Vercel (mais fácil)

1. Suba esta pasta para um repositório no GitHub.
2. Entre em https://vercel.com e faça login com a conta do GitHub.
3. Clique em **Add New > Project** e selecione o repositório.
4. O Vercel detecta o Vite automaticamente. Confirme:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Clique em **Deploy**. Em ~1 minuto seu site estará no ar.

A cada novo `git push`, o Vercel atualiza o site sozinho.

### Opção B — pela linha de comando

```bash
npm install -g vercel
vercel
```

Siga as perguntas e o site sobe.

## Observação sobre os dados

Os itens ficam salvos **apenas no navegador onde você usa**. Se quiser
acessar a mesma lista no celular e no PC ao mesmo tempo, é preciso adicionar
um banco de dados na nuvem (dá para fazer de graça depois).
