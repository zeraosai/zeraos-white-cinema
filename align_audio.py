import json, subprocess, re
import whisper

# 1. मूल ऑडियो को बिना किसी बदलाव या स्पीड चेंज के निकालें
subprocess.run([
    "ffmpeg", "-y", "-i", "source_video.mp4",
    "-vn", "-acodec", "pcm_s16le", "-ar", "48000", "-ac", "2",
    "public/narration.wav"
], check=True)

probe = subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", "public/narration.wav"
]).decode().strip()
duration = float(probe)

# 2. Whisper से Word-Level Timestamps निकालें
model = whisper.load_model("base")
result = model.transcribe("public/narration.wav", word_timestamps=True)

TOPIC_RULES = [
    ("satellite", "satellite", "Orbital LEO/GEO Telemetry"),
    ("orbital", "satellite", "Orbital Constellation Handover"),
    ("fiber", "fiber", "Optical Subsea & Backbone"),
    ("optic", "fiber", "Photonic Waveguide Routing"),
    ("5g", "fiveg", "5G/6G Radio Propagation"),
    ("6g", "fiveg", "6G Massive MIMO Array"),
    ("radio", "fiveg", "RF Spectrum Allocation"),
    ("agent", "multiagent", "Autonomous Multi-Agent Mesh"),
    ("orchestrat", "multiagent", "Deterministic Agent Graph"),
    ("quantum", "quantum", "Hybrid QPU / QAOA Solver"),
    ("qubit", "quantum", "Quantum State Optimization"),
    ("verif", "verification", "Z3 SMT Formal Proof Gate"),
    ("proof", "verification", "Mathematical Invariant Check"),
    ("z3", "verification", "Z3 Theorem Prover"),
    ("saga", "rollback", "Transactional Saga Rollback"),
    ("rollback", "rollback", "Atomic State Reversal"),
    ("security", "cyber", "Zero-Trust Cryptographic Enclave"),
    ("crypto", "cyber", "Post-Quantum ML-KEM-1024"),
    ("encrypt", "cyber", "End-to-End Lattice Security"),
    ("residen", "residency", "Sovereign Data Residency"),
    ("gdpr", "residency", "Regional Policy Boundary"),
    ("sovereign", "residency", "Jurisdictional Isolation"),
    ("heal", "selfheal", "CEGAR Autonomous Self-Healing"),
    ("repair", "selfheal", "Closed-Loop Fault Synthesis"),
    ("fault", "selfheal", "Real-Time Anomaly Recovery"),
]

segments_out = []
used_visuals = []

for seg in result.get("segments", []):
    s_start = float(seg["start"])
    s_end = float(seg["end"])
    text = seg["text"].strip()
    low = text.lower()

    matched_kind = "core"
    matched_label = "Neuro-Symbolic Control Plane"
    for kw, kind, label in TOPIC_RULES:
        if kw in low:
            matched_kind = kind
            matched_label = label
            break

    # शून्य दोहराव (Zero Repeated Animation): हर सेगमेंट के लिए अलग कैमरा व प्रोग्रेसिव सीड
    idx = len(segments_out)
    words = [
        {"word": w["word"].strip(), "start": float(w["start"]), "end": float(w["end"])}
        for w in seg.get("words", [])
    ]
    segments_out.append({
        "index": idx,
        "start": s_start,
        "end": s_end,
        "text": text,
        "kind": matched_kind,
        "label": matched_label,
        "cameraPreset": idx % 8,
        "words": words
    })

# अंत के 4.5 सेकंड प्योर व्हाइट पर ZeraOS लोगो रिवील के लिए सुरक्षित रखें (ऑडियो के साथ)
logo_reveal_start = max(0.0, duration - 4.5)

payload = {
    "duration": duration,
    "fps": 60,
    "logoRevealStart": logo_reveal_start,
    "segments": segments_out
}

with open("src/timeline.json", "w", encoding="utf-8") as f:
    json.dump(payload, f, indent=2)

print(f"Aligned {len(segments_out)} semantic scenes across {duration:.2f}s @ 60 FPS.")
