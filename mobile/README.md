# ARTEX Mobile

Cliente Android + PWA para acessar uma instalação própria do [ARTEX](https://github.com/BaaRai/ARTEX).

## Estrutura
- `web/`: interface React + TypeScript + Vite.
- Capacitor: empacotamento Android (APK).
- PWA: instalação no navegador e atualização automática.
- API: camada REST e fluxo SSE com token Bearer.
- O backend, PostgreSQL, agentes e ferramentas continuam no servidor ARTEX.

## Segurança
1. Use somente instalações ARTEX sob seu controle e alvos com autorização explícita.
2. Publique o backend somente por HTTPS, preferencialmente com VPN ou proxy reverso autenticado.
3. Não exponha diretamente portas internas do ARTEX na internet.
4. Não coloque chaves de provedores LLM dentro do APK; configure-as no servidor.
5. Nesta primeira versão, o token fica apenas em memória. Armazenamento persistente Android deverá usar Android Keystore.
6. Não registre senhas, tokens, cabeçalhos Authorization ou evidências sensíveis em logs.
7. Mantenha escopo permitido, regras de bloqueio e aprovações humanas no backend.

## Requisitos
- Node.js 20+
- npm
- Android Studio para gerar o APK
- Instância ARTEX instalada e acessível por HTTPS

## Executar a interface web
```bash
cd mobile/web
npm install
cp .env.example .env
npm run dev
```

Configure `VITE_ARTEX_API_BASE` com a origem HTTPS da sua instalação ARTEX.

## Gerar projeto Android
```bash
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

No Android Studio, valide o projeto e gere o APK. O APK ainda não é uma versão de produção.

## Situação do MVP
- [x] Estrutura React/Vite/TypeScript
- [x] Base PWA com atualização automática
- [x] Configuração inicial Capacitor
- [x] Cliente REST com Bearer token em memória
- [x] Cliente SSE sem token na URL
- [x] Tela inicial e login de protótipo
- [ ] Validar contrato real de autenticação na versão ARTEX implantada
- [ ] Mapear tarefas, ativos, atividades e relatórios após conferir os handlers
- [ ] Android Keystore
- [ ] Ícones PWA e identidade visual final
- [ ] Testes de integração e geração/validação do APK

> Este é um esqueleto de desenvolvimento. Os endpoints de domínio não serão presumidos nem qualquer teste será iniciado automaticamente.
