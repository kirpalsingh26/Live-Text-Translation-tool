import { useEffect, useMemo, useRef, useState } from "react";

interface RecorderState {
  isRecording: boolean;
  timeLabel: string;
  bars: number[];
  audioBlob: Blob | null;
  start: () => Promise<void>;
  stop: () => void;
}

export function useAudioRecorder(): RecorderState {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [bars, setBars] = useState<number[]>(Array.from({ length: 20 }, () => 2));
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<number | null>(null);
  const silenceStartRef = useRef<number | null>(null);

  const cleanupTimer = (): void => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const stop = (): void => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
    cleanupTimer();
  };

  const start = async (): Promise<void> => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
    mediaRecorderRef.current = recorder;
    chunksRef.current = [];
    setAudioBlob(null);
    setSeconds(0);

    const audioCtx = new AudioContext();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const paint = (): void => {
      if (!isRecording && recorder.state !== "recording") return;
      analyser.getByteFrequencyData(dataArray);
      const chunkSize = Math.floor(dataArray.length / 20);
      const nextBars = Array.from({ length: 20 }, (_, index) => {
        const startIndex = index * chunkSize;
        const endIndex = startIndex + chunkSize;
        const avg = dataArray.slice(startIndex, endIndex).reduce((sum, v) => sum + v, 0) / chunkSize;
        return Math.max(2, Math.round(avg / 8));
      });
      const rms = Math.sqrt(dataArray.reduce((sum, value) => sum + value * value, 0) / dataArray.length);
      const now = Date.now();
      if (rms < 7) {
        if (silenceStartRef.current === null) {
          silenceStartRef.current = now;
        }
        if (now - silenceStartRef.current > 30000) {
          stop();
        }
      } else {
        silenceStartRef.current = null;
      }
      setBars(nextBars);
      requestAnimationFrame(paint);
    };

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      setAudioBlob(blob);
      stream.getTracks().forEach((track) => track.stop());
      void audioCtx.close();
    };

    recorder.start(250);
    setIsRecording(true);
    paint();
    intervalRef.current = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
  };

  useEffect(() => () => cleanupTimer(), []);

  const timeLabel = useMemo(() => {
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }, [seconds]);

  return { isRecording, timeLabel, bars, audioBlob, start, stop };
}
