export const imageKeys={
 all:['private-images'] as const,
 content:(userId:string,url:string)=>[...imageKeys.all,userId,url] as const,
};
