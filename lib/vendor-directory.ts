export const vendorCategories=['Restaurant / locație','Muzică / DJ','Foto / Video','Flori / decor','Catering / tort','Ținute / beauty','Transport','Ceremonie','Altele'] as const;

export const offerTypes={package:'Pachet',menu:'Meniu',service:'Serviciu',discount:'Cod de reducere'} as const;
export type VendorOffer={title:string;details:string;price:string;kind?:keyof typeof offerTypes;code?:string};
export type VendorTestimonial={author:string;text:string};
export type VendorListing={
 id:string;business_name:string;category:string;city:string;description:string;
 contact_email:string;contact_phone:string;website:string;offers:VendorOffer[];
 logo?:string;photos?:string[];testimonials?:VendorTestimonial[];google_place_id?:string;
};
export type VendorProfile=VendorListing&{published:boolean};
