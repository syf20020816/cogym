import { useMemo, useState } from 'react';
import { Camera, MediaTypeSelection, type MediaResult } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { useStore, checkIn, checkOut, joinQueue, leaveQueue, simulatePeerRelease } from '../lib/store';
import { MUSCLE_LABELS } from '../lib/domain';
import {
  canUseVisionAi,
  getAiKey,
  recognizeEquipmentByImage,
  type EquipmentCandidate,
} from '../lib/equipmentRecognizer';
import { Sheet, useToast } from '../components/ui';
import { IconSignal, IconBell, IconScan, IconCamera, IconX } from '../components/Icon';
import ExerciseMedia from '../components/ExerciseMedia';
import type { Equipment } from '../lib/types';

type ScanSource = 'camera' | 'gallery';
type ScanState = 'idle' | 'loading' | 'done' | 'error';

async function blobToJpegDataUrl(blob: Blob, maxSize = 1280): Promise<string> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('图片读取失败'));
      image.src = url;
    });
    const sw = img.naturalWidth || 1;
    const sh = img.naturalHeight || 1;
    const scale = Math.min(1, maxSize / Math.max(sw, sh));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(sw * scale));
    canvas.height = Math.max(1, Math.round(sh * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('图片处理失败');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.78);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function mediaToDataUrl(media: MediaResult): Promise<string> {
  const urls = [
    media.webPath,
    media.uri ? Capacitor.convertFileSrc(media.uri) : '',
  ].filter(Boolean) as string[];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const blob = await res.blob();
      if (!blob.size) continue;
      return await blobToJpegDataUrl(blob);
    } catch {
      // 尝试下一个地址或缩略图
    }
  }
  if (media.thumbnail) {
    return media.thumbnail.startsWith('data:')
      ? media.thumbnail
      : `data:image/jpeg;base64,${media.thumbnail}`;
  }
  throw new Error('未能读取所选照片');
}

function pickImageFromWeb(source: ScanSource): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    if (source === 'camera') input.setAttribute('capture', 'environment');

    let settled = false;
    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('focus', onFocus);
      input.remove();
      resolve(value);
    };
    const onFocus = () => {
      setTimeout(() => {
        if (!settled && !(input.files && input.files.length)) finish(null);
      }, 800);
    };
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) {
        finish(null);
        return;
      }
      try {
        const dataUrl = await blobToJpegDataUrl(file);
        finish(dataUrl);
      } catch (e) {
        if (settled) return;
        settled = true;
        window.removeEventListener('focus', onFocus);
        input.remove();
        reject(e);
      }
    });
    input.addEventListener('cancel', () => finish(null));
    window.addEventListener('focus', onFocus);
    document.body.appendChild(input);
    input.click();
  });
}

async function pickImage(source: ScanSource): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) return pickImageFromWeb(source);
  if (source === 'camera') {
    const media = await Camera.takePhoto({
      quality: 75,
      targetWidth: 1280,
      targetHeight: 1280,
      correctOrientation: true,
      saveToGallery: false,
      webUseInput: true,
    });
    return mediaToDataUrl(media);
  }
  const res = await Camera.chooseFromGallery({
    mediaType: MediaTypeSelection.Photo,
    allowMultipleSelection: false,
    quality: 75,
    targetWidth: 1280,
    targetHeight: 1280,
    correctOrientation: true,
    webUseInput: true,
  });
  const media = res.results?.[0];
  return media ? mediaToDataUrl(media) : null;
}

