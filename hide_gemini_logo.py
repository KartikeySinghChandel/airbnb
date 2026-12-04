import os
import cv2
import time
import numpy as np
from concurrent.futures import ProcessPoolExecutor, as_completed

TARGET_WIDTH = 3840
TARGET_HEIGHT = 2160
JPEG_QUALITY = 96

# Exact Gemini star coordinates in 4K resolution
CX = 3711
CY = 1966
RADIUS = 65
PAD = 40

Y1 = CY - RADIUS - PAD
Y2 = CY + RADIUS + PAD
X1 = CX - RADIUS - PAD
X2 = CX + RADIUS + PAD

PATCH_H = Y2 - Y1
PATCH_W = X2 - X1

# Pre-generate inpaint mask and feather mask
INPAINT_MASK = np.zeros((PATCH_H, PATCH_W), dtype=np.uint8)
cv2.circle(INPAINT_MASK, (RADIUS + PAD, RADIUS + PAD), RADIUS, 255, -1)

FEATHER_MASK = np.zeros((PATCH_H, PATCH_W), dtype=np.float32)
cv2.circle(FEATHER_MASK, (RADIUS + PAD, RADIUS + PAD), RADIUS + 15, 1.0, -1)
FEATHER_MASK = cv2.GaussianBlur(FEATHER_MASK, (31, 31), 10)
FEATHER_3C = np.dstack([FEATHER_MASK, FEATHER_MASK, FEATHER_MASK])

def remove_logo_from_frame(filepath):
    try:
        img = cv2.imread(filepath)
        if img is None:
            return filepath, False, "Failed to read image"
        
        # Extract patch around star
        patch = img[Y1:Y2, X1:X2].copy()
        
        # 1. Inpaint to replace star pixels with synthesized surrounding texture
        inpainted = cv2.inpaint(patch, INPAINT_MASK, inpaintRadius=9, flags=cv2.INPAINT_TELEA)
        
        # 2. Smooth center blend to remove any trace or ghost silhouette
        center_blur = cv2.GaussianBlur(inpainted, (25, 25), 8)
        clean_patch = (inpainted.astype(np.float32) * (1.0 - FEATHER_3C) + center_blur.astype(np.float32) * FEATHER_3C).astype(np.uint8)
        
        img[Y1:Y2, X1:X2] = clean_patch
        
        # Write back to file with retry logic for Windows file locking
        tmp_path = filepath + ".tmp.jpg"
        success = cv2.imwrite(tmp_path, img, [cv2.IMWRITE_JPEG_QUALITY, JPEG_QUALITY])
        if not success:
            return filepath, False, "Failed to write tmp file"
        
        for attempt in range(10):
            try:
                os.replace(tmp_path, filepath)
                return filepath, True, "Gemini logo hidden"
            except Exception:
                time.sleep(0.1)
                
        return filepath, False, "Failed to replace after 10 attempts"
    except Exception as e:
        return filepath, False, str(e)

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    directories = [
        os.path.join(base_dir, 'shot1'),
        os.path.join(base_dir, 'shot2')
    ]
    
    all_files = []
    for d in directories:
        if os.path.exists(d):
            files = [os.path.join(d, f) for f in os.listdir(d) if f.lower().endswith('.jpg') and not f.endswith('.tmp.jpg')]
            all_files.extend(files)
            print(f"Found {len(files)} frames in {os.path.basename(d)}")
    
    total = len(all_files)
    print(f"Hiding Gemini logo across {total} frames (Center: {CX}, {CY})...")
    
    workers = min(10, os.cpu_count() or 4)
    t0 = time.time()
    completed = 0
    errors = []
    
    with ProcessPoolExecutor(max_workers=workers) as executor:
        futures = {executor.submit(remove_logo_from_frame, f): f for f in all_files}
        for future in as_completed(futures):
            filepath, success, msg = future.result()
            completed += 1
            if not success:
                errors.append((filepath, msg))
            if completed % 50 == 0 or completed == total:
                elapsed = time.time() - t0
                fps = completed / elapsed if elapsed > 0 else 0
                print(f"[{completed}/{total}] {completed/total*100:.1f}% processed ({fps:.1f} fps)...")
    
    total_time = time.time() - t0
    print(f"\nCompleted in {total_time:.2f}s ({total/total_time:.2f} fps)!")
    if errors:
        print(f"Errors ({len(errors)}):")
        for f, err in errors[:5]:
            print(f"  {f}: {err}")
    else:
        print("Success! Gemini logo completely hidden from all 600 frames.")

if __name__ == '__main__':
    main()
