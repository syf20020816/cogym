import { useMemo, useState } from 'react';
import { useStore, checkIn, checkOut, joinQueue, leaveQueue, simulatePeerRelease, getData } from '../lib/store';
import { MUSCLE_LABELS } from '../lib/domain';
import { Sheet, useToast } from '../components/ui';
import { IconSignal, IconBell, IconScan, IconCamera, IconX } from '../components/Icon';
import ExerciseMedia from '../components/ExerciseMedia';
import type { Equipment } from '../lib/types';

/** 识别演示：把器材库前 3 项作为 Top-3 候选 */
const SCAN_CANDIDATES = [
  { equipmentId: 'eq_lat_pulldown', confidence: 0.87 },
  { equipmentId: 'eq_seated_row', confidence: 0.41 },
  { equipmentId: 'eq_assisted', confidence: 0.18 },
];

export default function Gym() {
  const toast = useToast();
  const equipment = useStore((d) => d.equipment);
  const usages = useStore((d) => d.usages);
  const queue = useStore((d) => d.queue);
  const gym = useStore((d) => d.gym);
  const profile = useStore((d) => d.profile);
  const aiEnabled = useStore((d) => d.aiEnabled);
  const aiConfigs = useStore((d) => d.aiConfigs);
  const exercises = useStore((d) => d.exercises);

  const [scanOpen, setScanOpen] = useState(false);
  const [scanResult, setScanResult] = useState(false);
  const [setsSheet, setSetsSheet] = useState<Equipment | null>(null);
  const [plannedSets, setPlannedSets] = useState(3);

  const usageOf = (eqId: string) => usages.filter((u) => u.equipmentId === eqId && u.state === 'in_use');
  const queueOf = (eqId: string) => queue.filter((q) => q.equipmentId === eqId).sort((a, b) => a.position - b.position);
  const myUsage = (eqId: string) => usageOf(eqId).find((u) => u.holderDeviceId === profile.deviceId);
  const myQueue = (eqId: string) => queueOf(eqId).find((q) => q.deviceId === profile.deviceId);

  const aiConfigured = aiEnabled && aiConfigs[0]?.baseUrl;

  const releaseBanner = useMemo(() => {
    // 我排第 1 位且器械已空 → 强提醒
    for (const q of queue) {
      if (q.deviceId !== profile.deviceId || q.position !== 1) continue;
      if (usageOf(q.equipmentId).length === 0) {
        return equipment.find((e) => e.id === q.equipmentId);
      }
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, usages, equipment]);

  const doScan = () => {
    setScanResult(false);
    setScanOpen(true);
    setTimeout(() => setScanResult(true), 1400);
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="page-title">健身房</div>
          <div className="page-sub">{gym.name} · 房间码 <span className="mono" style={{ color: 'var(--accent)' }}>{gym.code}</span></div>
        </div>
        <button className="btn ghost-accent sm" onClick={doScan}><IconCamera size={15} />识别</button>
      </header>

      {/* 释放强提醒 */}
      {releaseBanner && (
        <div className="card" style={{ borderColor: 'var(--accent-line)', background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="dot green" />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{releaseBanner.name}空出来了</div>
            <div style={{ fontSize: 12, color: 'var(--text-2)' }}>你排在第 1 位，3 分钟优先窗口内可接续使用</div>
          </div>
          <button className="btn sm" onClick={() => {
            leaveQueue(releaseBanner.id);
            checkIn(releaseBanner.id, null);
            toast(`已接续使用 ${releaseBanner.name}`, 'ok');
          }}>我去用了</button>
        </div>
      )}

      {/* 房间成员 */}
      <div className="section-label">房间成员 · 碰一碰已配对</div>
      <div className="card" style={{ display: 'flex', gap: 14, padding: '14px 16px' }}>
        {gym.members.map((m) => (
          <div key={m.deviceId} style={{ textAlign: 'center', flex: 1 }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%', margin: '0 auto 6px',
              background: m.online ? 'var(--accent-dim)' : 'var(--elevated)',
              border: `1px solid ${m.online ? 'var(--accent-line)' : 'var(--line)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 14, color: m.online ? 'var(--accent)' : 'var(--text-3)',
            }}>
              {m.nickname[0]}
            </div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>{m.nickname}</div>
            <div style={{ fontSize: 10, color: m.online ? 'var(--accent)' : 'var(--text-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
              <span className={`dot ${m.online ? 'green' : 'gray'}`} style={{ width: 6, height: 6 }} />
              {m.online ? '在店' : '离线'}
            </div>
          </div>
        ))}
      </div>

      {/* 器材状态 */}
      <div className="section-label">器材状态 · BLE / LAN 同步</div>
      {equipment.map((eq) => {
        const users = usageOf(eq.id);
        const waiting = queueOf(eq.id);
        const mine = myUsage(eq.id);
        const myQ = myQueue(eq.id);
        const holder = users.find((u) => u.holderDeviceId !== profile.deviceId) ?? users[0];

        return (
          <div key={eq.id} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className={`dot ${users.length === 0 ? 'green' : 'red'}`} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>{eq.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-3)', marginTop: 1 }}>
                  {eq.locationHint} · {eq.bodyParts.map((m) => MUSCLE_LABELS[m]).join('/')} · {eq.mode === 'shared' ? '共享器械' : '独占器械'}
                </div>
              </div>
              <span className="chip cool" style={{ fontSize: 10.5 }}><IconSignal size={11} />LAN</span>
            </div>

            <div style={{ marginTop: 10, fontSize: 12.5, color: 'var(--text-2)' }}>
              {users.length === 0 && <span style={{ color: 'var(--accent)' }}>空闲</span>}
              {users.length > 0 && eq.mode === 'shared' && <span>{users.length} 人在用（共享不排队）</span>}
              {users.length > 0 && eq.mode === 'exclusive' && holder && (
                <span>
                  <b style={{ color: 'var(--text)' }}>{holder.holderNickname}</b> 使用中
                  {holder.plannedSets ? ` · 约还有 ${holder.plannedSets} 组（仅供参考）` : ''}
                  {' · '}<span className="mono">{Math.max(1, Math.round((Date.now() - holder.startedAt) / 60000))} 分钟</span>
                </span>
              )}
            </div>

            {waiting.length > 0 && (
              <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {waiting.map((q) => (
                  <span key={q.id} className={`chip ${q.deviceId === profile.deviceId ? 'accent' : ''}`} style={{ fontSize: 10.5 }}>
                    第 {q.position} 位 · {q.nickname}
                  </span>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              {mine ? (
                <button className="btn block" onClick={() => {
                  checkOut(eq.id);
                  toast(`已释放 ${eq.name}，等待中的朋友会收到提醒`, 'ok');
                }}>我用完了</button>
              ) : (
                <button className="btn ghost block" onClick={() => { setPlannedSets(3); setSetsSheet(eq); }}>我在用</button>
              )}
              {eq.mode === 'exclusive' && users.length > 0 && !mine && !myQ && (
                <button className="btn ghost-accent" style={{ flex: 1 }} onClick={() => {
                  const err = joinQueue(eq.id);
                  toast(err ?? `已排队，你是第 ${queueOf(eq.id).length + 1} 位`, err ? 'error' : 'ok');
                }}>排队</button>
              )}
              {myQ && (
                <button className="btn danger" style={{ flex: 1 }} onClick={() => { leaveQueue(eq.id); toast('已离开队列', 'ok'); }}>
                  退出排队（第 {myQ.position} 位）
                </button>
              )}
              {holder && holder.holderDeviceId !== profile.deviceId && (
                <button className="btn ghost sm" style={{ alignSelf: 'center' }} onClick={() => {
                  simulatePeerRelease(eq.id);
                  if ('vibrate' in navigator) navigator.vibrate?.([80, 60, 80]);
                  toast(`${eq.name}空出来了（模拟队友释放）`, 'ok');
                }}>
                  <IconBell size={14} />
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* 登记组数 */}
      <Sheet open={!!setsSheet} onClose={() => setSetsSheet(null)} title={`登记使用 · ${setsSheet?.name}`}>
        <div className="field">
          <label>计划组数（可选，仅作为给等待方的参考，不是倒计时）</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {[2, 3, 4, 5].map((n) => (
              <button key={n} className={`chip ${plannedSets === n ? 'accent' : ''}`} style={{ padding: '8px 16px', fontSize: 13 }}
                onClick={() => setPlannedSets(n)}>
                <span className="mono">{n}</span> 组
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 16 }}>
          25 分钟无活动会标记为「可能已离开」，由队友人工确认，系统绝不自动释放。
        </div>
        <button className="btn block" onClick={() => {
          checkIn(setsSheet!.id, plannedSets);
          toast(`已登记使用 ${setsSheet!.name}`, 'ok');
          setSetsSheet(null);
        }}>确认登记</button>
      </Sheet>

      {/* 识别演示 */}
      <Sheet open={scanOpen} onClose={() => setScanOpen(false)} title="器材识别">
        {!scanResult ? (
          <div style={{ textAlign: 'center', padding: '30px 0' }}>
            <div className="pulse" style={{ color: 'var(--accent)', display: 'inline-block' }}><IconScan size={44} /></div>
            <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-2)' }}>
              {aiConfigured ? `正在通过 ${aiConfigs[0].name} 识别…` : '未配置 AI · 演示识别流程（缓存 / 手动兜底可用）'}
            </div>
          </div>
        ) : (
          <>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 12 }}>
              Top-3 候选 · 置信度来自模型输出
            </div>
            {SCAN_CANDIDATES.map((c) => {
              const eq = equipment.find((e) => e.id === c.equipmentId);
              if (!eq) return null;
              // 用该器材关联的第一个动作图作为参考图，帮助用户确认
              const firstEx = exercises.find((x) => x.equipmentId === eq.id);
              return (
                <div key={c.equipmentId} className="row">
                  {firstEx ? (
                    <ExerciseMedia exerciseId={firstEx.id} muscle={firstEx.primaryMuscle} size={48} />
                  ) : (
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--elevated)', border: '1px solid var(--line)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 10 }}>
                      无图
                    </div>
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{eq.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{eq.bodyParts.map((m) => MUSCLE_LABELS[m]).join(' / ')} · {eq.locationHint}</div>
                  </div>
                  <div className="mono" style={{ fontSize: 13, color: c.confidence >= 0.6 ? 'var(--accent)' : 'var(--text-3)' }}>
                    {Math.round(c.confidence * 100)}%
                  </div>
                  <button className="btn ghost-accent sm" onClick={() => {
                    setScanOpen(false);
                    setPlannedSets(3);
                    setSetsSheet(eq);
                  }}>选它</button>
                </div>
              );
            })}
            <button className="btn ghost block" style={{ marginTop: 12 }} onClick={() => setScanOpen(false)}>
              <IconX size={14} />都不是 · 手动新建器材
            </button>
          </>
        )}
      </Sheet>
    </div>
  );
}
