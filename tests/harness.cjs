const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'app.js'))?__dirname:path.dirname(__dirname);
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
module.exports=function harness(mock,extras={}){
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.value='';this.textContent='';this.elements={};this.hidden=false}
  setAttribute(name,value){this[name]=value}
  focus(){}
  setCustomValidity(message){this.validationMessage=message}
  reportValidity(){return !this.validationMessage}
  append(child){this.children.push(child);child.parentElement=this}
  replaceChildren(){this.children=[];this.textContent=''}
  reset(){for(const field of Object.values(this.elements))field.value=''}
  get all(){return [this,...this.children.flatMap(e=>e.all)]}
  find(text){const e=this.all.find(x=>x.textContent===text);assert.ok(e,text);return e}
}
const ids={};
for(const [,id] of read('index.html').matchAll(/ id="([^"]+)"/g)){
  ids[id]=new Element(id);new Element('section').append(ids[id]);
}
for(const name of ['display_name','preferences','locale'])ids.profile.elements[name]=new Element('field');
const ctx={...extras,setTimeout,location:{origin:'',pathname:''},confirm:()=>true,
  FormData:class{constructor(form){return form.all.filter(x=>x.name).map(x=>[x.name,x.value])}},
  document:{getElementById:id=>ids[id],createElement:tag=>new Element(tag)}};
ctx.window=ctx;
vm.runInNewContext(mock+'\n'+read('app.js').split('\n').slice(2).join('\n')+'\nwindow.changes=changes;',ctx);
const flush=()=>new Promise(r=>setTimeout(r,10));
return {ids,ctx,flush};
};
