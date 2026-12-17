# Relatório Diário de Campo

**PWA instalável no iPhone para controlar a quilometragem e as horas de trabalho de campo, com exportação para Excel e envio por WhatsApp.**

🔗 **Abrir o app:** https://johnwsalvador.github.io/relatorio-diario/

<p>
  <img src="docs/hoje.png" width="200" alt="Aba Hoje: formulário com KM total e tempo trabalhado calculados em tempo real">
  <img src="docs/historico.png" width="200" alt="Aba Histórico: registros agrupados por mês com totais">
  <img src="docs/exportar.png" width="200" alt="Aba Exportar: botões de .xlsx, WhatsApp, e-mail e prévia da planilha">
  <img src="docs/historico-escuro.png" width="200" alt="Histórico no tema escuro">
</p>

<sub>Telas com dados de exemplo.</sub>

## O problema

O controle diário de KM e horas era feito numa planilha Excel. O app leva esse registro para o celular, onde o dado acontece, e gera no fim do mês a mesma planilha, no layout que já era usado.

## O que ele faz

- **Registro do dia:** KM inicial já vem preenchido com o último KM final; KM total e tempo trabalhado são calculados enquanto você digita (ex.: 26.804 → 26.947 e 06:47 → 13:20 = **143 km** e **6h33min**).
- **Locais e motivo:** uma linha por local visitado, com campo de busca (digitar "esp" mostra "Fazenda Esperança") e o motivo da visita; botão **+** para mais locais. A lista de fazendas e locais é importada de um .txt em Config e cresce sozinha com os nomes novos.
- **Separação automática:** se local e descrição forem digitados juntos no campo Local ("visita Faz. Ipiranga pegando bomba de graxa"), o app reconhece o local cadastrado e move o resto para Motivo. Registros antigos em texto livre são convertidos do mesmo jeito.
- **Status do dia:** Trabalhado, Feriado, Férias ou Não trabalhou. Dias sem trabalho desativam os campos numéricos.
- **Validações:** KM final ≥ KM inicial; aviso quando já existe registro na data, com opção de sobrescrever.
- **Histórico:** agrupado por mês com totais de KM, horas e dias; busca nos locais; toque para editar, deslize para excluir.
- **Período do envio:** um dia, **dias avulsos** (barra rolável com os dias do mês: toque para marcar quantos quiser, com Todos/Limpar) ou o mês completo, escolhido no topo da aba Exportar.
- **Exportação:** `.xlsx` real (uma aba por mês, cabeçalho idêntico à planilha original), **PDF** em A4 paisagem com resumo, tabela (um local por linha, motivo ao lado) e assinatura; botão **Enviar PDF** direto para WhatsApp, Mail ou Gmail, CSV para Excel em português e prévia na tela.
- **Envio:** e-mail com PDF + planilha anexados pelo menu Compartilhar do iPhone; corpo de e-mail em **tabela formatada** (copiar e colar no Mail/Gmail) com assinatura configurável; resumo do mês direto no WhatsApp.
- **Offline e instalável:** funciona sem internet depois do primeiro acesso; ícone na Tela de Início.
- **Backup:** exportar/importar JSON (mesclar ou substituir); botão de verificar atualizações.
- **Acessibilidade:** tema claro/escuro automático, respeita o tamanho de texto do iOS (Dynamic Type), rótulos ARIA, áreas de toque de 44px.

## Tecnologia

| Parte | Escolha | Por quê |
|---|---|---|
| Interface | React 18 + TypeScript (compilado no navegador com Babel) | Um único arquivo HTML, sem etapa de build |
| Estilo | Tailwind CSS | Layout mobile-first rápido de ajustar |
| Planilha | SheetJS (xlsx) | Gera `.xlsx` de verdade no próprio aparelho |
| PDF | jsPDF | Relatório pronto para imprimir, gerado no aparelho |
| Dados | `localStorage` | Sem servidor, sem login, sem custo |
| Offline | Service Worker (`sw.js`) | Cache do app e das bibliotecas |
| Hospedagem | GitHub Pages | Gratuito, HTTPS (exigido para PWA) |

Nenhum dado sai do aparelho: não há backend. Os registros ficam no navegador do iPhone.

## Instalar no iPhone

1. Abra o link acima no **Safari** e espere carregar.
2. Toque em **Compartilhar → Adicionar à Tela de Início**.
3. Abra sempre pelo ícone. Para conferir, vá em **Config**: deve aparecer "aberto como app instalado" e "Offline: ativo".

## Estrutura

```
index.html      app completo (HTML + TSX + CSS)
sw.js           service worker: rede primeiro para a página, cache primeiro para bibliotecas
manifest.json   nome, cores e ícones do app instalado
icon-*.png      ícones (180 para iOS, 192/512 para Android)
docs/           capturas de tela deste README
```

## Publicar uma nova versão

1. Altere o `index.html` e aumente `<meta name="app-version">`.
2. Se mudar a lista de arquivos em cache, aumente `CACHE` no `sw.js`.
3. Faça commit e push na branch `main`. O GitHub Pages publica em 1 a 2 minutos, e o botão **Config → Verificar atualizações** do app detecta a versão nova.

## Cuidados

- Os dados somem se o app for removido ou o Safari for limpo: use **Config → Exportar JSON** todo mês.
- O PDF é gerado compactado (`compress: true`): sem isso ele sai quase todo em texto e alguns servidores de e-mail o transmitem como *quoted-printable*, trocando caracteres por `=` e corrompendo o arquivo.
- O link `mailto:` não anexa arquivos; o envio com anexo é feito pelo menu Compartilhar.
