import os
import cv2
import time
import numpy as np
from concurrent.futures import ProcessPoolExecutor, as_completed

TARGET_WIDTH = 3840
TARGET_HEIGHT = 2160
JPEG_QUALITY = 96

# Pre-generate the 3-channel feathered blend mask for the bottom-right watermark area
# Coordinates in 4K: y from 1920 to 2145, x from 3450 to 3820
Y1, Y2 = 1920, 2145
X1, X2 = 3450, 3820
ROI_W = X2 - X1
ROI_H = Y2 - Y1

def create_feathered_mask():
    mask = np.zeros((ROI_H, ROI_W), dtype=np.float32)
    # Ellipse covering the Gemini logo zone
    cv2.ellipse(mask, (ROI_W // 2, ROI_H // 2), (ROI_W // 2 - 20, ROI_H // 2 - 15), 0, 0, 360, 1.0, -1)
    mask = cv2.GaussianBlur(mask, (51, 51), 22)
    return np.dstack([mask, mask, mask])

FEATHERED_MASK = create_feathered_mask()

def process_frame(filepath):
    try:
        img = cv2.imread(filepath)
        if img is None:
            return filepath, False, "Failed to read image"
        
        h, w = img.shape[:2]
        if w != TARGET_WIDTH or h != TARGET_HEIGHT:
            img = cv2.resize(img, (TARGET_WIDTH, TARGET_HEIGHT), interpolation=cv2.INTER_LANCZOS4)
        
        # 1. Highest possible clarity / edge reconstruction
        blurred = cv2.GaussianBlur(img, (0, 0), sigmaX=1.6)
        sharpened = cv2.addWeighted(img, 1.35, blurred, -0.35, 0)
        
        # 2. Feathered blur over the Gemini watermark area in bottom-right
        roi = sharpened[Y1:Y2, X1:X2].copy()
        blurred_roi = cv2.GaussianBlur(roi, (55, 55), 25)
        sharpened[Y1:Y2, X1:X2] = (roi.astype(np.float32) * (1.0 - FEATHERED_MASK) + blurred_roi.astype(np.float32) * FEATHERED_MASK).astype(np.uint8)
        
        # 3. High quality JPEG write
        tmp_path = filepath + ".tmp.jpg"
        success = cv2.imwrite(tmp_path, sharpened, [cv2.IMWRITE_JPEG_QUALITY, JPEG_QUALITY])
        if not success:
            return filepath, False, "Failed to write tmp file"
        
        os.replace(tmp_path, filepath)
        return filepath, True, "Enhanced and logo blurred"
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
    print(f"Total frames to process: {total}")
    
    workers = min(10, os.cpu_count() or 4)
    print(f"Starting parallel processing with {workers} worker processes (Quality {JPEG_QUALITY})...")
    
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
                print(f"[{completed}/{total}] {completed/total*100:.1f}% completed ({fps:.1f} fps)...")
    
    total_time = time.time() - t0
    print(f"\nAll frames finished in {total_time:.2f}s ({total/total_time:.2f} fps)!")
    if errors:
        print(f"Errors ({len(errors)}):")
        for f, err in errors[:5]:
            print(f"  {f}: {err}")
    else:
        print("Success! All 600 frames processed to highest quality and Gemini logo blurred.")

if __name__ == '__main__':
    main()
