import {spawn} from "node:child_process";import fs from "node:fs";
export const z=ms=>new Promise(r=>setTimeout(r,ms));
export async function abre(dir,porta){
const p=spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",["--headless=new","--remote-debugging-port="+porta,"--user-data-dir="+dir+"/cdp"+porta,"--window-size=1440,900","about:blank"]);
let t;for(let i=0;i<40&&!t;i++){await z(250);try{t=(await(await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(x=>x.type=="page")}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const w={};
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)w[m.id]?.(m.result??m.error);else if(m.method=="Runtime.exceptionThrown")console.log("ERRO",(m.params.exceptionDetails.exception?.description||"").slice(0,400));else if(m.method=="Runtime.consoleAPICalled"&&m.params.type=="error")console.log("CONSOLE",m.params.args.map(a=>a.value??a.description).join(" ").slice(0,400))};
const c=(method,params={})=>new Promise(r=>{w[++id]=r;ws.send(JSON.stringify({id,method,params}))});
await c("Page.enable");await c("Runtime.enable");
const b={c,shot:async(n,q=80)=>fs.writeFileSync(`${dir}/${n}.jpg`,Buffer.from((await c("Page.captureScreenshot",{format:"jpeg",quality:q})).data,"base64")),
tam:(width,height,mobile=false)=>c("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile}),
js:async e=>{const r=await c("Runtime.evaluate",{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)console.log("JS",r.exceptionDetails.exception?.description?.slice(0,300));return r.result?.value},
ir:async(u,q=1200)=>{await c("Page.navigate",{url:u});await z(q)},
mouse:(type,x,y,bt="none",d=0)=>c("Input.dispatchMouseEvent",{type,x,y,button:bt,buttons:bt=="left"?1:0,clickCount:1,deltaX:0,deltaY:d}),
fim:async()=>{await Promise.race([c("Browser.close"),z(1500)]);p.kill();process.exit()}};return b}
