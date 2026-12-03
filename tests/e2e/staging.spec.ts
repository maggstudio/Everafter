import {expect,test} from '@playwright/test';

const staging=process.env.WEDLY_E2E_STAGING==='1';

for(const [kind,fixture] of [['nuntă','WEDLY_TEST_WEDDING'],['botez','WEDLY_TEST_BAPTISM']] as const){
 test(`deschide afișul pentru evenimentul de test: ${kind}`,async({page,baseURL})=>{
  test.skip(!staging,'Rulare dedicată mediului de test.');
  const email=process.env.WEDLY_TEST_EMAIL;
  const password=process.env.WEDLY_TEST_PASSWORD;
  const eventName=process.env[fixture];
  if(!baseURL||!email||!password||!eventName)throw new Error('Configurează URL-ul, contul și numele celor două evenimente fictive.');
  const url=new URL(baseURL);
  const host=url.hostname.toLowerCase().replace(/\.$/,'');
  if(url.protocol!=='https:'||host==='wedly.ro'||host==='www.wedly.ro'){
   throw new Error('Acest test necesită un URL HTTPS dedicat de test, separat de producție.');
  }
  await page.goto('/login');
  expect(new URL(page.url()).origin).toBe(url.origin);
  await page.getByLabel('Email',{exact:true}).fill(email);
  await page.getByLabel('Parolă',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Intră în cont',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Evenimentele mele'})).toBeVisible();
  const row=page.locator('.list-row').filter({has:page.getByText(eventName,{exact:true})});
  await row.getByRole('button',{name:'Deschide',exact:true}).click();
  await expect(page).toHaveURL(/\/dashboard(?:[/?]|$)/);
  await page.goto('/dashboard?view=reception');
  await page.getByRole('button',{name:'Afiș & QR',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Modele de afiș'})).toBeVisible();
  const format=page.getByLabel('Format afiș');
  await expect(format.locator('option')).toHaveCount(4);
  await format.selectOption('A1');
  await expect(page.getByRole('button',{name:/Salvează PDF A1/})).toBeEnabled();
  await expect(page.locator('figure svg[aria-label="Cod QR recepție"] path')).toHaveAttribute('d',/^M/);
 });
}
