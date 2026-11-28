export const baptismModels = [
 {id:'baptism-bear', name:'Ursuleț de miere', description:'Un ursuleț cu fundă verde, pe un fundal crem.', paper:'#fbf4e6', ink:'#49372c', accent:'#e5e9d8', font:'Cormorant Garamond', ornament:'heart', layout:'split'},
 {id:'baptism-rabbit', name:'Iepuraș printre flori', description:'Flori de câmp și nuanțe de roz pudrat.', paper:'#fcf0ed', ink:'#623e4d', accent:'#f3dce2', font:'Playfair Display', ornament:'floral', layout:'reverse'},
 {id:'baptism-moon', name:'Luna de veghe', description:'O lună adormită și câteva stele aurii.', paper:'#eef5fa', ink:'#304768', accent:'#dce9f6', font:'DM Serif Display', ornament:'stars', layout:'stack'},
 {id:'baptism-sailboat', name:'Prima aventură', description:'O bărcuță cu pânze, în albastru marin domol.', paper:'#edf6f8', ink:'#24495c', accent:'#d6ebf0', font:'Lora', ornament:'line', layout:'split'},
 {id:'baptism-fawn', name:'Poveste din pădure', description:'Un pui de căprioară între frunze verzi.', paper:'#f0f4e9', ink:'#324a39', accent:'#dbe8d4', font:'Cormorant Garamond', ornament:'floral', layout:'reverse'},
 {id:'baptism-balloon', name:'Balon printre stele', description:'Un balon liliachiu pentru o zi de poveste.', paper:'#f5effa', ink:'#51365f', accent:'#e9dff3', font:'Playfair Display', ornament:'stars', layout:'stack'},
] as const;

export const baptismStyles = baptismModels.map(model => model.id);
export function baptismModel(index: number) {
 return baptismModels[index] ?? baptismModels[0];
}
