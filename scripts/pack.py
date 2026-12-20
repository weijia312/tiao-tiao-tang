from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import argparse,tempfile
root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser()
p.add_argument('--library',type=Path,default=root/'icon-library.html')
p.add_argument('--output',type=Path,default=root.parent/'tiao-tiao-tang.zip')
a=p.parse_args()
s=a.library.read_text(encoding='utf8')
start='// BEGIN ICON DATA\n'
end='// END ICON DATA'
if s.count(start)!=1 or s.count(end)!=1:raise SystemExit('Missing data markers')
data=s.split(start)[1].split(end)[0]
with tempfile.TemporaryDirectory(dir=a.output.parent) as tmp:
 z=Path(tmp)/'package.zip'
 with ZipFile(z,'w',ZIP_DEFLATED) as f:
    for pattern in ['SKILL.md','package.json','scripts/*.py','scripts/*.cjs','references/*.md']:
        for file in sorted(root.glob(pattern)):f.write(file,'tiao-tiao-tang/'+str(file.relative_to(root)))
    f.writestr('tiao-tiao-tang/icon-library.html',s)
    f.writestr('tiao-tiao-tang/source/catalog.js',data)
    f.writestr('tiao-tiao-tang/source/shell.template',s.replace(start+data+end,start+'/* INSERT CATALOG */\n'+end))
 with ZipFile(z) as f:
    if f.testzip() or f.read('tiao-tiao-tang/icon-library.html')!=a.library.read_bytes():raise SystemExit('Archive mismatch')
 z.replace(a.output)
