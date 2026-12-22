# Alxia

[Prévia desktop](preview.webp) · [Prévia celular](mobile.webp)

Use Python 3 para servir o diretório com `python3 -m http.server 8000 --bind 127.0.0.1`. Abra http://localhost:8000. O PDF.js precisa de um servidor que entregue módulos .mjs como JavaScript. O playground extrativo é independente do Estudo Inteligente AI com Gemini.

## Verificação

Teste os quatro exemplos e um PDF selecionável. Compare a fonte ao texto e confira o número da página. Para reproduzir o ensaio, abra a página em Biologia e execute no console do navegador.

```js
const results = []
for (let i=0; i<100; i++) {
  document.querySelector('#generate').click()
  results.push(document.querySelector('#output small').textContent)
}
console.table(results)
```

## Publicação

Preserve CNAME. Confirme o certificado e a opção Enforce HTTPS em Pages. O arquivo _headers exige um provedor compatível ou proxy na frente do GitHub Pages. Valide os headers na resposta HTTP. O CSP em meta protege a página independentemente do proxy.

O GA4 permanece desligado enquanto ga em app.js estiver vazio. Configure o ID apenas depois de revisar privacidade e consentimento. Nenhum arquivo é enviado pelo playground. Não há API remota para limitar. Para uma futura API pública, mantenha chaves no servidor e valide desafios antiabuso e cotas no backend.

Antes de comunicar contratos, valide os contatos privados, termos, provedores e condições comerciais. A contagem pública foi consultada em https://api.github.com/users/Junio243 e representa o perfil do mantenedor.