function isCancelError(e: unknown) {
  const msg = String((e as { message?: string })?.message ?? e ?? '').toLowerCase();
  return msg.includes('cancel') || msg.includes('取消');
}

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
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [scanImage, setScanImage] = useState<string | null>(null);
  const [scanError, setScanError] = useState('');
  const [scanCandidates, setScanCandidates] = useState<EquipmentCandidate[]>([]);
  const [manualPick, setManualPick] = useState(false);
  const [setsSheet, setSetsSheet] = useState<Equipment | null>(null);
  const [plannedSets, setPlannedSets] = useState(3);

  const usageOf = (eqId: string) => usages.filter((u) => u.equipmentId === eqId && u.state === 'in_use');
  const queueOf = (eqId: string) => queue.filter((q) => q.equipmentId === eqId).sort((a, b) => a.position - b.position);
  const myUsage = (eqId: string) => usageOf(eqId).find((u) => u.holderDeviceId === profile.deviceId);
  const myQueue = (eqId: string) => queueOf(eqId).find((q) => q.deviceId === profile.deviceId);

  const aiReady = canUseVisionAi(aiEnabled, aiConfigs[0]);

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

  const openScan = () => {
    setScanState('idle');
    setScanImage(null);
    setScanError('');
    setScanCandidates([]);
    setManualPick(false);
    setScanOpen(true);
  };

  const pickAndRecognize = async (source: ScanSource) => {
    const prev = {
      image: scanImage,
      state: scanState,
      error: scanError,
      candidates: scanCandidates,
      manual: manualPick,
    };
    setScanError('');
    setScanState('loading');
    try {
      const dataUrl = await pickImage(source);
      if (!dataUrl) {
        setScanImage(prev.image);
        setScanState(prev.state);
        setScanError(prev.error);
        setScanCandidates(prev.candidates);
        setManualPick(prev.manual);
        return;
      }
      setScanImage(dataUrl);
      const cfg = aiConfigs[0];
      if (!canUseVisionAi(aiEnabled, cfg)) {
        setScanCandidates([]);
        setScanState('error');
        setManualPick(true);
        setScanError('尚未配置 AI 视觉识别。请在「设置」中开启 AI 并填写 baseUrl、API Key 与支持图片输入的模型；也可以直接从下方手动选择器材。');
        return;
      }
      const candidates = await recognizeEquipmentByImage({
        dataUrl,
        equipment,
        cfg: cfg!,
        key: getAiKey(),
      });
      setScanCandidates(candidates);
      setScanState('done');
      setManualPick(candidates.length === 0);
    } catch (e: any) {
      if (isCancelError(e)) {
        setScanImage(prev.image);
        setScanState(prev.state);
        setScanError(prev.error);
        setScanCandidates(prev.candidates);
        setManualPick(prev.manual);
        return;
      }
      const msg = String(e?.message ?? e ?? '');
      setScanCandidates([]);
      setScanState('error');
      setManualPick(true);
      if (/denied|permission|权限/i.test(msg)) {
        setScanError('未获得相机或相册权限，请在系统设置中允许 cogym 访问相机和照片后重试。');
      } else {
        setScanError(msg || '识别失败，请重试或手动选择器材');
      }
    }
  };

  const chooseEquipment = (eq: Equipment) => {
    setScanOpen(false);
    setPlannedSets(3);
    setSetsSheet(eq);
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="page-title">健身房</div>
          <div className="page-sub">{gym.name} · 房间码 <span className="mono" style={{ color: 'var(--accent)' }}>{gym.code}</span></div>
        </div>
        <button className="btn ghost-accent sm" onClick={openScan}><IconCamera size={15} />识别</button>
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

      {/* 拍照 / 相册识别器材 */}
      <Sheet open={scanOpen} onClose={() => setScanOpen(false)} title="识别器材">
        {!scanImage && scanState !== 'loading' && (
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 12 }}>
            拍摄或选择一张器械照片，AI 会从器材库中匹配最可能的 Top-3 候选。
          </div>
        )}

        {scanImage && (
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <img
              src={scanImage}
              alt="待识别器材"
              style={{ width: '100%', maxHeight: 220, objectFit: 'contain', borderRadius: 14, background: '#000', display: 'block' }}
            />
            {scanState === 'loading' && (
              <div style={{
                position: 'absolute', inset: 0, borderRadius: 14, background: 'rgba(0,0,0,0.55)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
                <div className="pulse" style={{ color: 'var(--accent)' }}><IconScan size={30} /></div>
                <div style={{ fontSize: 12, color: '#fff' }}>
                  正在通过 {aiConfigs[0]?.name ?? 'AI'} 识别图片…
                </div>
              </div>
            )}
          </div>
        )}

        {scanState === 'loading' && !scanImage && (
          <div style={{ textAlign: 'center', padding: '34px 0' }}>
            <div className="pulse" style={{ color: 'var(--accent)', display: 'inline-block' }}><IconScan size={42} /></div>
            <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-2)' }}>
              正在读取照片…
            </div>
          </div>
        )}

        {scanState !== 'loading' && (
          <>
            {!scanImage && (
              <>
                <button
                  className="row"
                  style={{ width: '100%', textAlign: 'left', marginBottom: 10 }}
                  onClick={() => pickAndRecognize('camera')}
                >
                  <span style={{
                    width: 42, height: 42, borderRadius: 12, background: 'var(--accent-dim)',
                    color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <IconCamera size={20} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>拍照识别</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-3)', marginTop: 2 }}>
                      打开相机拍摄器材，首次使用会请求相机权限
                    </div>
                  </div>
                </button>
                <button
                  className="row"
                  style={{ width: '100%', textAlign: 'left' }}
                  onClick={() => pickAndRecognize('gallery')}
                >
                  <span style={{
                    width: 42, height: 42, borderRadius: 12, background: 'var(--elevated)',
                    border: '1px solid var(--line)', color: 'var(--text-2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <IconScan size={20} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>从相册选择</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-3)', marginTop: 2 }}>
                      从本地相册选择一张器材照片
                    </div>
                  </div>
                </button>
                {!aiReady && (
                  <div className="card" style={{ marginTop: 12, fontSize: 12, color: 'var(--text-2)', lineHeight: 1.6 }}>
                    当前未配置可用的 AI 视觉模型。请在「设置」中开启 AI 并填写 baseUrl、API Key 与支持图片输入的模型；拍照后也可以手动选择器材。
                  </div>
                )}
              </>
            )}

            {scanImage && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <button className="btn ghost sm" style={{ flex: 1 }} onClick={() => pickAndRecognize('camera')}>
                  <IconCamera size={14} />重新拍照
                </button>
                <button className="btn ghost sm" style={{ flex: 1 }} onClick={() => pickAndRecognize('gallery')}>
                  <IconScan size={14} />从相册换一张
                </button>
              </div>
            )}

            {scanState === 'error' && (
              <div className="card" style={{ marginBottom: 12, fontSize: 12, color: 'var(--danger)', lineHeight: 1.6 }}>
                {scanError}
              </div>
            )}

            {scanState === 'done' && !manualPick && (
              scanCandidates.length > 0 ? (
                <>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
                    Top-{scanCandidates.length} 候选 · 置信度来自模型输出
                  </div>
                  {scanCandidates.map((c) => {
                    const eq = equipment.find((e) => e.id === c.equipmentId);
                    if (!eq) return null;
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
                        <button className="btn ghost-accent sm" onClick={() => chooseEquipment(eq)}>选它</button>
                      </div>
                    );
                  })}
                </>
              ) : (
                <div className="card" style={{ marginBottom: 12, fontSize: 12, color: 'var(--text-2)', lineHeight: 1.6 }}>
                  没有从器材库中匹配到合适器材，请从下方手动选择。
                </div>
              )
            )}

            {manualPick && (
              <>
                <div className="section-label" style={{ marginTop: 14 }}>手动选择器材</div>
                {equipment.map((eq) => {
                  const firstEx = exercises.find((x) => x.equipmentId === eq.id);
                  return (
                    <div key={eq.id} className="row">
                      {firstEx ? (
                        <ExerciseMedia exerciseId={firstEx.id} muscle={firstEx.primaryMuscle} size={44} />
                      ) : (
                        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--elevated)', border: '1px solid var(--line)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 10 }}>
                          无图
                        </div>
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{eq.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{eq.bodyParts.map((m) => MUSCLE_LABELS[m]).join(' / ')} · {eq.locationHint}</div>
                      </div>
                      <button className="btn ghost-accent sm" onClick={() => chooseEquipment(eq)}>选它</button>
                    </div>
                  );
                })}
              </>
            )}

            {scanState === 'done' && scanCandidates.length > 0 && !manualPick && (
              <button className="btn ghost block" style={{ marginTop: 12 }} onClick={() => setManualPick(true)}>
                <IconX size={14} />都不是 · 手动选择器材
              </button>
            )}
          </>
        )}
      </Sheet>
    </div>
  );
}
