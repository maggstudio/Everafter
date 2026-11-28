export const baptismModels = [
 {"id":"baptism-bear","sourceId":28680664,"name":"Lumină caldă","description":"Copertă fotografică luminoasă, poveste ilustrată și detalii de familie.","paper":"#f8f4ed","ink":"#332a22","accent":"#efe6da","font":"Cormorant Garamond","layout":"split","photoMode":"inline"},
 {"id":"baptism-rabbit","sourceId":19760290,"name":"Roz pudrat","description":"Portret editorial în lumină caldă, cu fundal roz pudrat.","paper":"#f6eeeb","ink":"#4f3538","accent":"#eddfd9","font":"Playfair Display","layout":"reverse","photoMode":"inline"},
 {"id":"baptism-moon","sourceId":36753643,"name":"Amurg albastru","description":"Copertă cinematică, cu lumină caldă pe fundal întunecat.","paper":"#f0f3f5","ink":"#243446","accent":"#dce5ea","font":"DM Serif Display","layout":"stack","photoMode":"background"},
 {"id":"baptism-sailboat","sourceId":18649630,"name":"Atelier de fildeș","description":"Compoziție minimalistă, fotografie înrămată și detalii așezate în ordine.","paper":"#fcfaf5","ink":"#413b33","accent":"#f1ede4","font":"Lora","layout":"stack","photoMode":"inline"},
 {"id":"baptism-fawn","sourceId":30654878,"name":"Aproape de tine","description":"Un portret de aproape, cu lumină naturală și tonuri calde.","paper":"#f6eee8","ink":"#4d322a","accent":"#eddfd4","font":"Cormorant Garamond","layout":"split","photoMode":"inline"},
 {"id":"baptism-balloon","sourceId":10134281,"name":"Primul portret","description":"Fotografie alb-negru, cu contrast și tipografie de revistă.","paper":"#f3f1ed","ink":"#292927","accent":"#e7e4dd","font":"Playfair Display","layout":"stack","photoMode":"background"},
] as const;

export const baptismStyles = baptismModels.map(model => model.id);
export function baptismModel(index: number) {
 return baptismModels[index] ?? baptismModels[0];
}

export const baptismStoryPhoto = {id:'baptism-ivory-portrait',sourceId:18649613,name:'Portret în lumină naturală'} as const;
