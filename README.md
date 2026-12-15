# Intek: GitHub Pages + Cloudflare

Se conservaron los HTML originales, CSS, JavaScript e imágenes byte por byte. Las 73 páginas PHP de contenido se convirtieron a HTML expandiendo exactamente los cuatro includes de cada página. Los enlaces `.php` se conservan y Cloudflare los resuelve internamente a `.html`, sin redirigir ni cambiar el diseño. GitHub Pages aloja únicamente `public/`.

## Publicación

1. Copiar esta carpeta completa a `H:\My Drive\Web\IA\intektoys-ghp`. El origen no se modificó. Puede ejecutarse `Copiar-a-destino.ps1` desde PowerShell: comprueba que el destino esté vacío (salvo desktop.ini), copia y verifica SHA256 de cada archivo. No se pudo escribir el destino desde la sesión del asistente por las restricciones de escritura.
2. Crear un repositorio GitHub y subir el contenido de esta carpeta, incluidos `.github`, `cloudflare` y `public`. No subir el PHP original: contiene credenciales. Los respaldos PHP, phpinfo, Composer y vendor están excluidos del resultado.
3. En Settings > Pages > Build and deployment, elegir **GitHub Actions**. El workflow publica solo `public/` desde la rama `main`; ajustar la rama si corresponde.
4. En Pages configurar `www.intektoys.com` como dominio personalizado y completar la verificación de dominio que indique GitHub. `public/CNAME` ya está preparado.
5. En Cloudflare apuntar el registro `www` al hostname Pages real de la cuenta (`USUARIO.github.io`) siguiendo las instrucciones de GitHub; no colocar el nombre del repositorio en el DNS. Completar la validación/certificado de Pages y luego activar el proxy naranja, necesario para ejecutar el Worker. Usar SSL/TLS **Full (strict)** una vez que el certificado de origen esté disponible. Configurar el dominio raíz según GitHub o una redirección HTTPS hacia `www`.
6. Configurar Email Service > Email Sending para el dominio remitente `intektoys.com`, agregando los registros SPF/DKIM indicados por Cloudflare. Integrar el SPF con el existente si corresponde. **Mantener los MX de Google Workspace existentes**: el envío saliente no requiere trasladar la recepción de correo a Cloudflare. El remitente previsto es `administrador@intektoys.com`.
7. Verificar en Cloudflare las nueve direcciones destinatarias listadas en `cloudflare/wrangler.jsonc` si se utiliza Workers Free. Se preservó literalmente `website.rrrhh` (tres letras r), tal como aparece en los PHP originales; confirmar que son las direcciones correctas. No se envían confirmaciones al visitante.
8. Desde `cloudflare/`, con Node.js y Wrangler instalado/disponible, ejecutar:

   ```powershell
   npx wrangler login
   npx wrangler secret put RECAPTCHA_SECRET
   npx wrangler deploy
   ```

   Introducir la clave privada de la misma propiedad reCAPTCHA v3 que usa el sitio. No pegarla en código, GitHub ni chats. Confirmar que `www.intektoys.com` esté autorizado en reCAPTCHA. La clave pública existente y los HTML permanecen intactos. Revisar antes del despliegue las variables y rutas de `wrangler.jsonc`.

9. Las rutas del Worker son `www.intektoys.com/*` y `intektoys.com/*`. Deben ser **Worker Routes** delante de GitHub Pages, no Custom Domains del Worker. Los GET/HEAD de páginas PHP se solicitan al origen como HTML; el resto de recursos pasa al origen. Si existen otros Workers para esos hosts, integrar sus reglas antes de sustituirlos. Las reglas de caché deben omitir los POST de formularios; no activar Cache Everything para ellos.
10. Probar navegación, menús y formularios en internacional, Argentina y Chile. Hacer un envío real por cada destinatario y comprobar la recepción y el adjunto; las pruebas automatizadas usan simulaciones y no envían correos. El código devuelve éxito solo después de que Cloudflare acepte el envío, lo cual no garantiza la entrega final en la bandeja de entrada.

## Estructura y límites

- `public/`: sitio estático listo para Pages. No publicar todo el repositorio como sitio.
- `cloudflare/`: Worker y configuración sin secretos. Procesa CS, RH y SL, conserva destinatarios/asuntos, valida origen y reCAPTCHA v3 (score mínimo 0.5) y establece Reply-To con el email del visitante.
- RH conserva el CV PDF/DOCX como adjunto, con límite de 5 MiB. Se comprueba extensión y cabecera básica; no constituye análisis antivirus ni validación completa del documento.
- `migration-report.json`: inventario de páginas convertidas y archivos excluidos.
- `existing-missing-links.json`: referencias relativas preexistentes de `head.html` a `ar/index.php`, `cl/index.php` e `index.php` que no resuelven correctamente desde algunas subcarpetas (alternate/canonical). Se conservaron por la instrucción de no modificar HTML; los menús de navegación usan sus rutas originales.
- `tools/convert.py`: conversión reproducible desde una copia original. Requiere Python; ejecutar `python tools/convert.py "RUTA_ORIGEN"`. No ejecutar contra un origen distinto sobre una salida existente sin revisar cambios.
- `tools/worker.test.mjs`: ejecutar `node --test tools/worker.test.mjs` desde la raíz.

El acceso directo por `USUARIO.github.io/REPOSITORIO/` no es la URL final soportada: los HTML originales contienen rutas desde `/` y enlaces `.php`. La navegación completa requiere el dominio personalizado con el Worker activo. No cambiar los enlaces de los HTML evita modificar archivos que el usuario pidió preservar.

## Validación realizada

73 páginas convertidas, 517 archivos estáticos comparados byte por byte, ningún PHP en `public/`. Seis pruebas automatizadas aprobadas: nueve combinaciones formulario/país, validación reCAPTCHA, campos/origen, CV, errores de envío/configuración y mapeo de URLs. En entornos que restringen procesos secundarios, ejecutar `node --test --test-isolation=none tools/worker.test.mjs`. No se realizó aún una comparación visual en navegador ni un envío real.

No se corrigen errores previos del contenido, scripts o servicios externos. Se conserva incluso el HTML de los includes tal como está en el origen. El envío real queda pendiente de configurar Cloudflare, reCAPTCHA y GitHub; no se publicaron cambios ni se alteraron DNS.

Documentación oficial consultada:
- https://developers.cloudflare.com/email-service/api/send-emails/workers-api/
- https://developers.cloudflare.com/email-service/configuration/send-bindings/
- https://developers.cloudflare.com/workers/configuration/routing/routes/
