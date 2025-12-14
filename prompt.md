Você é um engenheiro de software sênior especialista em Node.js e criação de CLIs globais.

Quero empacotar um aplicativo Node.js como um CLI global instalável via npm (-g), cujo nome será:

  submage

OBJETIVO DO CLI
Criar um comando de terminal chamado:
  submage

Que:
- varra recursivamente uma pasta informada pelo usuário
- identifique arquivos de vídeo
- baixe legendas .srt em Português Brasileiro (pt-BR)
- salve a legenda com o mesmo nome do vídeo

USO ESPERADO NO TERMINAL
submage ./Filmes
submage /mnt/media
submage ./Filmes --dry
submage ./Filmes --concurrency 3
submage --help
submage --version

REQUISITOS FUNCIONAIS
1. O CLI deve aceitar argumentos e flags via linha de comando.
2. Deve percorrer pastas recursivamente.
3. Extensões de vídeo suportadas:
   - mkv, mp4, avi, mov, wmv, webm
4. Para cada vídeo:
   - Verificar se já existe legenda local (.srt).
   - Se existir, ignorar.
   - Caso contrário, buscar legenda online.
5. A legenda:
   - Deve ser .srt
   - Deve ser pt-BR
   - Deve corresponder corretamente ao vídeo (priorizar moviehash + filesize).
6. Tratar erros de API, timeouts e rate limit.

INTEGRAÇÃO COM API
- Usar a API oficial do OpenSubtitles.com.
- Autenticação via API Key (variável de ambiente).
- Implementar:
  - login
  - busca de legendas
  - download
- Respeitar limites de uso da API.

REQUISITOS TÉCNICOS
- Node.js >= 18
- Projeto estruturado como pacote npm
- Nome do pacote: submage
- Campo "bin" configurado corretamente no package.json apontando para o comando "submage"
- Arquivo executável com shebang:
  #!/usr/bin/env node
- Uso de async/await
- Modularização clara:
  - cli (entrada do submage)
  - scanner (varredura recursiva)
  - subtitle provider (OpenSubtitles)
  - downloader
  - utils (hash, sanitização de nomes)
- Uso de bibliotecas modernas (ex: commander ou yargs).

EXTRAS OBRIGATÓRIOS
- Flag --dry (simula execução sem baixar nada).
- Flag --concurrency (controla downloads simultâneos).
- Logs claros e amigáveis no console.
- Configuração via .env.
- Código preparado para adicionar novos provedores de legenda no futuro.

ENTREGÁVEIS
1. Estrutura completa do projeto submage.
2. package.json configurado corretamente para CLI global.
3. Código mínimo funcional.
4. Exemplos reais de execução no terminal.
5. Instruções claras para:
   - npm install -g submage
   - npm link (modo desenvolvimento local)
6. Dicas para publicar o submage no npm (versionamento, README, licença).

RESTRIÇÕES
- Não usar scraping.
- Não usar bibliotecas obsoletas.
- Não ignorar limites da API.
- Não baixar legendas de idioma incorreto.

Priorize código funcional, boas práticas de CLI e excelente experiência de uso no terminal.

