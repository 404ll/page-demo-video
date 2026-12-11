#!/usr/bin/env python3
"""完整解码视频，并筛出需人工查看的孤立亮度跳变。"""
import argparse
import json
import math
from pathlib import Path
import statistics
import subprocess
import tempfile


def verify(video, demo, report):
    probe = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames:format=duration,size",
        "-of", "json", str(video),
    ]))
    streams = [s for s in probe["streams"] if s["codec_type"] == "video"]
    if len(streams) != 1:
        raise ValueError("Expected exactly one video stream")
    stream = streams[0]
    with tempfile.TemporaryFile() as errors:
        process = subprocess.Popen([
            "ffmpeg", "-v", "error", "-i", str(video), "-map", "0:v:0",
            "-vf", "scale=160:100,format=gray", "-pix_fmt", "gray", "-f", "rawvideo", "-",
        ], stdout=subprocess.PIPE, stderr=errors)
        frames = 0
        previous = None
        changes = []
        while True:
            frame = process.stdout.read(16000)
            if not frame:
                break
            if len(frame) != 16000:
                process.wait()
                raise ValueError("Truncated decoded frame")
            if previous is not None:
                delta = sum(abs(a - b) for a, b in zip(frame, previous)) / 16000
                changes.append({"frame": frames, "meanLumaChange": round(delta, 6)})
            previous = frame
            frames += 1
        if process.wait() != 0:
            errors.seek(0)
            raise ValueError(errors.read().decode(errors="replace"))
    expected = math.ceil(demo["duration"] * demo["fps"])
    if frames != expected:
        raise ValueError(f"Frame count {frames} does not match expected {expected}")
    if (stream["width"], stream["height"]) != (demo["width"], demo["height"]):
        raise ValueError("Video dimensions do not match demo.json")
    numerator, denominator = map(int, stream["r_frame_rate"].split("/"))
    if abs(numerator / denominator - demo["fps"]) > 0.001:
        raise ValueError("Video frame rate does not match demo.json")
    candidates = []
    for i, change in enumerate(changes):
        neighborhood = changes[max(0, i - 3):i] + changes[i + 1:i + 4]
        baseline = statistics.median(v["meanLumaChange"] for v in neighborhood) if neighborhood else 0
        if change["meanLumaChange"] > 12 and change["meanLumaChange"] > max(1, baseline) * 5:
            candidates.append({**change, "at": round(change["frame"] / demo["fps"], 6)})
    result = {
        "status": "needs_visual_review" if candidates else "automated_checks_passed",
        "framesDecoded": frames, "expectedFrames": expected,
        "dimensions": [stream["width"], stream["height"]], "fps": demo["fps"],
        "reviewCandidates": candidates,
        "largestChanges": sorted(changes, key=lambda c: c["meanLumaChange"], reverse=True)[:5],
        "note": "Isolated changes are review candidates, not proof of corrupt frames. Visual keyframe review is still required.",
    }
    report.parent.mkdir(parents=True, exist_ok=True)
    report.write_text(json.dumps(result, indent=2) + "\n")
    return result


def main():
    root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description="Decode every frame and check a rendered page demo.")
    parser.add_argument("--video", type=Path, default=root / "out/demo.mp4")
    parser.add_argument("--demo", type=Path, default=root / "demo.json")
    parser.add_argument("--report", type=Path, default=root / "out/video-validation.json")
    args = parser.parse_args()
    try:
        print(json.dumps(verify(args.video, json.loads(args.demo.read_text()), args.report), indent=2))
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"Verification failed: {error}\n")


if __name__ == "__main__":
    main()
