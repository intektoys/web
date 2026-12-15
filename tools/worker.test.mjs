import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../cloudflare/worker.mjs';

function form(kind, country = 'ar') {
  const data = new FormData();
  for (const [key,value] of Object.entries({nombre:'Dany',apellido:'Prueba',email:'prueba@example.com',telefono:'123',comentarios:'Consulta de prueba'})) data.set(`${key}_${kind}`,value);
  data.set(`${kind}_pais`,country);
  data.set(`g-recaptcha-response_${kind.toUpperCase()}`,'test-token');
  if (kind === 'rh') data.set('cv',new File(['%PDF-1.7\nCV prueba'], 'cv.pdf',{type:'application/pdf'}));
  return data;
}
function request(kind, data = form(kind), origin = 'https://www.intektoys.com') {
  return new Request(`https://www.intektoys.com/enviar_formulario_${kind}.php`,{method:'POST',headers:{origin},body:data});
}
function setup(captcha = {}) {
  const sent = [];
  const env = {RECAPTCHA_SECRET:'mock',MAIL_FROM:'administrador@intektoys.com',EMAIL:{async send(message){sent.push(message);}}};
  const fetcher = async () => Response.json({success:true,score:0.9,action:'submit',hostname:'www.intektoys.com',...captcha});
  return {env,fetcher,sent};
}
test('all nine form/country combinations keep their original recipients',async () => {
  for (const kind of ['cs','rh','sl']) for (const country of ['ar','cl','int']) {
    const {env,fetcher,sent} = setup();
    const response = await handle(request(kind,form(kind,country)),env,fetcher);
    assert.equal(response.status,200);
    assert.equal(sent.length,1);
    assert.equal(sent[0].to,`website.${{cs:'clientes',rh:'rrrhh',sl:'comercializar'}[kind]}.${country}@intektoys.com`);
    assert.equal(sent[0].replyTo,'prueba@example.com');
    if (kind === 'rh') assert.equal(new TextDecoder().decode(sent[0].attachments[0].content),'%PDF-1.7\nCV prueba');
  }
});
test('reject captcha failure, low score, wrong action and wrong hostname',async () => {
  for (const patch of [{success:false},{score:0.1},{action:'other'},{hostname:'attacker.example'},{score:undefined}]) {
    const {env,fetcher,sent} = setup(patch);
    assert.equal((await handle(request('cs'),env,fetcher)).status,403);
    assert.equal(sent.length,0);
  }
});
test('reject invalid country, email, duplicate fields and foreign origin',async () => {
  const {env,fetcher,sent} = setup();
  const badCountry = form('cs','xxx');
  const badEmail = form('cs'); badEmail.set('email_cs','a@example.com\r\nBcc:other@example.com');
  const duplicate = form('cs'); duplicate.append('nombre_cs','Otro');
  for (const data of [badCountry,badEmail,duplicate]) assert.equal((await handle(request('cs',data),env,fetcher)).status,400);
  assert.equal((await handle(request('cs',form('cs'),'https://attacker.example'),env,fetcher)).status,403);
  assert.equal(sent.length,0);
});
test('reject absent CV, invalid file type/signature and oversized attachment',async () => {
  const {env,fetcher,sent} = setup();
  for (const file of [null,new File(['x'],'cv.exe'),new File(['x'],'cv.pdf'),new File([new Uint8Array(5*1024*1024+1)],'cv.pdf')]) {
    const data = form('rh'); data.delete('cv'); if (file) data.set('cv',file);
    assert.ok([400,413].includes((await handle(request('rh',data),env,fetcher)).status));
  }
  assert.equal(sent.length,0);
});
test('upstream mail failure and missing configuration never report success',async () => {
  const {env,fetcher} = setup();
  env.EMAIL.send = async () => {throw Object.assign(new Error('private details'),{code:'TEST_FAILURE'});};
  const response = await handle(request('cs'),env,fetcher);
  assert.equal(response.status,502);
  assert.ok(!(await response.text()).includes('private details'));
  assert.equal((await handle(request('cs'),{},fetcher)).status,503);
});
test('PHP page paths map to static HTML preserving query and method',async () => {
  let target;
  const response = await handle(new Request('https://www.intektoys.com/ar/contacto.php?test=1',{method:'HEAD'}),{},async req => {target=req;return new Response(null,{status:200});});
  assert.equal(response.status,200);
  assert.equal(target.url,'https://www.intektoys.com/ar/contacto.html?test=1');
  assert.equal(target.method,'HEAD');
  assert.equal((await handle(new Request('https://www.intektoys.com/phpinfo.php'),{})).status,404);
  assert.equal((await handle(new Request('https://www.intektoys.com/enviar_formulario_cs.php'),{})).status,405);
});
