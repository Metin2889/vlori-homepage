import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Lightbulb,
  Lock,
  Mic,
  MessageSquareText,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { getInterviewState, type InterviewView } from "../endpoints/interview/state_GET.schema";
import { postInterviewStart } from "../endpoints/interview/start_POST.schema";
import { postInterviewAnswer } from "../endpoints/interview/answer_POST.schema";
import { postInterviewFinish } from "../endpoints/interview/finish_POST.schema";
import { postInterviewTranscribe, type InputType as TranscribeInput } from "../endpoints/interview/transcribe_POST.schema";
import { useAuth } from "../helpers/useAuth";
import { Button } from "../components/Button";
import { Textarea } from "../components/Textarea";
import { Skeleton } from "../components/Skeleton";
import { Panel } from "../components/Panel";
import { BloomFlower } from "../components/BloomFlower";
import styles from "./interview.module.css";

const QK = ["interview"];
const MAX_RECORD_SECONDS = 180;

/* ------------------------------------------------------------------ */
/* Microphone recording → transcription                                */
/* ------------------------------------------------------------------ */

function pickMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((t) => MediaRecorder.isTypeSupported(t));
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(new Error("Aufnahme konnte nicht gelesen werden."));
    r.readAsDataURL(blob);
  });
}

function useRecorder(onText: (text: string) => void) {
  const [state, setState] = useState<"idle" | "recording" | "transcribing">("idle");
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<number>(0);
  const raf = useRef<number>(0);
  const stream = useRef<MediaStream | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  const supported = typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && !!pickMime();

  const cleanup = () => {
    window.clearInterval(timer.current);
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    ctx.current?.close().catch(() => undefined);
    ctx.current = null;
    setLevel(0);
  };

  useEffect(() => cleanup, []);

  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const mime = pickMime();
      const r = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.onstop = async () => {
        cleanup();
        const type = (r.mimeType || mime || "audio/webm").split(";")[0] as TranscribeInput["mimeType"];
        const blob = new Blob(chunks.current, { type });
        if (blob.size < 2000) {
          setState("idle");
          toast.error("Die Aufnahme war zu kurz.");
          return;
        }
        setState("transcribing");
        try {
          const { text } = await postInterviewTranscribe({ audioBase64: await blobToBase64(blob), mimeType: type });
          if (text) onTextRef.current(text);
          else toast.error("Es wurde keine Sprache erkannt. Bitte erneut versuchen.");
        } catch (e) {
          toast.error((e as Error).message);
        } finally {
          setState("idle");
        }
      };
      rec.current = r;
      r.start();
      setSeconds(0);
      setState("recording");
      timer.current = window.setInterval(() => {
        setSeconds((n) => {
          if (n + 1 >= MAX_RECORD_SECONDS) rec.current?.state === "recording" && rec.current.stop();
          return n + 1;
        });
      }, 1000);
      // Live input level for the visual meter.
      const AC = window.AudioContext ?? (window as any).webkitAudioContext;
      if (AC) {
        const ac: AudioContext = new AC();
        ctx.current = ac;
        const an = ac.createAnalyser();
        an.fftSize = 256;
        ac.createMediaStreamSource(s).connect(an);
        const buf = new Uint8Array(an.frequencyBinCount);
        const tick = () => {
          an.getByteTimeDomainData(buf);
          let peak = 0;
          for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
          setLevel(Math.min(1, peak / 64));
          raf.current = requestAnimationFrame(tick);
        };
        tick();
      }
    } catch {
      cleanup();
      setState("idle");
      toast.error("Kein Zugriff auf das Mikrofon. Bitte im Browser erlauben oder schriftlich antworten.");
    }
  };

  const stop = () => rec.current?.state === "recording" && rec.current.stop();

  return { state, seconds, level, supported, start, stop };
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function Intro({
  attemptsUsed,
  maxAttempts,
  modules,
  eligible,
  reason,
  onStart,
  starting,
  hasResult,
}: {
  attemptsUsed: number;
  maxAttempts: number;
  modules: string[];
  eligible: boolean;
  reason: string | null;
  onStart: () => void;
  starting: boolean;
  hasResult: boolean;
}) {
  const left = Math.max(0, maxAttempts - attemptsUsed);
  return (
    <section className={styles.intro}>
      <div className={styles.introMain}>
        <p className={styles.kicker}>
          <Sparkles size={14} /> KI-Fachinterview
        </p>
        <h2 className={styles.introTitle}>{hasResult ? "Noch einmal antreten?" : "Zeigen Sie, was Sie können – in rund 15 Minuten."}</h2>
        <p className={styles.introLead}>
          Die KI stellt Ihnen Fachfragen zu Ihren Schwerpunktmodulen und passt Nachfragen an Ihre Antworten an. Das Ergebnis
          erscheint als Abzeichen in Ihrem Profil und fließt in Ihren Match Score ein.
        </p>
        {modules.length > 0 && (
          <div className={styles.modules}>
            <span>Schwerpunkt:</span>
            {modules.filter((m) => m !== "S/4HANA").slice(0, 3).map((m) => (
              <span key={m} className={styles.modTag}>{m}</span>
            ))}
          </div>
        )}
        <ul className={styles.facts}>
          <li><Clock size={16} /> ca. 15 Minuten, ohne Zeitdruck pro Frage</li>
          <li><MessageSquareText size={16} /> 6 Fragen plus bis zu 2 Nachfragen</li>
          <li><Mic size={16} /> Antworten tippen oder einsprechen</li>
          <li><RotateCcw size={16} /> {left} von {maxAttempts} Versuchen verfügbar</li>
        </ul>
        {eligible ? (
          <Button size="lg" onClick={onStart} disabled={starting} className={styles.startBtn}>
            {starting ? "Fragen werden vorbereitet …" : hasResult ? "Interview wiederholen" : "Interview starten"}
            {!starting && <ArrowRight size={17} />}
          </Button>
        ) : (
          <div className={styles.blocked}>
            <AlertCircle size={18} />
            <span>{reason}</span>
            {modules.length === 0 && (
              <Button asChild size="sm" variant="outline">
                <Link to="/profil/bearbeiten">Profil ergänzen</Link>
              </Button>
            )}
          </div>
        )}
      </div>
      <aside className={styles.introSide}>
        <div className={styles.sideCard}>
          <h3><Lightbulb size={16} /> So gelingt das Interview</h3>
          <ul>
            <li>Antworten Sie konkret: Transaktionen, Customizing-Schritte, Projektbeispiele.</li>
            <li>Nennen Sie Ihre Rolle und das Ergebnis, nicht nur die Aufgabe.</li>
            <li>„Weiß ich nicht“ ist besser als Raten – ehrliche Antworten zählen.</li>
            <li>Ein ruhiger Ort und ein Headset helfen beim Einsprechen.</li>
          </ul>
        </div>
        <div className={styles.sideNote}>
          <Lock size={15} />
          <p>
            Sprachaufnahmen werden nur zur Umwandlung in Text verwendet und nicht gespeichert. Gespeichert werden Ihre
            Antworten als Text und die Auswertung. vlori nutzt Ihre Antworten nicht zum Training von KI-Modellen.
          </p>
        </div>
      </aside>
    </section>
  );
}

