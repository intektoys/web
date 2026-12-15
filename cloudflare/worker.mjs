import pages from './pages.json' with { type: 'json' };

const pagePaths = new Set(pages);
const MAX_BODY = 6 * 1024 * 1024;
const MAX_CV = 5 * 1024 * 1024;
const address = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const routes = {
  cs: {
    int: ['website.clientes.int@intektoys.com', 'Contact from website | Customer Service | International'],
    ar: ['website.clientes.ar@intektoys.com', 'Contacto desde sitio web | At. al cliente | Argentina'],
    cl: ['website.clientes.cl@intektoys.com', 'Contacto desde sitio web | At. al cliente | Chile']
  },
  rh: {
    int: ['website.rrrhh.int@intektoys.com', 'Contact from website | HR | International'],
    ar: ['website.rrrhh.ar@intektoys.com', 'Contacto desde sitio web | Recursos Humanos | Argentina'],
    cl: ['website.rrrhh.cl@intektoys.com', 'Contacto desde sitio web | Recursos Humanos | Chile']
  },
  sl: {
    int: ['website.comercializar.int@intektoys.com', 'Contact from website | Distribute | International'],
    ar: ['website.comercializar.ar@intektoys.com', 'Contacto desde sitio web | Comercializar | Argentina'],
    cl: ['website.comercializar.cl@intektoys.com', 'Contacto desde sitio web | Comercializar | Chile']
  }
};
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const reply = (message, status = 200) => new Response(message, {
  status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }
});
async function limitedBody(request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY) throw new HttpError(413, 'Archivo demasiado grande.');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'Formulario vacío.');
  const chunks = []; let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) { await reader.cancel(); throw new HttpError(413, 'Archivo demasiado grande.'); }
    chunks.push(value);
  }
  try { return await new Response(new Blob(chunks), {headers: {'content-type': request.headers.get('content-type') || ''}}).formData(); }
  catch { throw new HttpError(400, 'Formulario inválido.'); }
}
function field(form, name, max = 200, required = false) {
  const all = form.getAll(name);
  if (all.length > 1 || (all.length && typeof all[0] !== 'string')) throw new HttpError(400, 'Campo inválido.');
  const value = (all[0] || '').trim();
  if (value.length > max || (required && !value)) throw new HttpError(400, 'Complete los campos obligatorios.');
  return value;
}
export async function handle(request, env, fetcher = fetch) {
  const url = new URL(request.url);
  const hosts = (env.SITE_HOSTS || 'www.intektoys.com,intektoys.com').split(',').map(x => x.trim());
  if (!hosts.includes(url.hostname)) return reply('Dominio no autorizado.', 403);
  const match = /^\/enviar_formulario_(cs|rh|sl)\.php$/.exec(url.pathname);
  if (!match) {
    if (url.pathname.endsWith('.php') && !pagePaths.has(url.pathname)) return reply('No encontrado.', 404);
    if (pagePaths.has(url.pathname)) {
      if (!['GET','HEAD'].includes(request.method)) return reply('Método no permitido.', 405);
      url.pathname = url.pathname.replace(/\.php$/, '.html');
      return fetcher(new Request(url, request));
    }
    return fetcher(request);
  }
  if (request.method !== 'POST') return reply('Método no permitido.', 405);
  try {
    const origin = request.headers.get('origin');
    if (origin !== url.origin) throw new HttpError(403, 'Origen no autorizado.');
    if (!env.RECAPTCHA_SECRET || !env.EMAIL?.send || !address.test(env.MAIL_FROM || '')) throw new HttpError(503, 'Servicio pendiente de configuración.');
    const kind = match[1];
    const form = await limitedBody(request);
    const country = field(form, `${kind}_pais`, 3, true);
    if (!Object.hasOwn(routes[kind], country)) throw new HttpError(400, 'País inválido.');
    const name = field(form, `nombre_${kind}`, 150, true);
    const surname = field(form, `apellido_${kind}`, 150, true);
    const email = field(form, `email_${kind}`, 254, true);
    if (!address.test(email)) throw new HttpError(400, 'Email inválido.');
    const phone = field(form, `telefono_${kind}`, 100);
    const message = field(form, `comentarios_${kind}`, 10000);
    const company = kind === 'sl' ? field(form, 'compania_sl', 200) : '';
    const token = field(form, `g-recaptcha-response_${kind.toUpperCase()}`, 8192, true);
    const attachments = [];
    if (kind === 'rh') {
      const cv = form.get('cv');
      if (!cv || typeof cv === 'string' || !cv.size) throw new HttpError(400, 'Adjunte el CV.');
      if (cv.size > MAX_CV) throw new HttpError(413, 'El CV supera 5 MiB.');
      const ext = /\.(pdf|docx)$/i.exec(cv.name)?.[1].toLowerCase();
      if (!ext) throw new HttpError(400, 'Adjunte un PDF o DOCX.');
      const content = await cv.arrayBuffer();
      const bytes = new Uint8Array(content);
      if ((ext === 'pdf' && new TextDecoder().decode(bytes.slice(0,5)) !== '%PDF-') || (ext === 'docx' && !(bytes[0] === 80 && bytes[1] === 75 && bytes[2] === 3 && bytes[3] === 4))) throw new HttpError(400, 'Formato de CV inválido.');
      attachments.push({content, filename: cv.name.replace(/[\r\n"\\/]/g, '_').slice(-150), type: ext === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', disposition: 'attachment'});
    }
    const verification = await fetcher('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST', body: new URLSearchParams({secret:env.RECAPTCHA_SECRET, response:token, remoteip:request.headers.get('CF-Connecting-IP') || ''}), signal: AbortSignal.timeout(10000)
    });
    if (!verification.ok) throw new HttpError(502, 'No se pudo verificar reCAPTCHA.');
    const captcha = await verification.json();
    const score = Number(env.RECAPTCHA_MIN_SCORE ?? '0.5');
    if (!Number.isFinite(score) || score < 0 || score > 1) throw new HttpError(503, 'Configuración inválida.');
    if (!captcha.success || captcha.action !== 'submit' || !hosts.includes(captcha.hostname) || typeof captcha.score !== 'number' || captcha.score < score) throw new HttpError(403, 'Error de reCAPTCHA. Intenta de nuevo.');
    const [to, subject] = routes[kind][country];
    const text = `Nombre/Name: ${name}\nApellido/Surname: ${surname}\nEmail: ${email}\nTeléfono/Phone: ${phone}\nMensaje/Message: ${message}${kind === 'sl' ? `\nCompañía/Company: ${company}` : ''}`;
    await env.EMAIL.send({from:{email:env.MAIL_FROM,name:'Intektoys'}, to, replyTo:email, subject, text, ...(attachments.length ? {attachments} : {})});
    return reply('Su mensaje ha sido enviado');
  } catch (error) {
    if (error instanceof HttpError) return reply(error.message, error.status);
    console.error('form_failed', error?.code || 'UPSTREAM_ERROR');
    return reply('No se pudo enviar. Por favor, intente nuevamente más tarde.', 502);
  }
}
export default { fetch(request, env) { return handle(request, env); } };
