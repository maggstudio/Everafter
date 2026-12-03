import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {expect,test} from '@playwright/test';
import {baptismModels} from '../../lib/baptism-models';
import {palettes} from '../../lib/invitation-studio';
import {templatePreview} from '../../lib/invitation-template-preview';
import {coverPhotoSources,demoUrl} from '../../lib/studio-demo-media';
import {receptionPosterModels} from '../../lib/reception-poster-models';

function assertAsset(url:string|undefined){
 expect(url).toBeTruthy();
 expect(existsSync(join(process.cwd(),'public',url!.split('?')[0])),url).toBe(true);
}

for(const baptism of [false,true]){
 const catalog=baptism?baptismModels:palettes;
 test(`catalogul de ${baptism?'botez':'nuntă'} are modele și imagini valide`,()=>{
  expect(catalog.length).toBeGreaterThanOrEqual(baptism?23:24);
  const styles=new Set<string>();
  for(let index=0;index<catalog.length;index++){
   const {doc,context,sample}=templatePreview(index,baptism);
   const cover=doc.blocks[0];
   expect(cover.templateStyle).toBeTruthy();
   styles.add(cover.templateStyle!);
   expect(sample).toBe(true);
   expect(context.eventName).toBeTruthy();
   expect(context.family.length).toBeGreaterThan(0);
   expect(doc.rsvp?.enabled).toBe(true);
   expect(doc.blocks.filter(block=>block.kind==='location'&&!block.hidden)).toHaveLength(baptism?2:3);
   const {desktop,phone}=coverPhotoSources(demoUrl(cover.demoPhotos![0]));
   assertAsset(desktop);
   assertAsset(phone);
   for(const block of doc.blocks){
    for(const key of block.demoPhotos??[])assertAsset(demoUrl(key));
   }
  }
  expect(styles.size).toBe(catalog.length);
  for(const model of receptionPosterModels(baptism)){
   assertAsset('/reception/poster-backgrounds/'+model.id+'.webp');
  }
 });
}
