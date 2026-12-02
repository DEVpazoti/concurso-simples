# Concurso Simples (nome provisório) — Plano do produto

## A ideia em uma frase
Escolha seu estado ou cidade (começando por **SP, RJ e MG**) e veja **todos os concursos abertos e previstos**, explicados de um jeito que qualquer pessoa entende. **Grátis.**

## Por que existe
Os sites atuais (PCI, JC, Folha Dirigida, blogs de cursinho) têm a informação, mas é poluída, espalhada e difícil de entender. Nosso diferencial é a **simplicidade**: cada concurso vira um card que se entende em 30 segundos.

## Modelo de negócio
| Grátis | Pago |
|---|---|
| Lista de concursos por estado/cidade | Pacote de provas anteriores **por concurso** (mesma banca, mesmo nível), organizadas e com gabarito |
| Filtros (escolaridade, área, salário, cidade) | Simulado gerado por IA no estilo da banca, baseado no conteúdo do edital, com gabarito comentado (PDF) |
| Edital resumido | Alertas instantâneos (WhatsApp/Telegram) |
| Alerta por e-mail | |

Cuidados:
- Provas antigas já são públicas nos sites das bancas, então o valor pago está na **curadoria**, não no PDF em si.
- Simulado: toda questão passa por uma segunda checagem da IA e tem botão "reportar erro". Começar pelas matérias objetivas (Português, Matemática, RLM, Informática, Legislação).

## Fontes de dados (só fontes primárias, nunca copiar concorrentes)
1. **Diário Oficial do Estado de SP** — concursos estaduais
2. **Querido Diário** (API aberta de diários municipais) — prefeituras
3. **Sites das bancas** (Vunesp, FCC, Publiconsult, Inepam, IBAM...) — um coletor por banca
4. **IA (Claude)** lê o PDF do edital e gera os dados padronizados (`extrator/schema.py`)

## Fases
- **Fase 0 — Provar a extração** (5 editais conferidos; falta rodar o extrator via API)
  Extrair 10 editais reais de SP e medir a precisão contra o gabarito conferido à mão. Meta: ≥ 95% nos campos críticos.
- **Fase 1 — MVP (SP)** ← *estamos aqui* (site rodando localmente com os 5 concursos): coletores das principais fontes, banco de dados, site com lista + filtros + página de cada concurso, alerta por e-mail.
- **Fase 2 — Pago**: pacotes de provas anteriores, gerador de simulados, pagamento (Pix).
- **Fase 3 — Brasil**: outros estados, reaproveitando o mesmo extrator.

> Decisão de 01/12/2026: o site já nasce com **SP, RJ e MG**. Primeiro o site completo, depois os dados dos três estados.

## Stack
- Site: Next.js (Vercel). Cada concurso tem sua página, o que ajuda a aparecer no Google.
- Banco, login e pagamentos: Supabase + Mercado Pago/Stripe (Pix)
- Coletores e extrator: Python, rodando em agendamento diário
- IA: Claude (`claude-opus-5-5`)

