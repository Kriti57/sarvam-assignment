import {
  useEffect,
  useRef,
  useState,
} from "react";

type Props = {
  onAudioReady: (
    blob: Blob
  ) => void;
};

const AudioRecorder = ({
  onAudioReady,
}: Props) => {

  const [recording, setRecording] =
    useState(false);

  const [duration, setDuration] =
    useState(0);

  const mediaRecorderRef =
    useRef<MediaRecorder | null>(null);

  const chunksRef =
    useRef<Blob[]>([]);

  const streamRef =
    useRef<MediaStream | null>(null);

  const timerRef =
    useRef<number | null>(null);

  useEffect(() => {

    return () => {

      mediaRecorderRef.current?.stop();

      streamRef.current
        ?.getTracks()
        .forEach((track) =>
          track.stop()
        );

      if (timerRef.current) {
        clearInterval(
          timerRef.current
        );
      }
    };

  }, []);

  const startRecording =
    async () => {

      try {

        const stream =
          await navigator.mediaDevices.getUserMedia({
            audio: true,
          });

        streamRef.current =
          stream;

        const recorder =
          new MediaRecorder(stream);

        mediaRecorderRef.current =
          recorder;

        chunksRef.current = [];

        recorder.ondataavailable =
          (event) => {

            if (
              event.data.size > 0
            ) {

              chunksRef.current.push(
                event.data
              );
            }
          };

        recorder.onstop = () => {

          const blob =
            new Blob(
              chunksRef.current,
              {
                type:
                  "audio/webm",
              }
            );

          onAudioReady(blob);

          stream
            .getTracks()
            .forEach((track) =>
              track.stop()
            );

          if (timerRef.current) {
            clearInterval(
              timerRef.current
            );
          }
        };

        recorder.start(250);

        setRecording(true);

        setDuration(0);

        timerRef.current =
          window.setInterval(() => {

            setDuration(
              (prev) =>
                prev + 1
            );

          }, 1000);

      } catch {

        alert(
          "Microphone permission denied."
        );
      }
    };

  const stopRecording = () => {

    mediaRecorderRef.current?.stop();

    setRecording(false);
  };

  const formatDuration = (
    seconds: number
  ) => {

    const mins =
      Math.floor(seconds / 60);

    const secs =
      seconds % 60;

    return `${mins}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4">

      <div className="flex gap-4 items-center flex-wrap">

        {!recording ? (

          <button
            onClick={
              startRecording
            }
            className="bg-black text-white px-5 py-3 rounded-2xl"
          >
            Start Recording
          </button>

        ) : (

          <button
            onClick={
              stopRecording
            }
            className="bg-red-600 text-white px-5 py-3 rounded-2xl"
          >
            Stop Recording
          </button>

        )}

        <div className="text-gray-700 font-medium">

          {recording
            ? `Recording • ${formatDuration(duration)}`
            : "Recorder idle"}

        </div>

      </div>

    </div>
  );
};

export default AudioRecorder;