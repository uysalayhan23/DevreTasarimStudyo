'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
test('LAB03 DOM: no-load experiment, live power bars, PF and no-supply update',()=>{
 const a=createApp({dashboard:true}),{$,window:w}=a,p=$('#tutorialLabPanel');p.scrollIntoView=()=>{};w.DTSTutorialLabs.open('transformer');
 $('[data-lab-preset="no-load"]').click();assert.equal(w.DTSTutorialLabs.state.transformer.last.loadPct,0);assert.match($('[data-power-explanation]').textContent,/Sekonder boşta/);assert.match($('[data-power-input]').textContent,/10 W/);assert.equal($('[data-power-core-bar]').style.width,'100%');assert.equal($('[data-power-output-bar]').style.width,'0%');
 const l=$('[data-lab-field="loadPct"]');l.value=100;l.emit('input');assert.ok(parseFloat($('[data-power-output-bar]').style.width)>0);assert.ok(parseFloat($('[data-power-copper-bar]').style.width)>0);assert.match($('[data-power-chart]').getAttribute('aria-label'),/bakır kaybı/);assert.match($('[data-transformer-meters]').textContent,/Hesaplanan çalışma verimi/);
 const v=$('[data-lab-field="vin"]');v.value=0;v.emit('input');assert.match($('[data-power-explanation]').textContent,/Besleme yok/);for(const k of ['core','copper','output'])assert.equal($('[data-power-'+k+'-bar]').style.width,'0%');w.DTSTutorialLabs.close();
});
