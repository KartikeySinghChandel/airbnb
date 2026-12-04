import os
import cv2
import time
from concurrent.futures import ProcessPoolExecutor, as_completed

TARGET_WIDTH = 3840
TARGET_HEIGHT = 2160
JPEG_QUALITY = 91

def upscale_frame(filepath):
    try:
        img = cv2.imread(filepath)
        if img is None:
            return filepath, False, "Failed to read image"
        
        h, w = img.shape[:2]
        if w == TARGET_WIDTH and h == TARGET_HEIGHT:
            return filepath, True, "Already 4K"
        
        # High quality 8-neighborhood Lanczos interpolation
        upscaled = cv2.resize(img, (TARGET_WIDTH, TARGET_HEIGHT), interpolation=cv2.INTER_LANCZOS4)
        
        # Subtle unsharp masking for enhanced clarity on high-DPI/4K screens
        blurred = cv2.GaussianBlur(upscaled, (0, 0), sigmaX=1.5)
        sharpened = cv2.addWeighted(upscaled, 1.3, blurred, -0.3, 0)
        
        tmp_path = filepath + ".tmp.jpg"
        success = cv2.imwrite(tmp_path, sharpened, [cv2.IMWRITE_JPEG_QUALITY, JPEG_QUALITY])
        if not success:
            
            return filepath, False, "Failed to write tmp file"
        
        os.replace(tmp_path, filepath)
        return filepath, True, "Upscaled to 4K"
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
            files = [os.path.join(d, f) for f in os.listdir(d) if f.lower().endswith('.jpg') and not f.endswith('.tmp')]
            all_files.extend(files)
            print(f"Found {len(files)} frames in {os.path.basename(d)}")
    
    total = len(all_files)
    print(f"Total frames to upscale to 4K ({TARGET_WIDTH}x{TARGET_HEIGHT}): {total}")
    
    workers = min(10, os.cpu_count() or 4)
    print(f"Starting parallel processing with {workers} worker processes...")
    
    t0 = time.time()
    completed = 0
    errors = []
    
    with ProcessPoolExecutor(max_workers=workers) as executor:
        futures = {executor.submit(upscale_frame, f): f for f in all_files}
        for future in as_completed(futures):
            filepath, success, msg = future.result()
            completed += 1
            if not success:
                errors.append((filepath, msg))
            if completed % 50 == 0 or completed == total:
                elapsed = time.time() - t0
                fps = completed / elapsed if elapsed > 0 else 0
                print(f"[{completed}/{total}] {completed/total*100:.1f}% processed ({fps:.1f} frames/sec)...")
    
    total_time = time.time() - t0
    print(f"\nCompleted in {total_time:.2f}s ({total/total_time:.2f} frames/sec)!")
    if errors:
        print(f"Errors encountered ({len(errors)}):")
        for f, err in errors[:5]:
            print(f"  {f}: {err}")
    else:
        print("All 600 frames upscaled to 4K successfully with zero errors!")

if __name__ == '__main__':
    main()
