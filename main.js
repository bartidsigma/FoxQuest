const {app,BrowserWindow,shell,Tray,Menu,screen}=require('electron');
const path=require('path');
let main,pet,tray,quitting=false;
// portable .exe rozpakowuje się do folderu tymczasowego, więc autostart musi wskazywać oryginalny plik
const exe=process.env.PORTABLE_EXECUTABLE_FILE||process.execPath;
const show=()=>{main.show();main.focus()};
if(!app.requestSingleInstanceLock())app.quit(); // tylko jeden lisek naraz
else app.whenReady().then(()=>{
 main=new BrowserWindow({width:1000,height:820,autoHideMenuBar:true,backgroundColor:'#000000'});
 main.loadFile(path.join(__dirname,'www','index.html'));
 // zamknięcie okna tylko je chowa, żeby lisek został na pulpicie
 main.on('close',e=>{if(!quitting){e.preventDefault();main.hide()}});
 const a=screen.getPrimaryDisplay().workArea;
 // przezroczyste okno bez ramki, zawsze na wierzchu
 pet=new BrowserWindow({width:200,height:165,x:a.x+a.width-220,y:a.y+a.height-165,transparent:true,frame:false,alwaysOnTop:true,skipTaskbar:true,resizable:false,hasShadow:false});
 pet.loadFile(path.join(__dirname,'www','pet.html'));
 const handler=({url})=>{if(url.startsWith('https://dashboard.local'))show();else if(url.startsWith('https://'))shell.openExternal(url);return{action:'deny'}};
 main.webContents.setWindowOpenHandler(handler);pet.webContents.setWindowOpenHandler(handler);
 tray=new Tray(path.join(__dirname,'icon.png'));tray.setToolTip('FoxQuest');tray.on('click',show);
 tray.setContextMenu(Menu.buildFromTemplate([
  {label:'Otwórz misje',click:show},
  {label:'Lisek na pulpicie',type:'checkbox',checked:true,click:i=>i.checked?pet.show():pet.hide()},
  {label:'Uruchamiaj z Windows',type:'checkbox',checked:app.getLoginItemSettings({path:exe}).openAtLogin,click:i=>app.setLoginItemSettings({openAtLogin:i.checked,path:exe})},
  {label:'Zakończ',click:()=>app.quit()}]));
 app.on('second-instance',show);
});
app.on('before-quit',()=>quitting=true);
