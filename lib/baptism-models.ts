export const baptismModels = [
 {"id":"baptism-bear","group":"băieți","name":"Ursulețul de catifea","description":"Copertă editorială, mesaj de bun venit, familie și locații.","paper":"#f7efe4","ink":"#402f24","accent":"#efe0c8","weddingStyleIndex":1,"sections":["cover","text","family","location","closing"]},
 {"id":"baptism-balloon","group":"băieți","name":"Printre nori","description":"Copertă imersivă în albastru, cu numărătoarea inversă înaintea poveștii.","paper":"#edf2f7","ink":"#23364b","accent":"#dce6f3","weddingStyleIndex":3,"sections":["cover","countdown","text","location","family","closing"]},
 {"id":"baptism-sailboat","group":"băieți","name":"Micul marinar","description":"Copertă editorială, cu locațiile prezentate imediat după copertă.","paper":"#edf4f4","ink":"#263c49","accent":"#dcebed","weddingStyleIndex":8,"sections":["cover","location","family","text","closing"]},
 {"id":"baptism-fawn","group":"fetițe","name":"Grădina zânelor","description":"Decor nocturn de poveste, cu familia și mesajul înaintea invitației la sărbătoare.","paper":"#f6edf6","ink":"#482e50","accent":"#ebdff2","weddingStyleIndex":4,"sections":["cover","family","text","location","countdown","closing"]},
 {"id":"baptism-rabbit","group":"fetițe","name":"Iepurașul dintre flori","description":"Copertă în roz pudrat și detaliile zilei așezate după mesajul de bun venit.","paper":"#fbefee","ink":"#542f3d","accent":"#f2dfe3","weddingStyleIndex":14,"sections":["cover","text","location","family","closing"]},
 {"id":"baptism-moon","group":"fetițe","name":"Luna de șampanie","description":"Copertă cinematică în tonuri de prună, cu numărătoarea inversă urmată de familie.","paper":"#f6eef3","ink":"#502b47","accent":"#eadce9","weddingStyleIndex":6,"sections":["cover","countdown","family","location","text","closing"]},
 {"id":"baptism-lollipops","group":"toți copiii","name":"Acadele de poveste","description":"Acadele artizanale, nuanțe de piersică și un titlu cu litere rotunjite.","paper":"#fff4e9","ink":"#633246","accent":"#f8dedb","weddingStyleIndex":21,"sections":["cover","text","family","location","countdown","closing"]},
 {"id":"baptism-pearl-balloons","group":"toți copiii","name":"Baloane de sidef","description":"Baloane sidefii, albastru pudrat și un titlu cu aspect de scris de mână.","paper":"#f2f8fc","ink":"#233d57","accent":"#dfedf7","weddingStyleIndex":22,"sections":["cover","countdown","location","text","family","closing"]},
 {"id":"baptism-jungle","group":"toți copiii","name":"Povești din junglă","description":"Frunze tropicale, animăluțe de pluș și un titlu în stil de carte ilustrată.","paper":"#f4f6e8","ink":"#2e492e","accent":"#dde9cb","weddingStyleIndex":23,"sections":["cover","family","text","countdown","location","closing"]},
] as const;

const editorialDetails = {
 'baptism-lollipops': {font:'DynaPuff',intro:'O zi dulce, cu cei dragi',message:'Pregătim o sărbătoare plină de zâmbete. Ne bucurăm să vă avem alături la botez!',closing:'Ne vedem la sărbătoare!',cover:'O zi dulce, de sărbătorit împreună.'},
 'baptism-pearl-balloons': {font:'Patrick Hand',intro:'Povestea începe aici',message:'Vă invităm să împărțim bucuria acestei zile, cu îmbrățișări, baloane și timp petrecut împreună.',closing:'Să lăsăm baloanele să zboare!',cover:'Ne-ați bucura dacă ați zbura până la noi.'},
 'baptism-jungle': {font:'Bree Serif',intro:'Începe o mică aventură',message:'Cei mai dragi oameni pornesc cu noi într-o nouă poveste. Vă așteptăm să sărbătorim botezul împreună.',closing:'Ne vedem la capătul potecii!',cover:'Veniți cu noi într-o mică aventură.'},
} as const;

export function baptismEditorial(id?:string){
 return Object.entries(editorialDetails).find(([key])=>key===id)?.[1];
}

export const baptismStyles = baptismModels.map(model => model.id);
export function baptismModel(index: number) {
 return baptismModels[index] ?? baptismModels[0];
}

export const baptismStoryPhoto = {id:'baptism-ivory-portrait',name:'Detaliu din atelierul marinarului'} as const;
