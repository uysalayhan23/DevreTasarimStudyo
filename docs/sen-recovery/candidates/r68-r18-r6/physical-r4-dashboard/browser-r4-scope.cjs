// Exact source, browser UMD entry; unavailable Energy37 R5-R9 are deliberately absent.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
const dist=path.join(__dirname,'dist'),target=path.join(dist,'simulation.js');
const names={DTSProbeLeads:'probe-leads',CCSComponents:'components',CCSSensors:'sensors',DTSDeviceBehavior:'device-behavior',DTSIncrementalEncoder:'incremental-encoder',DTSDoldSafety:'dold-safety',DTSInstruments:'instruments',DTSV20:'v20',DTSACS800:'acs800',DTSHCFA:'hcfa-x2e',DTSCurrentModel:'current-model',DTSSignedFlow:'signed-flow',DTSClampMeter:'clamp-meter',DTSMultimeter:'multimeter',DTSPLCRuntime:'plc-runtime',DTSEnergy37R4:'energy37r4-loop',DTSEnergy37R3:'energy37r3-loop',DTSEnergy37R2:'energy37r2-circuits',DTSDigitalICRuntime:'digital-ic-runtime-v11920',DTSRLCVisualModel:'rlc-visual-model'};
const window=Object.fromEntries(Object.entries(names).map(([k,n])=>[k,require(path.join(dist,n+'.js'))]));
vm.runInNewContext(fs.readFileSync(target,'utf8'),{window,console},{filename:target});assert.equal(typeof window.CCSSimulation.solve,'function');
const load=Module._load;Module._load=function(request,parent,isMain){if(request.endsWith('simulation.js')&&Module._resolveFilename(request,parent,isMain)===target)return window.CCSSimulation;return load.apply(this,arguments)};
