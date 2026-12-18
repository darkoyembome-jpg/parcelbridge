const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'app.js'))?__dirname:path.dirname(__dirname);
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const mock=fs.readFileSync(path.join(__dirname,'test_dashboard.py'),'utf8').split('mock="""')[1].split('"""')[0];
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.value='';this.textContent='';this.elements={};this.hidden=false}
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
const ctx={setTimeout,location:{origin:'',pathname:''},confirm:()=>true,
  FormData:class{constructor(form){return form.all.filter(x=>x.name).map(x=>[x.name,x.value])}},
  document:{getElementById:id=>ids[id],createElement:tag=>new Element(tag)}};
ctx.window=ctx;
vm.runInNewContext(mock+'\n'+read('app.js').split('\n').slice(2).join('\n')+'\nwindow.changes=changes;',ctx);
const flush=()=>new Promise(r=>setTimeout(r,10));
async function login(role,verified=true){
  ctx.login(role,verified);await flush();
  assert.ok(!ids.requests.all.some(x=>x.textContent==='Outside scope'));
}
async function run(){
  await login('recipient');
  assert.equal(ids.workspaceTitle.textContent,'Recipient dashboard');
  assert.equal(ids.profile.hidden,false);
  assert.equal(ids.profile.elements.display_name.value,'Test Person');
  assert.ok(ids.admin.hidden && !ids.shipments.all.some(x=>x.tag==='textarea'));
  await ids.requests.find('Withdraw request').onclick();
  assert.equal(ctx.changes.at(-1)[1].status,'withdrawn');
  await login('retailer');
  assert.equal(ids.workspaceTitle.textContent,'Retailer dashboard');
  assert.ok(ids.profileCard.hidden && !ids.requests.all.some(x=>x.tag==='button'));
  ids.shipments.all.find(x=>x.tag==='select').value='partner';
  ids.shipments.all.find(x=>x.tag==='form').onsubmit({preventDefault(){}});
  await flush();
  assert.equal(ctx.changes.at(-1)[1].courier_id,'partner');
  await login('courier');
  assert.equal(ids.workspaceTitle.textContent,'Courier dashboard');
  assert.equal(ids.retailerTools.children.length,0);
  ids.requests.all.find(x=>x.tag==='select').value='too_late';
  await ids.requests.find('Reject').onclick();
  assert.equal(ctx.changes.at(-1)[1].decline_reason,'too_late');
  ctx.empty=true;
  await ids.requests.find('Accept').onclick();
  assert.match(ids.message.textContent,/No change/);
  await login('retailer',false);
  assert.ok(ids.requests.parentElement.hidden && ids.shipments.parentElement.hidden);
  ctx.level='aal1';await login('admin');
  ids.mfaPanel.find('Set up or verify authenticator');
  assert.ok(ids.workspace.hidden && !ids.adminTools.children.length);
  ctx.level='aal2';await login('admin');
  ids.adminTools.find('Register business');
  ctx.fail=true;await ids.adminRefresh.onclick();
  assert.ok(ids.admin.hidden && !ids.adminTools.children.length);
  assert.equal(ids.workspaceTitle.textContent,'Unable to load your dashboard');
  ctx.fail=false;await login('recipient');
  await ids.logout.onclick();await flush();
  assert.ok(ids.workspace.hidden && !ids.requests.children.length && !ids.profile.elements.display_name.value);
  console.log('PASS simulated recipient, retailer, courier, pending, admin MFA, stale update, failed refresh and sign-out');
}
run().catch(e=>{console.error(e);process.exitCode=1});
