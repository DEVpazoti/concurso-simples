"""Lê o PDF de um edital e devolve o concurso em formato estruturado (JSON).

Uso:
    python extrator/extrair.py dados/editais/jacarei-defesa-civil-2026.pdf
    python extrator/extrair.py dados/editais/*.pdf

O resultado vai para dados/extraidos/<nome-do-pdf>.json
"""

import base64
import sys
from pathlib import Path

import anthropic

from schema import Concurso

MODELO = "claude-opus-5-5"
SAIDA = Path(__file__).resolve().parent.parent / "dados" / "extraidos"

INSTRUCOES = """Você extrai dados de editais de concursos públicos brasileiros para um site \
que mostra concursos de forma simples para pessoas leigas.

Regras:
- Use somente o que está no documento. Se uma informação não aparece, use null e liste o campo em campos_ausentes. Nunca estime salário, vagas ou datas.
- Editais "consolidados" ou retificados podem ter tabelas riscadas (texto tachado): use sempre a versão vigente, não a riscada, e registre a retificação em alertas.
- Se o edital se contradiz (ex: número do concurso diferente em dois trechos, datas conflitantes), registre em alertas.
- Datas no formato AAAA-MM-DD. Valores em reais como número (2606.37).
- "CR" ou "cadastro reserva" sem número de vagas: vagas_total null e cadastro_reserva true; "4 + CR": vagas_total 4 e cadastro_reserva true.
- Cargos com especialidades (ex: Professor II de Matemática, de História...) viram um item por especialidade.
- Salário por hora ou por hora-aula não é salário mensal: use salario_tipo "hora" ou "hora_aula" e não converta.
- Se o valor em número e o valor por extenso não batem, use o número e registre a divergência em alertas.
- Se as vagas são divididas por região/circunscrição/lotação, preencha vagas_por_local listando todos os municípios de cada região.
- O PDF pode conter páginas de outros assuntos (publicidade, outros editais no mesmo Diário Oficial): ignore-as e avise em alertas.
- O resumo deve ser em português simples, sem juridiquês."""


def extrair(pdf: Path, client: anthropic.Anthropic) -> Concurso:
    dados_pdf = base64.standard_b64encode(pdf.read_bytes()).decode("utf-8")

    response = client.beta.messages.parse(
        model=MODELO,
        max_tokens=16000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "high"},
        system=INSTRUCOES,
        messages=[{
            "role": "user",
            "content": [
                {
                    "type": "document",
                    "source": {"type": "base64", "media_type": "application/pdf", "data": dados_pdf},
                },
                {"type": "text", "text": "Extraia os dados deste edital."},
            ],
        }],
        output_format=Concurso,
    )

    if response.stop_reason == "refusal":
        raise RuntimeError(f"Modelo recusou o documento {pdf.name}: {response.stop_details}")
    if response.stop_reason == "max_tokens":
        raise RuntimeError(f"Resposta cortada (max_tokens) em {pdf.name}")

    u = response.usage
    print(f"  tokens: entrada={u.input_tokens} saída={u.output_tokens} | request-id={response._request_id}")
    return response.parsed_output


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    client = anthropic.Anthropic()
    SAIDA.mkdir(parents=True, exist_ok=True)

    for caminho in sys.argv[1:]:
        pdf = Path(caminho)
        print(f"Extraindo {pdf.name}...")
        try:
            concurso = extrair(pdf, client)
        except (anthropic.APIError, RuntimeError) as erro:
            print(f"  ERRO: {erro}")
            continue
        destino = SAIDA / f"{pdf.stem}.json"
        destino.write_text(concurso.model_dump_json(indent=2), encoding="utf-8")
        print(f"  ok -> {destino}")
        if concurso.alertas:
            print("  ALERTAS para revisão:")
            for alerta in concurso.alertas:
                print(f"   - {alerta}")


if __name__ == "__main__":
    main()
