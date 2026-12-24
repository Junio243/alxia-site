# Alxia · Nubi

[Desktop](preview.webp) · [Celular](mobile.webp)

Site institucional com uma simulação local de equipes. Os exemplos e as regras de seleção não acessam modelos, contas ou serviços da Nubi.

Execute `python3 -m http.server 8000 --bind 127.0.0.1` e visite http://localhost:8000. Verifique os quatro exemplos, a seleção de agentes e o tema claro com o sistema em modo escuro.

Mantenha CNAME e configure HTTPS no provedor. GitHub Pages não aplica _headers diretamente. O GA4 permanece desativado enquanto ga em app.js estiver vazio.

## Efeitos

A página principal e o simulador são estáticos. O módulo de efeitos usa React. Após editar src, rode `npm ci` e `npm run build`. Inclua stage.js, effects.js e effects.css no commit para o GitHub Pages.

- [React Bits · Aurora](https://reactbits.dev/backgrounds/aurora) para o plano de fundo WebGL.
- [Aceternity UI · 3D Card](https://ui.aceternity.com/components/3d-card-effect) para a inclinação do painel de casos de uso.
- [Motion Primitives · Text Effect](https://github.com/ibelick/motion-primitives/blob/main/components/core/text-effect.tsx) para os fluxos de cada setor.
- [Cult UI · Agent Suggest Card Stack](https://cult-ui.com/docs/components/agent-suggest-card-stack) para a visualização ilustrativa das tarefas.
- [Animate UI · Highlight](https://animate-ui.com/) para as opções de casos de uso.
- [Libraries.dev · Border Beam](https://libraries.dev/beam) para a borda animada da simulação.

As adaptações ficam em src. As licenças ficam em vendor. A preferência de movimento reduzido desativa os efeitos contínuos.

## Currículo e identidade visual

O link discreto no rodapé leva ao currículo, que continua público. A página contém noindex. O perfil em `curriculo/index.html` reúne a formação e as contribuições publicadas em https://github.com/Junio243. A folha de impressão está em `curriculo/cv.css`. Ao editar o perfil, atualize o PDF A4 com gráficos de fundo, sem cabeçalho nem rodapé do navegador. Verifique se os links no arquivo apontam para endereços públicos.

Os três personagens em WebP foram modelados e renderizados em Blender para a Alxia. Os links de contato usam mailto. Eles dependem do cliente de e-mail do visitante e das caixas configuradas no domínio.


## Cenas interativas

O módulo src/stage.js mantém um único renderizador Three.js com uma região de desenho para cada cena visível. Os personagens de src/models.js têm articulações, materiais com reflexos de estúdio e controles por toque, mouse e teclado. No simulador, a seleção dos agentes atualiza os modelos ativos. As imagens em WebP mantêm a apresentação em navegadores sem WebGL 2.

Para conferir a experiência, gire a equipe na abertura, alterne os agentes no simulador, teste a pausa de movimento e abra a página em um navegador com movimento reduzido. A versão do PDF para impressão tem duas páginas.
