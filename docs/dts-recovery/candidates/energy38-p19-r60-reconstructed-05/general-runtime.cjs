'use strict';
module.exports=function generalRuntime(deps,pack,src){
 const w={},run=s=>new Function("window","module","require",s)(w);
 for(const f of deps){if(f.path==="dist/simulation.js"){for(const x of pack.files)run(x.content);run(src);}run(f.content);}
 return {w,E:w.DTSEnergy37R5,S:w.CCSSimulation,P:w.DTSProjects,defs:Object.fromEntries(w.DTSDesignLibrary.extend(w.COMPONENT_LIBRARY).map(d=>[d.id,d]))};
};
