import type { AiConfig, Equipment } from './types';
import { MUSCLE_LABELS } from './domain';
import { AI_KEY_STORAGE } from './planner';

export interface EquipmentCandidate {
  equipmentId: string;
  confidence: number;
}

export function getAiKey() {
  if (typeof localStorage === 'undefined') return '';
  return localStorage.getItem(AI_KEY_STORAGE) ?? localStorage.getItem('liftlink:aiKey') ?? '';
}

export function canUseVisionAi(aiEnabled: boolean, cfg?: AiConfig) {
  return aiEnabled && !!cfg?.baseUrl && !!cfg?.model && !!getAiKey();
}

const SYSTEM_PROMPT = `你是健身房器械识别助手。根据用户拍摄的照片，从提供的器材列表中选出最匹配的 Top 3 候选。
只输出 JSON，不要输出解释或 markdown。JSON 结构：
{"candidates":[{"equipmentId":"列表中的器材id","confidence":0.0}]}
规则：equipmentId 必须来自提供的器材列表；confidence 为 0 到 1 之间的小数；按匹配度从高到低排序；如果照片里没有可识别的健身器材，返回 {"candidates":[]}。`;

function clampConfidence(value: unknown) {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return 0;
  const normalized = n > 1 && n <= 100 ? n / 100 : n;
  return Math.max(0, Math.min(1, normalized));
}

function normalizeCandidates(content: string, equipment: Equipment[]): EquipmentCandidate[] {
  const cleaned = content.replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('AI 返回内容不是有效 JSON');
  const raw = JSON.parse(cleaned.slice(start, end + 1));
  const list = Array.isArray(raw?.candidates)
    ? raw.candidates
    : Array.isArray(raw?.equipment)
      ? raw.equipment
      : Array.isArray(raw)
        ? raw
        : [];
  const known = new Set(equipment.map((e) => e.id));
  const seen = new Set<string>();
  const out: EquipmentCandidate[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const equipmentId = typeof item.equipmentId === 'string' ? item.equipmentId : typeof item.id === 'string' ? item.id : '';
    if (!equipmentId || !known.has(equipmentId) || seen.has(equipmentId)) continue;
    seen.add(equipmentId);
    out.push({ equipmentId, confidence: clampConfidence(item.confidence) });
    if (out.length >= 3) break;
  }
  return out.sort((a, b) => b.confidence - a.confidence);
}

function messageText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part: any) => (typeof part === 'string' ? part : typeof part?.text === 'string' ? part.text : ''))
      .join('');
  }
  return '';
}

/** 调用用户配置的视觉模型识别健身器材，返回 Top-3 候选 */
export async function recognizeEquipmentByImage({
  dataUrl,
  equipment,
  cfg,
  key,
}: {
  dataUrl: string;
  equipment: Equipment[];
  cfg: AiConfig;
  key: string;
}): Promise<EquipmentCandidate[]> {
  const catalog = equipment
    .map((e) =>
      [
        e.id,
        e.name,
        e.aliases.join('/') || '-',
        e.bodyParts.map((m) => MUSCLE_LABELS[m]).join('/') || '-',
        e.locationHint || '-',
      ].join('|'),
    )
    .join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(cfg.timeoutMs || 20000, 30000));
  try {
    const res = await fetch(`${cfg.baseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: cfg.visionModel || cfg.model,
        temperature: 0.1,
        max_tokens: 400,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `请识别照片中的健身器材。可选器材列表（id|名称|别名|肌群|位置）：\n${catalog}`,
              },
              { type: 'image_url', image_url: { url: dataUrl } },
            ],
          },
        ],
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`AI 接口返回 HTTP ${res.status}${detail ? `：${detail.slice(0, 120)}` : ''}`);
    }
    const json = await res.json();
    const content = messageText(json?.choices?.[0]?.message?.content);
    return normalizeCandidates(content, equipment);
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('AI 识别超时，请检查网络或稍后重试');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
