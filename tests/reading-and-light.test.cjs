const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
test('Elapsed readout uses minutes and hours without changing the inspected instant',()=>{
 const nodes=new Map(),node=k=>{if(!nodes.has(k))nodes.set(k,{style:{},classList:{add(){},remove(){}},addEventListener(){},querySelectorAll(){return []}});return nodes.get(k);};
 const allocation=require('../js/fiber-quantity').calculateFiberQuantities({departureAirport:'EWR',arrivalAirport:'LAX',departureLocal:'2024-05-01T06:55',flightDurationMinutes:359});
 const s={fiberAllocation:allocation,document:{querySelector:node,addEventListener(){}},FiberArc:{point:t=>({x:t*1000,y:300})},CustomEvent:class{},dispatchEvent(){}};
 const src=fs.readFileSync(require.resolve('../js/record.js'),'utf8').replace(' function hide(){',' globalThis.show=show;\n function hide(){');vm.runInNewContext(src,s);
 for(const [minutes,label] of [[0,'0 m'],[52,'52 m'],[60,'1 h'],[113,'1 h 53 m'],[359,'5 h 59 m']]){s.show(minutes/359);assert.equal(node('#duration-value').textContent,label);assert.equal(s.flightInspection.utcMilliseconds,allocation.departureUtc+minutes*60000);}
});
test('Individual strands dim in sleep regions with staggered local brightness',()=>{
 const src=fs.readFileSync(require.resolve('../js/light-field.js'),'utf8').replace('resize();sync();','globalThis.moodAt=moodAt;globalThis.strandLight=strandLight;globalThis.paint=paint;');
 const gradient={addColorStop(at,color){assert.ok(Number.isFinite(at)&&at>=0&&at<=1);assert.ok(!color.includes('NaN'));}};
 const ctx=new Proxy({createLinearGradient:()=>gradient},{get:(o,k)=>k in o?o[k]:()=>{}});
 const s={fiberAllocation:{totalFibers:180,elapsedCount:120,timezoneDirection:'left'},document:{querySelector:()=>({getContext:()=>ctx}),addEventListener(){}},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},FiberArc:{endpoints:()=>({left:{x:100,y:300},right:{x:900,y:200}}),y:()=>300}};
 vm.runInNewContext(src,s);assert.ok(s.moodAt(1.5/6).brightness<s.moodAt(3.5/6).brightness*.1);for(const phase of [0,1,2,3]){const f={phase,lane:0,length:.6};assert.ok(s.strandLight(.75,f)<s.strandLight(.42,f)*.3);}
 assert.notEqual(s.strandLight(.6,{phase:0,lane:0,length:.6}),s.strandLight(.6,{phase:2,lane:.4,length:.6}));
 assert.ok(!src.includes("'destination-in'"));s.paint();
});
