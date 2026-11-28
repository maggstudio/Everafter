export const baptismModels = [
 {"id":"baptism-bear","group":"băieți","name":"Ursulețul de catifea","description":"Copertă editorială, mesaj de bun venit, familie și locații.","paper":"#f7efe4","ink":"#402f24","accent":"#efe0c8","font":"Cormorant Garamond","layout":"split","photoMode":"inline","sections":["cover","text","family","location","closing"]},
 {"id":"baptism-balloon","group":"băieți","name":"Printre nori","description":"Copertă imersivă în albastru, cu numărătoarea inversă înaintea poveștii.","paper":"#edf2f7","ink":"#23364b","accent":"#dce6f3","font":"DM Serif Display","layout":"stack","photoMode":"background","sections":["cover","countdown","text","location","family","closing"]},
 {"id":"baptism-sailboat","group":"băieți","name":"Micul marinar","description":"Fotografie panoramică, cu locațiile prezentate imediat după copertă.","paper":"#edf4f4","ink":"#263c49","accent":"#dcebed","font":"Lora","layout":"stack","photoMode":"inline","sections":["cover","location","family","text","closing"]},
 {"id":"baptism-fawn","group":"fetițe","name":"Grădina zânelor","description":"Decor nocturn de poveste, cu familia și mesajul înaintea invitației la sărbătoare.","paper":"#f6edf6","ink":"#482e50","accent":"#ebdff2","font":"Playfair Display","layout":"stack","photoMode":"background","sections":["cover","family","text","location","countdown","closing"]},
 {"id":"baptism-rabbit","group":"fetițe","name":"Iepurașul dintre flori","description":"Copertă în roz pudrat și detaliile zilei așezate după mesajul de bun venit.","paper":"#fbefee","ink":"#542f3d","accent":"#f2dfe3","font":"Cormorant Garamond","layout":"reverse","photoMode":"inline","sections":["cover","text","location","family","closing"]},
 {"id":"baptism-moon","group":"fetițe","name":"Luna de șampanie","description":"Copertă panoramică în tonuri de prună, cu numărătoarea inversă urmată de familie.","paper":"#f6eef3","ink":"#502b47","accent":"#eadce9","font":"DM Serif Display","layout":"stack","photoMode":"inline","sections":["cover","countdown","family","location","text","closing"]},
] as const;

export const baptismStyles = baptismModels.map(model => model.id);
export function baptismModel(index: number) {
 return baptismModels[index] ?? baptismModels[0];
}

export const baptismStoryPhoto = {id:'baptism-ivory-portrait',name:'Detaliu din atelierul marinarului'} as const;
