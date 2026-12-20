"""Register one trusted, newly authored icon definition in the local shared library."""
from pathlib import Path
import argparse, re, tempfile, subprocess, shutil
p=argparse.ArgumentParser()
p.add_argument('source',type=Path,help='JS defining function iconName(o) and optional function iconNameColors(t,c,mix)')
p.add_argument('--library',type=Path,default=Path(__file__).resolve().parents[1]/'icon-library.html')
for arg in ('key','name','category','fn'):
    p.add_argument('--'+arg,required=True)
p.add_argument('--background')
p.add_argument('--style',choices=['linear','filled','duotone','mascot','candy','original'])
p.add_argument('--mode',choices=['linear','filled','custom'])
p.add_argument('--static',action='store_true')
p.add_argument('--check',action='store_true',help='validate without writing')
args=p.parse_args()
def require(ok,msg):
    if not ok: p.error(msg)
src=args.source.read_text(encoding='utf-8').strip()
page=args.library.read_text(encoding='utf-8')
require(re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*',args.key),'invalid key')
require(re.fullmatch('[A-Za-z][A-Za-z0-9_]*',args.fn),'invalid function name')
has_colors=bool(re.search(r'\bfunction\s+'+re.escape(args.fn)+r'Colors\s*\(',src))
kind=args.style or {'linear':'linear','filled':'filled','custom':'original'}.get(args.mode)
if not kind:
    defaults={'线性':'linear','萌宠':'mascot','双色':'duotone','面性':'filled','原稿':'original','糖果':'candy'}
    same=re.findall(r"^\['[^']+','[^']+','"+re.escape(args.category)+r"'.*?,null,'(linear|filled|duotone|mascot|candy|original)'",page,re.M)
    kind=defaults.get(args.category) or (max(dict.fromkeys(same),key=same.count) if same else ('candy' if has_colors else 'linear'))
args.background=args.background or ('#272937' if kind in ('linear','original') else '#F1EEFF')
require(re.fullmatch('#[0-9a-fA-F]{6}',args.background),'invalid background')
require(all(re.fullmatch(r'[\w ·、（）()-]{1,40}',v) for v in (args.name,args.category)),'invalid label')
require('</script' not in src.lower(),'unexpected script delimiter')
for fn in ([args.fn,args.fn+'Colors'] if has_colors else [args.fn]):
    pattern=r'\bfunction\s+'+fn+r'\s*\('
    require(re.search(pattern,src) and not re.search(pattern,page),'missing or duplicate function: '+fn)
start='// 图标注册表'
end='\n]\n// END ICON DATA'
require(page.count(start)==1 and page.count(end)==1,'registry markers changed')
registry=page.split(start)[1].split(end)[0]
require(not re.search(r"""^\[['"]"""+re.escape(args.key)+r"""['"],""",registry,re.M),'key already registered, including trash')
color=args.fn+'Colors' if has_colors else {'linear':'null','filled':'Glyph.solid','duotone':'Glyph.colors','original':'null'}.get(kind)
require(color,'provide a Colors function for candy or mascot')
static='true' if args.static else 'false'
row=f"['{args.key}','{args.name}','{args.category}',{args.fn},{color},'{args.background}',null,'{kind}',{static}]"
result=page.replace(start,src+'\n'+start).replace(end,',\n'+row+end)
result,n=re.subn(r"let selected=icons.findIndex\(i=>i\[0\]==='[a-z0-9-]+'\)",f"let selected=icons.findIndex(i=>i[0]==='{args.key}')",result)
require(n==1,'selection marker changed')
require(shutil.which('node'),'Node.js required for syntax check')
scripts=re.findall(r'<script>(.*?)</script>',result,re.S)
require(scripts,'script block not found')
for script in scripts:subprocess.run(['node','--check'],input=script,text=True,check=True)
if not args.check:
    with tempfile.TemporaryDirectory(dir=args.library.parent) as temp:
        draft=Path(temp)/'library'
        draft.write_text(result,encoding='utf-8')
        require(args.library.read_text(encoding='utf-8')==page,'library changed, merge first')
        draft.chmod(args.library.stat().st_mode & 0o777)
        draft.replace(args.library)
print(('Checked ' if args.check else 'Registered ')+args.key)