## O que os primeiros editais já ensinaram
- **Retificações**: edital "consolidado" traz tabela riscada e tabela nova (Jacareí). O extrator precisa ler o PDF **como imagem** (o Claude faz isso nativamente), não só o texto.
- **Erros do próprio edital**: Jacareí cita "Concurso nº 3/2026" dentro do edital 4/2026. O extrator registra isso em `alertas` para revisão humana.
- **Edital incompleto ou sem salário**: o PDF da GCM-SP publicado no site tem só 8 páginas e não traz o salário. O campo fica vazio e marcado, e a IA **nunca chuta**.
- **Banca pequena domina prefeitura**: Publiconsult, Inepam etc. A cobertura de SP depende dessa cauda longa, e o Querido Diário é o atalho.
- **Concurso vivo**: datas mudam depois da publicação. Precisamos monitorar retificações, não só o edital de abertura.
- **Salário nem sempre é mensal**: professor de SJC recebe por hora-aula (R$ 24,38) e médico de Guaratinguetá por hora (R$ 101,52). Mostrar "R$ 24" como salário seria um desastre, por isso o formato tem `salario_tipo`.
- **Erro de valor no edital**: no TJ-SP, o número diz R$ 9.856,95 e o valor por extenso diz R$ 9.157,82. Vai para `alertas`.
- **Vagas por região**: o TJ-SP divide 132 vagas em 56 circunscrições. Quem mora em Barueri precisa ver a vaga "de Osasco", então o formato tem `vagas_por_local` com os municípios de cada região. **Isso muda a busca do site**: concurso estadual aparece na busca por cidade.
- **Especialidades**: "Professor II" vira 8 itens (Matemática, História...), cada um com seus requisitos.
- **Editais enormes**: Guaratinguetá tem 123 páginas e 86 cargos. A extração de texto simples embaralha as tabelas, por isso a leitura visual do PDF é obrigatória.
- **Fonte oficial importa**: PDFs de agregadores vêm com publicidade e páginas de outros editais misturadas. Os coletores devem baixar da banca ou do Diário Oficial.
- **Querido Diário**: a API não respondeu nos testes de 01/12/2026 (timeout). Não dá para depender só dela, então os coletores por banca entram desde o início.

## Gabaritos conferidos (dados/gabarito/)
| Edital | Tipo | O que testa |
|---|---|---|
| Jacareí — Defesa Civil | Prefeitura pequena, banca pequena | Tabela retificada riscada, erro de nº do edital |
| GCM São Paulo | Capital, Vunesp | PDF incompleto, salário ausente |
| TJ-SP — Oficial de Justiça | Estadual, superior | Vagas por região, valor por extenso divergente |
| São José dos Campos — Professores | Prefeitura grande, FGV | Hora-aula, 9 especialidades, 2 provas diferentes |
| Guaratinguetá — Geral | 86 cargos, todos os níveis | Salário por hora, taxa por escolaridade (amostra de 6 cargos) |

## Como rodar o teste de extração
```bash
pip install -r requirements.txt
# credencial: defina ANTHROPIC_API_KEY (console.anthropic.com)
cd extrator
python extrair.py ../dados/editais/*.pdf
python comparar.py
```

## Como rodar o site (pasta `site/`)
```bash
cd site
npm install        # só na primeira vez
npm run dados      # junta dados/gabarito (ou dados/publicados) + dados/fontes.json em src/data/concursos.json
npm run dev        # abre em http://localhost:3010
```
- `dados/fontes.json`: link direto da inscrição (`inscricao_url`, a página do concurso na banca, ex: vunesp.com.br/TJSP2602), link do edital e aviso de cada concurso (o que não vem do PDF). Sem `inscricao_url`, o botão leva ao site da banca e avisa que ainda não temos o link direto.
- O site da Vunesp bloqueia acesso automático (403). Os coletores vão precisar de outra fonte para esses links (Diário Oficial, comunicados da prefeitura) ou de conferência manual.
- A situação (aberto / em breve / encerrado) é calculada pela data de hoje, e as páginas são refeitas a cada hora.
- A busca por cidade inclui concursos estaduais com vaga na região da cidade (`vagas_por_local`).
- Páginas: `/` (busca + estados), `/sp` `/rj` `/mg` (lista com filtros), `/sp/barueri` (uma página por município do IBGE, 1.590 no total, boa para o Google), `/concurso/<slug>`, `sitemap.xml`, `robots.txt`.
- Municípios: lista oficial do IBGE em `dados/ibge/municipios.json` (copiada para `site/src/data/`).
- Nome e endereço do site ficam em `site/src/lib/site.ts`.
- `alertas` do extrator **não** aparecem no site: são só para revisão humana.

