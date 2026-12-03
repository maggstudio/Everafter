import {expect,test} from '@playwright/test';

test('pagina principală duce la demo și la creare cont',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{level:1})).toContainText(/nunta sau botezul tău/i);
 await page.getByRole('link',{name:'Vezi demo-ul',exact:true}).first().click();
 await expect(page).toHaveURL(/\/demo\/?$/);
 await expect(page.getByRole('heading',{level:1})).toContainText(/organizează.*nunta/i);
 await page.getByRole('link',{name:'Creează cont gratuit',exact:true}).first().click();
 await expect(page.getByRole('heading',{name:'Creează un cont',exact:true})).toBeVisible();
 await expect(page.getByLabel('Email',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Creează cont',exact:true})).toBeDisabled();
});

test('formularul de resetare este accesibil din autentificare',async({page})=>{
 await page.goto('/login');
 await expect(page.getByRole('heading',{name:'Autentificare',exact:true})).toBeVisible();
 await expect(page.getByLabel('Parolă',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Ai uitat parola?'}).click();
 await expect(page.getByRole('heading',{name:'Resetează parola'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Trimite linkul de resetare'})).toBeVisible();
});

test('capturile din demo se încarcă și rămân în viewport',async({page})=>{
 await page.goto('/demo');
 const main=page.getByRole('main');
 const images=main.getByRole('img');
 expect(await images.count()).toBeGreaterThan(0);
 for(const image of await images.all()){
  await image.scrollIntoViewIfNeeded();
  await expect.poll(()=>image.evaluate(node=>node instanceof HTMLImageElement&&node.complete&&node.naturalWidth>0)).toBe(true);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>window.innerWidth+1));
});
