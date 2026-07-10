declare const process: any;
declare module 'dotenv/config';
declare module 'express' { const express: any; export default express; }
declare module 'cors' { const cors: any; export default cors; }
declare module 'jsonwebtoken' { const jwt: any; export default jwt; }
declare module 'pg' { export const Pool: any; }
declare module 'bcryptjs' { const bcrypt: any; export default bcrypt; }
declare module 'zod' { export const z: any; }
