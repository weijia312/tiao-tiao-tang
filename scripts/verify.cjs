// Read-only browser checks. Export to memory in an isolated browser context.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const cli=process.argv.slice(2),option=(k,d)=>cli.includes(k)?cli[cli.indexOf(k)+1]:d
const library=path.resolve(option('--library',path.join(__dirname,'../icon-library.html')))
const key=option('--key',''),out=path.resolve(option('--out','checks'))
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch())
 try{
 const p=await browser.newPage({viewport:{width:800,height:480},reducedMotion:'reduce'}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.abort())
 await p.goto(pathToFileURL(library).href)
 await p.waitForFunction(()=>typeof ready!=='undefined'&&ready,null,{timeout:5000})
 await p.addScriptTag({path:require.resolve('lottie-web/build/player/lottie.js')})
 const keys=await p.evaluate(()=>icons.map(e=>e[0]))
 if(new Set(keys).size!==keys.length||key&&!keys.includes(key))throw Error('Missing or duplicate key')
 for(const id of key?[key]:keys){
 const report=await p.evaluate(async id=>{
 const i=icons.findIndex(e=>e[0]===id),single=icons[i][8],box=document.createElement('div')
 box.style='display:grid;grid-template-columns:repeat(5,160px);position:fixed;inset:0;z-index:100;background:#eee'
 document.querySelector('#qa')?.remove();box.id='qa';document.body.append(box)
 const cell=()=>{let d=document.createElement('div');d.style='height:160px;width:160px;display:grid;place-items:center;background:'+icons[i][5];box.append(d);return d}
 const add=(str,n=160)=>{let svg=parse(str);svg.setAttribute('width',n);svg.setAttribute('height',n);cell().append(svg);return svg}
 let total=0
 for(let t=0;t<8;t++){
 let seq=frames(i,t)
 if(seq.some(s=>/NaN|undefined|Infinity|@[0-9]/.test(s)))throw Error(id+' malformed frame')
 let shape=s=>[...parse(s).querySelectorAll('*')].map(e=>e.tagName+(e.getAttribute('d')||'').replace(/[^a-df-z]/gi,'')).join('/')
 let first=shape(seq[0])
 if(!seq.every(s=>shape(s)===first))throw Error(id+' unstable paths')
 for(let f of single?[0,2]:[0,1,2,3,4]){
 const a=await output(i,t,f,28);total++
 if(f<2){
 if(new DOMParser().parseFromString(a,'image/svg+xml').querySelector('parsererror'))throw Error(id+' SVG')
 if(f===0&&t===0)for(let n of [24,28,160])add(a,n)
 if(f===1&&t===0){for(let n of [12,28]){let svg=add(a);svg.pauseAnimations();svg.setCurrentTime(n/50)}}
 }else if(f===4){
 let data=JSON.parse(a)
 if(a.includes('null')||!data.fr||data.op<=data.ip)throw Error(id+' Lottie data')
 if(t===0){
 for(let n of [0,9,18,28,42])add(seq[n])
 for(let n of [0,9,18,28,42]){
 let d=cell(),an=window.lottie.loadAnimation({container:d,renderer:'svg',loop:false,autoplay:false,animationData:structuredClone(data)})
 an.goToAndStop(n,true)
 if(!d.querySelector('path')||d.innerHTML.includes('NaN'))throw Error(id+' Lottie rendering')
 }
 }
 }else{
 const image=await createImageBitmap(a)
 if(image.width!==28||image.height!==28)throw Error(id+' raster size')
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);image.close()
 if(!ctx.getImageData(0,0,28,28).data.some((v,j)=>j%4===3&&v))throw Error(id+' blank raster')
 }
 }
 }
 return total
 },id)
 await p.screenshot({path:path.join(out,id+'.png')})
 console.log(id,report,'checks')
 }
 if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