## Publicação
- Código: https://github.com/DEVpazoti/concurso-simples (público). Os PDFs de `dados/editais/` ficam fora do git (são grandes; os links estão em `dados/fontes.json`).
- Site no ar: https://concurso-simples.vercel.app (Vercel, projeto `concurso-simples`, pasta raiz `site`).
- Todo `git push` na `main` publica sozinho. Fluxo para atualizar dados: `npm run dados` em `site/`, commit, push.
- Variável na Vercel: `NEXT_PUBLIC_URL_SITE=https://concurso-simples.vercel.app` (troque quando tiver domínio próprio).

## Dados atuais do site (02/12/2026)
- **145 concursos**: SP 82, MG 49, ES 8, RJ 6. **44 conferidos no edital** (MG 19, SP 13, ES 6, RJ 6); o resto é resumo preliminar.
- Espírito Santo entrou em 02/12/2026 (78 municípios do IBGE). Muqui está suspenso pela prefeitura: aparece sem datas e com aviso.
- Concurso novo direto do edital (sem notícia): crie `dados/conferencia/<slug>.tsv` com `# orgao=`, `# esfera=`, `# uf=` e `# municipio=` no cabeçalho.
- Descoberta: a lista do agregador é só para achar concursos; `dados/descoberta/sel.json` e `textos.json` ficam fora do git.

## Dados de 01/12/2026 (histórico)
- **98 concursos**: SP 53, MG 39, RJ 6, com cerca de 15 mil vagas e 1.960 cargos.
- **5 conferidos no edital** (`dados/gabarito/`) e **93 montados de resumos de notícia** (`dados/rascunhos/`), que aparecem no site como "Resumo preliminar · confira no edital".
- Como foi feito, sem custo:
  1. Lista de concursos abertos do Sudeste num agregador, só para descoberta.
  2. Texto da notícia de cada um, salvo em `dados/descoberta/`.
  3. `scripts/montar_de_resumos.py` monta o formato de dados. Correções manuais ficam em `dados/descoberta/ajustes.json`.
  4. `scripts/publicar.py` junta tudo em `dados/publicados/`.
  5. `npm run dados` leva para o site.
- Ficaram de fora: processos seletivos temporários, vagas avulsas de professor universitário, residências médicas e um consórcio com vagas em várias cidades.
- **Limitações** (só serão resolvidas lendo cada edital):
  - Salário por cargo quase nunca vem no resumo; o site mostra a faixa do concurso.
  - Escolaridade deduzida pelo nome do cargo em boa parte dos casos.
  - Sem conteúdo da prova nem requisitos.
- **Risco antes de ir ao ar:** os resumos vieram de um site concorrente. Fatos (datas, vagas, salário) não têm direito autoral, mas copiar a base em massa pode violar os termos de uso dele. O certo é trocar cada rascunho pelos dados do edital oficial (extrator) antes ou logo após o lançamento, e não reaproveitar textos de terceiros. O PDF do edital nesse site fica atrás de captcha; não contornar.
- RJ tem pouca cobertura (6). Fontes a buscar: Diário Oficial do RJ, sites de bancas fortes no RJ (SELECON, IBAM, IDIB, FGV).

## Extrator manual (sem API) — como completar um concurso
1. Achar o PDF do edital (busca na web; muitos editais de MG estão em agrobase.com.br com endereço previsível).
2. Baixar em `dados/editais/<uf>/`.
3. `python -I scripts/paginas_chave.py arquivo.pdf --mapa x` mostra quais páginas têm o quadro de cargos.
4. `python -I scripts/paginas_chave.py arquivo.pdf --paginas 2-5 --flat x` imprime essas páginas compactadas.
5. Gravar a tabela em `dados/conferencia/<slug-do-rascunho>.tsv` (formato descrito em `scripts/aplicar_conferencia.py`).
6. `python -I scripts/aplicar_conferencia.py`, depois `scripts/publicar.py` e `npm run dados` no site.
Os concursos conferidos ficam em `dados/conferidos/` e têm prioridade sobre os rascunhos.
