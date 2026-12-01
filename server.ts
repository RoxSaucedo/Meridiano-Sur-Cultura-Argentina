import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type WheelchairAccessLevel = 'total' | 'parcial' | 'no_verificado';
type CudAcceptanceLevel = 'si' | 'con_reserva' | 'no_aplica' | 'no_verificado';
type CompanionInclusionLevel = 'si' | 'segun_cud' | 'no_verificado';

interface AccessibilityAiResult {
  espacio: string;
  ciudad_provincia: string;
  movilidad_reducida: WheelchairAccessLevel;
  acepta_cud: CudAcceptanceLevel;
  incluye_acompanante: CompanionInclusionLevel;
  detalle_accesibilidad: string;
  como_gestionar_cud: string;
  fuente_o_referencia: string;
}

interface GroundingSource {
  title: string;
  uri: string;
}

function normalizeWheelchair(value: unknown): WheelchairAccessLevel {
  if (value === 'total' || value === 'parcial' || value === 'no_verificado') {
    return value;
  }
  return 'no_verificado';
}

function normalizeCud(value: unknown): CudAcceptanceLevel {
  if (
    value === 'si' ||
    value === 'con_reserva' ||
    value === 'no_aplica' ||
    value === 'no_verificado'
  ) {
    return value;
  }
  return 'no_verificado';
}

function normalizeCompanion(value: unknown): CompanionInclusionLevel {
  if (value === 'si' || value === 'segun_cud' || value === 'no_verificado') {
    return value;
  }
  return 'no_verificado';
}

function parseAiJson(rawText: string): Partial<AccessibilityAiResult> {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  const jsonSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? cleaned.slice(firstBrace, lastBrace + 1)
      : cleaned;

  return JSON.parse(jsonSlice) as Partial<AccessibilityAiResult>;
}

function extractGroundingSources(response: unknown): GroundingSource[] {
  const res = response as {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{
          web?: { uri?: string; title?: string };
        }>;
      };
    }>;
  };
  const chunks = res.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seen = new Set<string>();
  const sources: GroundingSource[] = [];

  for (const chunk of chunks) {
    const uri = chunk.web?.uri?.trim();
    if (!uri || seen.has(uri)) continue;
    seen.add(uri);
    sources.push({
      uri,
      title: chunk.web?.title?.trim() || uri,
    });
  }

  return sources;
}

