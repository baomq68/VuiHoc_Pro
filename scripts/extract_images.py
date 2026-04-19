import fitz
import os
import json

base_dir = r"c:\Projects\VuiHoc_Pro\Data\Class_6\Cuoi ky 2"
pdf_dir = os.path.join(base_dir, "HDOT")
img_dir = os.path.join(base_dir, "extracted_images")
os.makedirs(img_dir, exist_ok=True)

img_count = 0
for file in os.listdir(pdf_dir):
    if file.endswith('.pdf'):
        try:
            doc = fitz.open(os.path.join(pdf_dir, file))
            for i in range(len(doc)):
                page = doc[i]
                for img in page.get_images(full=True):
                    xref = img[0]
                    base_image = doc.extract_image(xref)
                    image_bytes = base_image["image"]
                    ext = base_image["ext"]
                    img_count += 1
                    safe_name = file.replace(' ', '_').replace('.pdf', '')
                    img_path = os.path.join(img_dir, f"{safe_name}_img_{img_count}.{ext}")
                    with open(img_path, "wb") as f:
                        f.write(image_bytes)
        except Exception as e:
            print(f"Error processing {file}: {e}")

print(f"Total extracted images: {img_count}")
