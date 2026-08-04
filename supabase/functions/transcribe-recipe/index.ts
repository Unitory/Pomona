// Supabase Edge Function: transcribe-recipe
//
// Recebe uma foto de receita (base64) e usa a API do Google Gemini para
// ler e transcrever a receita em um JSON estruturado, que o app usa para
// preencher um formulário editável antes de salvar.
//
// Gemini foi escolhido por ter um tier gratuito permanente (com limite
// diário de requisições), diferente de Anthropic/OpenAI, que hoje só dão
// um crédito único pequeno para contas novas.
//
// Deploy:
//   supabase functions deploy transcribe-recipe
// Secret necessário:
//   supabase secrets set GEMINI_API_KEY=sua-chave-aqui

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// A família Gemini 2.5 foi descontinuada para contas novas (e será desligada
// por completo em out/2026). Usamos o alias "latest", que sempre aponta para
// o Flash estável mais recente — evita quebrar de novo na próxima migração.
// Se quiser travar numa versão específica, use um nome fixo como
// 'gemini-3.1-flash-lite' (mais barato) ou 'gemini-3.5-flash' (mais preciso).
const GEMINI_MODEL = 'gemini-flash-latest';

const SYSTEM_PROMPT = `Você é um assistente que lê fotos de receitas culinárias (impressas, escritas à mão ou de livros) e as transcreve em um JSON estruturado.

Responda APENAS com um JSON válido, sem markdown, sem comentários, seguindo exatamente este formato:

{
  "titulo": "string",
  "tempo_minutos": number ou null,
  "rendimento_base": number ou null,
  "rendimento_unidade": "string (ex: porções, unidades, fatias)",
  "ingredientes": [
    { "quantidade": number ou null, "unidade": "string", "nome": "string" }
  ],
  "passos": [
    { "texto": "string", "tempo_minutos": number ou null }
  ],
  "observacoes": "string ou null"
}

Regras:
- Se não conseguir ler algum campo com confiança, retorne null (não invente informações).
- Use unidades comuns em português: unidade, grama, kg, ml, litro, xícara, colher de sopa, colher de chá, dente, folha, fatia, lata, tablete, ramo, caixa.
- Mantenha os nomes dos ingredientes em português, no singular quando possível (ex: "Ovo", "Farinha de trigo").
- Não inclua texto antes ou depois do JSON.`;

function extractJson(text) {
  // O Gemini é instruído a responder só com JSON (responseMimeType
  // application/json), mas por segurança tentamos extrair o primeiro
  // bloco { ... } caso venha algo extra.
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('Não foi possível interpretar a resposta da IA como JSON.');
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Método não suportado' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error:
            'GEMINI_API_KEY não configurada. Rode: supabase secrets set GEMINI_API_KEY=sua-chave-aqui',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const { image, mediaType, images } = body;

    // Suportar tanto formato antigo (single image) quanto novo (multiple images)
    let imagesToProcess = [];

    if (images && Array.isArray(images)) {
      // Novo formato: múltiplas imagens
      imagesToProcess = images.slice(0, 5); // Limitar a 5 imagens
    } else if (image) {
      // Formato antigo: uma única imagem
      imagesToProcess = [{ image, mediaType: mediaType || 'image/jpeg' }];
    }

    if (imagesToProcess.length === 0) {
      return new Response(JSON.stringify({ error: 'Nenhuma imagem enviada' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Preparar parts para o Gemini com todas as imagens
    const imageParts = imagesToProcess.map((img) => {
      const base64Data = img.image.includes(',') ? img.image.split(',')[1] : img.image;
      const resolvedMediaType = img.mediaType || 'image/jpeg';

      return {
        inline_data: {
          mime_type: resolvedMediaType,
          data: base64Data,
        },
      };
    });

    const userMessage = imagesToProcess.length === 1
      ? 'Transcreva esta receita para o JSON estruturado, seguindo exatamente as regras do sistema.'
      : `Transcreva estas ${imagesToProcess.length} fotos da receita para um único JSON estruturado. As fotos podem conter diferentes partes da receita (ingredientes, modo de preparo, etc). Combine todas as informações em uma única receita completa.`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: 'user',
              parts: [
                ...imageParts,
                {
                  text: userMessage,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error('Erro na API do Gemini:', geminiRes.status, errText);

      let userMessage = `Falha ao consultar a IA (HTTP ${geminiRes.status}).`;
      if (geminiRes.status === 429) {
        userMessage =
          'Limite gratuito diário/por minuto do Gemini atingido. Tente novamente em alguns minutos.';
      } else {
        // Tenta extrair a mensagem específica que o Gemini devolveu, pra
        // não precisar caçar nos logs do Supabase toda vez.
        try {
          const parsed = JSON.parse(errText);
          const geminiMessage = parsed?.error?.message;
          if (geminiMessage) userMessage += ` Detalhe: ${geminiMessage}`;
        } catch {
          if (errText) userMessage += ` Detalhe: ${errText.slice(0, 300)}`;
        }
      }

      return new Response(JSON.stringify({ error: userMessage }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const geminiData = await geminiRes.json();
    const textContent = geminiData?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text)
      .filter(Boolean)
      .join('');

    if (!textContent) {
      console.error('Resposta inesperada do Gemini:', JSON.stringify(geminiData));
      return new Response(
        JSON.stringify({ error: 'A IA não retornou nenhum texto.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const receita = extractJson(textContent);

    return new Response(JSON.stringify({ receita }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Erro em transcribe-recipe:', err);
    return new Response(
      JSON.stringify({ error: err.message || 'Erro interno ao transcrever a receita.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
