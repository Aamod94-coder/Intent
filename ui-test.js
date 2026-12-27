const {JSDOM}=require('jsdom'),fs=require('node:fs'),A=require('node:assert/strict')
const w=new JSDOM(fs.readFileSync('dist/index.html','utf8'),{runScripts:'outside-only'}).window
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
const $=id=>w.document.getElementById(id),click=id=>$(id).click(),txt=id=>$(id).textContent
w.eval(fs.readFileSync('dist/engine.js','utf8')+'\n'+fs.readFileSync('dist/app.js','utf8'))
for(let i=0;i<3;i++){
 click('reset');A.match(txt('out'),/T106, T107/)
 click('b');click('retest');A.match(txt('verification'),/passed/)
 click('test');$('answer').value='T101,T102,T104';click('compare');A.match(txt('log'),/Missing: T106, T107/)
 click('test');$('version').selectedIndex=1;$('version').onchange();$('answer').value='T101,T102,T104,T106,T107';$('seconds').value='0';click('compare')
 A.match(txt('log'),/Revised: 1.1 exact/);click('external');A.match(txt('out'),/Swap rows 5 and 6/);A.match(txt('history'),/Save B/)
 click('swap');A.match(txt('content'),/Only B keeps T105/);click('close')
 $('case').value='2';$('case').onchange();A.match(txt('original'),/duplicates/);A.match(txt('out'),/S107/)
 $('case').value='1';$('case').onchange();A.match(txt('original'),/Pune/);A.match(txt('out'),/Only B selects D109/)
 click('edit');$('paste').value='ID,Status\nA,Y\na,Y';click('use');A.match(txt('error'),/unique/)
 $('paste').value='ID\tTest\nZ\t<svg>\nQ\tY';click('use');A.match(txt('original'),/<svg>/);A.equal(w.document.querySelectorAll('svg').length,1)
 $('count').value=0;$('count').oninput();A.match(txt('err'),/Choose/);A.equal($('b'),null)
 $('count').value=1;$('count').oninput();click('go');click('a');click('test');$('answer').value='NONE';click('compare');A.match(txt('log'),/Exact match/)
}
console.log('Three interface cycles passed')
