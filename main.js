const {app,BrowserWindow,shell,Tray,Menu,screen}=require('electron');
const path=require('path');
let main,pet,tray,quitting=false;

// Run the dashboard and desktop pet from the same HTTPS origin as the website.
// This avoids file:// origin restrictions that can break Firebase Auth/Firestore in Electron,
// and lets the dashboard and pet share the same browser storage.
const APP_URL='https://bartidsigma.github.io/FoxQuest/';
const PET_URL=APP_URL+'pet.html';

// Portable .exe rozpakowuje się do folderu tymczasowego, więc autostart musi wskazywać oryginalny plik.
const exe=process.env.PORTABLE_EXECUTABLE_FILE||process.execPath;

const show=()=>{if(main){main.show();main.focus()}};
const showStartupError=(description)=>{
 if(!main||main.isDestroyed())return;
 const safe=String(description||'Nieznany błąd połączenia').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const page='<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FoxQuest — brak połączenia</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at 12% 0%,#062532,transparent 36%),radial-gradient(ellipse at 95% 12%,#260d2b,transparent 31%),#05070d;color:#eafaff;font:16px system-ui}.card{max-width:520px;margin:24px;padding:32px;border:1px solid #1b5365;border-radius:20px;background:#0b101bee;box-shadow:0 0 36px #00e5ff18}h1{color:#00e5ff;font-size:24px}p{color:#a6bac9;line-height:1.6}button{padding:11px 18px;border:0;border-radius:10px;background:linear-gradient(100deg,#00cde8,#00a9c5);font-weight:700;cursor:pointer}</style><main class="card"><h1>FoxQuest nie może się połączyć</h1><p>Dashboard wymaga połączenia z internetem. Sprawdź połączenie i spróbuj ponownie.</p><p><small>Szczegóły: '+safe+'</small></p><button onclick="location.href='+JSON.stringify(APP_URL)+'">Spróbuj ponownie</button></main></html>';
 main.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent(page));
};

if(!app.requestSingleInstanceLock())app.quit();
else app.whenReady().then(()=>{
 main=new BrowserWindow({width:1000,height:820,autoHideMenuBar:true,backgroundColor:'#05070d'});
 main.loadURL(APP_URL);
 main.webContents.on('did-fail-load',(event,errorCode,errorDescription,validatedURL,isMainFrame)=>{
  if(isMainFrame&&errorCode!==-3)showStartupError(errorDescription+' ('+errorCode+')');
 });

 main.on('close',e=>{if(!quitting){e.preventDefault();main.hide()}});
 const a=screen.getPrimaryDisplay().workArea;
 pet=new BrowserWindow({width:200,height:165,x:a.x+a.width-220,y:a.y+a.height-165,transparent:true,frame:false,alwaysOnTop:true,skipTaskbar:true,resizable:false,hasShadow:false,backgroundColor:'#00000000'});
 pet.loadURL(PET_URL);
 pet.webContents.on('did-fail-load',(event,errorCode,errorDescription,validatedURL,isMainFrame)=>{
  if(isMainFrame&&errorCode!==-3)console.error('FoxQuest pet failed to load:',errorDescription,errorCode);
 });

 const handler=({url})=>{
  if(url.startsWith(APP_URL))return{action:'allow'};
  if(url.startsWith('https://')||url.startsWith('http://'))shell.openExternal(url);
  return{action:'deny'};
 };
 main.webContents.setWindowOpenHandler(handler);
 pet.webContents.setWindowOpenHandler(handler);
 tray=new Tray(path.join(__dirname,'icon.png'));
 tray.setToolTip('FoxQuest');
 tray.on('click',show);
 tray.setContextMenu(Menu.buildFromTemplate([
  {label:'Otwórz misje',click:show},
  {label:'Lisek na pulpicie',type:'checkbox',checked:true,click:i=>i.checked?pet.show():pet.hide()},
  {label:'Uruchamiaj z Windows',type:'checkbox',checked:app.getLoginItemSettings({path:exe}).openAtLogin,click:i=>app.setLoginItemSettings({openAtLogin:i.checked,path:exe})},
  {label:'Zakończ',click:()=>app.quit()}
 ]));
 app.on('second-instance',show);
});
app.on('before-quit',()=>quitting=true);
