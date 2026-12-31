import { abre } from './juega.mjs'; const W='web/img/', L=process.argv[2].split('').map(Number);
const T5=[
 {a:[2.2,-6,2.0,2.6],r:[9,-13,-.4],b:[7.5,-19,5.5],p:[-1.5,.9,5],l:[2.6,4.2,-14],f:46,on:1,x:[7.5,3.4,-21,.9]},
 {a:[5,6,2.2],r:[13,-1,-2.4],b:[9,1.2,2.25],p:[-8,11,21],l:[5,.5,-4],f:36},
 {a:[2,2,1.75],r:[-6,1,1.75],b:[8.2,1.6,2.25],p:[4.5,1.5,13],l:[3.2,3.6,-6],f:44,on:1},
 {a:[6.4,-16,.2],r:[10,-24,-.6],b:[6.8,-22,2.25],p:[13.5,1.7,-6],l:[0,6.5,-34],f:52},
 {a:[3.2,-5,2.3,2.0],r:[13,-13,-.9],b:[9.5,-10,3.0],p:[-4,3.6,9],l:[3.2,4.6,-12],f:44}];
const j=await abre('web',{ancho:760,alto:330}),p=j.p; p.setDefaultTimeout(100000);
await p.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}'});
for(const e of L){ await p.setViewportSize({width:760,height:330}); await p.evaluate(async e=>{__g.D.guia=1;__g.auto=.9;await __g.start({modo:'duelo',coche:[0,1,5,3,4][e],rival:2,estadio:e,semilla:9});},e);
 await j.avanza(230); await p.evaluate(([e,T5])=>{ const V=__g.V,c=V.cam,s=__g.s,P={autos:[],bombas:[],cajas:[],tiros:[],peligros:[],bases:[{vida:100,max:100},{vida:100,max:100}],pozoT:0,obst:s.obst.filter(o=>!o.roca)}; const f=(a,x,z,w)=>({...a,x,y:0,z,a:w,vx:0,vz:0,vy:0,on:0,der:0,sup:0,salud:100,atur:0,hielo:0,titan:0,sano:0,iman:0,vivo:1}); const K=T5[e]; P.autos=[{...f(s.autos[0],...K.a),y:K.a[3]||0,on:K.on||0},{...f(s.autos[1],...K.r)}]; P.bombas=[{id:77,x:K.b[0],y:K.b[2],z:K.b[1],vx:0,vy:0,vz:0,R:2.25,mecha:9,max:12}]; V.modo='vs'; if(V.mundo.userData.uL)V.mundo.userData.uL.value=1; V.vsL=[0]; V.par.limpia(); V.tro.limpia(); if(K.x)V.par.bum(...K.x); for(let i=0;i<20;i++)V.pose(P,.016,s,1); V.pun.visible=false; V.esc.environmentIntensity*=1.15; c.fov=K.f; c.aspect=760/330; c.position.set(...K.p); c.up.set(0,1,0); c.lookAt(...K.l); c.updateProjectionMatrix(); V.luz.sigue(2,-16); V.pos0=null; V.pinta(); V.pinta(); },[e,T5]);
 await p.screenshot({path:(process.argv[3]||W)+'e'+e+'.jpg',type:'jpeg',quality:80});
if(process.argv[3])continue; await p.setViewportSize({width:420,height:420}); await p.evaluate(async e=>{await __g.start({id:e*6+5});},e); await p.evaluate(()=>{const V=__g.V;let n=0;while(n++<400&&!(V.vsI===1&&V.tI>1.9))__g.tick(1/60); const c=V.cam,a=__g.s.autos[1]; const w=a.a+.55,d=13; c.fov=42;c.aspect=1;c.position.set(a.x+Math.sin(w)*d,2.6,a.z+Math.cos(w)*d);c.lookAt(a.x,3.4,a.z);c.updateProjectionMatrix();V.pos0=null;V.pinta();V.pinta();}); await p.screenshot({path:W+'j'+e+'.jpg',type:'jpeg',quality:80}); }
console.log(j.errores); await j.cierra(); process.exit(0);
