"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ChevronLeft, ChevronRight, Clock, Flag, Loader2, Maximize2, Minimize2, PanelRight, RotateCcw, Shield } from "lucide-react";
import { finishExamAction, saveAnswerAction } from "@/app/ujian/actions";
import type { ExamPayload } from "@/lib/exam/engine";
import { cn } from "@/lib/utils";

type AnswerState = Record<string, { optionId: string | null; doubtful: boolean }>;
type SaveStatus = "idle" | "saving" | "saved" | "error";

const LETTERS = ["A", "B", "C", "D", "E"];

function fmt(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function ExamRoom({ payload }: { payload: ExamPayload }) {
  const router = useRouter();
  const { questions, sessionId } = payload;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerState>(payload.answers);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  // Selisih jam klien dan server, supaya timer mengikuti waktu server.
  const offset = useRef(0);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pending = useRef(0);
  const finishingRef = useRef(false);
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const q = questions[index];
  const cur = answers[q.id];

  const finish = useCallback(async () => {
    if (finishingRef.current) return; // cegah submit ganda
    finishingRef.current = true;
    setFinishing(true);
    setFinishError(null);
    await queue.current.catch(() => undefined); // tunggu autosave yang sedang berjalan
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await finishExamAction(sessionId).catch(() => ({ ok: false }));
      if (res.ok) {
        router.replace(`/hasil/${sessionId}`);
        return;
      }
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
    finishingRef.current = false;
    setFinishing(false);
    setFinishError("Gagal menyelesaikan ujian. Periksa koneksi internet lalu coba lagi.");
  }, [router, sessionId]);

  // Timer berbasis jam server.
  useEffect(() => {
    offset.current = payload.serverNow - Date.now();
    const tick = () => {
      const left = payload.expiresAt - (Date.now() + offset.current);
      setRemaining(Math.max(0, left));
      if (left <= 0) void finish();
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [payload.expiresAt, payload.serverNow, finish]);

  // Peringatkan bila ada jawaban yang belum tersimpan saat tab ditutup.
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (pending.current > 0 && !finishingRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, []);

  useEffect(() => {
    const h = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  /** Antrekan penyimpanan agar urutan jawaban di server sama dengan urutan klik. */
  const persist = useCallback(
    (questionId: string, optionId: string | null, doubtful: boolean) => {
      pending.current++;
      setSaveStatus("saving");
      queue.current = queue.current.then(async () => {
        let ok = false;
        let expired = false;
        for (let attempt = 0; attempt < 3 && !ok && !expired; attempt++) {
          const res = await saveAnswerAction(sessionId, questionId, optionId, doubtful).catch(() => null);
          if (res?.ok) ok = true;
          else if (res && !res.ok && res.code === "expired") expired = true;
          else await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        }
        pending.current--;
        if (expired) void finish();
        else if (pending.current === 0) setSaveStatus(ok ? "saved" : "error");
        else if (!ok) setSaveStatus("error");
      });
    },
    [finish, sessionId],
  );

  const choose = useCallback(
    (optionId: string) => {
      if (finishingRef.current) return;
      const cur = answersRef.current[q.id];
      const next = cur?.optionId === optionId ? null : optionId; // klik lagi = batalkan
      const doubtful = cur?.doubtful ?? false;
      setAnswers((p) => ({ ...p, [q.id]: { optionId: next, doubtful } }));
      persist(q.id, next, doubtful);
    },
    [persist, q.id],
  );

  const toggleDoubt = useCallback(() => {
    if (finishingRef.current) return;
    const cur = answersRef.current[q.id];
    const doubtful = !(cur?.doubtful ?? false);
    const optionId = cur?.optionId ?? null;
    setAnswers((p) => ({ ...p, [q.id]: { optionId, doubtful } }));
    persist(q.id, optionId, doubtful);
  }, [persist, q.id]);

  const go = useCallback((i: number) => setIndex(Math.min(Math.max(0, i), questions.length - 1)), [questions.length]);

  // Pintasan keyboard: panah kiri/kanan, A-E untuk memilih jawaban.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (confirmOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else {
        const i = LETTERS.indexOf(e.key.toUpperCase());
        if (e.key.length === 1 && i >= 0 && q.options[i]) choose(q.options[i].id);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [choose, confirmOpen, go, index, q.options]);

  const stats = useMemo(() => {
    let answered = 0;
    let doubtful = 0;
    for (const qq of questions) {
      const a = answers[qq.id];
      if (a?.optionId) answered++;
      if (a?.doubtful) doubtful++;
    }
    return { answered, doubtful, blank: questions.length - answered };
  }, [answers, questions]);

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
    else await document.documentElement.requestFullscreen().catch(() => undefined);
  };

  const low = remaining !== null && remaining <= 5 * 60 * 1000;
  const critical = remaining !== null && remaining <= 60 * 1000;

  const numberButton = (i: number) => {
    const a = answers[questions[i].id];
    const state = a?.doubtful ? "doubt" : a?.optionId ? "answered" : "blank";
    return (
      <button
        key={questions[i].id}
        type="button"
        onClick={() => {
          go(i);
          setPanelOpen(false);
        }}
        aria-label={`Soal ${i + 1}, ${state === "doubt" ? "ragu-ragu" : state === "answered" ? "sudah dijawab" : "belum dijawab"}`}
        aria-current={i === index ? "true" : undefined}
        className={cn(
          "flex h-10 items-center justify-center rounded-lg border text-sm font-semibold transition-colors",
          state === "answered" && "border-navy-700 bg-navy-700 text-white",
          state === "doubt" && "border-gold-400 bg-gold-400 text-navy-950",
          state === "blank" && "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
          i === index && "ring-2 ring-offset-2 ring-sky-500",
        )}
      >
        {i + 1}
      </button>
    );
  };

  const panel = (
    <div className="space-y-4">
      <div className="grid grid-cols-5 gap-2">{questions.map((_, i) => numberButton(i))}</div>
      <ul className="space-y-1.5 text-xs text-slate-600">
        <li className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-navy-700" /> Sudah dijawab ({stats.answered})</li>
        <li className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-slate-300 bg-white" /> Belum dijawab ({stats.blank})</li>
        <li className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-gold-400" /> Ragu-ragu ({stats.doubtful})</li>
      </ul>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-navy-950">{payload.packageName}{payload.examLevel && !payload.packageName.toUpperCase().includes(payload.examLevel.toUpperCase()) ? ` · ${payload.examLevel.toUpperCase()}` : ""}</p>
            <p className="truncate text-xs text-slate-600">{payload.participantName}</p>
            <p className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex" aria-live="polite">
              <Shield className="h-3 w-3" aria-hidden />
              {saveStatus === "saving" && "Menyimpan…"}
              {saveStatus === "saved" && "Jawaban tersimpan"}
              {saveStatus === "idle" && "Jawaban tersimpan otomatis"}
              {saveStatus === "error" && <span className="font-semibold text-red-600">Gagal menyimpan, mencoba lagi saat Anda menjawab</span>}
            </p>
          </div>
          <div
            role="timer"
            aria-label="Sisa waktu"
            className={cn(
              "flex items-center gap-2 rounded-xl px-3 py-2 font-mono text-lg font-bold tabular-nums",
              critical ? "animate-pulse bg-red-600 text-white" : low ? "bg-gold-400 text-navy-950" : "bg-navy-900 text-white",
            )}
          >
            <Clock className="h-4 w-4" aria-hidden />
            {remaining === null ? "--:--" : fmt(remaining)}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleFullscreen} className="hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 sm:flex" aria-label={fullscreen ? "Keluar layar penuh" : "Layar penuh"}>
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => setPanelOpen((o) => !o)} className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 lg:hidden" aria-expanded={panelOpen}>
              <PanelRight className="h-4 w-4" /> Soal
            </button>
            <button type="button" onClick={() => setConfirmOpen(true)} disabled={finishing} className="h-10 rounded-xl bg-gold-400 px-4 text-sm font-bold text-navy-950 hover:bg-gold-300 disabled:opacity-60">
              Selesai
            </button>
          </div>
        </div>
        {panelOpen && <div className="border-t border-slate-200 bg-white p-4 lg:hidden">{panel}</div>}
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-4 px-4 py-4 lg:grid-cols-[1fr_300px]">
        <main className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-navy-700">
              Soal {index + 1} <span className="font-normal text-slate-500">dari {questions.length}</span>
            </p>
            <span className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-700">{q.subjectLabel}</span>
          </div>

          <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-900">{q.body}</div>
          {q.imageId && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/media/${q.imageId}`} alt={`Gambar pendukung soal ${index + 1}`} className="mt-4 max-h-80 rounded-xl border border-slate-200 object-contain" />
          )}

          <div role="radiogroup" aria-label="Pilihan jawaban" className="mt-6 space-y-2.5">
            {q.options.map((o, i) => {
              const checked = cur?.optionId === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => choose(o.id)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                    checked ? "border-navy-700 bg-navy-50 text-navy-950" : "border-slate-200 bg-white text-slate-800 hover:border-navy-200 hover:bg-slate-50",
                  )}
                >
                  <span className={cn("mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold", checked ? "border-navy-700 bg-navy-700 text-white" : "border-slate-300 text-slate-600")}>
                    {LETTERS[i]}
                  </span>
                  <span className="pt-0.5">{o.body}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" /> Sebelumnya
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={() => cur?.optionId && choose(cur.optionId)} disabled={!cur?.optionId} className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40">
                <RotateCcw className="h-4 w-4" /> Kosongkan
              </button>
              <button type="button" onClick={toggleDoubt} aria-pressed={cur?.doubtful ?? false} className={cn("inline-flex h-10 items-center gap-1.5 rounded-xl border px-4 text-sm font-semibold", cur?.doubtful ? "border-gold-400 bg-gold-400 text-navy-950" : "border-gold-300 text-gold-600 hover:bg-gold-50")}>
                <Flag className="h-4 w-4" /> Ragu-ragu
              </button>
            </div>
            <button type="button" onClick={() => go(index + 1)} disabled={index === questions.length - 1} className="inline-flex h-10 items-center gap-1 rounded-xl bg-navy-700 px-4 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-40">
              Selanjutnya <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </main>

        <aside className="hidden self-start rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-20 lg:block" aria-label="Daftar nomor soal">
          <h2 className="mb-3 text-sm font-bold text-navy-950">Nomor soal</h2>
          {panel}
        </aside>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="confirm-title" className="flex items-center gap-2 text-lg font-bold text-navy-950">
              <AlertTriangle className="h-5 w-5 text-gold-600" aria-hidden /> Selesaikan ujian?
            </h2>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
              <div className="rounded-xl bg-navy-50 p-3"><dt className="text-slate-500">Dijawab</dt><dd className="text-xl font-bold text-navy-900">{stats.answered}</dd></div>
              <div className="rounded-xl bg-slate-100 p-3"><dt className="text-slate-500">Kosong</dt><dd className="text-xl font-bold text-slate-800">{stats.blank}</dd></div>
              <div className="rounded-xl bg-gold-50 p-3"><dt className="text-slate-500">Ragu</dt><dd className="text-xl font-bold text-gold-600">{stats.doubtful}</dd></div>
            </dl>
            <p className="mt-4 text-sm text-slate-600">
              {stats.blank > 0 || stats.doubtful > 0 ? "Masih ada soal kosong atau ragu-ragu. " : ""}Setelah diselesaikan, jawaban tidak bisa diubah lagi.
            </p>
            {finishError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{finishError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmOpen(false)} disabled={finishing} className="h-10 rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50">
                Kembali ke soal
              </button>
              <button type="button" onClick={() => void finish()} disabled={finishing} className="inline-flex h-10 items-center gap-2 rounded-xl bg-navy-800 px-5 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-70">
                {finishing && <Loader2 className="h-4 w-4 animate-spin" />} Ya, selesaikan
              </button>
            </div>
          </div>
        </div>
      )}

      {finishing && !confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4" role="alert">
          <div className="rounded-2xl bg-white px-6 py-5 text-center shadow-xl">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-navy-700" />
            <p className="mt-2 text-sm font-semibold text-navy-950">Waktu habis. Menyimpan hasil…</p>
          </div>
        </div>
      )}
    </div>
  );
}
