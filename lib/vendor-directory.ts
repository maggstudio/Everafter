export const vendorCategories=['Restaurant / locație','Muzică / DJ','Foto / Video','Flori / decor','Catering / tort','Ținute / beauty','Transport','Ceremonie','Altele'] as const;

export type VendorOffer={title:string;details:string;price:string};
export type VendorListing={
 id:string;business_name:string;category:string;city:string;description:string;
 contact_email:string;contact_phone:string;website:string;offers:VendorOffer[];
};
export type VendorProfile=VendorListing&{published:boolean};