function Question({ iv }: { iv: InterviewView }) {
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const cur = iv.current!;
  const send = useMutation({
    mutationFn: () => postInterviewAnswer({ interviewId: iv.id, index: cur.index, answer: text }),
    onSuccess: (r) => {
      setText("");
      qc.setQueryData(QK, (old: any) => (old ? { ...old, interview: r.interview } : old));
    },
    onError: (e) => toast.error(e.message),
  });
  const rec = useRecorder((t) => setText((prev) => (prev.trim() ? `${prev.trim()} ${t}` : t)));
  const busy = send.isPending || rec.state !== "idle";
  const pct = iv.total ? Math.round((iv.answered / iv.total) * 100) : 0;

  return (
    <section className={styles.stage}>
      <div className={styles.progressRow}>
        <span className={styles.step}>
          Frage {iv.answered + 1} <span>von {iv.total}</span>
        </span>
        <div className={styles.track} aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </div>
        <span className={styles.modTag}>{cur.module}</span>
      </div>

      <div className={styles.qCard} key={cur.index}>
        <div className={styles.interviewer} aria-hidden="true">
          <BloomFlower size={34} bloom={0.4 + 0.6 * (pct / 100)} />
        </div>
        <div>
          {cur.kind === "nachfrage" && <span className={styles.followTag}>Nachfrage</span>}
          <h2 className={styles.question}>{cur.question}</h2>
        </div>
      </div>

      <div className={styles.answer}>
        <Textarea
          aria-label="Ihre Antwort"
          placeholder={rec.supported ? "Antwort eintippen oder auf das Mikrofon klicken und frei sprechen …" : "Ihre Antwort …"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && text.trim() && !busy) send.mutate();
          }}
          rows={7}
          maxLength={4000}
          disabled={send.isPending}
          className={styles.textarea}
        />
        <div className={styles.answerBar}>
          {rec.supported && (
            rec.state === "recording" ? (
              <button type="button" className={`${styles.mic} ${styles.micOn}`} onClick={rec.stop} aria-label="Aufnahme beenden">
                <span className={styles.micPulse} style={{ transform: `scale(${1 + rec.level * 0.6})` }} aria-hidden="true" />
                <Square size={15} />
                <span className={styles.micTime}>{fmt(rec.seconds)}</span>
              </button>
            ) : (
              <button
                type="button"
                className={styles.mic}
                onClick={rec.start}
                disabled={busy}
                aria-label="Antwort einsprechen"
              >
                <Mic size={17} />
                <span>{rec.state === "transcribing" ? "Wird in Text umgewandelt …" : "Einsprechen"}</span>
              </button>
            )
          )}
          <span className={styles.count}>{text.length} / 4.000</span>
          <Button onClick={() => send.mutate()} disabled={!text.trim() || busy}>
            {send.isPending ? "KI prüft Ihre Antwort …" : "Antwort senden"}
            {!send.isPending && <Send size={15} />}
          </Button>
        </div>
        {rec.state === "recording" && (
          <p className={styles.recHint}>Aufnahme läuft – höchstens {MAX_RECORD_SECONDS / 60} Minuten. Danach können Sie den Text noch bearbeiten.</p>
        )}
      </div>
    </section>
  );
}

