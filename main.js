const {app,BrowserWindow,shell,Tray,Menu,screen}=require('electron');
const http=require('http');
const fs=require('fs');
const path=require('path');

let main,pet,tray,quitting=false,server,petWalkTimer=null,petX=0,petDirection=1;
let localOrigin='';

// Serve the bundled dashboard on localhost instead of file:// or a remote page.
// Firebase Auth and Firestore then run in a normal HTTP origin shared by both windows.
const webRoot=path.join(__dirname,'www');
const mime={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8',
 '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml',
 '.ico':'image/x-icon','.webp':'image/webp','.woff2':'font/woff2'
};
function startLocalServer(){
 return new Promise((resolve,reject)=>{
  server=http.createServer((req,res)=>{
   let pathname;
   try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch(e){res.writeHead(400);return res.end('Bad request')}
   if(pathname==='/'||pathname.endsWith('/'))pathname+='index.html';
   const file=path.resolve(webRoot,'.'+pathname);
   if(file!==webRoot&&!file.startsWith(webRoot+path.sep)){res.writeHead(403);return res.end('Forbidden')}
   fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(err.code==='ENOENT'?404:500,{'Cache-Control':'no-store'});return res.end('Foxx resource unavailable')}
    res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(data);
   });
  });
  server.once('error',reject);
  server.listen(0,'localhost',()=>{
   const address=server.address();
   // localhost is a Firebase Auth authorized domain by default.
   localOrigin='http://localhost:'+address.port+'/';
   resolve(localOrigin);
  });
 });
}
const show=()=>{if(main){main.show();main.focus()}};
function showStartupError(description){
 if(!main||main.isDestroyed())return;
 const safe=String(description||'Unknown error').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const page='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Foxx — Startup Error</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at 12% 0%,#062532,transparent 36%),radial-gradient(ellipse at 95% 12%,#260d2b,transparent 31%),#05070d;color:#eafaff;font:16px system-ui}.card{max-width:560px;margin:24px;padding:32px;border:1px solid #1b5365;border-radius:20px;background:#0b101bee}h1{color:#00e5ff}p{color:#a6bac9;line-height:1.6}code{overflow-wrap:anywhere;color:#ff8beb}</style><main class="card"><h1>Foxx could not start</h1><p>The local application could not be loaded. Details:</p><code>'+safe+'</code><p>Restart the application. If the problem persists, share this message.</p></main></html>';
 main.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent(page));
}
function attachDiagnostics(win,label){
 win.webContents.on('did-fail-load',(event,code,description,url,isMainFrame)=>{
  if(isMainFrame&&code!==-3)showStartupError(label+': '+description+' ('+code+') '+url);
 });
 win.webContents.on('render-process-gone',(event,details)=>console.error(label+' renderer stopped:',details));
 win.webContents.on('console-message',(event,level,message,line,source)=>{if(level>=2)console.error(label+' console:',message,source+':'+line)});
 win.webContents.setWindowOpenHandler(({url})=>{
  if(localOrigin&&url.startsWith(localOrigin))return{action:'allow'};
  if(url.startsWith('https://')||url.startsWith('http://'))shell.openExternal(url);
  return{action:'deny'};
 });
}
const exe=process.env.PORTABLE_EXECUTABLE_FILE||process.execPath;

