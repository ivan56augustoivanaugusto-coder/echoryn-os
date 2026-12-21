# ECHORYN OS 0.1

Portal web de entretenimento com interface premium e compatibilidade progressiva.

## Como testar
**Acessar online:** https://ivan56augustoivanaugusto-coder.github.io/echoryn-os/

1. Hospede os arquivos em um servidor HTTPS estático (ou use um servidor local).
2. Abra `index.html` no navegador.
3. Para iPad mini 1, publique em HTTPS e abra no Safari.
4. No Safari, use Compartilhar > Adicionar à Tela de Início.

O GitHub Pages está configurado para publicar a branch `main` a partir da pasta raiz (`/`). O catálogo de filmes é carregado de `data/movies.json`; a lista `data/music.json` começa vazia porque as músicas são selecionadas localmente pelo usuário.

## Compatibilidade
- Código JavaScript escrito em ES5.
- Sem módulos ES, `fetch`, Service Worker ou dependência obrigatória de APIs modernas.
- O modo de tela inicial do iOS 9 é legado; não equivale a uma PWA moderna.
- A seleção de arquivos e reprodução de mídia variam conforme o iOS e o navegador.
- Serviços externos podem deixar de funcionar por exigirem TLS, codecs ou JavaScript recentes.

## Conteúdo
O catálogo demonstrativo contém referências a curtas abertos do projeto Blender. Verifique a disponibilidade, a licença e as condições atuais da fonte antes de distribuir comercialmente.

Cada item do catálogo possui link para reprodução, página oficial do projeto e licença. Os links externos usam HTTPS e abrem em uma nova aba.

## Catálogos públicos
A página Descobrir reúne resultados ao vivo de provedores públicos:
- **Anime:** Jikan/MyAnimeList
- **Séries:** TVMaze
- **Filmes:** Internet Archive

Os provedores podem limitar o número de requisições ou a disponibilidade regional. O site mostra o estado da conexão e mantém o catálogo local quando necessário.

## Limitações da versão 0.1
- Catálogo demonstrativo local, sem painel administrativo.
- Sem autenticação, pagamento ou licença comercial implementados.
- Sem proxy para serviços de streaming.
- Arquivos só podem ser acessados após seleção explícita do usuário.
- O portal não remove anúncios de serviços externos.

## Próximos passos
1. Teste em hardware real, especialmente iPad mini 1 / iOS 9.
2. Ajuste a interface conforme desempenho.
3. Implementar catálogo remoto com fontes autorizadas.
4. Planejar hospedagem, domínio e licenciamento.