function Evaluating({ iv }: { iv: InterviewView }) {
  const qc = useQueryClient();
  const finish = useMutation({
    mutationFn: () => postInterviewFinish({ interviewId: iv.id }),
    onSuccess: (r) => {
      qc.setQueryData(QK, (old: any) => (old ? { ...old, interview: r.interview } : old));
      qc.invalidateQueries({ queryKey: ["launchpad"] });
      qc.invalidateQueries({ queryKey: ["match-center"] });
    },
  });
  const { mutate } = finish;
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    mutate();
  }, [mutate]);

  return (
    <section className={styles.evaluating} aria-live="polite">
      <BloomFlower size={110} animate />
      {finish.isError ? (
        <>
          <h2>Die Auswertung ist fehlgeschlagen.</h2>
          <p>{finish.error.message}</p>
          <Button onClick={() => finish.mutate()}>Erneut auswerten</Button>
        </>
      ) : (
        <>
          <h2>Ihre Antworten werden ausgewertet …</h2>
          <p>Die KI bewertet Fachtiefe je Modul und Ihre Kommunikation. Das dauert meist unter einer Minute.</p>
        </>
      )}
    </section>
  );
}

function Result({ iv }: { iv: InterviewView }) {
  const r = iv.result!;
  const tone = (n: number) => (n >= 75 ? styles.good : n >= 60 ? styles.mid : styles.low);
  return (
    <section className={styles.result}>
      <div className={styles.resultHead}>
        <div className={`${styles.bigScore} ${tone(r.overallScore)}`}>
          <span className={styles.bigNum}>{r.overallScore}</span>
          <span className={styles.bigOf}>/ 100</span>
        </div>
        <div>
          <p className={styles.kicker}>Ergebnis vom {iv.completedAt ? new Date(iv.completedAt).toLocaleDateString("de-DE") : "–"}</p>
          <h2 className={styles.resultTitle}>
            Eingestuft als <em>{r.level}</em>
          </h2>
          {r.overallScore >= 70 ? (
            <p className={styles.badgeLine}>
              <BadgeCheck size={17} /> Ihr Profil trägt jetzt das Abzeichen „Interview-geprüft“.
            </p>
          ) : (
            <p className={styles.muted}>Ab 70 Punkten erhalten Sie das Abzeichen „Interview-geprüft“.</p>
          )}
          <p className={styles.summary}>{r.summary}</p>
        </div>
      </div>

      <div className={styles.resultGrid}>
        <Panel title="Fachliche Tiefe je Modul">
          <ul className={styles.bars}>
            {r.moduleScores.map((m) => (
              <li key={m.module}>
                <div className={styles.barHead}>
                  <span className={styles.modTag}>{m.module}</span>
                  <strong className={styles.mono}>{m.score}</strong>
                </div>
                <div className={styles.bar}>
                  <span className={tone(m.score)} style={{ width: `${m.score}%` }} />
                </div>
                {m.comment && <p className={styles.barNote}>{m.comment}</p>}
              </li>
            ))}
            <li>
              <div className={styles.barHead}>
                <span className={styles.modTag}>Kommunikation</span>
                <strong className={styles.mono}>{r.communicationScore}</strong>
              </div>
              <div className={styles.bar}>
                <span className={tone(r.communicationScore)} style={{ width: `${r.communicationScore}%` }} />
              </div>
            </li>
          </ul>
        </Panel>
        <div className={styles.lists}>
          <Panel title={<><CheckCircle2 size={16} /> Stärken</>}>
            <ul className={styles.plain}>{r.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
          </Panel>
          <Panel title={<><TrendingUp size={16} /> Entwicklungsfelder</>}>
            <ul className={styles.plain}>{r.gaps.map((s) => <li key={s}>{s}</li>)}</ul>
          </Panel>
        </div>
      </div>

      <div className={styles.resultCtas}>
        <Button asChild size="lg">
          <Link to="/match-center">Zu meinen Matches <ArrowRight size={16} /></Link>
        </Button>
        <p className={styles.muted}>
          <ShieldCheck size={14} /> Unternehmen sehen Gesamtpunktzahl, Einstufung und Zusammenfassung – nicht Ihre einzelnen Antworten.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function InterviewPage() {
  const { authState } = useAuth();
  const isConsultant = authState.type === "authenticated" && authState.user.accountType === "consultant";
  const qc = useQueryClient();
  const q = useQuery({ queryKey: QK, queryFn: () => getInterviewState(), enabled: isConsultant });
  const [retry, setRetry] = useState(false);
  const start = useMutation({
    mutationFn: () => postInterviewStart(),
    onSuccess: () => {
      setRetry(false);
      qc.invalidateQueries({ queryKey: QK });
    },
    onError: (e) => toast.error(e.message),
  });

  const iv = q.data?.interview ?? null;
  const running = iv?.status === "laufend";
  const showResult = iv?.result && !retry;

  return (
    <div className={styles.page}>
      <Helmet>
        <title>KI-Fachinterview – vlori</title>
      </Helmet>
      <div className={styles.head}>
        <Link to="/dashboard" className={styles.back}>
          <ArrowLeft size={15} /> Launchpad
        </Link>
        <h1 className={styles.h1}>KI-Fachinterview</h1>
        <p className={styles.sub}>Belegen Sie Ihre SAP-Expertise – einmal, für alle Projekte.</p>
      </div>

      <div className={styles.body}>
        {!isConsultant ? (
          <Panel>
            Das KI-Fachinterview steht Beraterkonten zur Verfügung. Unternehmen sehen das Ergebnis im{" "}
            <Link to="/kandidaten">Kandidaten-Cockpit</Link> und auf den Beraterprofilen.
          </Panel>
        ) : q.error ? (
          <Panel>
            <p>{q.error.message}</p>
            <Button variant="outline" size="sm" onClick={() => q.refetch()}>Erneut laden</Button>
          </Panel>
        ) : !q.data ? (
          <div className={styles.skel}>
            <Skeleton className={styles.skA} />
            <Skeleton className={styles.skB} />
          </div>
        ) : running && iv?.current ? (
          <Question iv={iv} />
        ) : running && iv?.readyToFinish ? (
          <Evaluating iv={iv} />
        ) : showResult ? (
          <>
            <Result iv={iv!} />
            {q.data.eligible && (
              <div className={styles.retryRow}>
                <Button variant="outline" onClick={() => setRetry(true)}>
                  <RotateCcw size={15} /> Interview wiederholen ({q.data.maxAttempts - q.data.attemptsUsed} übrig)
                </Button>
              </div>
            )}
          </>
        ) : (
          <Intro
            attemptsUsed={q.data.attemptsUsed}
            maxAttempts={q.data.maxAttempts}
            modules={q.data.profileModules}
            eligible={q.data.eligible}
            reason={q.data.reason}
            onStart={() => start.mutate()}
            starting={start.isPending}
            hasResult={!!iv?.result}
          />
        )}
      </div>
    </div>
  );
}