if(!app.requestSingleInstanceLock())app.quit();
else app.whenReady().then(async()=>{
 try{
  await startLocalServer();
  main=new BrowserWindow({width:1100,height:850,autoHideMenuBar:true,backgroundColor:'#05070d',show:false});
  attachDiagnostics(main,'Dashboard');
  main.once('ready-to-show',()=>main.show());
  await main.loadURL(localOrigin);

  main.on('close',e=>{if(!quitting){e.preventDefault();main.hide()}});
  const a=screen.getPrimaryDisplay().workArea;
  const portraitDisplay=a.height>a.width;
  const petWidth=portraitDisplay?190:220,petHeight=portraitDisplay?160:175;
  petX=a.x+Math.round((a.width-petWidth)/2);
  pet=new BrowserWindow({width:petWidth,height:petHeight,x:petX,y:a.y+a.height-petHeight,transparent:true,frame:false,alwaysOnTop:true,skipTaskbar:true,resizable:false,hasShadow:false,backgroundColor:'#00000000',show:false});
  attachDiagnostics(pet,'Desktop pet');
  let petMoving=false,run=null;
  const place=x=>{const b=pet.getBounds(),a=screen.getDisplayMatching(b).workArea;pet.setBounds({x:Math.round(x),y:a.y+a.height-petHeight,width:petWidth,height:petHeight},false)};
  const stopRun=()=>{if(!run)return;clearInterval(run.timer);run=null;place(petX)};
  const startRun=()=>{if(run)return;const a=screen.getDisplayMatching(pet.getBounds()).workArea,dir=petX+petWidth/2>a.x+a.width/2?-1:1,room=Math.min(320,dir>0?a.x+a.width-petWidth-8-petX:petX-a.x-8),t0=Date.now();
   run={timer:setInterval(()=>{const k=(Date.now()-t0)/8000;if(k>=1||!pet||pet.isDestroyed())return stopRun();place(petX+dir*Math.max(0,room)*Math.sin(Math.PI*k))},30)}};
  pet.on('page-title-updated',(e,title)=>{const [pose,lang]=title.split('|');petMoving=pose==='walk';
   // zabawa: okno biegnie w bok i wraca dokładnie tam, skąd ruszyło
   if(pose==='play')startRun();else stopRun();if(lang&&tray){const t=(en,pl)=>lang==='pl'?pl:en;const m=tray.menuRef;if(m){const l=[t('Open quests','Otwórz questy'),t('Desktop companion','Lisek na pulpicie'),t('Launch on startup','Uruchamiaj z systemem'),t('Quit Foxx','Zamknij Foxx')];m.items.forEach((i,n)=>i.label=l[n]);tray.setContextMenu(m)}}});
  pet.once('ready-to-show',()=>{
   pet.show();
   // Patrol the usable bottom edge and turn around at both ends.
   petWalkTimer=setInterval(()=>{
    if(!pet||pet.isDestroyed()||!pet.isVisible()||!petMoving)return;
    const area=screen.getDisplayMatching(pet.getBounds()).workArea;
    petX+=petDirection*1.35;
    const minX=area.x+8,maxX=area.x+area.width-petWidth-8;
    if(petX>=maxX){petX=maxX;petDirection=-1;pet.webContents.executeJavaScript("document.getElementById('fox').classList.add('flip')").catch(()=>{});}
    else if(petX<=minX){petX=minX;petDirection=1;pet.webContents.executeJavaScript("document.getElementById('fox').classList.remove('flip')").catch(()=>{});}
    pet.setBounds({x:Math.round(petX),y:area.y+area.height-petHeight,width:petWidth,height:petHeight},false);
   },40);
  });
  await pet.loadURL(localOrigin+'pet.html');

  tray=new Tray(path.join(__dirname,'icon.png'));
  tray.setToolTip('Foxx');
  tray.on('click',show);
  tray.setContextMenu(tray.menuRef=Menu.buildFromTemplate([
   {label:'Open quests',click:show},
   {label:'Desktop companion',type:'checkbox',checked:true,click:i=>i.checked?pet.show():pet.hide()},
   {label:'Launch on startup',type:'checkbox',checked:app.getLoginItemSettings({path:exe}).openAtLogin,click:i=>app.setLoginItemSettings({openAtLogin:i.checked,path:exe})},
   {label:'Quit Foxx',click:()=>app.quit()}
  ]));
  app.on('second-instance',show);
 }catch(error){
  console.error('Foxx startup failed:',error);
  if(!main)main=new BrowserWindow({width:900,height:650,backgroundColor:'#05070d'});
  showStartupError(error.stack||error.message);
 }
});
app.on('before-quit',()=>{quitting=true;if(petWalkTimer)clearInterval(petWalkTimer);if(server)server.close()});
