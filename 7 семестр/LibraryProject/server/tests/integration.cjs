const fs = require('fs');
const path = require('path');
const base = process.env.TEST_API_URL || 'http://127.0.0.1:15000';
if (!process.env.TEST_DATABASE_URL || !/test|verify/.test(new URL(process.env.TEST_DATABASE_URL).pathname)) throw new Error('TEST_DATABASE_URL должен указывать отдельную тестовую базу');
process.env.DATABASE_URL=process.env.TEST_DATABASE_URL;
const prisma = require('../db');
const results = [];
async function req(method, url, body, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  if (body && !(body instanceof FormData)) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
  const r = await fetch(base + url, { method, headers, body });
  const text = await r.text(); let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: r.status, data };
}
function check(name, r, expected) {
  const ok = expected.includes(r.status);
  results.push({ name, status: r.status, expected, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${r.status}`);
  return r.data;
}
const decode = token => JSON.parse(Buffer.from(token.split('.')[1], 'base64url'));
(async () => {
 const prefix = 'audit' + Date.now();
 const register = (suffix, role) => req('POST','/api/users/registration',{ email: `${prefix}${suffix}@example.test`, password:'AuditPass123', userName:'Audit '+suffix, ...(role ? {role} : {}) });
 const user = check('Registration USER', await register('user'), [200]);
 check('Registration invalid email', await req('POST','/api/users/registration',{email:'bad',password:'AuditPass123',userName:'Audit'}), [400]);
 check('Registration weak password', await req('POST','/api/users/registration',{email:prefix+'weak@example.test',password:'123',userName:'Audit'}), [400]);
 check('Duplicate registration', await register('user'), [400]);
 const adminResponse = await register('admin','ADMIN');
 check('Public registration must reject ADMIN role',adminResponse,[400,403]);
 const adminUser = await register('owner');
 await prisma.users.update({where:{ID:decode(adminUser.data.token).id},data:{ACCESS_LEVEL:'ADMIN'}});
 const admin = adminUser.data;
 check('Login',await req('POST','/api/users/login',{email:prefix+'user@example.test',password:'AuditPass123'}),[200]);
 check('Wrong password',await req('POST','/api/users/login',{email:prefix+'user@example.test',password:'WrongPass123'}),[400,401]);
 check('Guest catalogue',await req('GET','/api/books'),[200]);
 check('Guest denied users',await req('GET','/api/users'),[401]);
 check('USER denied users',await req('GET','/api/users',null,user.token),[403]);
 check('ADMIN list users',await req('GET','/api/users',null,admin.token),[200]);
 check('Guest denied assistant',await req('POST','/api/llm/summary',{bookId:1}),[401]);
 const ids = {};
 for (const resource of ['authors','genres','tags']) {
   ids[resource] = check(`Create ${resource}`,await req('POST','/api/'+resource,{name:prefix+resource},admin.token),[200]).ID;
   check(`Duplicate ${resource}`,await req('POST','/api/'+resource,{name:prefix+resource},admin.token),[400]);
   check(`Update ${resource}`,await req('PUT',`/api/${resource}/${ids[resource]}`,{name:prefix+resource+' update'},admin.token),[200]);
 }
 const bookForm = (name, filename, content) => {
  const fd = new FormData(); fd.set('name',name); fd.set('description','Audit test book');
  fd.set('authors',JSON.stringify([ids.authors]));fd.set('genres',JSON.stringify([ids.genres]));fd.set('tags',JSON.stringify([ids.tags]));
  if (filename) fd.set('bookFile',new Blob([content]),filename);
  return fd;
 };
 const fb2 = '<?xml version="1.0" encoding="UTF-8"?><FictionBook xmlns="http://www.gribuser.ru/xml/fictionbook/2.0"><description><title-info><book-title>Audit</book-title></title-info></description><body><section><title><p>Audit chapter</p></title>'+('<p>Тестовая страница курсового проекта. Проверка чтения и сохранения позиции.</p>'.repeat(250))+'</section></body></FictionBook>';
 const book = check('Create FB2 book',await req('POST','/api/books',bookForm(prefix+' FB2','audit.fb2',fb2),admin.token),[200]);
 check('Duplicate book title',await req('POST','/api/books',bookForm(prefix+' FB2'),admin.token),[400]);
 check('Guest book detail',await req('GET',`/api/books/${book.ID}`),[200]);
 check('Guest denied reading',await req('GET',`/api/books/${book.ID}/read`),[401]);
 check('USER read FB2',await req('GET',`/api/books/${book.ID}/read`,null,user.token),[200]);
 check('USER download FB2',await req('GET',`/api/books/${book.ID}/download`,null,user.token),[200]);
 check('Direct static FB2 denied',await req('GET','/'+book.BOOK_FILE),[404]);
 check('Update book',await req('PUT',`/api/books/${book.ID}`,{name:prefix+' FB2 updated'},admin.token),[200]);
 check('USER denied create book',await req('POST','/api/books',{name:'forbidden'},user.token),[403]);
 for (const status of ['READING','PLANNED','COMPLETED']) check('Bookmark '+status,await req('POST','/api/bookmarks',{bookId:book.ID,status},user.token),[200]);
 check('Invalid bookmark status rejected',await req('POST','/api/bookmarks',{bookId:book.ID,status:'INVALID'},user.token),[400]);
 check('Save progress',await req('PATCH','/api/bookmarks/progress',{bookId:book.ID,marks:JSON.stringify({t:'fb2',page:2})},user.token),[200]);
 check('Get progress',await req('GET',`/api/bookmarks/book/${book.ID}`,null,user.token),[200]);
 check('Get personal lists',await req('GET','/api/bookmarks',null,user.token),[200]);
 const feedback = check('Publish valid review',await req('POST','/api/feedback',{bookId:book.ID,text:'Audit review',rating:5},user.token),[200]);
 const invalid = await req('POST','/api/feedback',{bookId:book.ID,text:'Audit invalid rating',rating:100},user.token);
 check('Reject rating 100',invalid,[400]);
 if (invalid.data.ID) await req('DELETE','/api/feedback/'+invalid.data.ID,null,admin.token);
 const blank = await req('POST','/api/feedback',{bookId:book.ID,text:'',rating:5},user.token);
 check('Reject empty review',blank,[400]);
 if (blank.data.ID) await req('DELETE','/api/feedback/'+blank.data.ID,null,admin.token);
 check('Guest view reviews',await req('GET',`/api/feedback/book/${book.ID}`),[200]);
 check('ADMIN moderation',await req('GET','/api/feedback/admin/all',null,admin.token),[200]);
 check('USER denied moderation',await req('DELETE','/api/feedback/'+feedback.ID,null,user.token),[403]);
 check('ADMIN delete review',await req('DELETE','/api/feedback/'+feedback.ID,null,admin.token),[200]);
 check('Update profile',await req('PATCH','/api/users/profile',{userName:'Audit renamed'},user.token),[200]);
 const victim=check('Create disposable user',await register('victim'),[200]);
 check('Delete user',await req('DELETE','/api/users/'+decode(victim.token).id,null,admin.token),[200]);
 check('Deleted user token must be denied',await req('GET',`/api/books/${book.ID}/read`,null,victim.token),[401,403]);
 const unsupported=await req('POST','/api/books',bookForm(prefix+' HTML','audit.html','<html><body>audit</body></html>'),admin.token);
 check('Reject unsupported book format HTML',unsupported,[400]);
 if(unsupported.data.BOOK_FILE) check('Uploaded HTML publicly reachable',await req('GET','/'+unsupported.data.BOOK_FILE),[404]);
 const badCreate=await req('POST','/api/books',{name:prefix+' broken',authors:'not-json'},admin.token);
 check('Invalid authors rejected',badCreate,[400]);
 const all=await req('GET','/api/books?limit=1000');
 results.push({name:'Failed creation leaves no book',ok:!all.data.some(b=>b.BOOK_NAME===prefix+' broken')});
 check('ADMIN analytics',await req('GET','/api/admin/stats',null,admin.token),[200]);
 check('Missing book detail',await req('GET','/api/books/999999'),[404]);
 check('Invalid pagination',await req('GET','/api/books?limit=abc&page=abc'),[400]);
 fs.writeFileSync(path.join(__dirname,'integration-results.json'),JSON.stringify(results,null,2));
 fs.writeFileSync(path.join(__dirname,'integration-fixtures.json'),JSON.stringify({user,admin,book,ids,prefix},null,2));
 console.log('RESULTS',results.length,'failures',results.filter(x=>!x.ok).length);
 if(results.some(x=>!x.ok)) process.exitCode=1;
 await prisma.$disconnect();
})().catch(e=>{console.error(e);process.exitCode=1;});
