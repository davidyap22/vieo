#!/usr/bin/env python3
"""
Generate multiple angle views from a single image using
Qwen-Image-Edit-2511 + Multiple-Angles-LoRA.

Usage:
    python generate_angles.py --image input.png --output output_dir/
    python generate_angles.py --image input.png --output output_dir/ --angles "front,right,back,left"
"""

import argparse
import os
import sys
import torch
from PIL import Image

# Available angle presets
ANGLE_PRESETS = {
    "front": "<sks> front view eye-level shot medium shot",
    "front-right": "<sks> front-right quarter view eye-level shot medium shot",
    "right": "<sks> right side view eye-level shot medium shot",
    "back-right": "<sks> back-right quarter view eye-level shot medium shot",
    "back": "<sks> back view eye-level shot medium shot",
    "back-left": "<sks> back-left quarter view eye-level shot medium shot",
    "left": "<sks> left side view eye-level shot medium shot",
    "front-left": "<sks> front-left quarter view eye-level shot medium shot",
    # Elevated angles
    "front-high": "<sks> front view elevated shot medium shot",
    "right-high": "<sks> right side view elevated shot medium shot",
    "back-high": "<sks> back view elevated shot medium shot",
    "left-high": "<sks> left side view elevated shot medium shot",
}

DEFAULT_ANGLES = ["front", "front-right", "right", "back-right", "back", "back-left", "left", "front-left"]


def load_pipeline(device="cuda:0"):
    """Load the pipeline with memory optimizations for RTX 3060 (12GB)."""
    from diffusers import FluxPipeline

    print("Loading Qwen-Image-Edit-2511 base model...")
    print("This may take a few minutes on first run (downloading ~20GB)...")

    pipe = FluxPipeline.from_pretrained(
        "Qwen/Qwen-Image-Edit-2511",
        torch_dtype=torch.bfloat16,
    )

    print("Loading Multiple-Angles LoRA...")
    pipe.load_lora_weights("fal/Qwen-Image-Edit-2511-Multiple-Angles-LoRA")

    # Memory optimizations for 12GB VRAM
    pipe.enable_model_cpu_offload()

    print(f"Pipeline loaded on {device}")
    return pipe


def generate_angle(pipe, image: Image.Image, prompt: str, seed: int = 42):
    """Generate a single angle view."""
    generator = torch.Generator("cpu").manual_seed(seed)

    result = pipe(
        image=image,
        prompt=prompt,
        num_inference_steps=28,
        guidance_scale=3.5,
        generator=generator,
    )

    return result.images[0]


def main():
    parser = argparse.ArgumentParser(description="Generate multi-angle views from an image")
    parser.add_argument("--image", required=True, help="Path to input image")
    parser.add_argument("--output", default="./output_angles", help="Output directory")
    parser.add_argument("--angles", default=None, help="Comma-separated angle names (default: all 8 directions)")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    parser.add_argument("--device", default="cuda:0", help="CUDA device")
    args = parser.parse_args()

    if not os.path.isfile(args.image):
        print(f"Error: Image not found: {args.image}")
        sys.exit(1)

    os.makedirs(args.output, exist_ok=True)

    # Parse angles
    if args.angles:
        angle_names = [a.strip() for a in args.angles.split(",")]
    else:
        angle_names = DEFAULT_ANGLES

    # Validate angles
    for name in angle_names:
        if name not in ANGLE_PRESETS:
            print(f"Error: Unknown angle '{name}'. Available: {', '.join(ANGLE_PRESETS.keys())}")
            sys.exit(1)

    print(f"Input: {args.image}")
    print(f"Output: {args.output}")
    print(f"Angles: {', '.join(angle_names)} ({len(angle_names)} views)")
    print()

    # Load model
    pipe = load_pipeline(args.device)

    # Load input image
    image = Image.open(args.image).convert("RGB")
    print(f"Input image size: {image.size}")

    # Generate each angle
    for i, name in enumerate(angle_names):
        prompt = ANGLE_PRESETS[name]
        print(f"\n[{i+1}/{len(angle_names)}] Generating: {name}")
        print(f"  Prompt: {prompt}")

        result = generate_angle(pipe, image, prompt, seed=args.seed + i)

        output_path = os.path.join(args.output, f"{name}.png")
        result.save(output_path)
        print(f"  Saved: {output_path}")

        # Free VRAM between generations
        torch.cuda.empty_cache()

    print(f"\nDone! {len(angle_names)} angle views saved to {args.output}/")


if __name__ == "__main__":
    main()
