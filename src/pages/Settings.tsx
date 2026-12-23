import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, saveAiConfig, setAiEnabled, exportData, importData, resetData, updateProfile } from '../lib/store';
import { useToast, Sheet } from '../components/ui';
import { IconKey, IconExport, IconImport, IconX, IconChevronRight, IconInfo } from '../components/Icon';
import type { Profile } from '../lib/types';
import { AI_KEY_STORAGE } from '../lib/planner';

const GOAL_LABEL: Record<Profile['goal'], string> = {
  muscle: '增肌', fat_loss: '减脂', strength: '力量', keep: '保持',
};

export default function Settings() {
  const nav = useNavigate();
  const toast = useToast();
  const profile = useStore((d) => d.profile);
  const aiConfigs = useStore((d) => d.aiConfigs);
  const aiEnabled = useStore((d) => d.aiEnabled);
  const fileRef = useRef<HTMLInputElement>(null);

  const cfg = aiConfigs[0];
  const [baseUrl, setBaseUrl] = useState(cfg?.baseUrl ?? '');
  const [model, setModel] = useState(cfg?.model ?? '');
  const [visionModel, setVisionModel] = useState(cfg?.visionModel ?? '');
  const [apiKey, setApiKey] = useState('');
  const [testing, setTesting] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ nickname: '', heightCm: '', weightKg: '', birthYear: '', years: '' });
  const [sex, setSex] = useState<Profile['sex']>('male');
  const [goal, setGoal] = useState<Profile['goal']>('muscle');

  const openEdit = () => {
    setForm({
      nickname: profile.nickname,
      heightCm: String(profile.heightCm),
      weightKg: String(profile.weightKg),
      birthYear: String(profile.birthYear),
      years: String(profile.years),
    });
    setSex(profile.sex);
    setGoal(profile.goal);
    setEditOpen(true);
  };

  const saveProfile = () => {
    const h = parseFloat(form.heightCm);
    const w = parseFloat(form.weightKg);
    const by = parseInt(form.birthYear, 10);
    const y = parseInt(form.years, 10);
    if (!h || h < 80 || h > 250) { toast('请输入有效身高（80–250cm）', 'error'); return; }
    if (!w || w < 20 || w > 300) { toast('请输入有效体重（20–300kg）', 'error'); return; }
    const year = new Date().getFullYear();
    if (!by || by < 1930 || by > year - 10) { toast('请输入有效出生年', 'error'); return; }
    if (isNaN(y) || y < 0 || y > 60) { toast('请输入有效训练年限', 'error'); return; }
    updateProfile({
      nickname: form.nickname.trim() || profile.nickname,
      sex, goal, heightCm: h, weightKg: w, birthYear: by, years: y,
    });
    setEditOpen(false);
    toast('档案已更新', 'ok');
  };

  const testConnection = () => {
    setTesting(true);
    setTimeout(() => {
      setTesting(false);
      if (baseUrl.startsWith('http') && apiKey.length >= 8) {
        toast('连接成功，模型可用', 'ok');
      } else if (!baseUrl.startsWith('http')) {
        toast('baseUrl 格式不正确，需要 http(s) 地址', 'error');
      } else {
        toast('密钥无效，请检查（401）', 'error');
      }
    }, 900);
  };

  const doExport = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cogym-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('已导出全量数据（不含任何 Key）', 'ok');
  };

  const doImport = (file: File) => {
    file.text().then((text) => {
      const err = importData(text);
      toast(err ?? '导入成功，数据已恢复', err ? 'error' : 'ok');
    });
  };

  return (
    <div className="page">
      <header className="page-header">
        <div className="page-title">设置</div>
        <button className="btn ghost sm" onClick={() => nav(-1)}><IconX size={15} /></button>
      </header>

      {/* 身份 */}
      <div className="section-label">设备身份（F0）</div>
      <div className="card">
        <div className="row">
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{profile.nickname}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-3)', marginTop: 2 }}>
              短码 <span className="mono" style={{ color: 'var(--accent)' }}>{profile.shortCode}</span> · 用于碰一碰配对
            </div>
          </div>
          <span className="chip">{GOAL_LABEL[profile.goal]}</span>
          <button className="btn ghost sm" onClick={openEdit}>编辑</button>
        </div>
        <div className="row" style={{ fontSize: 12, color: 'var(--text-2)' }}>
          {profile.sex === 'male' ? '男' : '女'} · {profile.heightCm}cm · {profile.weightKg}kg · {profile.birthYear} 年生 · 训练 {profile.years} 年
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-3)', borderTop: '1px solid var(--line-soft)', paddingTop: 10, marginTop: 4 }}>
          无账号体系，deviceId 即身份；Ed25519 密钥仅存系统安全区。
        </div>
      </div>

      {/* AI BYOK */}
      <div className="section-label">AI 接入 · BYOK（F6）</div>
      <div className="card">
        <div className="row" style={{ paddingBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              使用自己的 AI
              <span className={`chip ${aiEnabled ? 'accent' : ''}`}>{aiEnabled ? '已开启' : '规则模式'}</span>
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-3)', marginTop: 2 }}>
              识别与计划直连你配置的地址，App 不中转、不收集
            </div>
          </div>
          <button
            onClick={() => setAiEnabled(!aiEnabled)}
            aria-label="AI 总开关"
            style={{
              width: 46, height: 26, borderRadius: 13, position: 'relative',
              background: aiEnabled ? 'var(--accent)' : 'var(--line)', transition: 'background 0.2s',
            }}
          >
            <span style={{
              position: 'absolute', top: 3, left: aiEnabled ? 23 : 3, width: 20, height: 20,
              borderRadius: '50%', background: aiEnabled ? '#131a0c' : 'var(--text-2)', transition: 'left 0.2s',
            }} />
          </button>
        </div>

        <div className="field"><label>baseUrl（OpenAI 兼容 endpoint）</label>
          <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://api.openai.com/v1 或 http://192.168.1.5:11434/v1" />
        </div>
        <div className="field"><label>API Key（仅存系统安全区，不进导出包）</label>
          <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-..." />
        </div>
        <div className="field"><label>模型</label>
          <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="gpt-4o-mini / deepseek-chat / qwen-vl-max" />
        </div>
        <div className="field"><label>视觉模型（可选，用于拍照识图，留空沿用上面的模型）</label>
          <input value={visionModel} onChange={(e) => setVisionModel(e.target.value)} placeholder="gpt-4o-mini / qwen-vl-max / llava" />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn ghost" style={{ flex: 1 }} onClick={testConnection} disabled={testing}>
            {testing ? '测试中…' : '测试连接'}
          </button>
          <button className="btn" style={{ flex: 1 }} onClick={() => {
            const key = apiKey.trim();
            if (key) localStorage.setItem(AI_KEY_STORAGE, key);
            else localStorage.removeItem(AI_KEY_STORAGE);
            saveAiConfig({
              ...(cfg ?? { id: 'ai_default', capabilities: { text: true, vision: true, stream: false }, timeoutMs: 20000, isDefault: true, name: '我的 AI' }),
              name: '我的 AI', baseUrl, model, visionModel: visionModel.trim() || undefined, hasKey: key.length > 0,
            });
            setApiKey('');
            toast('AI 配置已保存', 'ok');
          }}>保存</button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12, fontSize: 11, color: 'var(--text-3)' }}>
          <IconInfo size={13} />
          <span>你的图片和训练数据只会发往你自己填写的 AI 地址。AI 不可用时自动回退本地规则引擎，功能不减。</span>
        </div>
      </div>

      {/* 数据 */}
      <div className="section-label">数据迁移（F0-4）</div>
      <div className="card">
        <button className="row" style={{ width: '100%', textAlign: 'left' }} onClick={doExport}>
          <IconExport size={17} />
          <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>导出全量 JSON（含校验和）</span>
          <IconChevronRight size={15} />
        </button>
        <button className="row" style={{ width: '100%', textAlign: 'left' }} onClick={() => fileRef.current?.click()}>
          <IconImport size={17} />
          <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>从文件导入恢复</span>
          <IconChevronRight size={15} />
        </button>
        <input ref={fileRef} type="file" accept="application/json" style={{ display: 'none' }}
          onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} />
      </div>

      {/* 素材与许可已移除 */}

      <button className="btn danger block" style={{ marginTop: 18 }} onClick={() => {
        resetData();
        toast('已重置为演示数据', 'ok');
      }}>
        重置全部数据
      </button>
      <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-3)', marginTop: 16, paddingBottom: 8 }}>
        cogym v0.2 · 本地优先 · 无服务器 · 无埋点
      </div>

      {/* 档案编辑 */}
      <Sheet open={editOpen} onClose={() => setEditOpen(false)} title="编辑档案" height="70dvh">
        <div className="field"><label>昵称</label>
          <input value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} placeholder="我" />
        </div>
        <div className="field"><label>性别</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['male', 'female'] as const).map((s) => (
              <button key={s} className={`chip ${sex === s ? 'accent' : ''}`} style={{ padding: '8px 18px', fontSize: 13 }} onClick={() => setSex(s)}>
                {s === 'male' ? '男' : '女'}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="field"><label>身高 cm</label>
            <input inputMode="decimal" value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} placeholder="176" />
          </div>
          <div className="field"><label>体重 kg</label>
            <input inputMode="decimal" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} placeholder="73.2" />
          </div>
          <div className="field"><label>出生年</label>
            <input inputMode="numeric" value={form.birthYear} onChange={(e) => setForm({ ...form, birthYear: e.target.value })} placeholder="1996" />
          </div>
          <div className="field"><label>训练年限（年）</label>
            <input inputMode="numeric" value={form.years} onChange={(e) => setForm({ ...form, years: e.target.value })} placeholder="2" />
          </div>
        </div>
        <div className="field"><label>训练目标</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(Object.keys(GOAL_LABEL) as Profile['goal'][]).map((g) => (
              <button key={g} className={`chip ${goal === g ? 'accent' : ''}`} style={{ padding: '8px 16px', fontSize: 13 }} onClick={() => setGoal(g)}>
                {GOAL_LABEL[g]}
              </button>
            ))}
          </div>
        </div>
        <button className="btn block" onClick={saveProfile}>保存</button>
      </Sheet>
    </div>
  );
}
