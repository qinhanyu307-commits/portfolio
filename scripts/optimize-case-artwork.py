"""Generate high-quality responsive copies; keep supplied JPEG originals unchanged.
Run manually with Pillow after replacing case artwork, then commit delivery files.
"""
from concurrent.futures import ProcessPoolExecutor, as_completed
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import json,re
from PIL import Image
ROOT=Path(__file__).resolve().parent.parent
CASES=('go','yadea','tomato')
WIDTHS=(640,1280,1920)
def encode(job):
 case,part=job;base=ROOT/'site/assets/case-studies'/case;src=base/part['file'];im=Image.open(src).convert('RGB');variants=[]
 outdir=base/'delivery';outdir.mkdir(exist_ok=True)
 for width in WIDTHS:
  height=round(im.height*width/im.width);render=im if width==im.width else im.resize((width,height),Image.Resampling.LANCZOS)
  data=BytesIO();render.save(data,'WEBP',method=5,**({'lossless':True} if part.get('deliveryLossless') else {'quality':94}));binary=data.getvalue();digest=sha256(binary).hexdigest()
  filename=f'delivery/{src.stem}-{width}-{digest[:10]}.webp';(base/filename).write_bytes(binary)
  variants.append({'file':filename,'width':width,'height':height,'bytes':len(binary),'sha256':digest})
 return case,{'original':part['file'],'width':im.width,'height':im.height,'variants':variants,'originalBytes':src.stat().st_size,**({'lossless':True} if part.get('deliveryLossless') else {})}
def main():
 jobs=[];results={case:[] for case in CASES}
 for case in CASES:
  manifest=json.loads((ROOT/'site/assets/case-studies'/case/'manifest.json').read_text())
  jobs.extend((case,part) for part in manifest['parts'])
 with ProcessPoolExecutor(max_workers=2) as pool:
  for task in as_completed([pool.submit(encode,job) for job in jobs]):
   case,entry=task.result();results[case].append(entry)
   print(case,entry['original'],'=>',entry['variants'][-1]['bytes'],flush=True)
 for case in CASES:
  entries={p['original']:p for p in results[case]};html=ROOT/'site/watch'/case/'index.html';text=html.read_text()
  # Applies only to the supplied case artwork, leaving existing slider thumbnails alone.
  def replace(match):
   tag=match[0];src=re.search(r'src="([^"]+)"',tag)[1];original=re.search(r'data-original-src="([^"]+)"',tag);key=(original[1] if original else src).split(f'/case-studies/{case}/',1)[-1]
   if key not in entries:return tag
   tag=re.sub(r' (?:srcset|sizes|data-original-src|style)="[^"]*"','',tag)
   e=entries[key];prefix=f'/assets/case-studies/{case}/';large=e['variants'][-1];srcset=', '.join(prefix+v['file']+' '+str(v['width'])+'w' for v in e['variants'])
   tag=tag.replace('src="'+src+'"','src="'+prefix+large['file']+'"')
   return tag[:-1]+f' srcset="{srcset}" sizes="(min-width: 1920px) 1920px, 100vw" data-original-src="{prefix+key}" style="aspect-ratio:{e["width"]} / {e["height"]}">'
  text=re.sub(r'<img\b[^>]*>',replace,text)
  # First-image preload uses the same candidate list, avoiding duplicate mobile downloads.
  first=entries[next(part['file'] for c,part in jobs if c==case)]
  prefix=f'/assets/case-studies/{case}/';variants=first['variants']
  candidates=', '.join(prefix+v['file']+' '+str(v['width'])+'w' for v in variants)
  text=re.sub(r'<link[^>]*rel="preload"[^>]*as="image"[^>]*>','',text)
  preload=f'<link rel="preload" as="image" href="{prefix+variants[-1]["file"]}" imagesrcset="{candidates}" imagesizes="(min-width: 1920px) 1920px, 100vw" fetchpriority="high">'
  text=text.replace('</head>',preload+'</head>');html.write_text(text)
  data={'format':'WebP','quality':94,'originalsPreserved':True,'widths':list(WIDTHS),'images':[entries[part['file']] for c,part in jobs if c==case]}
  (ROOT/'site/assets/case-studies'/case/'delivery.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
  old=sum(e['originalBytes'] for e in entries.values());full=sum(e['variants'][-1]['bytes'] for e in entries.values());mobile=sum(e['variants'][0]['bytes'] for e in entries.values())
  print(case,{'originalBytes':old,'desktopBytes':full,'mobileBytes':mobile,'desktopReduction':round(1-full/old,3)},flush=True)
if __name__=='__main__':main()
