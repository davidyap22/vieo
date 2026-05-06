#!/usr/bin/env python3
"""
Transcribe a video/audio file using faster-whisper.
Outputs word-level JSON to stdout, progress to stderr.
"""

import argparse
import json
import sys
import os


def main():
    # Force UTF-8 stdout on Windows to avoid charmap encoding errors with CJK text
    if sys.platform == "win32" and hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="Transcribe with faster-whisper")
    parser.add_argument("--input", required=True, help="Path to video/audio file")
    parser.add_argument(
        "--model",
        default="base",
        choices=["tiny", "base", "small", "medium", "large-v3"],
        help="Whisper model size",
    )
    args = parser.parse_args()

    if not os.path.isfile(args.input):
        json.dump({"error": f"File not found: {args.input}"}, sys.stdout)
        sys.exit(1)

    # Ensure CUDA 12 DLLs (cublas, cuda_runtime, cudnn) are discoverable on Windows.
    # Both PATH and os.add_dll_directory are needed: ctranslate2 uses LoadLibrary
    # which searches PATH, while some Python extensions use add_dll_directory.
    # cuDNN is required by faster-whisper for GPU inference (cudnn_ops_infer64_8.dll).
    if sys.platform == "win32":
        import importlib.util

        for pkg in ["nvidia.cublas", "nvidia.cuda_runtime", "nvidia.cudnn"]:
            spec = importlib.util.find_spec(pkg)
            if spec and spec.submodule_search_locations:
                for loc in spec.submodule_search_locations:
                    dll_dir = os.path.join(loc, "bin")
                    if os.path.isdir(dll_dir):
                        os.add_dll_directory(dll_dir)
                        os.environ["PATH"] = dll_dir + os.pathsep + os.environ.get("PATH", "")

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        json.dump(
            {
                "error": "faster-whisper is not installed. "
                "Install it with: pip install faster-whisper"
            },
            sys.stdout,
        )
        sys.exit(1)

    try:
        # Auto-detect device: CUDA if available, else CPU
        try:
            import torch

            device = "cuda" if torch.cuda.is_available() else "cpu"
            compute_type = "float16" if device == "cuda" else "int8"
        except ImportError:
            device = "cpu"
            compute_type = "int8"

        print(f"PROGRESS:0.05", file=sys.stderr, flush=True)
        print(f"STATUS:Loading model ({args.model}) on {device}...", file=sys.stderr, flush=True)

        try:
            model = WhisperModel(args.model, device=device, compute_type=compute_type)
        except Exception as e:
            if device == "cuda":
                print(f"STATUS:CUDA failed ({e}), falling back to CPU...", file=sys.stderr, flush=True)
                device = "cpu"
                compute_type = "int8"
                model = WhisperModel(args.model, device=device, compute_type=compute_type)
            else:
                raise

        print(f"PROGRESS:0.10", file=sys.stderr, flush=True)
        print(f"STATUS:Transcribing...", file=sys.stderr, flush=True)

        segments_iter, info = model.transcribe(
            args.input, beam_size=5, word_timestamps=True,
            vad_filter=True, vad_parameters=dict(min_silence_duration_ms=500),
            initial_prompt="以下是普通话的句子，请使用简体中文输出。",
        )

        language = info.language
        duration = info.duration or 1.0
        segments = []
        processed_duration = 0.0

        for segment in segments_iter:
            words = []
            if segment.words:
                for w in segment.words:
                    words.append(
                        {
                            "word": w.word.strip().strip(".,!?;:\"'…—–-()[]{}"),
                            "start": round(w.start, 3),
                            "end": round(w.end, 3),
                            "probability": round(w.probability, 4),
                        }
                    )
            segments.append({"words": words})
            processed_duration = segment.end
            progress = min(0.10 + (processed_duration / duration) * 0.85, 0.95)
            print(f"PROGRESS:{progress:.2f}", file=sys.stderr, flush=True)

        print(f"PROGRESS:1.00", file=sys.stderr, flush=True)

        result = {"language": language, "segments": segments}
        json.dump(result, sys.stdout, ensure_ascii=False)
        sys.stdout.flush()

    except Exception as e:
        json.dump({"error": str(e)}, sys.stdout)
        sys.stdout.flush()
        sys.exit(1)


if __name__ == "__main__":
    main()
