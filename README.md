# Alxia · Nubi

[Desktop](preview.webp) · [Celular](mobile.webp)

Site institucional com uma simulação local de equipes. Os exemplos e as regras de seleção não acessam modelos, contas ou serviços da Nubi.

Execute `python3 -m http.server 8000 --bind 127.0.0.1` e visite http://localhost:8000. Verifique os quatro exemplos, a seleção de agentes e o tema claro com o sistema em modo escuro.

Mantenha CNAME e configure HTTPS no provedor. GitHub Pages não aplica _headers diretamente. O GA4 permanece desativado enquanto ga em app.js estiver vazio.

## Efeitos

A página principal e o simulador são estáticos. O módulo de efeitos usa React. Após editar src, rode `npm ci` e `npm run build`. Inclua effects.js e effects.css no commit para o GitHub Pages.

- [React Bits · Aurora](https://reactbits.dev/backgrounds/aurora) para o plano de fundo WebGL.
- [Aceternity UI · 3D Card](https://ui.aceternity.com/components/3d-card-effect) para a inclinação da mascote.
- [Motion Primitives · Text Effect](https://github.com/ibelick/motion-primitives/blob/main/components/core/text-effect.tsx) para os fluxos de cada setor.
- [Cult UI · Agent Suggest Card Stack](https://cult-ui.com/docs/components/agent-suggest-card-stack) para a visualização ilustrativa das tarefas.
- [Animate UI · Highlight](https://animate-ui.com/) para as opções de casos de uso.
- [Libraries.dev · Border Beam](https://libraries.dev/beam) para a borda animada da simulação.

As adaptações ficam em src. As licenças ficam em vendor. A preferência de movimento reduzido desativa os efeitos contínuos.
