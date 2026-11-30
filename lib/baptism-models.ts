export const baptismModels = [
 {"id":"baptism-bear","group":"băieți","name":"Ursulețul de catifea","description":"Catifea, tonuri de miere și imagini cu ursuleți de pluș.","paper":"#f7efe4","ink":"#402f24","accent":"#efe0c8","weddingStyleIndex":1},
 {"id":"baptism-balloon","group":"băieți","name":"Printre nori","description":"Baloane în nuanțe de albastru, nori și detalii delicate de sărbătoare.","paper":"#edf2f7","ink":"#23364b","accent":"#dce6f3","weddingStyleIndex":3},
 {"id":"baptism-sailboat","group":"băieți","name":"Micul marinar","description":"Bărcuțe și detalii nautice în nuanțe de bleu și ivoire.","paper":"#edf4f4","ink":"#263c49","accent":"#dcebed","weddingStyleIndex":8},
 {"id":"baptism-fawn","group":"fetițe","name":"Grădina zânelor","description":"Flori, felinare și lumini calde într-o grădină de poveste.","paper":"#f6edf6","ink":"#482e50","accent":"#ebdff2","weddingStyleIndex":4},
 {"id":"baptism-rabbit","group":"fetițe","name":"Iepurașul dintre flori","description":"Iepurași de pluș și flori de primăvară în roz pudrat.","paper":"#fbefee","ink":"#542f3d","accent":"#f2dfe3","weddingStyleIndex":14},
 {"id":"baptism-moon","group":"fetițe","name":"Luna de șampanie","description":"Lună, stele și accente de șampanie pe un fundal în tonuri de prună.","paper":"#f6eef3","ink":"#502b47","accent":"#eadce9","weddingStyleIndex":6},
 {"id":"baptism-lollipops","group":"toți copiii","name":"Acadele de poveste","description":"Acadele artizanale, nuanțe de piersică și un titlu cu litere rotunjite.","paper":"#fff4e9","ink":"#633246","accent":"#f8dedb","weddingStyleIndex":21},
 {"id":"baptism-pearl-balloons","group":"toți copiii","name":"Baloane de sidef","description":"Baloane sidefii, albastru pudrat și un titlu cu aspect de scris de mână.","paper":"#f2f8fc","ink":"#233d57","accent":"#dfedf7","weddingStyleIndex":22},
 {"id":"baptism-jungle","group":"toți copiii","name":"Povești din junglă","description":"Frunze tropicale, animăluțe de pluș și un titlu în stil de carte ilustrată.","paper":"#f4f6e8","ink":"#2e492e","accent":"#dde9cb","weddingStyleIndex":23},
 {"id":"baptism-princess","group":"fetițe","name":"Mica prințesă","description":"Tiară aurie, trandafiri și satin roz într-un decor de poveste.","paper":"#fff2f0","ink":"#663747","accent":"#f2dce3","weddingStyleIndex":21},
 {"id":"baptism-butterfly","group":"fetițe","name":"Fluturași roz","description":"Fluturași roz printre bujori, cu mătase în nuanțe pudrate.","paper":"#fff2f5","ink":"#65364f","accent":"#f7dce8","weddingStyleIndex":21},
 {"id":"baptism-fairy-rose","group":"fetițe","name":"Zâne în roz","description":"Felinare calde și aripi delicate într-o grădină cu flori roz.","paper":"#fdf0f6","ink":"#623653","accent":"#f0d9e5","weddingStyleIndex":21},
 {"id":"baptism-airplane","group":"băieți","name":"Micul aviator","description":"Avioane de jucărie, nori albi și detalii în albastru deschis.","paper":"#edf6fc","ink":"#203c60","accent":"#d8eaf7","weddingStyleIndex":21},
 {"id":"baptism-blue-bear","group":"băieți","name":"Ursuleți în bleu","description":"Ursuleți albaștri de pluș, catifea și in în nuanțe de crem.","paper":"#eef5f9","ink":"#294b65","accent":"#dcecf4","weddingStyleIndex":21},
 {"id":"baptism-lion","group":"băieți","name":"Micul leu","description":"Un leuț de pluș și frunze în tonuri de miere și salvie.","paper":"#f8f3e5","ink":"#5a4129","accent":"#eddfbd","weddingStyleIndex":21},
] as const;

const editorialDetails = {
 'baptism-lollipops': {font:'DynaPuff',intro:'O zi dulce, cu cei dragi',message:'Pregătim o sărbătoare plină de zâmbete. Ne bucurăm să vă avem alături la botez!',closing:'Ne vedem la sărbătoare!',cover:'O zi dulce, de sărbătorit împreună.'},
 'baptism-pearl-balloons': {font:'Patrick Hand',intro:'Povestea începe aici',message:'Vă invităm să împărțim bucuria acestei zile, cu îmbrățișări, baloane și timp petrecut împreună.',closing:'Să lăsăm baloanele să zboare!',cover:'Ne-ați bucura dacă ați zbura până la noi.'},
 'baptism-jungle': {font:'Bree Serif',intro:'Începe o mică aventură',message:'Cei mai dragi oameni pornesc cu noi într-o nouă poveste. Vă așteptăm să sărbătorim botezul împreună.',closing:'Ne vedem la capătul potecii!',cover:'Veniți cu noi într-o mică aventură.'},
 'baptism-princess': {"font":"Great Vibes","intro":"O poveste cu o mică prințesă","message":"Vă așteptăm să sărbătorim împreună botezul ei, cu oamenii cei mai dragi aproape.","closing":"Cu drag, din povestea noastră","cover":"Vă invităm într-o zi de poveste."},
 'baptism-butterfly': {"font":"DynaPuff","intro":"Aripi mici, o bucurie mare","message":"Vă invităm să ne fiți alături într-o zi cu flori, zâmbete și multă bucurie.","closing":"Ne vedem printre bujori!","cover":"O zi printre flori, împreună."},
 'baptism-fairy-rose': {"font":"Patrick Hand","intro":"O grădină de poveste","message":"Ne bucurăm să vă avem alături la botez, printre florile și luminițele din grădina noastră de poveste.","closing":"Vă așteptăm în grădină!","cover":"În grădină începe povestea."},
 'baptism-airplane': {"font":"Patrick Hand","intro":"Ne pregătim de decolare","message":"Vă așteptăm la bord pentru o zi petrecută cu familia și prietenii, de la botez până la petrecere.","closing":"Bun venit la bord!","cover":"Următoarea oprire: botezul."},
 'baptism-blue-bear': {"font":"DynaPuff","intro":"O zi cu îmbrățișări","message":"Vă așteptăm alături de noi să sărbătorim botezul, cu bucurii mici și îmbrățișări mari.","closing":"Ne vedem la sărbătoare!","cover":"O zi moale ca o îmbrățișare."},
 'baptism-lion': {"font":"Bree Serif","intro":"O aventură pe meleaguri aurii","message":"Vă invităm să sărbătorim împreună începutul aventurii micului nostru leu.","closing":"Ne vedem la petrecere!","cover":"Începe aventura micului leu."},
} as const;

export function baptismEditorial(id?:string){
 return Object.entries(editorialDetails).find(([key])=>key===id)?.[1];
}

export const baptismStyles = baptismModels.map(model => model.id);
export function baptismModel(index: number) {
 return baptismModels[index] ?? baptismModels[0];
}

export const baptismStoryPhoto = {id:'baptism-ivory-portrait',name:'Detaliu din atelierul marinarului'} as const;
