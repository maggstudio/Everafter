import {defineConfig,devices} from '@playwright/test';

const localUrl='http://127.0.0.1:3100';
const stagingUrl=process.env.WEDLY_STAGING_URL;

export default defineConfig({
 testDir:'./tests/e2e',
 timeout:45_000,
 retries:process.env.CI?1:0,
 reporter:[['list'],['html',{open:'never'}]],
 use:{screenshot:'only-on-failure',trace:'retain-on-failure'},
 projects:[
  {name:'public-desktop',testMatch:/public\.spec\.ts/,use:{...devices['Desktop Chrome'],baseURL:localUrl}},
  {name:'public-mobile',testMatch:/public\.spec\.ts/,use:{...devices['Pixel 7'],baseURL:localUrl}},
  {name:'catalog',testMatch:/catalog\.spec\.ts/},
  {name:'staging',testMatch:/staging\.spec\.ts/,use:{
   ...devices['Desktop Chrome'],baseURL:stagingUrl,screenshot:'off',trace:'off',video:'off',
  }},
 ],
 webServer:process.env.WEDLY_E2E_STAGING==='1'?undefined:{
  command:'npm run start -- --hostname 127.0.0.1 --port 3100',
  url:localUrl,timeout:90_000,reuseExistingServer:!process.env.CI,
 },
});