const ACCESSIBILITY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    espacio: { type: Type.STRING },
    ciudad_provincia: { type: Type.STRING },
    movilidad_reducida: {
      type: Type.STRING,
      enum: ['total', 'parcial', 'no_verificado'],
    },
    acepta_cud: {
      type: Type.STRING,
      enum: ['si', 'con_reserva', 'no_aplica', 'no_verificado'],
    },
    incluye_acompanante: {
      type: Type.STRING,
      enum: ['si', 'segun_cud', 'no_verificado'],
    },
    detalle_accesibilidad: { type: Type.STRING },
    como_gestionar_cud: { type: Type.STRING },
    fuente_o_referencia: { type: Type.STRING },
  },
  required: [
    'espacio',
    'ciudad_provincia',
    'movilidad_reducida',
    'acepta_cud',
    'incluye_acompanante',
    'detalle_accesibilidad',
    'como_gestionar_cud',
    'fuente_o_referencia',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/accessibility/check', async (req, res) => {
    const body = (req.body ?? {}) as {
      spaceName?: unknown;
      location?: unknown;
      category?: unknown;
    };

    const spaceName = typeof body.spaceName === 'string' ? body.spaceName.trim().slice(0, 140) : '';
    const location =
      typeof body.location === 'string' ? body.location.trim().slice(0, 100) : 'Argentina';
    const category = typeof body.category === 'string' ? body.category.trim().slice(0, 60) : '';

    if (spaceName.length < 2) {
      res.status(400).json({
        error: 'Indicá el nombre del teatro, museo, cine o espacio cultural a consultar.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'Falta configurar GEMINI_API_KEY en el servidor (panel Settings > Secrets) para consultar en vivo.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const systemInstruction = [
      'Sos un investigador cultural y especialista en accesibilidad en la República Argentina.',
      'Tu tarea es verificar accesibilidad física para personas con movilidad reducida y aceptación del Certificado Único de Discapacidad (CUD).',
      'Reglas obligatorias:',
      '1. Verificá información oficial del espacio (web institucional, accesibilidad, boletería, normativa argentina vigente o cartelera).',
      '2. Diferenciá claramente entre infraestructura física (rampas, ascensores, baños adaptados, espacios reservados para silla de ruedas) y política CUD (gratuidad o cupo limitado, acompañante si consta en el CUD, modalidad de retiro o reserva).',
      '3. Nunca asumas accesibilidad plena en edificios históricos o salas independientes sin respaldo confirmado. Si no está documentado o hay dudas, usá "no_verificado" e indicá "A confirmar con el espacio" sugiriendo consultar en boletería.',
      '4. Devolvé ÚNICAMENTE JSON válido con las claves exactas:',
      '{"espacio":"string","ciudad_provincia":"string","movilidad_reducida":"total|parcial|no_verificado","acepta_cud":"si|con_reserva|no_aplica|no_verificado","incluye_acompanante":"si|segun_cud|no_verificado","detalle_accesibilidad":"string (máx. 280 caracteres)","como_gestionar_cud":"string","fuente_o_referencia":"string"}',
    ].join('\n');

    const userPrompt = [
      `Consultá accesibilidad para movilidad reducida y política de Certificado Único de Discapacidad (CUD) del siguiente espacio cultural argentino:`,
      `- Espacio / sala / obra: ${spaceName}`,
      `- Ciudad / provincia de referencia: ${location || 'Argentina'}`,
      category ? `- Disciplina: ${category}` : '',
      'Respondé exclusivamente en JSON válido con el esquema solicitado.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      let response;
      try {
        response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userPrompt,
          config: {
            systemInstruction,
            tools: [{ googleSearch: {} }],
            responseMimeType: 'application/json',
            responseSchema: ACCESSIBILITY_SCHEMA,
          },
        });
      } catch {
        // Fallback when search grounding and responseSchema cannot be combined cleanly
        response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: userPrompt,
          config: {
            systemInstruction,
            tools: [{ googleSearch: {} }],
          },
        });
      }

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'El asistente no devolvió contenido para este espacio. Intentá nuevamente.',
        });
        return;
      }

      const parsed = parseAiJson(rawText);
      const sources = extractGroundingSources(response);

      const normalized: AccessibilityAiResult = {
        espacio: (typeof parsed.espacio === 'string' && parsed.espacio.trim()) || spaceName,
        ciudad_provincia:
          (typeof parsed.ciudad_provincia === 'string' && parsed.ciudad_provincia.trim()) ||
          location ||
          'Argentina',
        movilidad_reducida: normalizeWheelchair(parsed.movilidad_reducida),
        acepta_cud: normalizeCud(parsed.acepta_cud),
        incluye_acompanante: normalizeCompanion(parsed.incluye_acompanante),
        detalle_accesibilidad: (
          (typeof parsed.detalle_accesibilidad === 'string' &&
            parsed.detalle_accesibilidad.trim()) ||
          'A confirmar con el espacio sobre rampas, ascensores y sanitarios adaptados.'
        ).slice(0, 280),
        como_gestionar_cud:
          (typeof parsed.como_gestionar_cud === 'string' && parsed.como_gestionar_cud.trim()) ||
          'A confirmar con el espacio: se sugiere consultar en boletería o canales oficiales presentando CUD y DNI.',
        fuente_o_referencia:
          (typeof parsed.fuente_o_referencia === 'string' && parsed.fuente_o_referencia.trim()) ||
          (sources[0]?.uri ?? 'A confirmar con el espacio en su sitio o boletería oficial'),
      };

      res.json({
        result: normalized,
        sources,
        grounded: sources.length > 0,
      });
    } catch (error) {
      console.error('Error en /api/accessibility/check:', error);
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'Error consultando el servicio de Gemini.';
      res.status(502).json({
        error: `No se pudo completar la consulta de accesibilidad y CUD (${message}).`,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Meridiano Sur server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
