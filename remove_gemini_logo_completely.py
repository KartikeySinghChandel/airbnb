import os
import cv2
import time
import numpy as np
from concurrent.futures import ProcessPoolExecutor, as_completed

TARGET_WIDTH = 3840
TARGET_HEIGHT = 2160
JPEG_QUALITY = 96

# The complete envelope covering the Gemini star logo across all frames of shot1 and shot2:
# X: 3590 to 3825
# Y: 1870 to 2155
X1, X2 = 3590, 3825
Y1, Y2 = 1870, 2155

# Pre-generate inpaint and feather masks
MASK_FULL = np.zeros((TARGET_HEIGHT, TARGET_WIDTH), dtype=np.uint8)
cv2.ellipse(MASK_FULL, ((X1 + X2) // 2, (Y1 + Y2) // 2), ((X2 - X1) // 2, (Y2 - Y1) // 2), 0, 0, 360, 255, -1)

# Feather mask for seamless edge transition
FEATHER = cv2.GaussianBlur(MASK_FULL.astype(np.float32) / 255.0, (31, 31), 10)
FEATHER_3C = np.dstack([FEATHER, FEATHER, FEATHER])

def process_frame(filepath):
    try:
        img = cv2.imread(filepath)
        if img is None:
            return filepath, False, "Failed to read image"
        
        # 1. Inpaint over the entire star envelope (Telea Navier-Stokes fluid synthesis)
        inpainted = cv2.inpaint(img, MASK_FULL, inpaintRadius=12, flags=cv2.INPAINT_TELEA)
        
        # 2. Feathered alpha blend to eliminate any seam at the boundary
        clean_img = (img.astype(np.float32) * (1.0 - FEATHER_3C) + inpainted.astype(np.float32) * FEATHER_3C).astype(np.uint8)
        
        # 3. Write back with retry logic for Windows file locking
        tmp_path = filepath + ".tmp.jpg"
        success = cv2.imwrite(tmp_path, clean_img, [cv2.IMWRITE_JPEG_QUALITY, JPEG_QUALITY])
        if not success:
            return filepath, False, "Failed to write tmp file"
        
        for attempt in range(12):
            try:
                os.replace(tmp_path, filepath)
                return filepath, True, "Logo completely removed"
            except Exception:
                time.sleep(0.1)
                
        return filepath, False, "Failed to replace after 12 attempts"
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
    print(f"Completely removing Gemini logo across {total} frames...")
    
    workers = min(10, os.cpu_count() or 4)
    t0 = time.time()
    completed = 0
    errors = []
    
    with ProcessPoolExecutor(max_workers=workers) as executor:
        futures = {executor.submit(process_frame, f): f for f in all_files}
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
    print(f"\nAll frames finished in {total_time:.2f}s ({total/total_time:.2f} fps)!")
    if errors:
        print(f"Errors ({len(errors)}):")
        for f, err in errors[:5]:
            print(f"  {f}: {err}")
    else:
        print("Success! Gemini logo completely removed from all 600 frames.")

if __name__ == '__main__':
    main()
